# Panduan & Roadmap Belajar System Design

Belajar System Design adalah proses maraton yang membutuhkan pemahaman bertahap dan konsisten. Dokumen ini berisi panduan terstruktur mulai dari fondasi dasar, komponen utama (*building blocks*), kerangka analisis (*interview/design framework*), hingga strategi untuk terus berkembang.

---

## 🧭 Overview Roadmap

```
[Fase 1: Dasar / Fundamen] ──> [Fase 2: Komponen Utama] ──> [Fase 3: Kerangka Analisis] ──> [Fase 4: Latihan & Kasus Real]
```

---

## 1. Fase 1: Fundamen Komputer, Jaringan & Server (1–2 Minggu)

Sebelum merancang sistem skala besar (jutaan *user*), pahami dulu alur 1 *request* dari *client* (HP/Laptop) sampai ke *server*, resolusi IP, hingga model eksekusi server. Dokumen materi lengkap dapat dibaca di [`panduan-belajar/fase-1-fundamen.md`](file:///home/shironim/Project/System%20Design/panduan-belajar/fase-1-fundamen.md).

* **DNS & IP Routing:** DNS Resolution Flow (Root, TLD, Authoritative, GeoDNS), Tipe Record (A, CNAME, TXT), IPv4 vs IPv6, Public/Private IP & NAT.
* **HTTP/HTTPS & Protocols:** REST API, WebSockets, gRPC, TLS/SSL Handshake, perbandingan HTTP/1.1 vs HTTP/2 vs HTTP/3, serta dasar TCP (3-Way Handshake) vs UDP.
* **Client-Server & Concurrency Architecture:** Anatomi Request-Response HTTP, Connection Pooling, Stateless vs Stateful, serta Server Concurrency Models (*Thread-per-request* vs *Non-blocking Async I/O / Event Loop*).
* **Latency vs Throughput:** Bedanya durasi request (*latency*) vs jumlah request per detik (*RPS/Throughput*), Hukum Little (*Little's Law*), dan *Back-of-the-envelope estimation* matematis.

---

## 2. Fase 2: Pelajari "Building Blocks" Utama (3–4 Minggu)

System Design ibarat menyusun balok LEGO. Pahami peran dan karakteristik dari setiap komponen utama berikut (Katalog detail lengkap tersimpan di [`panduan-belajar/katalog-tools-arsitektur-web.md`](file:///home/shironim/Project/System%20Design/panduan-belajar/katalog-tools-arsitektur-web.md)):

### A. Database & Storage Tier (Materi: [`fase-2-database-tier.md`](file:///home/shironim/Project/System%20Design/panduan-belajar/fase-2-database-tier.md))
* **SQL vs NoSQL:** RDBMS (PostgreSQL, MySQL - ACID) vs NoSQL (MongoDB, Cassandra, DynamoDB - Horizontal Scale).
* **Object Storage:** AWS S3, Cloudflare R2, MinIO (Penyimpanan media statis agar server bersifat *Stateless*).
* **Database Proxy & Connection Pooling:** PgBouncer, ProxySQL (Mencegah *Connection Exhaustion*).
* **Indexing, Replication & Sharding:** B-Tree vs LSM-Tree, Read Replicas, dan Horizontal Sharding.

### B. Caching & Fast Data Layer
* **In-Memory Store:** Redis / Memcached / Valkey.
* **Tingkatan Cache:** CDN, Application-level cache, Database query cache.
* **Strategi Eviction & Invalidation:** LRU, LFU, Cache-Aside, Write-Through, Write-Back.

### C. Load Balancing, API Gateway & Edge Security
* **Load Balancer & Reverse Proxy:** Nginx, HAProxy, AWS ALB.
* **API Gateway & Rate Limiting:** Kong, Traefik, Redis Rate Limiter (Melindungi dari DDoS & Abuse).
* **CDN & WAF:** Cloudflare, AWS CloudFront, Cloudflare WAF (Caching edge & keamanan).

### D. Search Engine & Async Processing
* **Full-Text Search Engine:** Elasticsearch, Meilisearch, Algolia (Pencarian teks cepat tanpa membebankan SQL).
* **Message Queue & Streaming:** RabbitMQ, Apache Kafka, AWS SQS, Laravel Queue (Memisahkan proses *synchronous* dan *asynchronous*).

### E. Observability & Monitoring (APM)
* **Error Tracking & Metrics:** Sentry, Prometheus + Grafana, ELK Stack (Logging & Monitoring kesehatan sistem).

### F. Scaling Strategy
* **Vertical Scaling (Scale Up):** Meningkatkan RAM/CPU.
* **Horizontal Scaling (Scale Out):** Menambah jumlah server backend/stateless node.

---

## 3. Fase 3: Kerangka Analisis / Design Framework (Materi: [`fase-3-framework.md`](file:///home/shironim/Project/System%20Design/panduan-belajar/fase-3-framework.md))

Gunakan kerangka terstruktur 4 langkah ini saat merancang sistem atau menghadapi pertanyaan System Design:

1. **Requirement Clarification (Persyaratan):**
   * *Functional Requirements:* Fitur utama yang harus dibuat (misal: "User memasukkan URL panjang dan mendapatkan URL pendek").
   * *Non-Functional Requirements:* Skala trafik, tingkat ketersediaan (*Availability* 99.99%), batas *latency*, dan *data consistency*.
2. **Back-of-the-Envelope Estimation:**
   * Estimasi Read/Write RPS, kebutuhan *bandwidth*, dan jumlah penyimpanan (*storage*) per tahun.
3. **High-Level Design (HLD):**
   * Menggambar diagram blok arsitektur utama: `Client ──> Load Balancer ──> API Service ──> Database`.
4. **Detailed Design & Deep Dive:**
   * Mengidentifikasi *bottleneck* (kemacetan sistem) dan memberikan solusi (contoh: Menambahkan *Cache layer* untuk DB yang overload, atau *Auto-scaling group* untuk service).

---

## 4. Fase 4: Strategi Berkelanjutan (Continuous Learning)

1. **Studi Kasus Bertahap (1 Kasus per Minggu):**
   * **Tingkat Dasar:** URL Shortener (TinyURL), Pastebin, Rate Limiter.
   * **Tingkat Menengah:** Notification System, Chat App (WhatsApp), News Feed (Twitter/X).
   * **Tingkat Lanjut:** Video Streaming (YouTube/Netflix), Ride-sharing (Uber/Grab).
2. **Praktik Visual & Dokumentasi:**
   * Gunakan diagram visual (Excalidraw, Mermaid.js, atau Draw.io) untuk membuat arsitektur sendiri sebelum melihat solusi referensi.
3. **Membaca Tech Blog Perusahaan Scaled:**
   * [Uber Engineering Blog](https://www.uber.com/en-IN/blog/engineering/)
   * [Netflix TechBlog](https://netflixtechblog.com/)
   * [Discord Engineering Blog](https://discord.com/category/engineering)

---

## 📚 Sumber Referensi Pilihan

Dokumen rujukan awal (tersimpan di [`system-design-github-noted.md`](file:///home/shironim/Project/System%20Design/system-design-github-noted.md)):

* [`system-design-primer`](https://github.com/donnemartin/system-design-primer) - Panduan komprehensif mendalam.
* [`system-design-101`](https://github.com/ByteByteGoHq/system-design-101) - Penjelasan visual & animasi arsitektur.
* [`karanpratapsingh/system-design`](https://github.com/karanpratapsingh/system-design) - Ringkasan materi bertahap & simpel.
* [`awesome-system-design-resources`](https://github.com/ashishps1/awesome-system-design-resources) - Kumpulan artikel & buku.
