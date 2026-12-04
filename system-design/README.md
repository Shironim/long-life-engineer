# System Design (Arsitektur Sistem Fundamental)

System Design membahas **bagaimana komponen perangkat lunak bekerja sama di atas jaringan, disk, dan banyak mesin** agar tetap cepat, konsisten, dan tahan terhadap kegagalan saat trafik serta ukuran data membesar.

> **Fokus fundamental:** Kamu tidak perlu langsung merancang sistem skala Google. Mulailah dengan memahami perjalanan satu HTTP request, cara database menyimpan dan mengindeks data, bagaimana transaksi mencegah data korup, serta kapan cache, queue, dan load balancer benar-benar dibutuhkan.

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
