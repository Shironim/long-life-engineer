---
type: Learning Lesson
title: "07 — Serving Engines, Routing, Autoscaling & GPU FinOps"
description: Membandingkan arsitektur serving engine modern (vLLM, SGLang, TensorRT-LLM), merancang KV-cache-aware routing, menekan cold-start bobot model, serta menghitung dan mengoptimalkan Cost-per-1M-Tokens (GPU FinOps).
tags:
  - inference-engineering
  - serving-engines
  - finops
status: active
generated:
  by: process:expansion-v2
  at: 2027-01-02T09:58:00+07:00
---

# 07 — Serving Engines, Routing, Autoscaling & GPU FinOps

Memiliki satu server GPU yang cepat baru setengah perjalanan. Di skala produksi, Anda harus memilih *serving engine* yang tepat, merutekan ribuan permintaan ke banyak replika tanpa merusak *prefix cache*, melakukan *autoscaling* tanpa terkena *cold-start* 3 menit, dan menjaga agar biaya per 1 juta token tetap masuk akal secara bisnis.

---

## 1. Memilih Serving Engine Produksi

| Engine | Kekuatan Utama | Cocok Untuk | Catatan Operasional |
| :--- | :--- | :--- | :--- |
| **vLLM** | Ekosistem model paling luas, *PagedAttention*, *Automatic Prefix Caching*, *Chunked Prefill*, API OpenAI-compatible matang | Mayoritas *workload* produksi umum & multi-model cepat berganti | Pilihan *default* paling aman untuk memulai dan *scale*. |
| **SGLang** | **RadixAttention** (efisiensi *prefix cache* tertinggi untuk agen/multi-turn/JSON), *zero-overhead CPU scheduler*, *compressed FSM* super cepat | Beban kerja *Agentic*, *structured JSON output* masif, *multi-turn RAG* | Sangat kuat pada *high-concurrency* dengan *shared prefix* kompleks. |
| **TensorRT-LLM** | Kompilasi C++/CUDA paling agresif untuk GPU NVIDIA, *in-flight batching*, *FP8/INT4 kernels* tercepat di kelasnya | Model tetap berskala sangat besar dengan target latensi/throughput ekstrem | Proses kompilasi *engine* spesifik arsitektur GPU (H100 vs L40S tidak portabel). |
| **llama.cpp / Ollama** | Inferensi CPU, Apple Silicon, *hybrid offloading*, format GGUF | *Edge/on-device*, dev lokal, atau *low-traffic* tanpa GPU dedikasi | Tidak dirancang untuk *high-concurrency continuous batching* seperti vLLM/SGLang. |

---

## 2. KV-Cache-Aware & Load-Aware Routing

*Load balancer* standar seperti *Round-Robin* sangat merusak performa LLM!
Bayangkan 4 replika GPU. Pengguna mengirim percakapan 10 *turn* atau permintaan dengan *system prompt* agen 8K token. Jika *Round-Robin* mengirim setiap *turn* ke replika berbeda, **Prefix Cache Hit Rate jatuh 4x** dan setiap replika harus menghitung ulang *prefill* 8K token dari nol.

### Strategi Routing Produksi
1. **Prefix-Hash / Session Affinity Routing:** Hitung hash dari *prefix* awal (mis. 256–1024 token pertama, atau `session_id`/`tenant_id`), lalu arahkan ke replika menggunakan **Consistent Hashing with Bounded Loads**:
   - Jika replika target masih di bawah batas antrean/KV-cache (mis. `< 80%`), kirim ke sana (*cache hit!*).
   - Jika replika target sedang *overloaded* (*hot tenant*), alihkan ke replika dengan beban terendah.
2. **Queue-Depth & KV-Cache-Usage Routing:** *Router* (seperti Envoy AI Gateway / vLLM Production Stack) membaca metrik *real-time* tiap pod (`num_requests_waiting`, `gpu_cache_usage_perc`) alih-alih sekadar *CPU/RAM utilization* (karena CPU pod GPU hampir selalu rendah!).

```mermaid
flowchart LR
    Req["Request Masuk<br/>(Prefix + Session ID)"] --> GW["AI Inference Router"]
    GW -- "Hash Prefix -> Cek Beban < 80%" --> R1["Replika 1 (Prefix Cached!)<br/>KV Usage: 45%"]
    GW -- "Fallback jika R1 Penuh" --> R2["Replika 2 (Least Loaded)<br/>KV Usage: 20%"]
```

---

## 3. Autoscaling & Mengatasi Cold-Start Bobot Model

Berbeda dengan *microservice* stateless (container 100 MB, *boot* 2 detik), pod LLM memuat bobot **14 GB – 140 GB**:
- **Jangan autoscale berdasarkan CPU/RAM:** Gunakan metrik domain seperti **TTFT P95**, **KV-cache utilization**, atau **waiting queue depth**.
- **Mempercepat Cold-Start (dari 3–5 menit → < 20–30 detik):**
  1. **Pre-baked / Local NVMe Cache:** Jangan unduh bobot dari Hugging Face Hub saat pod *startup*! Simpan bobot di *local NVMe node*, *shared high-speed storage* (FSx Lustre / GCS Fuse / S3 Express), atau *container image streaming*.
  2. **Safetensors + Tensorizer / Run:ai Model Streamer:** Membaca tensor langsung ke VRAM secara paralel (*zero-copy* / *async DMA*) alih-alih lewat `pickle` Python serial.
  3. **Warm Standby / Smaller Fallback Model:** Pertahankan kapasitas dasar (*baseline replicas*) dan arahkan *burst traffic* sementara ke model lebih kecil jika *scale-up* masih proses *loading*.

---

## 4. GPU FinOps: Menghitung Cost-per-1M-Tokens

Di produksi, metrik bisnis terpenting adalah **biaya nyata per 1 juta token** ($\text{Cost/1M tokens}$):

$$\text{Cost per 1M Tokens} = \frac{\text{Harga GPU per Jam (\$)}}{\text{Effective Output Tokens/sec} \times 3600} \times 1{,}000{,}000$$

Di mana **Effective Tokens/sec** = $\text{Peak Tokens/sec} \times \text{Average Utilization}$ (ingat trafik harian punya pola *peak vs off-peak*, rata-rata utilisasi harian sering hanya 25–45% tanpa *autoscaling* atau *batch offline jobs*!).

### Empat Tuas Menekan Biaya GPU 3x–10x
1. **Model Right-Sizing & Routing:** Jangan pakai 70B untuk klasifikasi/ekstraksi sederhana yang bisa diselesaikan oleh 8B (atau *fine-tuned* 3B) dengan akurasi sama.
2. **Quantization ke FP8 / AWQ INT4:** Menggandakan *throughput* dan memungkinkan 70B berjalan di 1–2 GPU alih-alih 4–8 GPU.
3. **Isi Jam Off-Peak dengan Batch Inference:** Gunakan kapasitas GPU malam hari untuk evaluasi, *embedding*, *indexing*, atau *summarization* asinkron (*offline batch queue* dengan diskon SLA).
4. **Tiered Hardware Matching:**
   - *High-concurrency / Long-context:* **H100 / H200 / B200** (unggul di HBM bandwidth & FP8).
   - *Small/medium model cost-optimized:* **L40S / L4 / A10G** (harga sewa per jam jauh lebih murah untuk model <= 8B–32B FP8/INT4).

---

## 5. Kalkulator GPU FinOps & Capacity Sizing (TypeScript)

```ts
interface ClusterSizingInput {
  gpuHourlyCostUsd: number;
  gpusPerReplica: number;
  goodputTokensPerSecPerReplica: number;
  avgDailyUtilization: number; // mis. 0.40 (40%)
  targetPeakTokensPerSec: number;
}

function calculateInferenceFinOps(input: ClusterSizingInput) {
  const replicasNeeded = Math.ceil(
    input.targetPeakTokensPerSec / input.goodputTokensPerSecPerReplica,
  );
  const totalGpus = replicasNeeded * input.gpusPerReplica;
  const hourlyClusterCost = totalGpus * input.gpuHourlyCostUsd;

  const effectiveTokensPerSec =
    replicasNeeded * input.goodputTokensPerSecPerReplica * input.avgDailyUtilization;
  const costPer1MTokens =
    (hourlyClusterCost / (effectiveTokensPerSec * 3600)) * 1_000_000;

  return {
    replicasNeeded,
    totalGpus,
    monthlyCostUsd: Math.round(hourlyClusterCost * 24 * 30),
    costPer1MTokensUsd: Number(costPer1MTokens.toFixed(4)),
  };
}

// Contoh: 1x H100 ($3.00/jam), 2.500 output tok/s goodput, peak 10.000 tok/s, util 45%
console.log(
  calculateInferenceFinOps({
    gpuHourlyCostUsd: 3.0,
    gpusPerReplica: 1,
    goodputTokensPerSecPerReplica: 2500,
    avgDailyUtilization: 0.45,
    targetPeakTokensPerSec: 10_000,
  }),
);
```
