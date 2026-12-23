---
type: Prompt Guide
title: 01. Discovery, Riset & Strategi
description: "Prompt konkret untuk 4 skill manual pada tahap eksplorasi keputusan, penemuan produk, riset primer, dan eskalasi performa. Rujukan istilah: 13. AI & Agent Engineering, 14. Kolaborasi, Git & Produk, dan 15. Algoritma & St"
tags:
  - prompt-library
status: active
generated:
  by: process:okf-bootstrap
  at: 2026-12-23T23:53:00+07:00
---

# 01. Discovery, Riset & Strategi

Prompt konkret untuk 4 skill manual pada tahap eksplorasi keputusan, penemuan produk, riset primer, dan eskalasi performa. Rujukan istilah: [13. AI & Agent Engineering](../glossary/13-ai-dan-agent-engineering.md), [14. Kolaborasi, Git & Produk](../glossary/14-kolaborasi-git-dan-produk.md), dan [15. Algoritma & Struktur Data](../glossary/15-algoritma-dan-struktur-data.md).

---

## 1. Memecah Keputusan Arsitektur Satu Arah (`first-principles`)

**Kapan dipakai:** Saat tim terjebak debat antara memecah aplikasi menjadi microservices atau tetap bertahan di modular monolith sebelum trafik terbukti membutuhkan distribusi.

```text
/first-principles Haruskah kami memecah modul billing, inventory, dan service_tickets dari modular monolith Go + PostgreSQL 17 menjadi 3 microservices terpisah sekarang?
Konteks fakta saat ini: tim berjumlah 2 backend engineer, produksi berjalan di 1 VPS (2 vCPU, 8 GB RAM), puncak trafik 45 RPS pada jam kerja, jumlah baris aktif tabel invoices 180.000 baris, dan p95 endpoint pembayaran saat ini 190 ms. Masalah yang dikeluhkan tim hanya konflik merge mingguan di folder internal/handlers dan durasi build test 42 detik.
Pisahkan secara tegas fact (yang terverifikasi dari codebase dan angka di atas) vs assumption (kebiasaan skala besar yang belum terbukti terjadi di sistem kami).
Runtuhkan asumsi yang paling mahal, bangun 3 alternatif minimal viable design hanya dari fakta tersebut, dan rancang 1 falsifiable test termurah yang bisa dijalankan dalam 1 hari sebelum kami berkomitmen ke keputusan satu arah.
```

---

## 2. Stress-Test Ide Fitur & Pangkas Scope (`product-owner-thinking`)

**Kapan dipakai:** Sebelum merancang skema atau menulis kode untuk fitur baru yang berpotensi membengkak (scope creep) di aplikasi kasir/servis bengkel.

```text
/product-owner-thinking (strictly read-only, jangan ubah kode).
Evaluasi ide fitur "Portal Tracking Servis & Persetujuan Biaya Tambahan via WhatsApp" untuk pemilik kendaraan dan admin bengkel pada codebase ini.
Alur yang dibayangkan: admin mengirim tautan unik tanpa login ke pelanggan, pelanggan melihat progres pengerjaan, menyetujui atau menolak biaya tambahan sparepart, lalu sistem memperbarui total tagihan tiket.
Fokus pada:
- UX friction & potensi kebingungan pengguna nyata (misal pelanggan membuka tautan dari ponsel lama, atau admin dan pelanggan mengubah tiket bersamaan).
- Scope cutting: bedakan MVP bernilai bisnis tinggi (cukup status baca + persetujuan biaya tambahan dengan jejak waktu) vs over-engineering (chat real-time, unggah video HD, sistem loyalitas poin).
- North Star metric (waktu rata-rata persetujuan biaya tambahan & penurunan tiket menggantung >24 jam) dan guardrail metric (persentase sengketa tagihan saat pengambilan unit & error rate tautan publik).
Berhenti pada Pause Gate Stage 1 sebelum menyusun read-only product brief final.
```

---

## 3. Riset Perbandingan Teknis Multi-Sudut (`deep-research`)

**Kapan dipakai:** Sebelum memilih komponen infrastruktur atau datastore yang sulit diganti setelah produksi berjalan.

```text
/deep-research Bandingkan PostgreSQL 17 (tabel job + SELECT ... FOR UPDATE SKIP LOCKED) vs Redis 7 (Streams / Asynq) vs NATS JetStream sebagai antrean tugas asinkron untuk mengirim webhook pembayaran, membuat invoice PDF, dan sinkronisasi notifikasi WhatsApp.
Skala target: rata-rata 20 job/detik, puncak 300 job/detik saat jam promo, SLA pengiriman ulang maksimal 5 menit, dan dijalankan di satu VPS 2 vCPU / 8 GB RAM yang sudah menjalankan PostgreSQL 17 dan Redis 7.
Gunakan sumber primer (dokumentasi resmi PostgreSQL, Redis, NATS, release notes terbaru, dan benchmark terbuka yang menyertakan metodologi).
Pecah ke dalam sub-question decomposition:
1. Jaminan delivery guarantees (at-least-once, deduplikasi, DLQ, dan transactional outbox tanpa dual-write).
2. Overhead memori/CPU dan batas throughput pada 2 vCPU / 8 GB RAM.
3. Kompleksitas operasional backup/PITR, monitoring lag antrean, dan pemulihan saat crash.
4. Risiko vendor lock-in dan jalur migrasi bila trafik naik 20x.
Tandai secara eksplisit klaim atau hasil benchmark yang masih saling bertentangan di bagian Unresolved Conflicts.
```

---

## 4. Eskalasi Performa & Analisis Big-O Skala Besar (`10x-ambition`)

**Kapan dipakai:** Saat endpoint laporan atau rekonsiliasi stok mulai melambat drastis seiring pertumbuhan data ratusan ribu hingga jutaan baris.

```text
/10x-ambition scalability dan performance pada endpoint GET /api/v1/reports/stock-mutation dan fungsi kalkulasi rekonsiliasi saldo harian di paket internal/report.
Target skala: 1.000.000 baris mutasi stok aktif, 120 tenant konkuren, target latensi p95 di bawah 250 ms dan alokasi memori per request di bawah 16 MB.
Diagnosa bottleneck dengan analisis Big-O waktu dan ruang serta pola I/O (periksa nested loop pencocokan SKU, alokasi slice tanpa kapasitas awal, N+1 query ke tabel products, dan sequential scan).
Pisahkan secara jujur perbaikan algoritmik (misal penggantian lookup O(n²) ke hash map O(n) atau agregasi window function SQL) dari batas bawah matematis dan I/O (lower bound Ω(n) saat membaca baris rentang tanggal).
Buktikan peningkatan menggunakan empirical benchmark baseline vs after yang dapat direproduksi dengan dataset sintetis 500.000 baris, dan laporkan angka waktu, alokasi memori, serta buffer hits dari EXPLAIN (ANALYZE, BUFFERS).
```
