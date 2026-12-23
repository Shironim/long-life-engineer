---
type: Glossary Domain
title: 06. Distributed Systems & System Design
description: Istilah-istilah di domain ini membahas arsitektur multi-node, penyimpanan & replikasi terdistribusi, pengiriman pesan, konsistensi & konsensus, serta pola ketahanan terhadap kegagalan parsial.
tags:
  - glossary
status: active
generated:
  by: process:okf-bootstrap
  at: 2026-12-23T23:53:00+07:00
---

# 06. Distributed Systems & System Design

Istilah-istilah di domain ini membahas **arsitektur multi-node**, **penyimpanan & replikasi terdistribusi**, **pengiriman pesan**, **konsistensi & konsensus**, serta **pola ketahanan terhadap kegagalan parsial**.

> **Batas Domain:** Fokus pada koordinasi antar-node/layanan. Kontrak API tunggal ada di [03. Backend & API Design](03-backend-dan-api-design.md), internal satu database ada di [04. Database Engineering & Internals](04-database-engineering-dan-internals.md), CI/CD & operasional produksi di [08. DevOps, Cloud, CI/CD & Observability](08-devops-cloud-dan-observability.md), konkurensi satu proses/OS di [09. OS, Concurrency & Runtime Systems](09-os-concurrency-dan-runtime-systems.md), dan teori formal di [16. Formal Methods, Compilers & PLT](16-formal-methods-compilers-dan-plt.md).

---

## A. Networking, Storage & Scaling

### Service Discovery & L4 vs L7 Load Balancing
- **Inti Konsep:**
  - **Service Discovery:** Mekanisme otomatis agar satu layanan bisa menemukan alamat IP/port layanan lain yang dinamis di cluster tanpa *hardcode* IP.
  - **L4 vs L7 Load Balancing:** *L4 (Transport)* membagi trafik berdasarkan IP & port TCP/UDP tanpa membaca isi pesan (sangat cepat); *L7 (Application)* membaca header/URL HTTP untuk routing cerdas (misal `/api` ke service A, `/images` ke service B).

### Session Affinity (Sticky Sessions) & Consistent Hashing
- **Inti Konsep:** Pada *load balancing*, jumlah request yang sama rata belum tentu berarti beban kerja sama rata. **Session Affinity** dan **Consistent Hashing** mengarahkan request dari pengguna/kunci yang sama ke node cache atau server yang sama tanpa merombak seluruh pemetaan saat node bertambah/berkurang.

### Object Storage vs Block Storage vs File Storage & Deduplication
- **Inti Konsep:**
  - **Object Storage (S3/R2):** Menyimpan file sebagai objek + metadata lewat HTTP API; sangat skalabel dan murah untuk gambar, video, dan backup.
  - **Block Storage (EBS):** Penyimpanan mentah berupa blok-blok disk yang ditempel ke satu VM (cepat untuk database).
  - **File Storage (NFS/EFS):** Sistem berkas bersama (*shared folder*) yang bisa diakses banyak server sekaligus.
  - **Deduplication & Large File Uploads:** Menghindari penyimpanan file identik berulang kali (berdasarkan hash konten) dan mengunggah file besar secara bertahap (*multipart/chunked upload*).

### Durable Objects & Edge State
- **Inti Konsep:** Pola komputasi (misal pada Cloudflare) di mana state dan logika satu entitas (seperti satu ruang chat atau dokumen kolaboratif) hidup berdampingan di *edge node* terdekat pengguna secara terisolasi.

### Replication (Leader-Follower, Multi-Leader), Read Replicas, & Sharding
- **Inti Konsep:**
  - **Leader-Follower Replication & Read Replicas:** Satu node *leader* menerima penulisan (`INSERT/UPDATE`), lalu menyinkronkan ke beberapa *follower/read replica* yang melayani query baca (`SELECT`).
  - **Multi-Leader:** Beberapa node bisa menerima penulisan sekaligus (cocok untuk multi-region, tetapi butuh **Conflict Resolution** jika dua user mengubah data yang sama bersamaan).
  - **Sharding & Partitioning:** Memecah satu tabel/database raksasa menjadi bagian-bagian kecil di banyak server (berdasarkan `user_id`, wilayah, atau *consistent hashing*) agar kapasitas penyimpanan dan penulisan ikut terdistribusi.

### Shard Keys, Hot Partitions, & Cross-Shard Queries
- **Inti Konsep:** Tantangan utama *Database Sharding*: memilih **Shard Key** yang seimbang agar satu shard tidak kebanjiran trafik sendiri (**Hot Partition / Hotspot**, misal shard milik selebriti), meminimalkan **Cross-Shard Queries** (query yang terpaksa memindai seluruh shard), dan melakukan **Rebalancing** data saat menambah server baru.

---

## B. Messaging & Transaksi Terdistribusi

### Delivery Guarantees: At-Most-Once, At-Least-Once, & Exactly-Once
- **Inti Konsep:**
  - **At-Most-Once:** Pesan dikirim maksimal sekali (bisa hilang jika jaringan putus, tidak pernah duplikat).
  - **At-Least-Once:** Pesan dijamin sampai dengan cara di-retry bila gagal—artinya **bisa diterima lebih dari sekali** (wajib dipasangkan dengan *Idempotency*).
  - **Exactly-Once:** Efek akhir seolah pesan hanya diproses tepat satu kali (umumnya dicapai melalui *at-least-once delivery* + *idempotent consumer*).

### Dead Letter Queue (DLQ) & Outbox Pattern
- **Inti Konsep:**
  - **Dead Letter Queue (DLQ):** Antrean penampung job/event/webhook yang gagal diproses berulang kali agar tidak hilang, tidak menyumbat antrean utama, dan dapat diperiksa serta diproses ulang.
  - **Outbox Pattern:** Pola menyimpan event yang akan dikirim ke message broker ke dalam tabel `outbox` di **transaksi database yang sama** dengan perubahan data bisnis, lalu worker terpisah mengirimkannya—menjamin tidak ada event yang hilang jika broker sedang mati.
- **Konteks di Dunia Kerja:** *"Jangan langsung publish ke Kafka di tengah transaksi DB; pakai Outbox Pattern supaya kalau commit gagal, event tidak terkirim."*

### Two-Phase Commit (2PC)
- **Inti Konsep:** Protokol transaksi terdistribusi di mana koordinator meminta semua database partisipan untuk "siap commit" (*prepare phase*) terlebih dahulu, baru memerintahkan commit serentak (*commit phase*). Jika satu gagal, semua dibatalkan.
- **Konteks di Dunia Kerja:** *"2PC itu blocking—kalau koordinator mati di tengah fase, semua node terkunci; untuk layanan lintas-domain sebaiknya pakai Saga."*

### Saga / Compensation Pattern
- **Inti Konsep:** Pola pemulihan untuk proses lintas-modul/layanan tanpa *distributed lock*: proses dipecah menjadi transaksi lokal berurutan $S_1 \dots S_n$. Jika langkah $S_k$ gagal, jalankan aksi kompensasi (*compensating action* / *undo*) untuk membatalkan efek $S_1 \dots S_{k-1}$.
  - **Choreography:** Tiap service bereaksi terhadap event service lain secara terdesentralisasi.
  - **Orchestration:** Satu koordinator pusat mengatur urutan langkah dan memicu kompensasi bila ada yang gagal.
- **Bedanya dengan Istilah Mirip:** *Atomic Rollback* (di [04. Database Engineering & Internals](04-database-engineering-dan-internals.md)) berlaku di dalam satu transaksi DB ACID; *Saga* berlaku ketika efek sudah tersebar ke beberapa database atau API eksternal.

---

## C. Konsistensi, Konsensus & Kegagalan Parsial

### CAP Theorem, Consensus (Raft/Paxos), Clock Skew, & Conflict Resolution
- **Inti Konsep:**
  - **CAP Theorem:** Di sistem terdistribusi, saat jaringan terputus (*Partition*), sistem harus memilih antara menjaga **Consistency** (menolak request daripada memberi data basi) atau **Availability** (tetap menjawab meski data antar-node belum tentu sinkron).
  - **Consensus (Raft / Paxos):** Algoritma agar sekumpulan server sepakat memilih satu *leader* dan urutan log yang sama meski sebagian node mati.
  - **Clock Skew & Ordering:** Jam fisik di dua server berbeda tidak pernah identik persis—sehingga urutan kejadian di sistem terdistribusi tidak bisa hanya mengandalkan timestamp lokal (`Date.now()`).

### Causal Consistency
- **Inti Konsep:** Tingkat konsistensi di antara *strong* dan *eventual*: operasi yang memiliki hubungan sebab-akibat (misal komentar balasan muncul setelah komentar induknya) **dijamin terlihat berurutan oleh semua pengguna**, sedangkan event yang tidak berhubungan boleh terlihat dalam urutan berbeda.

### Linearizability vs Serializability
- **Inti Konsep:**
  - **Linearizability:** Jaminan konsistensi **satu objek** secara real-time di sistem terdistribusi—begitu operasi tulis selesai, semua pembaca berikutnya pasti melihat nilai terbaru tersebut.
  - **Serializability:** Jaminan isolasi **transaksi multi-objek** di database bahwa hasil eksekusi paralel beberapa transaksi setara dengan menjalankannya satu per satu secara berurutan.

### Partial Failure, Split Brain, & Gossip Protocol
- **Inti Konsep:**
  - **Partial Failure:** Kondisi ketika sebagian langkah proses multi-tahap berhasil tetapi langkah berikutnya gagal (berisiko meninggalkan data tidak konsisten), atau di jaringan ketika node yang **sangat lambat** tampak identik dengan node yang **sudah mati**—membutuhkan *timeout* dan *fencing* yang tepat.
  - **Split Brain:** Bencana ketika jaringan terputus menjadi dua kubu dan **kedua kubu sama-sama merasa dirinya Leader**, lalu menerima penulisan data yang saling bertentangan (dicegah dengan *quorum* dan *fencing token*).
  - **Gossip Protocol:** Protokol penyebaran informasi keanggotaan/status cluster secara desentralisasi mirip penyebaran gosip—tiap node rutin bertukar kabar dengan beberapa node acak hingga seluruh cluster tahu siapa yang hidup/mati.

---

## D. Ketahanan & Skala Produksi

### Circuit Breaker, Retry with Exponential Backoff & Jitter
- **Inti Konsep:** Tiga pola ketahanan (*resilience*) saat memanggil layanan eksternal yang sedang bermasalah:
  - **Exponential Backoff:** Menjeda percobaan ulang (*retry*) dengan waktu tunggu yang makin lama secara eksponensial (1s, 2s, 4s, 8s) agar tidak membombardir server yang sedang sekarat.
  - **Jitter:** Menambahkan sedikit waktu acak pada jeda *backoff* supaya ribuan client tidak melakukan *retry* di detik yang sama persis.
  - **Circuit Breaker:** Seperti sekring listrik—jika persentase kegagalan ke layanan eksternal melewati ambang batas, "putuskan sirkuit" sementara dan langsung kembalikan error/fallback tanpa menunggu *timeout*, lalu coba lagi perlahan setelah beberapa saat.
- **Konteks di Dunia Kerja:** *"Jangan retry tanpa backoff dan jitter, nanti layanan vendornya makin tumbang kena thundering herd."*

### Bulkheads & Timeouts Everywhere
- **Inti Konsep:**
  - **Bulkheads:** Mengisolasi sumber daya (thread pool, connection pool, queue) per fitur/vendor seperti sekat kapal agar kegagalan satu integrasi lambat tidak menghabiskan seluruh pool aplikasi.
  - **Timeouts Everywhere:** Selalu memasang batas waktu eksplisit pada setiap panggilan jaringan/DB agar thread tidak menggantung selamanya.

### Cascading Failures & Retry Storm
- **Inti Konsep:** Reaksi berantai ketika satu layanan hilir melambat → layanan hulu melakukan *retry* agresif tanpa *backoff/jitter* → trafik melonjak berkali-kali lipat (**Retry Storm**) → seluruh sistem ikut tumbang berantai.

### Tail Latency Amplification
- **Inti Konsep:** Jika satu halaman memanggil 20 microservice paralel dan tiap layanan punya latensi **P99** buruk, peluang minimal satu layanan lambat melonjak drastis sehingga seluruh halaman ikut lambat mengikuti respons paling lambat.

### Multi-Region Failover & Disaster Recovery (RPO vs RTO)
- **Inti Konsep:**
  - **RPO (*Recovery Point Objective*):** Batas maksimum **data yang boleh hilang** diukur dalam waktu saat bencana terjadi (misal RPO 5 menit = backup/replikasi minimal tiap 5 menit).
  - **RTO (*Recovery Time Objective*):** Batas maksimum **waktu pemulihan** sampai sistem kembali online setelah bencana (misal RTO 15 menit).
  - **Multi-Region Architecture:** Menjalankan sistem di beberapa wilayah geografis untuk menurunkan latensi lokal dan menyediakan **failover**, dengan tantangan sinkronisasi replikasi serta *conflict resolution*.

### Capacity Planning & Saturation
- **Inti Konsep:** Memprediksi batas kapasitas sistem sebelum antrean (*queueing*), **Saturation** (titik di mana CPU/memori/I/O penuh sehingga latensi melonjak eksponensial), dan biaya membengkak seiring pertumbuhan trafik.
