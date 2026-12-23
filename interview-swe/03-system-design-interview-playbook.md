---
type: Interview Guide
title: 03 — System Design Interview Playbook
description: Berbeda dengan soal algoritma yang punya keluaran pasti, wawancara System Design bersifat non-deterministik dan terbuka (misalnya "Rancang sistem chat seperti WhatsApp" atau "Rancang sistem pemesanan tiket konser"). Yang
tags:
  - interview-swe
status: active
generated:
  by: process:okf-bootstrap
  at: 2026-12-23T23:53:00+07:00
---

# 03 — System Design Interview Playbook

Berbeda dengan soal algoritma yang punya keluaran pasti, wawancara *System Design* bersifat **non-deterministik dan terbuka** (misalnya *"Rancang sistem chat seperti WhatsApp"* atau *"Rancang sistem pemesanan tiket konser"*). Yang dinilai bukan seberapa banyak nama teknologi canggih yang kamu sebut, melainkan **kemampuan berpikir kritis, mengambil keputusan berbasis konteks, dan menjelaskan *trade-offs***.

---

## 1. Manajemen Waktu 45–60 Menit

Jangan habis waktu menggambar kotak yang terlalu detail di awal atau terlalu lama berhitung kapasitas. Gunakan alokasi waktu berikut sebagai kompas:

```mermaid
flowchart LR
    T1["0-7 Menit\nKlarifikasi & Scope"] --> T2["7-15 Menit\nEstimasi & Kontrak Inti"]
    T2 --> T3["15-30 Menit\nHigh-Level Design"]
    T3 --> T4["30-45+ Menit\nDeep Dive Bottleneck & Trade-offs"]
```

1. **Menit 0–7 (Klarifikasi Kebutuhan):**
   - Tanya siapa penggunanya, berapa skala DAU/RPS, fitur mana yang menjadi prioritas inti (3–4 fitur saja), dan target konsistensi vs latensi.
   - *Kalimat kunci:* *"Agar fokus dalam 45 menit ini, saya mengusulkan kita memprioritaskan alur A, B, dan C dulu, lalu mengasumsikan autentikasi dasar sudah tersedia. Apakah setuju?"*
2. **Menit 7–15 (Estimasi Skala & Model Data/API):**
   - Tentukan pola beban (**Read-heavy vs Write-heavy**), perkiraan RPS normal & puncak, serta pilih database awal beserta alasan ([11-nosql-database-selection.md](../system-design/11-nosql-database-selection.md)) dan endpoint kunci ([10-api-design-rest.md](../system-design/10-api-design-rest.md)).
3. **Menit 15–30 (High-Level Architecture):**
   - Gambar jalur request dari Client → Load Balancer → App Server *Stateless* → Database/Cache/Queue.
   - Telusuri 1 skenario *Write* dan 1 skenario *Read* secara end-to-end agar *interviewer* melihat seluruh komponen benar-benar terhubung.
4. **Menit 30–45+ (Deep Dive & Skenario Kegagalan):**
   - Tanyakan ke *interviewer* area mana yang ingin didalami, atau langsung tunjukkan *bottleneck* utama: *Bagaimana mencegah race condition? Bagaimana jika Redis/DB mati? Bagaimana jika trafik melonjak 10x?*

---

## 2. Jebakan Paling Sering Terjadi (*Pitfalls*)

| Kesalahan Kandidat | Mengapa Mengurangi Nilai | Cara Mengatasinya |
| :--- | :--- | :--- |
| **Buzzword Over-Engineering** (langsung pasang Kafka + Cassandra + Kubernetes di menit ke-5) | Menunjukkan kamu menghafal diagram, bukan merancang sesuai kebutuhan | Mulai dari **1 App + PostgreSQL + Redis**, baru tambah komponen saat estimasi membuktikan butuh |
| **Monolog 20 Menit Tanpa Cek ke Interviewer** | Risiko mendalami bagian yang tidak diminta *interviewer* | Gunakan *check-in* singkat tiap pindah fase: *"Apakah alur ini sudah cukup jelas sebelum saya masuk ke skema database?"* |
| **Hanya Menyebut Pilihan Tanpa *Trade-off*** | Jawaban terlihat dangkal karena setiap keputusan arsitektur punya biaya | Selalu lengkapi: *"Saya memilih X karena [keuntungan], dengan konsekuensi [biaya/risiko] yang kita mitigasi lewat [cara]."* |
| **Mengabaikan Kegagalan Parsial & Keamanan** | Sistem terlihat rapuh untuk produksi nyata | Sertakan *timeout*, *idempotency*, *rate limiting*, dan *authZ* di jalur kritis |

---

## 3. Contoh Tanya-Jawab Interaktif (*Handling Follow-up Questions*)

Saat *interviewer* melempar pertanyaan lanjutan, jangan panik—gunakan struktur **Akar Masalah → Opsi → Keputusan + Trade-off**:

- **Pertanyaan:** *"Bagaimana jika ribuan pengguna menekan tombol Beli untuk 1 barang sisa stok terakhir di detik yang sama?"*
  - **Jawaban Terstruktur:** *"Di sini terjadi race condition read-then-write. Opsi 1 adalah `SELECT ... FOR UPDATE` (aman, tapi antrian lock panjang di DB jika satu SKU sangat panas). Opsi 2 adalah **Atomic Conditional Update** `UPDATE products SET stock = stock - 1 WHERE id = $1 AND stock >= 1`—jauh lebih cepat karena tanpa lock panjang sebelum update. Untuk skala flash sale ekstrem, kita bisa tambah lapisan reservasi atomik di Redis dan `CHECK (stock >= 0)` di DB sebagai jaring pengaman."* (Lihat [03-transactions-acid-locks.md](../system-design/03-transactions-acid-locks.md)).

- **Pertanyaan:** *"Bagaimana jika layanan pengiriman email/payment gateway pihak ketiga tiba-tiba sangat lambat (30 detik)?"*
  - **Jawaban Terstruktur:** *"Untuk proses non-sinkron seperti email, kita pindahkan ke **Async Queue** agar API checkout tetap merespons cepat dengan retry + exponential backoff. Untuk panggilan sinkron yang wajib menunggu, kita wajib pasang **Timeout** ketat (misal 3 detik) dan **Circuit Breaker** agar koneksi server kita tidak habis ikut menggantung."* (Lihat [06](../system-design/06-async-queue-worker.md) & [09](../system-design/09-observability-failure.md)).

---

## 4. Bank Latihan *Mock Interview* (Berbasis Materi Repo Ini)

Latih dirimu dengan 5 prompt berikut menggunakan [Kerangka 4 Tahap](../system-design/14-system-design-framework.md), lalu bandingkan rancanganmu dengan studi kasus di repo:
1. **URL Shortener + Click Analytics** → bandingkan dengan [14-system-design-framework.md](../system-design/14-system-design-framework.md).
2. **Flash Sale E-Commerce Checkout & Inventory** → gabungkan materi [02](../system-design/02-database-sql-indexing.md), [03](../system-design/03-transactions-acid-locks.md), [04](../system-design/04-caching.md), dan [06](../system-design/06-async-queue-worker.md).
3. **Sistem Pembayaran & Ledger Anti Double-Charge** → bandingkan dengan [Studi Kasus Stripe](../study-case/05-stripe-payment-gateway-ledger.md).
4. **Aplikasi Chat Real-Time & Pesan Offline** → bandingkan dengan [Studi Kasus WhatsApp](../study-case/01-whatsapp-realtime-messaging.md) & [Discord](../study-case/02-discord-massive-chat-guilds.md).
5. **Sistem Pencocokan Driver-Penumpang Real-Time** → bandingkan dengan [Studi Kasus Uber/Gojek](../study-case/04-uber-gojek-geospatial-dispatch.md).

---

## 5. Cek Pemahaman

1. Apa yang harus kamu lakukan pada 5–7 menit pertama saat mendapat soal *"Rancang sistem notifikasi"* sebelum menggambar satu kotak arsitektur pun?
2. Mengapa menyebut *"Kita pakai Kafka dan Microservices"* tanpa menghitung kebutuhan QPS atau alasan *decoupling* sering menjadi nilai minus di sesi System Design?
3. Bagaimana cara menjawab pertanyaan *"Bagaimana jika salah satu database atau cache mati tiba-tiba?"* secara terstruktur?
