# System Design (Arsitektur Sistem Fundamental)

System Design membahas **bagaimana komponen perangkat lunak bekerja sama di atas jaringan, disk, dan banyak mesin** agar tetap cepat, konsisten, dan tahan terhadap kegagalan saat trafik serta ukuran data membesar.

> **Fokus fundamental:** Kamu tidak perlu langsung merancang sistem skala Google. Mulailah dengan memahami perjalanan satu HTTP request, cara database menyimpan dan mengindeks data, bagaimana transaksi mencegah data korup, serta kapan cache, queue, dan load balancer benar-benar dibutuhkan.

## Peta Topik

| Urutan | Topik | Fokus Utama | Studi Kasus Nyata |
| :--- | :--- | :--- | :--- |
| 01 | [Client-Server & Alur HTTP](01-client-server-http.md) | DNS, TCP/TLS, HTTP, *Reverse Proxy*, *Stateless API* | Perjalanan Request `POST /checkout` dari Browser ke DB |
| 02 | [Database SQL & Indexing](02-database-sql-indexing.md) | B-Tree Index, *Composite Index*, `EXPLAIN`, *N+1 Query* | Optimasi Query Riwayat Pesanan dari 2 Detik ke `< 10 ms` |
| 03 | [Transaksi, ACID & Locking](03-transactions-acid-locks.md) | ACID, *Isolation Level*, *Row Lock* vs *Optimistic Lock* | Mencegah *Overselling* Stok saat *Flash Sale* |
| 04 | [Caching](04-caching.md) | *Cache-Aside*, TTL, *Invalidation*, *Stampede* | *Read-Heavy* URL Shortener & Katalog Produk (Redis) |
| 05 | [Load Balancing & Scaling](05-load-balancing-scaling.md) | Vertical vs Horizontal, *Health Check*, *Stateless Session* | Menangani Lonjakan Trafik 10x dengan *Zero-Downtime Deploy* |
| 06 | [Async Queue & Background Worker](06-async-queue-worker.md) | *Message Queue*, *Retry*, *Dead-Letter Queue*, *Idempotency* | Pembuatan Invoice PDF & Pengiriman Email Tanpa Memblokir API |
| 07 | [Rate Limiting & Backpressure](07-rate-limiting.md) | *Token Bucket*, *Sliding Window*, `429 Retry-After` | Melindungi Endpoint Login & API Publik dari *Brute-Force / Spike* |
| 08 | [Object Storage & CDN](08-storage-cdn.md) | *Blob Storage (S3)*, *Presigned URL*, *Edge Cache* | Upload & Distribusi Gambar Produk di VPS RAM Terbatas |
| 09 | [Observability & Failure Handling](09-observability-failure.md) | *Structured Log*, *Timeout*, *Circuit Breaker*, *Graceful Degradation* | Menahan Kegagalan Payment Gateway Eksternal Agar Server Tidak Ikut Mati |
