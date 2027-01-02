---
type: Learning Lesson
title: "06 — Inference Kernels, CUDA Graphs & FlashAttention"
description: Memahami bagaimana optimasi level kernel (FlashAttention IO-aware tiling, kernel fusion, CUDA Graphs untuk memangkas CPU launch overhead, serta Triton dan torch.compile) menghilangkan GPU idle gaps di produksi.
tags:
  - inference-engineering
  - cuda-graphs
  - flash-attention
status: active
generated:
  by: process:expansion-v2
  at: 2027-01-02T09:58:00+07:00
---

# 06 — Inference Kernels, CUDA Graphs & FlashAttention

Meskipun model sudah dikuantisasi dan dijalankan dengan *continuous batching*, sering kali profil GPU (via NVIDIA Nsight Systems) menunjukkan **celah kosong (*idle gaps*) hingga 30–50%** di antara operasi GPU. Penyebabnya bukan GPU lambat, melainkan **CPU launch overhead** dan **HBM round-trips** yang berulang. Di sinilah *kernel optimization* berperan.

---

## 1. FlashAttention: IO-Aware Exact Attention

Pada implementasi attention standar:
1. Hitung $S = QK^T$ → tulis matriks ukuran $N \times N$ ke **HBM**.
2. Baca $S$ dari HBM → hitung $P = \text{softmax}(S)$ → tulis $P$ ($N \times N$) ke **HBM**.
3. Baca $P$ dan $V$ dari HBM → hitung $O = PV$ → tulis $O$ ke **HBM**.

Masalahnya: matriks $N \times N$ memakan memori $O(N^2)$ di HBM (untuk $N = 32\text{K}$, $32\text{K}^2 \times 2\text{B} \approx 2\text{ GB}$ per head!) dan menghabiskan bandwidth HBM untuk bolak-balik membaca/menulis matriks antara (*intermediate*).

### Cara Kerja FlashAttention (2 & 3)
FlashAttention adalah algoritma **exact attention** (bukan aproksimasi!) yang dirancang **IO-aware**:
- Memecah $Q, K, V$ menjadi **tiles (blok kecil)** yang muat di **on-chip SRAM** (L1/Shared Memory).
- Menggunakan **Online Softmax** untuk menghitung normalisasi softmax secara inkremental per *tile* di dalam SRAM tanpa pernah mewujudkan (*materialize*) matriks $N \times N$ ke HBM.
- **Hasil:** Kompleksitas memori turun dari $O(N^2)$ menjadi **$O(N)$** dan kecepatan *prefill* naik **2x–4x**!
- **FlashDecoding / FlashInfer:** Varian khusus untuk fase *decode* ($N_q = 1$, $N_{kv}$ sangat panjang) yang memparalelkan reduksi sepanjang dimensi *sequence length* agar SM GPU tidak menganggur saat *batch size* kecil.

---

## 2. Kernel Fusion (Menghilangkan Memory Round-Trips)

Setiap kali *framework* seperti PyTorch menjalankan operasi terpisah secara berurutan—misalnya `RMSNorm` → `Linear` → `SiLU` → `Multiply` (SwiGLU)—GPU harus membaca dari HBM, menghitung, lalu menulis kembali ke HBM untuk **masing-masing operasi**.

**Kernel Fusion** menggabungkan beberapa operasi *element-wise* atau *reduction* menjadi **satu kernel GPU tunggal**:
- Data dibaca sekali dari HBM ke register/SRAM, seluruh operasi dilakukan di register, dan hanya hasil akhir yang ditulis kembali ke HBM.
- Alat modern seperti **OpenAI Triton** atau `torch.compile(mode="reduce-overhead")` secara otomatis melakukan *fusion* tanpa harus menulis kode CUDA C++ secara manual untuk setiap lapisan.

---

## 3. CUDA Graphs: Menghilangkan CPU Launch Overhead

Pada fase *decode* dengan model kecil/sedang (mis. 7B–8B FP8) dan *batch size* kecil, waktu eksekusi satu kernel di GPU mungkin hanya **5–10 mikrodetik ($\mu\text{s}$)**, sedangkan waktu CPU Python/PyTorch untuk mempersiapkan dan meluncurkan kernel ke antrean CUDA memakan **15–30 $\mu\text{s}$**!

Akibatnya: **GPU selesai bekerja lebih cepat daripada CPU sempat mengirim pekerjaan berikutnya** (*CPU-bound GPU starvation*).

```mermaid
gantt
    title Perbandingan Timeline Tanpa vs Dengan CUDA Graph (Decode Step)
    dateFormat X
    axisFormat %s us

    section Tanpa CUDA Graph
    CPU Launch K1     :a1, 0, 20
    GPU K1            :b1, 20, 28
    CPU Launch K2     :a2, 20, 40
    GPU K2 (Idle Gap) :b2, 40, 48
    CPU Launch K3     :a3, 40, 60
    GPU K3 (Idle Gap) :b3, 60, 68

    section Dengan CUDA Graph
    CPU Launch Graph  :c1, 0, 15
    GPU K1+K2+K3 (Back-to-Back) :d1, 15, 39
```

### Cara Kerja CUDA Graphs
1. **Capture Phase (Warmup):** Saat server *startup*, engine merekam seluruh urutan ratusan kernel dalam 1 iterasi *decode* menjadi satu graf statis untuk beberapa ukuran *batch* standar (mis. `batch_size = 1, 2, 4, 8, 16, 32, 64`).
2. **Replay Phase (Runtime):** Di produksi, CPU hanya memanggil **1 instruksi `cudaGraphLaunch()`**. Seluruh ratusan kernel langsung dieksekusi GPU secara beruntun tanpa intervensi CPU di tengah jalan.

> **Trade-off CUDA Graphs:**
> - **Bentuk Tensor Harus Statis:** *Input batch* harus di-*pad* ke ukuran graf terdekat yang sudah di-*capture* (mis. 19 *request* di-*pad* ke graf `batch=24`).
> - **Konsumsi Memori Tambahan:** Setiap ukuran graf menyimpan alokasi *buffer* statis dan *activation memory* tersendiri di VRAM (~1–3 GB ekstra di server vLLM/SGLang).
> - **Prefill Jarang Memakai CUDA Graph:** Karena fase *prefill* sudah *compute-bound* (kernel berlangsung milidetik, jauh lebih lama dari *launch overhead* mikrodetik) dan panjang *sequence* sangat bervariasi.

---

## 4. Checklist Profiling Kernel di Produksi

- [ ] Ambil *trace* dengan **Nsight Systems (`nsys`)** selama beban *decode* puncak: jika terlihat banyak celah putih antar blok biru di baris CUDA HW, aktifkan **CUDA Graphs** (`--enforce-eager` hanya untuk debugging!).
- [ ] Pastikan *backend* attention menggunakan **FlashAttention-2/3** atau **FlashInfer** yang mendukung GQA/MLA dan *paged KV-cache*.
- [ ] Hindari *dynamic Python control flow* atau `.item()` / `torch.cuda.synchronize()` di tengah *decode loop* karena memaksa CPU menunggu GPU dan membatalkan *asynchronous pipelining*.
