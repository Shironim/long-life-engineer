---
type: Learning Lesson
title: "01 — GPU Architecture, Memory Bandwidth & Roofline Model"
description: Memahami anatomi GPU modern (SM, Tensor Cores, HBM, SRAM), perbedaan fundamental compute-bound vs memory-bandwidth-bound pada fase prefill dan decode LLM, serta cara membaca Roofline Model untuk menentukan target optimasi.
tags:
  - inference-engineering
  - gpu
  - roofline
status: active
generated:
  by: process:expansion-v2
  at: 2027-01-02T09:58:00+07:00
---

# 01 — GPU Architecture, Memory Bandwidth & Roofline Model

Kesalahan paling umum saat men-deploy LLM di produksi adalah membeli GPU dengan FLOPs tinggi tetapi tetap mendapati kecepatan *token generation* lambat, atau sebaliknya menaikkan *batch size* hingga latensi *Time to First Token* (TTFT) meledak. Semua perilaku itu dapat dijelaskan secara matematis oleh **arsitektur memori GPU** dan **Roofline Model**.

---

## 1. Anatomi GPU untuk Inferensi

Berbeda dengan CPU yang dioptimalkan untuk latensi satu *thread* (*branch prediction*, *large L3 cache*, sedikit *core* cepat), GPU dioptimalkan untuk **throughput paralel masif**:

- **Streaming Multiprocessors (SMs) & Tensor Cores:** GPU seperti NVIDIA H100 memiliki ratusan SM. Di dalamnya terdapat **Tensor Cores**—unit perangkat keras khusus untuk perkalian matriks ($D = A \times B + C$) dalam presisi rendah (FP16, BF16, FP8, INT8) dalam satu siklus.
- **HBM (High Bandwidth Memory / VRAM):** Memori utama GPU berkapasitas besar (mis. 80 GB di H100 dengan bandwidth ~3.35 TB/s). Meski cepat dibanding DDR5 CPU, HBM tetap **jauh lebih lambat** dibanding kecepatan komputasi Tensor Cores.
- **SRAM (Shared Memory / L1 / Registers):** Memori *on-chip* di dalam tiap SM. Kapasitasnya sangat kecil (puluhan MB total per GPU), tetapi bandwidth-nya mencapai puluhan TB/s (~19–30 TB/s).

```mermaid
flowchart TB
    HBM["HBM / VRAM (80 GB, ~3.35 TB/s)<br/>Bobot Model + KV-Cache + Activations"]
    SRAM["On-Chip SRAM / L1 (~50 MB, ~20+ TB/s)<br/>Tile Data Aktif"]
    TC["Tensor Cores (Compute Engine)<br/>~989 TFLOPS FP16 (H100)"]

    HBM -- "Bottleneck pada Decode<br/>(Memory-Bandwidth Bound)" --> SRAM
    SRAM -- "Sangat Cepat" --> TC
    TC -- "Tulis Hasil" --> SRAM
    SRAM -- "Tulis Balik" --> HBM
```

---

## 2. Arithmetic Intensity & Roofline Model

Untuk mengetahui apakah sebuah operasi dibatasi oleh **kecepatan hitung (FLOPs)** atau **kecepatan transfer memori (HBM Bandwidth)**, kita menghitung **Arithmetic Intensity ($I$)**:

$$I = \frac{\text{Total Operasi (FLOPs)}}{\text{Total Byte yang Dibaca/Ditulis dari HBM (Bytes)}}$$

Bandingkan nilai $I$ ini dengan **Ridge Point** milik GPU (*ops-to-byte ratio*):

$$\text{Ridge Point} = \frac{\text{Peak Compute (FLOP/s)}}{\text{Peak Memory Bandwidth (Byte/s)}}$$

Sebagai ilustrasi pada **NVIDIA H100 SXM** (FP16 Tensor Core ~989 TFLOPS, HBM3 ~3.35 TB/s):
$$\text{Ridge Point} \approx \frac{989 \times 10^{12}}{3.35 \times 10^{12}} \approx 295 \text{ FLOPs/Byte}$$

- Jika $I < 295$: Kernel berada di zona **Memory-Bandwidth Bound** (Tensor Core menganggur menunggu data dari HBM).
- Jika $I \ge 295$: Kernel berada di zona **Compute Bound** (Tensor Core bekerja penuh).

---

## 3. Mengapa Prefill Compute-Bound, Sedangkan Decode Memory-Bound?

Misalkan kita menjalankan model dense 70B parameter dalam FP16 (~140 GB bobot). Pada setiap *forward pass* lapisan linear (GEMM / GEMV):

1. **Fase Decode ($B = 1$ pengguna, 1 token per langkah):**
   - Untuk menghasilkan **1 token**, GPU harus membaca seluruh bobot matriks dari HBM: $2P$ byte (untuk FP16, $P$ = jumlah parameter).
   - Operasi perkalian matriks-vektor membutuhkan $\approx 2P$ FLOPs.
   - Maka *Arithmetic Intensity*:
     $$I_{\text{decode}, B=1} \approx \frac{2P}{2P} = 1 \text{ FLOP/Byte} \ll 295$$
   - **Implikasi:** GPU menghabiskan >99% waktunya hanya untuk memindahkan bobot dari HBM ke SRAM. *Tensor Cores* hampir menganggur!
   - **Solusi:** Naikkan *batch size* $B$ (menggunakan *continuous batching*). Karena bobot dibaca **sekali** untuk melayani $B$ token sekaligus, $I_{\text{decode}} \approx B$ FLOP/Byte. Pada $B = 256$, kita mendekati *ridge point* dan throughput melonjak drastis tanpa memperlambat per-user secara signifikan.

2. **Fase Prefill ($N = 2048$ token input diproses paralel):**
   - GPU memproses matriks input berukuran $N \times d$ sekaligus (GEMM).
   - Bobot dibaca sekali dari HBM, namun dikalikan dengan $N$ token secara bersamaan:
     $$I_{\text{prefill}} \approx N = 2048 \text{ FLOP/Byte} \gg 295$$
   - **Implikasi:** Fase *prefill* sangat **compute-bound**. Menambah *batch size* pada *prefill* tidak lagi memberi percepatan gratis; justru memperpanjang TTFT secara linear.

| Dimensi | Fase Prefill | Fase Decode |
| :--- | :--- | :--- |
| **Bentuk Komputasi** | Matrix-Matrix (GEMM) | Matrix-Vector / Small-Batch GEMM (GEMV) |
| **Bottleneck Utama** | Compute (FLOPs) | Memory Bandwidth (HBM TB/s) + Kapasitas VRAM (KV-Cache) |
| **Metrik SLA Terdampak** | **TTFT** (*Time to First Token*) | **TPOT / ITL** (*Time per Output Token*) |
| **Strategi Optimasi** | FlashAttention, Chunked Prefill, Prefix Caching, FP8 GEMM | Continuous Batching, Quantization (INT4/FP8), Speculative Decoding, KV-Cache Compression |

---

## 4. Kalkulator Estimasi Roofline Sederhana (TypeScript)

Skrip berikut membantu menghitung batas atas teoritis TTFT dan TPOT berdasarkan spesifikasi GPU dan ukuran model sebelum Anda menyewa *cluster* GPU.

```ts
interface GpuSpec {
  name: string;
  peakFp16Tflops: number;     // TFLOP/s
  hbmBandwidthTBps: number;   // TB/s
}

interface ModelSpec {
  activeParamsBillions: number; // Untuk MoE, gunakan active params per token!
  bytesPerWeight: number;       // 2 = FP16/BF16, 1 = FP8/INT8, 0.5 = INT4
}

function estimateInferenceBounds(
  gpu: GpuSpec,
  model: ModelSpec,
  promptTokens: number,
  batchSize: number,
  kvBytesPerTokenAllLayers: number,
) {
  const ridgePoint = (gpu.peakFp16Tflops * 1e12) / (gpu.hbmBandwidthTBps * 1e12);
  const weightBytes = model.activeParamsBillions * 1e9 * model.bytesPerWeight;
  const flopsPerToken = 2 * model.activeParamsBillions * 1e9;

  // 1. Batas bawah teoritis TTFT (compute-bound untuk promptTokens)
  const prefillFlops = flopsPerToken * promptTokens * batchSize;
  const minTtftMs = (prefillFlops / (gpu.peakFp16Tflops * 1e12)) * 1000;

  // 2. Batas bawah teoritis TPOT (memory-bandwidth bound)
  // Di decode, kita baca seluruh bobot + KV-cache aktif untuk batch
  const kvBytesRead = batchSize * promptTokens * kvBytesPerTokenAllLayers;
  const totalBytesPerStep = weightBytes + kvBytesRead;
  const minTpotMs = (totalBytesPerStep / (gpu.hbmBandwidthTBps * 1e12)) * 1000;

  const arithmeticIntensityDecode =
    (flopsPerToken * batchSize) / totalBytesPerStep;

  return {
    ridgePointFlopsPerByte: Math.round(ridgePoint),
    arithmeticIntensityDecode: Number(arithmeticIntensityDecode.toFixed(2)),
    regimeDecode:
      arithmeticIntensityDecode < ridgePoint ? "Memory-Bandwidth Bound" : "Compute Bound",
    theoreticalMinTtftMs: Number(minTtftMs.toFixed(2)),
    theoreticalMinTpotMs: Number(minTpotMs.toFixed(2)),
    maxSystemTokensPerSec: Math.round((batchSize * 1000) / minTpotMs),
  };
}

// Contoh: Llama-3 8B (FP16) di 1x H100 SXM
const h100: GpuSpec = { name: "H100 SXM", peakFp16Tflops: 989, hbmBandwidthTBps: 3.35 };
const llama8b: ModelSpec = { activeParamsBillions: 8, bytesPerWeight: 2 };

console.log(estimateInferenceBounds(h100, llama8b, 2048, 32, 131_072));
```

---

## 5. Mode Kegagalan Produksi & Jebakan Umum

1. **Menggunakan Total Parameter untuk Estimasi Model MoE:** Pada model *Mixture-of-Experts* (mis. Mixtral 8x7B atau DeepSeek-V3), total bobot di VRAM memang besar, tetapi per token hanya *active parameters* yang dikomputasi (meski di *batch* besar semua *expert* akhirnya ikut terbaca dari HBM).
2. **Mengabaikan Efisiensi Realistis (MFU / MBU):** Di dunia nyata, karena *kernel launch overhead*, *all-reduce communication*, dan ketidakseimbangan *batch*, utilisasi realistis berkisar **40–65% MBU** (*Model Bandwidth Utilization*) untuk *decode* dan **50–75% MFU** (*Model FLOPs Utilization*) untuk *prefill*.
3. **Menaikkan Batch Size Tanpa Memantau KV-Cache:** Pada *batch* sangat besar dan *context* panjang, ukuran pembacaan *KV-Cache* bisa menyaingi pembacaan bobot model itu sendiri, membuat TPOT tetap melambat meskipun *batch* dinaikkan.
