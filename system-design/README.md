---
type: Section Index
title: Belajar System Design
description: Pelajari cara kerja sistem dari satu request sampai desain yang dapat ditinjau lintas tim. Targetnya adalah menguasai teori yang dipakai dalam keputusan setingkat Staff Engineer, seperti merumuskan invariant, menilai kap
tags:
  - system-design
status: active
generated:
  by: process:okf-bootstrap
  at: 2026-12-23T23:53:00+07:00
---

# Belajar System Design

Pelajari cara kerja sistem dari satu request sampai desain yang dapat ditinjau lintas tim. Targetnya adalah menguasai teori yang dipakai dalam keputusan setingkat Staff Engineer, seperti merumuskan invariant, menilai kapasitas, menjelaskan jaminan konsistensi, dan merancang pemulihan. Gunakan latihan dan capstone untuk menguji penalaran pada skenario dengan asumsi yang berubah.

Materi dari PDF *Belajar System Design* dikembangkan menjadi pelajaran di bawah. Mulai dari jaringan dan jalur data, lalu pelajari kegagalan parsial dan keputusan lintas komponen. Pada tiap tahap, gambar alur terlebih dahulu, kerjakan contoh secara mandiri, lalu cocokkan pembahasan.

## Jalur belajar

| Tahap | Pelajaran | Hasil yang perlu bisa kamu jelaskan |
| --- | --- | --- |
| Fondasi | [HTTP dan DNS](01-client-server-http.md), [TCP, UDP, QUIC, dan TLS](15-tcp-udp-quic-dan-tls.md), [API](10-api-design-rest.md), [Keamanan](12-application-security-auth.md) | Lacak satu request, uraikan biaya jaringan, dan tentukan kontrak serta trust boundary |
| Data | [SQL dan indeks](02-database-sql-indexing.md), [Transaksi](03-transactions-acid-locks.md), [NoSQL](11-nosql-database-selection.md) | Modelkan pola akses, constraint dan anomali konkurensi, lalu jelaskan biaya query |
| Kapasitas | [Estimasi dan saturasi](16-kapasitas-latensi-dan-saturasi.md), [Caching](04-caching.md), [Scaling](05-load-balancing-scaling.md), [Rate limiting](07-rate-limiting.md), [Storage dan CDN](08-storage-cdn.md) | Ubah kebutuhan menjadi model beban dan verifikasi batas sistem dengan latihan terukur |
| Sistem terdistribusi | [Konsistensi, CAP, dan konsensus](17-konsistensi-cap-dan-konsensus.md), [Replikasi dan failover](18-replikasi-dan-failover.md), [Sharding](19-partitioning-sharding-dan-hotspot.md), [Antrean](06-async-queue-worker.md), [Idempotensi dan event delivery](20-idempotensi-dan-event-delivery.md) | Jelaskan riwayat sukses dan gagal, batas jaminan, dan cara mempertahankan invariant |
| Operasi | [Observability](09-observability-failure.md), [Release safety](13-release-safety-migrations.md), [Reliabilitas dan keputusan arsitektur](23-reliabilitas-dan-keputusan-arsitektur.md) | Tulis target layanan, bukti penerimaan perubahan, rencana rollout, dan jalur pemulihan |
| Sintesis | [Kerangka desain](14-system-design-framework.md), [Latihan interview](21-system-design-interview.md), [Publikasi engineering](22-membaca-publikasi-engineering.md), [Capstone URL shortener](24-capstone-url-shortener.md) | Pertahankan keputusan dengan asumsi, bukti, dan alternatif yang dapat diuji |

## Peta Topik

| Urutan | Topik | Fokus Utama | Studi Kasus Nyata |
| :--- | :--- | :--- | :--- |
| 01 | [Client-Server, DNS & Protokol HTTP/HTTPS](01-client-server-http.md) | Client vs Server, DNS Lookup & Records, Anatomi HTTP/HTTPS (TLS), *Reverse Proxy*, *Connection Pool* | *End-to-End Trace* URL Browser & Diagnosis `504 Gateway Timeout` |
| 02 | [Database SQL & Indexing](02-database-sql-indexing.md) | B-Tree Index, *Composite Index*, `EXPLAIN`, *N+1 Query* | Optimasi Query Riwayat Pesanan dari 2 Detik ke `< 10 ms` |
| 03 | [Transaksi, ACID & Locking](03-transactions-acid-locks.md) | ACID, *Isolation Level*, *Row Lock* vs *Optimistic Lock* | Mencegah *Overselling* Stok saat *Flash Sale* |
| 04 | [Caching](04-caching.md) | *Cache-Aside*, TTL, *Invalidation*, *Stampede* | *Read-Heavy* URL Shortener & Katalog Produk (Redis) |
| 05 | [Load Balancing & Scaling](05-load-balancing-scaling.md) | Vertical vs Horizontal, **Layer 4 vs Layer 7**, *Health Check*, *Stateless Session* | Evolusi 1 VPS ke Klaster Terdistribusi & *Zero-Downtime Deploy* |
| 06 | [Async Queue & Background Worker](06-async-queue-worker.md) | *Message Queue*, *Retry*, *Dead-Letter Queue*, *Idempotency* | Pembuatan Invoice PDF & Pengiriman Email Tanpa Memblokir API |
| 07 | [Rate Limiting & Backpressure](07-rate-limiting.md) | *Token Bucket*, *Sliding Window*, `429 Retry-After` | Melindungi Endpoint Login & API Publik dari *Brute-Force / Spike* |
| 08 | [Object Storage & CDN](08-storage-cdn.md) | *Blob Storage (S3)*, *Presigned URL*, *Edge Cache* | Upload & Distribusi Gambar Produk di VPS RAM Terbatas |
| 09 | [Observability, Metrik Kinerja & Failure Handling](09-observability-failure.md) | Latency (p95/p99), Throughput, Availability (*Nines*), Diagnosis Anomali, *Circuit Breaker* | Menahan Kegagalan Payment Gateway & Mendiagnosis Saturasi |
| 10 | [Desain API (RESTful, Versioning & Status Codes)](10-api-design-rest.md) | Resource Modeling, `GET/POST/PUT/PATCH/DELETE`, Versioning (`/v1/`), Status Codes (`200/201/400/401/403/404/5xx`) | Merapikan Kontrak API E-Commerce & Manajemen Tugas |
| 11 | [Basis Data NoSQL & Pemilihan SQL vs. NoSQL](11-nosql-database-selection.md) | Document DB (JSON/BSON), Wide-Column Store (*Partition Key*), Matriks SQL vs NoSQL | Memilih Database untuk Fintech Ledger, Katalog Marketplace & IoT |
| 12 | [Keamanan Aplikasi & Autentikasi](12-application-security-auth.md) | *AuthN vs AuthZ*, *Argon2id/bcrypt*, *Session vs JWT*, IDOR, SQLi, XSS, CSRF, SSRF | Menutup Kebocoran 50.000 Invoice & Celah SSRF URL Import |
| 13 | [Release Reliability & Safe Migrations](13-release-safety-migrations.md) | *CI/CD Gates*, *Expand-and-Contract Migration*, `CREATE INDEX CONCURRENTLY`, Audit Kode Produksi | Mencegah *Locking Outage* 45 Menit Saat Migrasi Tabel Besar |
| 14 | [Kerangka Merancang System Design & Trade-offs](14-system-design-framework.md) | Klarifikasi Kebutuhan, Estimasi Skala, High-Level ke Deep Dive, Cheat Sheet Trade-offs | Merancang *URL Shortener* Lengkap dari Nol |
| 15 | [Jaringan, TCP, UDP, QUIC & TLS](15-tcp-udp-quic-dan-tls.md) | *Handshake*, *head-of-line blocking*, QUIC/HTTP3, TLS | Memilih protokol & menekan latensi koneksi pertama |
| 16 | [Estimasi Kapasitas, Latensi & Saturasi](16-kapasitas-latensi-dan-saturasi.md) | *Back-of-the-envelope*, *Little's Law*, *tail latency* | Menghitung kapasitas QPS/storage sebelum *traffic spike* |
| 17 | [Model Konsistensi, CAP & Konsensus](17-konsistensi-cap-dan-konsensus.md) | *CAP/PACELC*, *Linearizability vs Eventual*, *Raft/Paxos* | Memilih konsistensi untuk ledger vs feed sosial |
| 18 | [Replikasi, Replication Lag & Failover](18-replikasi-dan-failover.md) | *Sync vs Async Replication*, *split-brain*, *fencing* | Menangani failover primary DB tanpa kehilangan write |
| 19 | [Partitioning, Sharding & Hotspot](19-partitioning-sharding-dan-hotspot.md) | *Shard key*, *consistent hashing*, *resharding* | Mengatasi *celebrity key hotspot* pada tabel raksasa |
| 20 | [Idempotensi & Event Delivery](20-idempotensi-dan-event-delivery.md) | *At-least-once*, *idempotency key*, *outbox* | Mencegah efek samping ganda pada *retry* event |
| 21 | [Latihan System Design Interview](21-system-design-interview.md) | Menjawab pertanyaan terbuka & mempertahankan *trade-off* | Simulasi tanya-jawab desain 45 menit |
| 22 | [Membaca Publikasi Engineering](22-membaca-publikasi-engineering.md) | Membedah angka produksi nyata & *post-mortem* | Mengevaluasi klaim arsitektur berbasis data |
| 23 | [Reliabilitas & Keputusan Arsitektur](23-reliabilitas-dan-keputusan-arsitektur.md) | *Error budget*, *blast radius*, *recovery path* | Menulis keputusan arsitektur setingkat Staff Engineer |
| 24 | [Capstone: URL Shortener](24-capstone-url-shortener.md) | Sintesis seluruh pilar dari API, DB, cache, hingga operasi | Merancang & mengoperasikan *URL Shortener* end-to-end |
