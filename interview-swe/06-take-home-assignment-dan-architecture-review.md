---
type: Learning Lesson
title: "06 — Take-Home Assignment & Architecture / Post-Mortem Review"
description: Panduan mengeksekusi take-home coding assignment secara pragmatis dan simulasi sesi architecture review serta post-mortem incident di wawancara level Mid hingga Staff.
tags:
  - interview-swe
  - architecture-review
  - post-mortem
status: active
generated:
  by: process:expansion-v2
  at: 2027-01-02T10:15:00+07:00
---

# 06 — Take-Home Assignment & Architecture / Post-Mortem Review

Banyak perusahaan modern mengganti sebagian *live coding* dengan **Take-Home Assignment** (proyek mini 4–8 jam) atau **Architecture / Incident Post-Mortem Review** untuk menilai bagaimana Anda bekerja di kondisi nyata.

---

## 1. Strategi Take-Home Assignment yang Menonjol

Reviewer biasanya hanya punya **15–20 menit** untuk menilai repositori Anda. Buat kesan pertama langsung jelas:
1. **README yang Kuat:** Cantumkan cara menjalankan dalam 1–2 perintah (`docker compose up` / `npm test`), arsitektur singkat, dan bagian **"Trade-Off & Yang Sengaja Tidak Dikerjakan"** (mis. *"Saya memakai SQLite + in-memory queue agar mudah dijalankan lokal; di produksi ini akan diganti PostgreSQL + SQS"*).
2. **Quality Gates Minimal:** Sertakan *unit + integration test* pada jalur kritis (termasuk *edge case* & *idempotency*), *lint/typecheck* bersih, dan *structured error handling*.
3. **Commit History yang Rapi:** Hindari 1 commit raksasa `"final"`. Bagi menjadi 3–5 commit logis (setup, core domain, tests, docs).

---

## 2. Sesi Post-Mortem / Incident Review Simulation

Dalam wawancara *reliability* atau *architecture review*, pewawancara sering memberi skenario insiden (*"Latensi P99 tiba-tiba melonjak 10x setelah rilis jam 14:00, apa yang Anda cek?"*). Gunakan struktur **TRIAGE → MITIGATE → ROOT CAUSE → PREVENT**:
- **Triage (5 menit pertama):** Cek sinyal *Golden Signals* (Traffic, Errors, Latency, Saturation) dan korelasikan dengan *deploy/config change* terbaru.
- **Mitigate First (Hentikan Pendarahan):** Rollback atau *feature-flag off* lebih penting daripada menebak *root cause* saat pengguna sedang terdampak.
- **Root Cause (5 Whys):** Bedakan *trigger* (mis. lonjakan trafik) dengan *systemic cause* (mis. *connection pool exhaustion* karena tidak ada *timeout* pada panggilan eksternal).
- **Prevent (Action Items):** Hindari janji kosong seperti *"lebih hati-hati saat review"*. Ajukan pagar teknis (*guardrails*): CI check, *automated canary rollback*, atau *circuit breaker*.
