---
type: Learning Lesson
title: "05 — Parallelism: Tensor, Pipeline, Data & MoE Serving"
description: Memahami strategi distribusi model lintas banyak GPU (Tensor Parallelism, Pipeline Parallelism, Data Parallelism, Expert Parallelism untuk MoE), analisis komunikasi All-Reduce dan NVLink vs PCIe, serta cara memilih topologi GPU.
tags:
  - inference-engineering
  - parallelism
  - moe
status: active
generated:
  by: process:expansion-v2
  at: 2027-01-02T09:58:00+07:00
---

# 05 — Parallelism: Tensor, Pipeline, Data & MoE Serving

Ketika satu model (mis. 70B FP16 = 140 GB, atau 405B/671B) tidak muat di 1 GPU (80 GB H100), atau ketika 1 GPU terlalu lambat memenuhi target **TPOT**, model harus dipecah ke beberapa GPU. Cara memecahnya menentukan apakah GPU sibuk menghitung atau justru sibuk menunggu transfer jaringan.

---

## 1. Empat Dimensi Paralelisme di Inferensi

### A. Data Parallelism (DP / Replication)
Menjalankan salinan penuh model di masing-masing GPU (atau grup GPU), lalu *load balancer* membagi *request* masuk.
- **Kelebihan:** **Zero communication overhead** antar replika; skala throughput linear ($N$ replika = $N\times$ throughput).
- **Keterbatasan:** Model harus muat di 1 GPU (atau 1 unit TP), dan tidak mempercepat latensi *single-request* (TTFT/TPOT).

### B. Tensor Parallelism (TP — Intra-Layer)
Memecah setiap lapisan matriks (*MLP* dan *Attention heads*) secara horizontal/vertikal ke $K$ GPU (mis. `TP=4` atau `TP=8`).
- **Cara Kerja (Megatron-LM style):** Setiap GPU menghitung sebagian matriks, lalu melakukan sinkronisasi **All-Reduce** di akhir blok *Attention* dan *MLP* (2 kali All-Reduce per *layer*!).
- **Kelebihan:** Mempercepat **TTFT dan TPOT** secara langsung karena bobot dibagi $K$ GPU sehingga *memory bandwidth* efektif menjadi $K\times$ lebih besar!
- **Syarat Keras:** Karena All-Reduce terjadi di setiap *layer* setiap 1 token, TP **wajib menggunakan NVLink / NVSwitch** (bandwidth ratusan GB/s, latensi mikrodetik). Menjalankan TP di atas PCIe atau Ethernet biasa akan membuat latensi komunikasi menghancurkan percepatan komputasi.

### C. Pipeline Parallelism (PP — Inter-Layer)
Memecah model berdasarkan urutan *layer* (mis. Layer 1–40 di GPU 0, Layer 41–80 di GPU 1).
- **Kelebihan:** Komunikasi sangat minimal (hanya mengirim 1 vektor aktivasi *point-to-point* antar tahap, bukan All-Reduce), sehingga **aman dijalankan lintas node** atau di atas PCIe/InfiniBand.
- **Keterbatasan:** Tidak mempercepat TPOT satu *request* (tetap serial antar tahap); hanya menaikkan kapasitas VRAM dan throughput lewat *micro-batching*.

### D. Expert Parallelism (EP) & Serving Model MoE
Pada arsitektur **Mixture-of-Experts (MoE)** (seperti Mixtral, DeepSeek-V3, Qwen-MoE), setiap token hanya mengaktifkan sebagian kecil *expert* (mis. 8 dari 256 *expert*).
- **Tantangan:**
  1. Pada *batch* kecil, hanya sedikit *expert* yang aktif → *arithmetic intensity* rendah.
  2. Pada *batch* besar lintas GPU (*Expert Parallelism*), token harus dikirim ke GPU pemilik *expert* melalui operasi **All-to-All** yang sangat sensitif terhadap ketidakseimbangan beban (*hot experts*).
- **Praktik Terbaik:** Untuk MoE di *single-node* 8xH100/H200, kombinasi **DP untuk Attention** (agar KV-cache tidak terduplikasi) + **EP untuk MoE FFN** sering mengalahkan TP murni pada *high concurrency*.

```mermaid
flowchart LR
    subgraph TP["Tensor Parallelism (Intra-Node NVLink)"]
        T0["GPU 0 (1/2 Heads + 1/2 MLP)"] <-->|"All-Reduce tiap layer"| T1["GPU 1 (1/2 Heads + 1/2 MLP)"]
    end
    subgraph PP["Pipeline Parallelism (Inter-Node)"]
        P0["Node 0: Layers 1-40"] -->|"Send Activations (P2P)"| P1["Node 1: Layers 41-80"]
    end
```

---

## 2. Panduan Memilih Topologi GPU

| Skenario | Rekomendasi Strategi | Alasan Teknis |
| :--- | :--- | :--- |
| Model muat di 1 GPU, butuh throughput maksimal | **DP (Replikasi)** | Tanpa overhead All-Reduce; tiap GPU independen. |
| Model muat di 1 GPU, butuh **TPOT super cepat** | **TP=2 / TP=4** (dalam 1 node NVLink) | Mengalikan HBM bandwidth efektif untuk *decode*. |
| Model 70B FP16 (140 GB) di node 8x GPU 80 GB | **TP=4** (2 replika) atau **TP=2 FP8** (4 replika) | Jangan langsung pakai TP=8 jika TP=2 FP8 sudah muat—DP lebih efisien daripada TP berlebih! |
| Model 405B+ / 671B MoE lintas beberapa node | **TP=8 (intra-node) + PP/EP (inter-node)** | Memanfaatkan NVLink di dalam node, meminimalkan trafik lintas jaringan. |

---

## 3. Simulasi Overhead All-Reduce vs Bandwidth Gain (TypeScript)

```ts
function compareTpSpeedup(
  modelWeightGB: number,
  hbmBandwidthGBps: number,
  nvlinkBandwidthGBps: number,
  numLayers: number,
  activationBytesPerStep: number,
  tpDegree: number,
): { idealTpotMs: number; allReduceMs: number; effectiveTpotMs: number } {
  // Waktu baca bobot per GPU berkurang 1/tpDegree
  const bytesPerGpu = (modelWeightGB * 1e9) / tpDegree;
  const computeReadMs = (bytesPerGpu / (hbmBandwidthGBps * 1e9)) * 1000;

  // Ring All-Reduce: 2 * (tp - 1) / tp * size, terjadi 2x per layer (Attn + MLP)
  const allReduceFactor = tpDegree > 1 ? (2 * (tpDegree - 1)) / tpDegree : 0;
  const bytesCommunicated = numLayers * 2 * activationBytesPerStep * allReduceFactor;
  // Tambah latensi tetap sinkronisasi per all-reduce (~5 us)
  const fixedLatencyMs = tpDegree > 1 ? numLayers * 2 * 0.005 : 0;
  const allReduceMs = (bytesCommunicated / (nvlinkBandwidthGBps * 1e9)) * 1000 + fixedLatencyMs;

  return {
    idealTpotMs: Number(computeReadMs.toFixed(2)),
    allReduceMs: Number(allReduceMs.toFixed(2)),
    effectiveTpotMs: Number((computeReadMs + allReduceMs).toFixed(2)),
  };
}

// 70B FP16 (~140GB, 80 layers) pada H100 (3350 GB/s HBM, 450 GB/s per-dir NVLink)
console.log("TP=2:", compareTpSpeedup(140, 3350, 450, 80, 16_384, 2));
console.log("TP=4:", compareTpSpeedup(140, 3350, 450, 80, 16_384, 4));
console.log("TP=8:", compareTpSpeedup(140, 3350, 450, 80, 16_384, 8));
```

---

## 4. Jebakan Produksi Paralelisme

1. **Over-sharding dengan TP=8 pada Model Kecil:** Memecah model 8B ke `TP=8` membuat setiap GPU hanya membaca sedikit bobot, sehingga **overhead All-Reduce mendominasi** dan TPS justru bisa lebih lambat daripada `TP=2` atau `TP=1` dengan *Data Parallelism*.
2. **Menjalankan TP di Atas PCIe Tanpa P2P:** Pada server tanpa NVLink (atau VM cloud dengan PCIe *pass-through* tanpa ACS disabled), komunikasi All-Reduce harus memutar lewat CPU Root Complex, membuat TP=4 sering kali **lebih lambat** daripada TP=1/PP=4.
3. **Imbalance pada MoE:** Jika satu topik *prompt* memicu *expert* yang sama terus-menerus, satu GPU mengalami saturasi memori/komputasi sementara GPU lain menunggu di barrier All-to-All.
