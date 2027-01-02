---
type: Glossary Domain
title: 23. Inference Engineering & GPU Serving
description: Kamus istilah teknis Inference Engineering—arsitektur GPU dan Roofline model, KV-Cache, PagedAttention & Prefix Caching, Continuous Batching & Disaggregated Serving, Quantization & Speculative Decoding, Parallelism, Kernels, serta GPU FinOps.
tags:
  - glossary
  - inference-engineering
status: active
generated:
  by: process:expansion-v2
  at: 2027-01-02T10:35:00+07:00
---

# 23. Inference Engineering & GPU Serving

Istilah-istilah di domain ini membahas **rekayasa sistem untuk melayani model AI/LLM di atas akselerator (GPU)** secara cepat, hemat VRAM, dan ekonomis di skala produksi.

> **Batas Domain:** Fokus pada eksekusi model, *serving engine*, memori GPU, dan *throughput/latency*. Untuk *prompting*, RAG, dan orkestrasi agen di sisi aplikasi, lihat [13. AI & Agent Engineering](13-ai-dan-agent-engineering.md). Untuk konsep OS dan konkurensi umum, lihat [09. OS, Concurrency & Runtime Systems](09-os-concurrency-dan-runtime-systems.md).

---

## A. Hardware GPU & Roofline Model

### Arithmetic Intensity & Ridge Point
- **Inti Konsep:**
  - **Arithmetic Intensity ($I$):** Rasio jumlah operasi komputasi (FLOPs) terhadap jumlah byte memori yang dibaca/ditulis dari HBM (`FLOPs/Byte`).
  - **Ridge Point:** Rasio puncak kemampuan hitung GPU dibagi *bandwidth* HBM-nya. Operasi dengan $I$ di bawah *ridge point* bersifat *memory-bandwidth-bound*; di atasnya bersifat *compute-bound*.
- **Konteks di Dunia Kerja:** *"Decode batch 1 itu arithmetic intensity-nya ~1 FLOP/Byte, jauh di bawah ridge point H100 (~295), jadi Tensor Core-nya menganggur menunggu HBM."*

### HBM (High Bandwidth Memory) vs On-Chip SRAM
- **Inti Konsep:** **HBM** adalah VRAM utama GPU berkapasitas besar (mis. 80 GB) dengan bandwidth ~3 TB/s, sedangkan **SRAM** adalah memori super cepat di dalam tiap *Streaming Multiprocessor* (~20+ TB/s) tetapi berukuran sangat kecil (puluhan MB).
- **Konteks di Dunia Kerja:** *"FlashAttention menjaga matriks attention tetap di on-chip SRAM lewat tiling supaya tidak bolak-balik ke HBM."*

### MFU (Model FLOPs Utilization) & MBU (Model Bandwidth Utilization)
- **Inti Konsep:** **MFU** mengukur persentase kapasitas hitung puncak GPU yang benar-benar terpakai (relevan pada *prefill* & training); **MBU** mengukur persentase *HBM memory bandwidth* puncak yang terpakai (relevan pada *decode*).
- **Konteks di Dunia Kerja:** *"Jangan pakai GPU_UTIL dari nvidia-smi sebagai ukuran efisiensi—ukur MBU untuk fase decode."*

---

## B. Memori KV-Cache & Scheduling

### KV-Cache, GQA, & MLA
- **Inti Konsep:**
  - **KV-Cache:** Penyimpanan vektor *Key* dan *Value* dari token sebelumnya di VRAM agar fase *decode* tidak menghitung ulang seluruh *prompt*.
  - **GQA (Grouped-Query Attention):** Beberapa *Query head* berbagi satu *KV head* untuk memangkas ukuran KV-Cache 4–8x.
  - **MLA (Multi-Head Latent Attention):** Kompresi *low-rank* vektor KV sebelum disimpan ke cache untuk menghemat VRAM pada *context* sangat panjang.
- **Konteks di Dunia Kerja:** *"Pada context 32K dan concurrency 64 user, ukuran KV-Cache bisa lebih besar daripada bobot modelnya sendiri."*

### PagedAttention & RadixAttention (Prefix Caching)
- **Inti Konsep:**
  - **PagedAttention:** Memecah KV-Cache menjadi blok fisik kecil non-kontigu (mirip *virtual memory* OS) untuk menghilangkan fragmentasi VRAM dan mendukung *Copy-on-Write*.
  - **RadixAttention / Automatic Prefix Caching:** Berbagi blok KV yang sudah dihitung antar *request* yang memiliki *prefix* token identik (mis. *system prompt* dan definisi *tools*).
- **Konteks di Dunia Kerja:** *"Pastikan timestamp dinamis tidak ditaruh di baris pertama system prompt supaya prefix cache hit rate tidak jatuh ke 0%."*

### Continuous Batching, Chunked Prefill, & PD Disaggregation
- **Inti Konsep:**
  - **Continuous (Iteration-Level) Batching:** Memasukkan *request* baru langsung ke slot batch di iterasi berikutnya segera setelah ada *request* yang selesai, tanpa menunggu *batch* penuh selesai.
  - **Chunked Prefill:** Memecah *prefill* prompt panjang menjadi potongan kecil dan menggabungkannya dengan iterasi *decode* agar *streaming* pengguna lain tidak macet.
  - **PD Disaggregation:** Memisahkan kolam GPU *Prefill* (*compute-bound*) dan *Decode* (*bandwidth-bound*), lalu mengirim KV-Cache lewat RDMA/InfiniBand.
- **Konteks di Dunia Kerja:** *"P99 ITL kita melonjak setiap ada user kirim PDF panjang—aktifkan chunked prefill atau pisahkan ke pool PD disaggregation."*

### TTFT, TPOT/ITL, & Goodput
- **Inti Konsep:**
  - **TTFT (Time to First Token):** Latensi dari *request* masuk hingga token pertama diterima klien.
  - **TPOT / ITL (Time per Output Token / Inter-Token Latency):** Jeda rata-rata antar token selama fase *decode*.
  - **Goodput:** Jumlah permintaan per detik yang secara bersamaan memenuhi target SLA TTFT dan TPOT.
- **Konteks di Dunia Kerja:** *"Raw throughput naik 2x tidak ada gunanya kalau Goodput turun karena TTFT melewati batas SLA 500 ms."*

---

## C. Quantization, Speculative Decoding & Kernels

### PTQ, QAT, FP8, & AWQ/GPTQ
- **Inti Konsep:**
  - **Quantization:** Menurunkan presisi bobot/aktivasi (mis. BF16 → FP8 atau INT4) untuk menekan VRAM 2–4x dan mempercepat pembacaan HBM.
  - **PTQ (Post-Training Quantization):** Kuantisasi model jadi menggunakan dataset kalibrasi kecil (**AWQ** melindungi 1% *salient weights*; **GPTQ** berbasis Hessian).
  - **QAT (Quantization-Aware Training):** Mensimulasikan pembulatan selama training agar kualitas tetap terjaga pada presisi sangat rendah.
- **Konteks di Dunia Kerja:** *"AWQ W4A16 mempercepat decode batch kecil secara signifikan, sementara FP8 unggul di prefill dan batch besar pada H100."*

### Speculative Decoding (Draft-Target, Medusa, EAGLE)
- **Inti Konsep:** Teknik *lossless acceleration* di mana *draft model* (atau *prediction head* ringan seperti Medusa/EAGLE) menebak beberapa token ke depan, lalu *target model* memverifikasi semuanya dalam **1 kali forward pass paralel** dengan *rejection sampling* sehingga distribusi output tetap 100% identik.
- **Konteks di Dunia Kerja:** *"Untuk workload coding dan JSON terstruktur, speculative decoding EAGLE bisa menaikkan kecepatan decode 2.5x tanpa mengubah kualitas jawaban."*

### FlashAttention & CUDA Graphs
- **Inti Konsep:**
  - **FlashAttention:** Algoritma *exact attention* yang *IO-aware* menggunakan *tiling* di *on-chip SRAM* dan *online softmax*, memangkas jejak memori dari $O(N^2)$ menjadi $O(N)$.
  - **CUDA Graphs:** Merekam urutan kernel satu iterasi *decode* menjadi graf statis saat *startup* lalu menjalankannya dengan satu `cudaGraphLaunch()` untuk menghilangkan *CPU launch overhead*.
- **Konteks di Dunia Kerja:** *"Profil Nsight menunjukkan banyak celah idle di GPU saat batch kecil—pastikan CUDA Graphs aktif dan tidak memakai `--enforce-eager`."*

### Tensor, Pipeline, & Expert Parallelism (MoE)
- **Inti Konsep:**
  - **Tensor Parallelism (TP):** Memecah matriks di dalam setiap *layer* ke beberapa GPU dengan sinkronisasi *All-Reduce* (wajib NVLink).
  - **Pipeline Parallelism (PP):** Memecah model berdasarkan urutan *layer* antar GPU/node dengan transfer *point-to-point*.
  - **Expert Parallelism (EP):** Mendistribusikan *experts* pada model *Mixture-of-Experts (MoE)* lintas GPU dengan komunikasi *All-to-All*.
- **Konteks di Dunia Kerja:** *"Model 8B muat di 1 GPU; pakai Data Parallelism 8 replika daripada TP=8 agar tidak terbebani All-Reduce."*
