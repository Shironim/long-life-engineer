---
type: Learning Lesson
title: "03 — Product Telemetry, Funnel & Retention Metrics"
description: Merancang skema event telemetry yang konsisten dan aman dari PII, menganalisis funnel drop-off, serta mengukur kesehatan produk lewat cohort retention.
tags:
  - product-engineering
  - telemetry
  - analytics
status: active
generated:
  by: process:expansion-v2
  at: 2027-01-02T10:20:00+07:00
---

# 03 — Product Telemetry, Funnel & Retention Metrics

Tanpa *telemetry* yang rapi, tim produk dan engineering berdebat berdasarkan opini (*HiPPO — Highest Paid Person's Opinion*), bukan fakta perilaku pengguna.

---

## 1. Desain Event Schema yang Disiplin

- **Konvensi Penamaan `Object + Past-Tense Verb`:** Gunakan `checkout_started`, `payment_submitted`, `order_completed`—hindari nama campur aduk seperti `clickBtn1` dan `SubmitOrder`.
- **Event ID untuk Deduplikasi:** Jaringan mobile sering me-retry request analitik; sertakan `event_id` (UUID) agar pipeline data (*warehouse*) bisa melakukan deduplikasi.
- **Zero PII di Event Properties:** Jangan pernah mengirim email, nomor telepon, atau alamat mentah ke event tracking pihak ketiga—gunakan `user_id` internal yang terpseudonimisasi.

---

## 2. Funnel & Cohort Retention

- **Funnel Analysis:** Mengukur konversi berurutan (mis. `product_viewed` 100% → `added_to_cart` 25% → `checkout_started` 12% → `order_completed` 8%). Penurunan tajam antar langkah menunjukkan tempat paling berdampak untuk diinvestigasi (*engineering bug* vs *UX friction*).
- **Cohort Retention (D1, D7, D30):** Mengelompokkan pengguna berdasarkan minggu/hari pendaftaran lalu melacak persentase yang kembali aktif. Kurva retensi yang mendatar (*flattens out*) menandakan *product-market fit*; kurva yang terus turun menuju 0% berarti akuisisi pengguna baru hanya mengisi ember bocor.
