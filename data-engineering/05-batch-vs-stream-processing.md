---
type: Learning Lesson
title: 05 — Batch vs Stream Processing
description: Kapan data cukup diproses sekali sehari dalam kelompok besar (Batch), dan kapan harus diproses seketika saat event datang (Stream)? Di dunia Stream Processing, tantangan terbesarnya bukan kecepatan, melainkan waktu dan d
tags:
  - data-engineering
status: active
generated:
  by: process:okf-bootstrap
  at: 2026-12-23T23:53:00+07:00
---

# 05 — Batch vs Stream Processing

Kapan data cukup diproses sekali sehari dalam kelompok besar (*Batch*), dan kapan harus diproses seketika saat event datang (*Stream*)? Di dunia *Stream Processing*, tantangan terbesarnya bukan kecepatan, melainkan **waktu dan data yang datang terlambat**.

---

## 1. Teori & Cara Kerja

| Aspek | Batch Processing | Stream Processing |
| :--- | :--- | :--- |
| **Input** | Dataset terbatas (*bounded* — punya awal & akhir, mis. data kemarin) | Aliran tak terbatas (*unbounded* — terus mengalir 24/7) |
| **Latensi** | Menit hingga jam | Milidetik hingga detik |
| **Contoh Engine** | Apache Spark (batch), DuckDB, dbt/SQL | Apache Flink, Kafka Streams, Spark Structured Streaming |

### Konsep Kunci Stream Processing: *Event Time, Windowing & Watermark*
1. **Event Time vs Processing Time:**
   - *Event Time:* Waktu kejadian nyata di HP user (mis. `10:00:05`).
   - *Processing Time:* Waktu server menerima event (mis. `10:12:00` karena user sempat masuk terowongan tanpa sinyal).
   - Untuk metrik bisnis yang akurat, agregasi **wajib memakai Event Time**.
2. **Windowing:** Memecah aliran tak terbatas menjadi potongan waktu:
   - *Tumbling Window:* Tetap, tidak tumpang tindih (mis. tiap 5 menit: `[10:00-10:05)`, `[10:05-10:10)`).
   - *Sliding Window:* Bergeser dan tumpang tindih (mis. window 5 menit dievaluasi tiap 1 menit).
   - *Session Window:* Mengelompokkan aktivitas berdasarkan jeda diam (*inactivity gap*, mis. sesi user berakhir setelah 30 menit tanpa klik).
3. **Watermark:** Penanda batas kesabaran sistem—*"Saya asumsikan hampir semua event sebelum pukul `10:05` sudah tiba, jadi window `[10:00-10:05)` boleh ditutup dan hasilnya dikeluarkan."* Data yang datang setelah watermark disebut **Late Data** (dapat diabaikan, diperbarui lewat *allowed lateness*, atau dikirim ke *Dead-Letter / Side Output*).

---

## 2. Contoh Sederhana: Simulasi *Tumbling Window + Watermark*

### Pseudocode

```text
windowSize = 60 seconds
allowedLateness = 10 seconds
maxEventTimeSeen = 0
buckets = map of windowStart -> count

function onEvent(event):
    maxEventTimeSeen = max(maxEventTimeSeen, event.eventTime)
    watermark = maxEventTimeSeen - allowedLateness

    winStart = floor(event.eventTime / windowSize) * windowSize
    winEnd = winStart + windowSize

    if winEnd <= watermark:
        sendToLateDataLog(event) // terlalu terlambat, window sudah ditutup
    else:
        buckets[winStart] += 1
```

---

## 3. Studi Kasus Nyata: *Deteksi Fraud Real-Time vs Rekonsiliasi Keuangan*

1. **Deteksi Fraud Kartu (Stream):** Jika 1 kartu dipakai di Jakarta lalu 2 menit kemudian dipakai di Surabaya, sistem harus memblokir transaksi ke-2 dalam `< 200 ms` menggunakan *Stream Processing* (*Sliding/Session Window* di Flink/Kafka Streams).
2. **Laporan Keuangan Akhir Bulan (Batch):** Membutuhkan akurasi 100% termasuk seluruh data yang terlambat masuk dari mitra pembayaran. *Batch Processing* harian/bulanan jauh lebih sederhana, murah, dan mudah diaudit ulang (*reproducible*).

---

## 4. Cek Pemahaman

1. Mengapa menghitung jumlah transaksi per jam menggunakan **Processing Time** bisa menghasilkan grafik lonjakan palsu saat koneksi seluler user sempat terputus?
2. Apa perbedaan antara **Tumbling Window** dan **Sliding Window**?
3. Apa fungsi **Watermark** dalam *Stream Processing*, dan apa *trade-off* jika batas *allowed lateness* dibuat terlalu lama (mis. 6 jam)?
