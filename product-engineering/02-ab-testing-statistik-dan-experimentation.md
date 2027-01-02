---
type: Learning Lesson
title: "02 — A/B Testing, Statistik & Jebakan Eksperimen"
description: Memahami dasar statistik A/B testing untuk software engineer—perumusan hipotesis, statistical power & sample size, guardrail metrics, Sample Ratio Mismatch (SRM), dan bahaya peeking problem.
tags:
  - product-engineering
  - ab-testing
  - statistics
status: active
generated:
  by: process:expansion-v2
  at: 2027-01-02T10:20:00+07:00
---

# 02 — A/B Testing, Statistik & Jebakan Eksperimen

Meluncurkan varian baru lalu melihat metrik naik 3% keesokan harinya bukan bukti bahwa varian tersebut berhasil—bisa jadi itu murni *noise* statistik atau efek hari kerja vs akhir pekan.

---

## 1. Anatomi Eksperimen yang Valid

- **Primary Metric (OEC — Overall Evaluation Criterion):** 1 metrik utama yang ingin digerakkan (mis. *Checkout Conversion Rate*).
- **Guardrail Metrics:** Metrik yang **tidak boleh memburuk** (mis. *P95 Latency*, *Error Rate*, *Unsubscribe Rate*). Jika konversi naik 2% tetapi *crash rate* naik 3x, eksperimen harus dibatalkan.
- **Sample Size & Durasi Tetap:** Hitung kebutuhan sampel sebelum eksperimen berjalan (umumnya $\alpha = 0.05$, *statistical power* $1-\beta = 0.80$) dan jalankan minimal **1–2 minggu penuh** untuk menangkap siklus harian/mingguan.

---

## 2. Tiga Jebakan Mematikan

1. **Peeking Problem (Menghentikan Eksperimen Terlalu Cepat):** Mengecek *p-value* setiap hari dan langsung men-ship begitu `p < 0.05` membuat tingkat *false positive* melonjak dari 5% menjadi 25–30%!
2. **Sample Ratio Mismatch (SRM):** Anda mengonfigurasi split 50:50, tetapi data menunjukkan 51.500 user di A dan 48.500 user di B. Ini menandakan **bug instrumentasi** (mis. varian B lebih sering *crash* sebelum mengirim *telemetry event*!). Jangan pernah percaya hasil eksperimen yang mengalami SRM.
3. **Novelty Effect:** Pengguna mengklik tombol baru hanya karena penasaran di minggu pertama, lalu kembali ke kebiasaan lama di minggu ketiga.
