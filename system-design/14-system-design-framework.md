---
type: Learning Lesson
title: 14 — Kerangka Merancang System Design & Analisis Trade-offs
description: Mengetahui cara kerja caching, load balancer, index SQL, atau message queue secara terpisah berbeda dengan merangkainya dari nol saat menghadapi kebutuhan sistem yang masih terbuka dan belum terdefinisi jelas. Karena sys
tags:
  - system-design
status: active
generated:
  by: process:okf-bootstrap
  at: 2026-12-23T23:53:00+07:00
---

# 14 — Kerangka Merancang System Design & Analisis Trade-offs

Mengetahui cara kerja *caching*, *load balancer*, *index SQL*, atau *message queue* secara terpisah berbeda dengan **merangkainya dari nol saat menghadapi kebutuhan sistem yang masih terbuka dan belum terdefinisi jelas**. Karena *system design* bersifat tidak deterministik (tidak ada satu jawaban tunggal yang mutlak benar), kemampuan yang paling membedakan engineer berpengalaman adalah **alur berpikir terstruktur** dan **kejelasan menjelaskan *trade-offs***.

---

## 1. Teori & Cara Kerja

Gunakan **Kerangka Kerja 4 Tahap** berikut setiap kali merancang sistem baru (baik untuk proyek nyata maupun diskusi arsitektur):

```mermaid
flowchart LR
    S1["1. Klarifikasi Kebutuhan\n(Fungsional & Non-Fungsional)"] --> S2["2. Estimasi Skala & Pola Beban\n(Read vs Write, QPS, Storage)"]
    S2 --> S3["3. Desain High-Level Sederhana\n(API, Model Data, Alur Inti)"]
    S3 --> S4["4. Deep Dive, Bottleneck & Trade-offs\n(Scale, Reliability, Security)"]
```

### Tahap 1: Klarifikasi Ruang Lingkup (*Jangan Langsung Gambar Kotak!*)
Pecah kebutuhan menjadi dua daftar singkat sebelum menyentuh teknologi apa pun:
- **Functional Requirements (Apa yang dilakukan sistem):** Fokus pada **3–4 alur inti** dulu (MVP), tunda fitur sekunder (misal notifikasi push atau analitik kompleks) kecuali diminta.
- **Non-Functional Requirements (Seberapa andal & cepat sistem harus berjalan):**
  - Skala target: berapa *Daily Active Users* (DAU) atau *Requests Per Second* (RPS)?
  - Pola beban: **Read-heavy** (katalog/feed, misal 100:1) atau **Write-heavy** (log IoT/chat)?
  - Konsistensi: butuh **konsistensi ketat/ACID** (saldo/stok) atau boleh **eventual consistency** (jumlah likes/views)?
  - Target latensi & ketersediaan (*SLA*): misal baca `< 100 ms`, availability `99.9%`.

### Tahap 2: Estimasi Skala Sederhana (*Back-of-the-Envelope*)
Tujuannya bukan menghitung hingga desimal presisi, melainkan mengetahui **apakah masalah ini cukup diselesaikan 1 database SQL + cache, atau butuh sharding/CDN/queue**:
- **Konversi praktis RPS:** `1 juta request/hari ≈ 12 RPS rata-rata`. Kalikan **3x–5x** untuk *peak traffic* (~`40–60 RPS`). Baru di angka ribuan hingga puluhan ribu RPS arsitektur terdistribusi penuh menjadi wajib.
- **Storage sederhana:** `1 KB/record × 1 juta record = 1 GB`. Video/gambar jauh lebih besar daripada teks JSON → langsung tandai kebutuhan **Object Storage + CDN** ([08-storage-cdn.md](08-storage-cdn.md)).

### Tahap 3: Desain *High-Level* (Mulai dari Bentuk Paling Sederhana)
Rancang kontrak API inti ([10-api-design-rest.md](10-api-design-rest.md)), skema data utama ([02](02-database-sql-indexing.md) & [11](11-nosql-database-selection.md)), lalu hubungkan alur Request-Response dasar. **Jangan langsung memasang Kafka, Kubernetes, dan 5 microservice** bila satu *modular monolith* + PostgreSQL + Redis sudah memenuhi kebutuhan Tahap 1 & 2!

### Tahap 4: *Deep Dive* Bottleneck, Kegagalan & *Trade-offs*
Setelah desain dasar berjalan, uji rancanganmu dengan 4 pertanyaan kritis:
1. **Di mana *bottleneck* pertama saat trafik naik 10x?** (Misal: DB read penuh → tambah Index & [Redis Cache](04-caching.md) atau *Read Replica*).
2. **Apa yang terjadi jika satu komponen mati (*SPOF*)?** (Tambah [Load Balancer](05-load-balancing-scaling.md) *stateless*, *timeout*, *circuit breaker* di [09](09-observability-failure.md)).
3. **Di mana risiko data korup atau duplikat?** (Gunakan transaksi atomik [03](03-transactions-acid-locks.md) & *idempotency key* [06](06-async-queue-worker.md)).
4. **Apa celah keamanannya?** (Terapkan *rate limiting* [07](07-rate-limiting.md) serta cek *AuthZ/IDOR* [12](12-application-security-auth.md)).

---

## 2. Contoh Sederhana: Estimasi Skala untuk *URL Shortener*

Misalkan kita diminta merancang sistem pemendek tautan seperti `bit.ly`:
1. **Kebutuhan Inti:**
   - `POST /v1/links` → membuat short code unik (`abc123`) untuk URL panjang.
   - `GET /:code` → redirect (`302 Found` atau `301`) ke URL asli dalam `< 50 ms`.
2. **Estimasi Cepat:**
   - Tulis baru: **1 juta link/bulan** (`~0,4 write/detik` — sangat ringan!).
   - Rasio baca:tulis = **100:1** → **100 juta klik/bulan** (`~40 read/detik` rata-rata, `~200 read/detik` saat puncak).
   - Storage 5 tahun: `1 juta × 60 bulan = 60 juta baris`. Jika 1 baris `~500 byte`, total data hanya `~30 GB`.
3. **Kesimpulan Arsitektur dari Angka Ini:**
   - **30 GB & 0,4 write/s** sama sekali tidak butuh sharding Wide-Column yang rumit! Satu **PostgreSQL** sudah sangat cukup sebagai *Source of Truth*, ditambah **Redis Cache** (`Cache-Aside`) untuk menampung 20% link populer yang menyerap 80% trafik redirect (`200 RPS` selesai dalam `< 2 ms`).

---

## 3. Contoh Lebih Kompleks: Peta Memilih Komponen & *Trade-offs* (Cheat Sheet)

| Masalah yang Muncul | Solusi / Komponen (Modul Terkait) | Apa yang Didapat (*Pro*) | Apa yang Dikorbankan (*Trade-off*) |
| :--- | :--- | :--- | :--- |
| Query baca lambat karena *Full Scan* | **B-Tree / Composite Index** ([02](02-database-sql-indexing.md)) | Baca turun dari detik ke `< 5 ms` | Penulisan (`INSERT/UPDATE`) sedikit lebih lambat & boros disk |
| Trafik baca berulang menghantam DB | **Redis Cache-Aside** ([04](04-caching.md)) | Latensi `< 1 ms`, beban DB turun drastis | Risiko *stale data* (harus urus TTL / invalidasi) |
| Pekerjaan lambat (PDF/Email/Webhook) | **Async Queue + Worker** ([06](06-async-queue-worker.md)) | Respons API cepat & tahan error sementara | Konsistensi tertunda (*eventual*) & wajib *idempotent* |
| Satu server App penuh / SPOF | **L7 LB + Horizontal Scaling** ([05](05-load-balancing-scaling.md)) | *High availability* & *zero-downtime deploy* | Aplikasi wajib *stateless* + tambahan kompleksitas proxy |
| Data atribut beragam / write ekstrem | **Document / Wide-Column NoSQL** ([11](11-nosql-database-selection.md)) | Fleksibilitas skema / skala tulis linear | Kehilangan `JOIN` ad-hoc & ACID multi-entitas penuh |

---

## 4. Studi Kasus Nyata: Merancang *URL Shortener* Lengkap dari Nol

```mermaid
flowchart LR
    User["User Browser"] -->|GET /abc123| Edge["CDN / Rate Limiter"]
    Edge --> LB["L7 Load Balancer"]
    LB --> API["Stateless App Server"]
    API -->|1. Cek Cache Hit| Redis[("Redis Cache")]
    API -.->|2. Cache Miss| PG[("PostgreSQL Primary + Replica")]
    API -.->|3. Fire Async Event| Queue["Queue -> Analytics Worker"]
```

**Keputusan Kunci & Trade-offs di Desain Ini:**
1. **Generasi Short Code:** Memakai ID auto-increment/Snowflake yang di-encode ke **Base62** (`0-9, a-z, A-Z`) atau random string 7 karakter (`62^7 ≈ 3,5 triliun` kombinasi) dengan *unique index* di PostgreSQL untuk menangani tabrakan (*collision*).
2. **Redirect `302` vs `301`:**
   - Pilih **`302 Found`** (*temporary redirect*) jika server perlu mencatat setiap klik untuk analitik, karena browser akan selalu meminta ulang ke server kita.
   - Pilih **`301 Moved Permanently`** jika ingin menghemat beban server penuh karena browser menyimpannya di cache, dengan konsekuensi jumlah klik di server tidak tercatat akurat.
3. **Analitik Klik Tidak Memblokir Redirect:** Pencatatan statistik klik dikirim ke **Async Queue** ([06](06-async-queue-worker.md)) agar pengguna langsung di-redirect dalam hitungan milidetik meski database analitik sedang sibuk.
4. **Proteksi Penyalahgunaan:** Pasang **Rate Limiting** ([07](07-rate-limiting.md)) pada `POST /v1/links` dan validasi URL tujuan agar tidak dijadikan situs *phishing* atau *open redirect* berbahaya.

Untuk melihat bagaimana seluruh komponen di atas digabung di sistem berskala jauh lebih besar, lanjutkan ke studi kasus industri di [Study Case](../study-case/README.md) (WhatsApp, Discord, Gmail, Uber/Gojek, Stripe).

---

## 5. Cek Pemahaman / Latihan Mini

Terapkan **Kerangka 4 Tahap** di atas untuk menyusun rancangan awal (*high-level* + *trade-offs*) dari skenario berikut:
1. **Sistem Notifikasi Multi-Channel** (Email, Push Notification, WhatsApp) untuk 500 ribu pengguna aktif harian, dengan syarat notifikasi OTP harus terkirim `< 5 detik` sementara notifikasi promo boleh tertunda.
2. **Sistem Antrian Ticketing Konser (*Flash Ticket*)** dengan 10.000 kursi yang diperebutkan oleh 200.000 pengguna secara bersamaan pada pukul 10:00 WIB.
3. Dalam kasus apa saja penambahan **Redis cache** di sebuah endpoint justru merugikan atau berbahaya?
4. Mengapa dalam perancangan sistem selalu lebih baik memulai dari arsitektur paling sederhana yang memenuhi target skala saat ini lalu menyisakan jalur evolusi, dibanding langsung memasang 10 layanan terpisah di hari pertama?
