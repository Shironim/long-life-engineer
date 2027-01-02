---
type: Learning Lesson
title: "11 — Studi Kasus: LLM Inference Platform (ChatGPT-Scale Streaming)"
description: Bedah arsitektur end-to-end platform inferensi LLM skala jutaan pengguna—SSE token streaming, KV-cache-aware gateway routing, disaggregated prefill-decode, per-token rate limiting, serta proteksi safety & observability.
tags:
  - study-case
  - inference-engineering
  - ai-agent-engineering
status: active
generated:
  by: process:expansion-v2
  at: 2027-01-02T10:10:00+07:00
---

# 11 — Studi Kasus: LLM Inference Platform (ChatGPT-Scale Streaming)

Menggabungkan materi [AI & Agent Engineering](../ai-agent-engineering/README.md) dan [Inference Engineering](../inference-engineering/README.md), bagaimana merancang platform *chat & API LLM* yang melayani jutaan pengguna dengan latensi *Time to First Token* (TTFT) < 400 ms dan *streaming* stabil tanpa membuang biaya GPU?

---

## 1. Arsitektur End-to-End

```mermaid
flowchart TB
    Client["Web / Mobile / SDK Client"] -->|"HTTPS + SSE"| Edge["API Gateway<br/>(Auth, Token Rate Limit, Guardrail Input)"]
    Edge --> Router["KV-Cache-Aware Router<br/>(Consistent Hash Prefix + Queue Depth)"]
    Router --> Prefill["Prefill GPU Pool<br/>(Compute-Bound, Chunked Prefill)"]
    Prefill -->|"KV-Cache via RDMA/InfiniBand"| Decode["Decode GPU Pool<br/>(Bandwidth-Bound, Continuous Batching + Speculative)"]
    Decode -->|"Token Stream"| Edge
    Router -.->|"Async Trace & Token Accounting"| Obs["OpenTelemetry + Billing Ledger"]
```

---

## 2. Keputusan Desain Kunci

1. **Per-Token Rate Limiting (Bukan Sekadar RPM):** Satu permintaan dengan *prompt* 100K token memakan komputasi setara 1.000 permintaan pendek. Gateway menerapkan **TPM (Tokens Per Minute)** menggunakan estimasi input token di awal (*pre-admission*) lalu merekonsiliasi selisih token aktual setelah *stream* selesai.
2. **KV-Cache-Aware Routing:** Untuk *multi-turn conversation* dan *agentic loop*, *router* menghash 512 token *prefix* pertama untuk mengarahkan permintaan ke *Prefill/Decode replica* yang sudah menyimpan *Radix/Prefix Cache*-nya—memangkas TTFT hingga 60–80%.
3. **Prefill–Decode Disaggregation + Continuous Batching:** Memisahkan GPU *Prefill* dan *Decode* mencegah pengguna yang mengirim PDF 30K token membuat *streaming* pengguna lain macet.
4. **Tiered Model Routing & Graceful Degradation:** Saat beban puncak melebihi kapasitas GPU, *traffic* non-kritis atau klasifikasi dialihkan otomatis ke model lebih kecil (mis. 8B FP8) daripada menjatuhkan seluruh layanan dengan error `503`.
5. **Streaming Backpressure & Client Disconnect:** Jika klien menutup koneksi SSE di tengah jalan, *gateway* wajib langsung mengirim sinyal pembatalan (`abort`) ke *inference engine* agar GPU berhenti men-decode token yang tidak akan pernah dibaca.
