# Complete Web Architecture Tooling & Building Blocks Guide

Dokumen ini berisi katalog komprehensif seluruh **komponen, alat (tools), dan blok bangunan (building blocks)** yang membentuk arsitektur sistem web modern skala kecil hingga jutaan *Request Per Second (RPS)*.

---

## 🧭 Peta Arsitektur Ekosistem Web Modern

```mermaid
graph TD
    User[Client / Browser / Mobile] -->|1. DNS Resolution| DNS[GeoDNS / Anycast DNS]
    DNS -->|2. HTTP Request| CDN[CDN & Web Application Firewall - WAF]
    
    subgraph Edge & Security Tier
        CDN -->|Static Assets| ObjectStore[(Object Storage S3/R2)]
        CDN -->|API Dynamic Requests| Gateway[API Gateway & Rate Limiter]
    end

    subgraph Application & Compute Tier
        Gateway --> LB[Load Balancer Nginx/HAProxy/ALB]
        LB --> App1[App Server Node 1: Laravel/Octane/Node]
        LB --> App2[App Server Node 2: Laravel/Octane/Node]
    end

    subgraph Fast Data & Search Tier
        App1 & App2 --> Redis[(Redis In-Memory Cache & PubSub)]
        App1 & App2 --> Search[(Elasticsearch / Meilisearch)]
        App1 & App2 --> MQ[Message Queue: Kafka / RabbitMQ]
    end

    subgraph Database Tier
        App1 & App2 --> DBPooler[DB Proxy: PgBouncer / ProxySQL]
        DBPooler --> PrimaryDB[(Relational DB Primary - Writes)]
        DBPooler -.-> ReadDB[(Read Replicas DB - Reads)]
        MQ --> ConsumerWorker[Async Background Workers]
        ConsumerWorker --> NoSQL[(NoSQL DB: Mongo/Cassandra)]
    end

    subgraph Observability & Monitoring Tier
        App1 & App2 -.-> APM[Sentry / Prometheus / Grafana / ELK Log]
    end
```

---

## 🛠️ Katalog Komponen Arsitektur Web (Deep-Dive)

### 1. Edge, CDN & Network Security
* **Fungsi Utama:** Menyaring trafik jahat di garis depan, melakukan caching aset statis dekat dengan user, dan menangani enkripsi SSL.
* **Komponen & Tools:**
  - **CDN (Content Delivery Network):** Cloudflare, Fastly, AWS CloudFront. (Menghemat sisa bandwidth server utama hingga 80%).
  - **WAF (Web Application Firewall):** Cloudflare WAF, AWS WAF. (Menolak serangan DDoS Layer 7, SQL Injection, dan Cross-Site Scripting).
  - **GeoDNS & Anycast:** Cloudflare DNS, AWS Route 53. (Mengarahkan user ke server data center terdekat).

---

### 2. API Gateway & Rate Limiter
* **Fungsi Utama:** Pintu masuk tunggal (*Single Entry Point*) untuk mendistribusikan request ke mikroservis, memvalidasi token otentikasi, dan membatasi kuota request user.
* **Komponen & Tools:**
  - **API Gateway:** Kong Gateway, Traefik, AWS API Gateway, Nginx Enterprise.
  - **Rate Limiter:** Redis Rate Limiter, Laravel Throttle, Nginx `limit_req`.
* **Mengapa Butuh:** Mencegah user atau bot nakal melakukan spamming request yang bisa merubuhkan database.

---

### 3. Application & Concurrency Runtimes
* **Fungsi Utama:** Tempat kode aplikasi web (business logic) dieksekusi.
* **Komponen & Tools:**
  - **Traditional Runtimes:** Nginx + PHP-FPM, Apache Tomcat (Java), Gunicorn (Python).
  - **High-Performance Persistent Runtimes:** FrankenPHP (Go + PHP), Laravel Octane (Swoole), Node.js (V8 Event Loop), Go Netpoller.

---

### 4. Database & Storage Tier (SQL, NoSQL & Object Storage)
* **Fungsi Utama:** Menyimpan data aplikasi secara permanen (*persistence*).
* **Komponen & Tools:**
  - **Relational RDBMS (ACID Compliant):** PostgreSQL, MySQL, MariaDB. (Untuk data transaksi keuangan, user, order).
  - **NoSQL / Document Store:** MongoDB, DynamoDB, Cassandra. (Untuk data skema fleksibel, log aktivitas, skala horizontal raksasa).
  - **Object Storage (Stateless Media File):** AWS S3, Cloudflare R2, MinIO, DigitalOcean Spaces. (Untuk simpan gambar, PDF, video, avatar).
  - **DB Proxy / Connection Pooler:** PgBouncer (Postgres), ProxySQL (MySQL). (Mencegah kehabisan koneksi DB).

---

### 5. Fast Data Layer (Caching & In-Memory Store)
* **Fungsi Utama:** Menyimpan data yang sering dibaca langsung di RAM untuk merespon dalam waktu `< 1 ms`.
* **Komponen & Tools:**
  - **In-Memory Key-Value Store:** Redis, Memcached, Valkey.
  - **Strategi Cache:** Cache-Aside, Write-Through, Write-Back, Eviction Policy (LRU / LFU).

---

### 6. Full-Text Search Engine
* **Fungsi Utama:** Melakukan pencarian teks kompleks, pencocokan kata bertahap (*fuzzy search*), filter facet, dan autocomplete skala besar.
* **Komponen & Tools:**
  - **Enterprise Search:** Elasticsearch, OpenSearch.
  - **Lightweight / Developer-Friendly Search:** Meilisearch, Typesense, Algolia.
* **Mengapa Butuh:** Menghindari query `SELECT * WHERE title LIKE '%search%'` di SQL yang sangat lambat.

---

### 7. Message Queue & Asynchronous Event Processing
* **Fungsi Utama:** Memisahkan proses lambat (seperti kirim email, generate PDF, proses video) dari request HTTP utama agar antarmuka web tidak terhenti (*freeze*).
* **Komponen & Tools:**
  - **Message Broker:** RabbitMQ, AWS SQS, Redis Queue (Laravel Queue).
  - **Event Streaming Platform:** Apache Kafka, Redpanda. (Untuk mengalirkan jutaan log/event data per detik).

---

### 8. Observability, Monitoring & Logging (APM)
* **Fungsi Utama:** Memantau kesehatan sistem, mendeteksi bug sebelum dilaporkan user, dan menelusuri jejak latensi (*Distributed Tracing*).
* **Komponen & Tools:**
  - **Error Tracking:** Sentry, Bugsnag. (Memberi notifikasi error baris kode real-time).
  - **Metrics & Visualization:** Prometheus + Grafana. (Menampilkan grafik CPU, RAM, RPS, dan Latensi).
  - **Log Management (ELK / PLG Stack):** Elasticsearch-Logstash-Kibana atau Promtail-Loki-Grafana.
  - **Distributed Tracing:** Jaeger, OpenTelemetry, Datadog.

---

## 📊 Matriks Ringkasan: Kapan Harus Menggunakan Tool Apa?

| Nama Tool / Komponen | Kapan WAJIB Digunakan? | Kapan BELUM Dibutuhkan? |
| :--- | :--- | :--- |
| **Redis** | Saat DB lokal mulai lambat akibat membaca data statis yang sama berulang-ulang | Saat aplikasi baru dibuat dan traffic masih di bawah 10 RPS |
| **Object Storage (S3/R2)**| Saat aplikasi mulai di-scale ke 2 VPS atau lebih (Stateless App) | Saat app masih berjalan di 1 VPS kecil tunggal |
| **Message Queue (RabbitMQ/SQS)** | Saat ada proses latar belakang lambat (kirim email, upload image conversion) | Saat semua transaksi bisa selesai dalam waktu < 100 ms |
| **Elasticsearch / Meilisearch** | Saat query pencarian kata di SQL memakan waktu > 500 ms | Saat data di tabel database masih di bawah 100.000 baris |
| **PgBouncer / ProxySQL** | Saat aplikasi melempar error `Too Many Connections` di DB | Saat jumlah worker backend masih di bawah 30 koneksi |
| **Sentry / Prometheus** | **Wajib sejak awal sistem masuk ke fase Production!** | Saat masih tahap coding lokal (Local Development) |
