---
type: Learning Lesson
title: "04 — Quantization, Pruning & Speculative Decoding"
description: Memahami teknik kompresi model (FP8, INT8, AWQ/GPTQ INT4, GGUF), perbedaan PTQ vs QAT, serta akselerasi decode menggunakan Speculative Decoding (draft-target, Medusa, EAGLE) tanpa mengubah distribusi output model.
tags:
  - inference-engineering
  - quantization
  - speculative-decoding
status: active
generated:
  by: process:expansion-v2
  at: 2027-01-02T09:58:00+07:00
---

# 04 — Quantization, Pruning & Speculative Decoding

Karena fase *decode* bersifat *memory-bandwidth-bound*, ada dua tuas utama untuk mempercepatnya secara fundamental:
1. **Memperkecil jumlah byte yang harus dibaca dari HBM per token** (**Quantization** & **Pruning**).
2. **Menghasilkan lebih dari 1 token untuk setiap kali pembacaan bobot dari HBM** (**Speculative Decoding**).

---

## 1. Quantization: Mengurangi Presisi Bobot & Aktivasi

Mengubah bobot dari 16-bit (`FP16`/`BF16`) ke `FP8` (8-bit) atau `INT4` (4-bit) memangkas ukuran VRAM hingga **2x–4x** dan meningkatkan kecepatan baca memori secara proporsional.

### A. Format Numerik Utama
- **BF16 (Brain Float 16):** 1 sign, 8 exponent, 7 mantissa. Rentang dinamis sama dengan FP32, standar emas pelatihan & baseline inferensi.
- **FP8 (`E4M3` / `E5M2`):** Didukung secara native oleh Tensor Core GPU modern (NVIDIA Hopper/Ada/Blackwell, AMD MI300X). Menjaga akurasi nyaris identik dengan BF16 sekaligus memberi percepatan **compute (2x FLOPs)** dan **memory (2x bandwidth)**.
- **INT4 / W4A16 (Weight-only 4-bit, Activation 16-bit):** Bobot dikompresi 4-bit di VRAM dan di-*dequantize* secara *on-the-fly* ke FP16 di SRAM saat perkalian. Sangat efektif untuk *small-batch decode* (memory-bound), tetapi tidak mempercepat *prefill* yang *compute-bound*.

### B. PTQ vs QAT & Metode Populer
- **PTQ (Post-Training Quantization):** Mengkuantisasi model yang sudah terlatih menggunakan set kalibrasi kecil (mis. 128–512 sampel). Cepat dan murah, standar di produksi.
  - **GPTQ:** Menggunakan informasi *second-order* (Hessian) untuk meminimalkan error rekonstruksi per lapisan.
  - **AWQ (Activation-Aware Weight Quantization):** Mengamati bahwa ~1% bobot (*salient weights*) yang berpasangan dengan aktivasi bernilai besar sangat krusial. AWQ melindungi bobot penting tersebut lewat *per-channel scaling* sebelum membulatkan ke 4-bit—sering lebih cepat dan lebih tahan banting dibanding GPTQ pada data di luar domain kalibrasi.
  - **GGUF / llama.cpp (`Q4_K_M`, `Q5_K_M`, `Q8_0`):** Format *mixed-precision* populer untuk inferensi CPU, Apple Silicon, dan *hybrid CPU+GPU offloading*.
- **QAT (Quantization-Aware Training):** Mensimulasikan efek pembulatan selama pelatihan/fine-tuning. Diperlukan jika *drop* akurasi PTQ pada model kecil (1B–3B) atau presisi sangat rendah (`INT4`/`FP4` W4A4) terlalu besar.

| Teknik | Kompresi VRAM | Mempercepat Prefill? | Mempercepat Decode? | Risiko Degradasi Kualitas |
| :--- | :--- | :--- | :--- | :--- |
| **FP8 (W8A8)** | 2x | Ya (Tensor Core FP8) | Ya | Sangat rendah (<0.3% di mayoritas task) |
| **SmoothQuant / INT8 (W8A8)** | 2x | Ya (Tensor Core INT8) | Ya | Rendah (sensitif terhadap *activation outliers*) |
| **AWQ / GPTQ (W4A16)** | ~3.5–4x | Tidak (kadang sedikit lebih lambat di batch besar) | **Ya (2x–3x di batch kecil)** | Rendah–Sedang (wajib eval pada coding & reasoning) |

---

## 2. Pruning & Structured Sparsity

- **Unstructured Pruning:** Mengubah bobot kecil menjadi nol secara acak. Jarang mempercepat GPU karena matriks tetap harus disimpan/dibaca dengan indeks sparse yang kompleks.
- **Structured Pruning / Depth & Width Pruning:** Menghapus *attention heads*, *FFN neurons*, atau seluruh *layer* secara terstruktur (mis. NVIDIA Minitron), lalu dilakukan *distillation* ringan. Ini benar-benar mengurangi FLOPs dan memori di GPU standar.
- **2:4 Semi-Structured Sparsity:** Dari setiap 4 elemen berurutan, tepat 2 bernilai nol. Didukung hardware Tensor Core Ampere/Hopper untuk percepatan hingga ~1.5–2x pada matriks padat.

---

## 3. Speculative Decoding: Memecah Batas 1 Token per Step

Mengingat pada *decode* membaca bobot 70B dari HBM untuk 1 token memakan waktu hampir sama dengan memverifikasi **5 token sekaligus**, **Speculative Decoding** memanfaatkan fakta tersebut:

1. **Draft Step:** Sebuah **Draft Model** yang sangat kecil dan cepat (mis. model 0.5B/1B dari keluarga yang sama, atau *draft head* ringan) menebak $\gamma$ token ke depan secara berurutan (mis. $\gamma = 5$ token).
2. **Verify Step:** **Target Model** (model besar 70B) menjalankan **1 kali forward pass paralel** untuk mengevaluasi seluruh $\gamma$ token tebakan tersebut sekaligus (mirip *mini-prefill*).
3. **Rejection Sampling:** Token yang probabilitasnya diterima secara matematis tetap dipertahankan; pada token pertama yang ditolak, sistem mengambil sampel ulang dari distribusi koreksi target model, lalu membuang sisa tebakan setelahnya.

```mermaid
sequenceDiagram
    participant Draft as Draft Model (Kecil & Cepat)
    participant Target as Target Model (70B, Akurat)
    Draft->>Target: Usulkan 5 token kandidat [t1, t2, t3, t4, t5]
    Note over Target: 1x Forward Pass paralel untuk verifikasi ke-5 token
    Target-->>Draft: t1 OK, t2 OK, t3 OK, t4 DITOLAK -> koreksi t4*
    Note over Target: Hasil 1 iterasi = 4 token valid (t1, t2, t3, t4*)!
```

### Varian Modern Tanpa Draft Model Terpisah
- **Medusa / EAGLE / MTP (Multi-Token Prediction):** Menambahkan *lightweight prediction heads* langsung di atas *hidden state* akhir model target. Tidak perlu mengelola dua model atau dua *tokenizer* terpisah, dan **EAGLE-2/3** sering mencapai percepatan **2.5x–3.5x** pada tugas *coding* dan *structured generation* yang mudah ditebak.

> **Penting:** Speculative Decoding adalah **lossless acceleration**—secara matematis distribusi probabilitas outputnya **100% identik** dengan Target Model asli! Namun efektivitasnya turun pada *batch size* sangat besar (karena *verify step* mulai bersaing memperebutkan FLOPs) atau teks yang sangat acak/kreatif (*acceptance rate* rendah).

---

## 4. Simulasi Acceptance Rate & Speedup Speculative Decoding (TypeScript)

```ts
function estimateSpeculativeSpeedup(
  gamma: number,              // jumlah token draft per siklus
  acceptanceRate: number,     // probabilitas rata-rata tiap token draft diterima (0..1)
  draftCostRatio: number,     // biaya 1 langkah draft relatif terhadap 1 langkah target (mis. 0.05)
): { expectedTokensPerCycle: number; netSpeedup: number } {
  // Ekspektasi jumlah token diterima (distribusi geometrik terpotong + 1 bonus/koreksi token)
  let expectedAccepted = 0;
  for (let i = 1; i <= gamma; i++) {
    expectedAccepted += Math.pow(acceptanceRate, i);
  }
  const expectedTokensPerCycle = expectedAccepted + 1;

  // Biaya 1 siklus = (gamma * biaya_draft) + 1 biaya_verifikasi_target
  const cycleCostInTargetSteps = gamma * draftCostRatio + 1;
  const netSpeedup = expectedTokensPerCycle / cycleCostInTargetSteps;

  return {
    expectedTokensPerCycle: Number(expectedTokensPerCycle.toFixed(2)),
    netSpeedup: Number(netSpeedup.toFixed(2)),
  };
}

// Contoh: gamma=5, acceptance=0.75 (coding/JSON), draft sangat ringan (5% biaya target)
console.log(estimateSpeculativeSpeedup(5, 0.75, 0.05)); // ~2.83x speedup
// Contoh: acceptance turun ke 0.35 (teks sangat acak)
console.log(estimateSpeculativeSpeedup(5, 0.35, 0.05)); // ~1.22x speedup
```
