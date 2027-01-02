---
type: Learning Track
title: Inference Engineering (High-Throughput & Low-Latency Model Serving)
description: Membedah rekayasa sistem inferensi LLM dan model AI skala produksi—arsitektur GPU & roofline model, KV-cache & PagedAttention, continuous batching & disaggregated serving, quantization & speculative decoding, Tensor/Pipeline/Expert parallelism, kernel FlashAttention & CUDA Graphs, hingga serving engines dan GPU FinOps.
tags:
  - inference-engineering
status: active
generated:
  by: process:expansion-v2
  at: 2027-01-02T09:58:00+07:00
---

# Inference Engineering (High-Throughput & Low-Latency Model Serving)

Jika **AI & Agent Engineering** berfokus pada *apa* yang dikirim ke model dan bagaimana agen mengambil keputusan, **Inference Engineering** berfokus pada **bagaimana menjalankan bobot model miliaran parameter di atas GPU secara cepat, deterministik, dan hemat biaya** di produksi.

Track ini menjembatani kesenjangan antara model ML dan rekayasa sistem *low-level*—memahami mengapa *decode* LLM terhambat oleh *memory bandwidth* HBM, bagaimana *PagedAttention* menghilangkan fragmentasi VRAM, bagaimana *continuous batching* dan *disaggregated serving* menjaga SLA **TTFT** dan **TPOT**, serta bagaimana menekan biaya per 1 juta token hingga 5–10x lipat tanpa merusak akurasi.

> **Prasyarat Arsitektur:** Untuk pemahaman dasar *tokenization*, *self-attention*, dan *KV-cache* dari sisi aplikasi AI, lihat [AI & Agent Engineering](../ai-agent-engineering/README.md). Untuk fondasi memori, *cache locality*, dan *concurrency*, lihat [OS, Concurrency & Testing](../systems-concurrency-testing/README.md).

## Peta Jalur Belajar (*Learning Path*)

| Urutan | Topik | Fokus Utama | Masalah Produksi yang Dipecahkan |
| :--- | :--- | :--- | :--- |
| 01 | [GPU Architecture, Memory Bandwidth & Roofline Model](01-gpu-architecture-memory-bandwidth-dan-roofline.md) | *SMs & Tensor Cores*, *HBM vs SRAM*, *Arithmetic Intensity*, *Prefill vs Decode*, *Roofline* | Mendiagnosis apakah layanan terhambat komputasi (*compute-bound*) atau bandwidth memori (*memory-bound*) |
| 02 | [KV-Cache, PagedAttention & Prefix Caching](02-kv-cache-paged-attention-dan-prefix-caching.md) | *KV-cache math*, *GQA/MLA*, *PagedAttention*, *RadixAttention*, *KV quantization & offload* | Mencegah OOM akibat fragmentasi VRAM dan memangkas latensi *prefill* lewat *prefix reuse* |
| 03 | [Continuous Batching, Scheduling & Disaggregated Serving](03-continuous-batching-scheduling-dan-disaggregated-serving.md) | *Static vs Continuous batching*, *Chunked prefill*, *Prefill–Decode disaggregation*, *TTFT vs TPOT* | Menghilangkan *head-of-line blocking* saat *prompt* panjang mengganggu *decode* pengguna lain |
| 04 | [Quantization, Pruning & Speculative Decoding](04-quantization-pruning-dan-speculative-decoding.md) | *FP16/BF16/FP8/INT4*, *AWQ/GPTQ/GGUF*, *PTQ vs QAT*, *Speculative Decoding*, *Medusa/EAGLE* | Menekan kebutuhan VRAM 2–4x dan mempercepat *decode* 2–3x tanpa mengubah distribusi output |
| 05 | [Parallelism: Tensor, Pipeline, Data & MoE Serving](05-parallelism-tensor-pipeline-expert-dan-moe-serving.md) | *Tensor Parallelism*, *Pipeline Parallelism*, *NVLink vs PCIe*, *All-Reduce*, *Expert Parallelism (MoE)* | Menjalankan model >70B parameter lintas banyak GPU dengan *interconnect overhead* minimal |
| 06 | [Inference Kernels, CUDA Graphs & FlashAttention](06-inference-kernels-cuda-graphs-flash-attention.md) | *FlashAttention tiling*, *Kernel fusion*, *CUDA Graphs*, *CPU launch overhead*, *Triton* | Menghilangkan *GPU idle gaps* akibat *kernel launch overhead* dan *HBM round-trips* berulang |
| 07 | [Serving Engines, Routing, Autoscaling & GPU FinOps](07-serving-engines-routing-autoscaling-dan-gpu-finops.md) | *vLLM / SGLang / TensorRT-LLM*, *KV-cache-aware routing*, *cold-start*, *Cost-per-1M-tokens* | Merancang topologi *multi-node serving*, menekan *cold-start*, dan menjaga utilisasi GPU tetap ekonomis |
| 08 | [Inference Benchmarking, Observability & Evaluation](08-inference-benchmarking-observability-dan-evaluation.md) | *Open-loop vs closed-loop*, *DCGM + engine metrics*, *KL-divergence & golden eval* | Menghindari *benchmark theater*, mendiagnosis saturasi HBM, dan mencegah regresi pasca-quantization |

## Prinsip Utama Track Ini

1. **Prefill dan Decode adalah dua beban kerja berbeda:** *Prefill* bersifat *compute-bound* (butuh FLOPs tinggi); *decode* bersifat *memory-bandwidth-bound* (butuh HBM bandwidth tinggi dan *batching* agresif).
2. **VRAM bukan hanya untuk bobot model:** Pada *context* panjang dan *concurrency* tinggi, **KV-Cache** sering kali jauh lebih besar daripada bobot model itu sendiri.
3. **Ukur metrik per-fase, bukan latensi rata-rata:** Pisahkan **TTFT** (*Time to First Token*), **TPOT/ITL** (*Time per Output Token / Inter-Token Latency*), dan **Goodput** (permintaan/detik yang memenuhi SLA).
4. **Optimasi harus terverifikasi secara empiris:** Setiap teknik *quantization* atau *speculative decoding* wajib diuji terhadap *golden evaluation set* agar penghematan biaya tidak diam-diam menurunkan kualitas.
