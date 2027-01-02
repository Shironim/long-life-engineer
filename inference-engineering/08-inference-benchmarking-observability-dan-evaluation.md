---
type: Learning Lesson
title: "08 — Inference Benchmarking, Observability & Regression Evaluation"
description: Merancang benchmark beban nyata (open-loop vs closed-loop, distribusi panjang prompt/output), memantau metrik GPU DCGM & serving engine (Prometheus/OTel), serta mengaudit regresi akurasi pasca-quantization atau ganti engine.
tags:
  - inference-engineering
  - benchmarking
  - observability
status: active
generated:
  by: process:expansion-v2
  at: 2027-01-02T10:35:00+07:00
---

# 08 — Inference Benchmarking, Observability & Regression Evaluation

Mengoptimalkan server inferensi tanpa *benchmark* yang realistis sering menghasilkan ilusi performa (*benchmark theater*): terlihat kencang pada prompt seragam 100 token, namun langsung tumbang di produksi saat pengguna mengirim dokumen 12K token.

---

## 1. Open-Loop vs Closed-Loop Benchmarking

- **Closed-Loop (Concurrency Tetap, mis. `N = 32` client):** Klien baru mengirim *request* berikutnya hanya setelah *request* sebelumnya selesai. Berguna untuk mengukur *peak throughput*, tetapi **menyembunyikan *queueing delay*** saat terjadi *coordinated omission*.
- **Open-Loop (Arrival Rate Tetap, mis. Poisson $\lambda = 20$ RPS):** *Request* baru tetap datang sesuai jadwal kedatangan meskipun server melambat. Ini adalah **standar wajib** untuk mengukur **P95/P99 TTFT**, **TPOT**, dan **Goodput** di bawah tekanan produksi nyata.
- **Distribusi Panjang Realistis:** Jangan memakai `input_len = 512, output_len = 128` konstan! Gunakan sampel distribusi panjang input/output dari log produksi (atau dataset seperti ShareGPT/BurstGPT) karena variasi panjang memengaruhi *chunked prefill* dan fragmentasi *KV-cache*.

---

## 2. Observability: Dua Lapisan Metrik Wajib

| Lapisan | Metrik Kunci | Sumber | Arti Operasional |
| :--- | :--- | :--- | :--- |
| **Serving Engine** | `ttft_seconds` (P50/P95/P99), `tpot_seconds`, `num_requests_waiting`, `gpu_cache_usage_perc`, `num_preemptions_total`, `prefix_cache_hit_rate` | vLLM / SGLang Prometheus `/metrics` | Mendeteksi antrean menumpuk, tekanan KV-cache, atau *cache miss* routing |
| **GPU Hardware** | `DCGM_FI_DEV_GPU_UTIL`, `DCGM_FI_DEV_FB_USED`, `DCGM_FI_DEV_MEM_COPY_UTIL`, `DCGM_FI_DEV_POWER_USAGE`, `NVLink/PCIe throughput`, `XID Errors` | NVIDIA DCGM Exporter | Membedakan *GPU compute active* vs *HBM memory copy bound* dan mendeteksi *hardware thermal/ECC throttling* |

> **Jebakan `GPU_UTIL`:** Nilai `DCGM_FI_DEV_GPU_UTIL = 100%` hanya berarti ada minimal satu kernel aktif di GPU—tidak berarti *Tensor Cores* bekerja penuh! Pada *decode* batch 1, `GPU_UTIL` bisa 95% padahal *MFU* hanya 2%.

---

## 3. Accuracy Regression Gate Pasca-Optimasi

Setiap kali Anda mengubah presisi (`BF16 -> FP8 -> AWQ INT4`), mengaktifkan *FP8 KV-Cache*, atau mengganti kernel/engine:
1. Jalankan **Perplexity / KL-Divergence Check** sebagai *smoke test* cepat pada teks representatif.
2. Jalankan **Task-Specific Golden Eval** (mis. *tool calling JSON validity*, *SQL generation pass@1*, *reasoning/math*) dengan batas toleransi regresi ketat (mis. drop maksimal `< 1%` dibanding baseline BF16).
3. Verifikasi dengan **Shadow Traffic** di produksi sebelum mengalihkan 100% pengguna.
