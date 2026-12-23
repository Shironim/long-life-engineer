---
type: Glossary Domain
title: 04. Database Engineering & Internals
description: Istilah-istilah di domain ini membahas cara kerja internal database (penyimpanan disk, memori, query planner), transaksi & concurrency control, akses data dari aplikasi, serta migrasi skema aman di produksi.
tags:
  - glossary
status: active
generated:
  by: process:okf-bootstrap
  at: 2026-12-23T23:53:00+07:00
---

# 04. Database Engineering & Internals

Istilah-istilah di domain ini membahas **cara kerja internal database** (penyimpanan disk, memori, query planner), **transaksi & concurrency control**, **akses data dari aplikasi**, serta **migrasi skema aman di produksi**.

> **Batas Domain:** Fokus pada database operasional (OLTP/relasional & storage engine). Pipeline analitik, warehouse, dan streaming data ada di [05. Data Engineering & Analytics](05-data-engineering-dan-analytics.md). Replikasi multi-node, sharding, dan transaksi lintas-service (2PC/Saga) ada di [06. Distributed Systems & System Design](06-distributed-systems-dan-system-design.md).

---

## B-Tree vs LSM-Tree (*Storage Engine*)

- **Inti Konsep:** Dua arsitektur utama mesin penyimpanan database di disk. **B-Tree** memperbarui halaman data di tempat (*in-place update*, sangat stabil untuk baca dan *range scan*), sedangkan **LSM-Tree** (*Log-Structured Merge-Tree*) menulis data secara berurutan (*append-only*) ke **MemTable** di RAM lalu menggabungkannya (*flush* & *compaction*) ke file **SSTable** yang *immutable*.
- **Konteks di Dunia Kerja:** *"Workload sensor IoT kita 95% write—pakai engine berbasis LSM-Tree seperti RocksDB atau Cassandra supaya tidak kena bottleneck random I/O B-Tree."*
- **Contoh Nyata:** PostgreSQL dan MySQL InnoDB memakai B-Tree; RocksDB, Pebble, dan Cassandra memakai LSM-Tree.

---

## WAL (*Write-Ahead Log*), Buffer Pool & Dirty Page

- **Inti Konsep:** **Buffer Pool** adalah cache halaman database di RAM. Halaman yang sudah diubah di RAM tetapi belum ditulis ke file tabel utama disebut **Dirty Page**. **WAL** adalah log perubahan berurutan di disk yang wajib di-`fsync` **sebelum** transaksi dianggap `COMMIT`, sehingga data bisa dipulihkan jika listrik mati mendadak.
- **Konteks di Dunia Kerja:** *"Latensi tulis melonjak setiap 5 menit karena checkpoint mem-flush terlalu banyak dirty page dari Buffer Pool sekaligus."*
- **Contoh Nyata:** Saat crash sebelum *checkpoint*, database membaca ulang WAL sejak *checkpoint* terakhir (*crash recovery*) untuk memulihkan transaksi yang sudah `COMMIT`.

---

## ACID vs Eventual Consistency

- **Inti Konsep:**
  - **ACID (*Atomicity, Consistency, Isolation, Durability*):** Jaminan transaksi database relasional bahwa perubahan data bersifat "semua berhasil atau semua batal" dan langsung konsisten saat itu juga.
  - **Eventual Consistency:** Model di sistem terdistribusi di mana data di semua node/layanan tidak langsung sama seketika setelah ditulis, tetapi dijamin akan sinkron dalam hitungan milidetik hingga detik berikutnya.
- **Konteks di Dunia Kerja:** *"Saldo dompet wajib ACID, tapi jumlah likes atau sinkronisasi search index boleh eventual consistency."*

---

## Atomic Rollback

- **Inti Konsep:** Pembatalan menyeluruh semua perubahan dalam satu transaksi database ketika terjadi error di tengah jalan, sehingga tidak pernah ada penulisan sebagian (*partial write*).
- **Konteks di Dunia Kerja:** *"Insert order berhasil tapi kurangi stok gagal—pastikan keduanya dalam satu transaksi DB supaya atomic rollback berjalan otomatis."*
- **Bedanya dengan Istilah Mirip:** *Atomic Rollback* berlaku di dalam satu database transaksi ACID. Untuk alur lintas-service/database terpisah, gunakan **Saga / Compensation Pattern** (di [06. Distributed Systems & System Design](06-distributed-systems-dan-system-design.md)).

---

## MVCC, Table Bloat & Vacuum

- **Inti Konsep:** **MVCC (*Multi-Version Concurrency Control*)** menjaga agar pembaca (`SELECT`) dan penulis (`UPDATE`/`DELETE`) tidak saling memblokir dengan menyimpan beberapa versi baris sekaligus. Versi lama yang sudah kedaluwarsa (*dead tuples*) menumpuk menjadi **Table Bloat** sampai dibersihkan oleh **Autovacuum** (di PostgreSQL) atau *Purge Thread* (di InnoDB).
- **Konteks di Dunia Kerja:** *"Jangan biarkan transaksi `idle in transaction` terbuka berjam-jam, nanti autovacuum tidak bisa membersihkan dead tuples dan ukuran tabel membengkak."*
- **Contoh Nyata:** Tabel antrean yang di-update 1.000 kali per detik membengkak dari `100 MB` menjadi `4 GB` jika `autovacuum` tidak di-tuning.

---

## Isolation Levels & Lost Updates

- **Inti Konsep:**
  - **Isolation Levels:** Tingkat perlindungan transaksi SQL dari gangguan transaksi lain yang berjalan bersamaan (*Read Committed*, *Repeatable Read*, *Serializable*)—makin ketat makin aman, tetapi makin berat biaya *lock* atau risiko *serialization retry*-nya.
  - **Lost Updates:** Bug ketika dua transaksi membaca nilai yang sama (`saldo = 100`), lalu keduanya menulis pembaruan masing-masing sehingga pembaruan pertama tertimpa dan hilang.
- **Konteks di Dunia Kerja:** *"Di level `Read Committed`, pola read-modify-write di aplikasi rawan lost update—gunakan atomic `UPDATE ... SET saldo = saldo - ?` atau locking."*

---

## Optimistic Locking vs Pessimistic Locking

- **Inti Konsep:** Dua strategi mencegah dua proses menimpa data yang sama secara bersamaan (*race condition*):
  - **Pessimistic Locking:** Mengunci baris data di database (`SELECT ... FOR UPDATE`) sejak awal hingga transaksi selesai, memaksa proses lain menunggu.
  - **Optimistic Locking:** Tidak mengunci di awal, tetapi membawa nomor `version` atau `updated_at`; saat menyimpan, sistem mengecek apakah versinya masih sama—jika sudah berubah, transaksi ditolak dan diulang.
- **Konteks di Dunia Kerja:** *"Karena konflik edit jarang terjadi, pakai optimistic locking saja pakai kolom `version` supaya database tidak macet kena lock."*

---

## Query Planner, Cost-Based Optimizer & Hash/Merge Join

- **Inti Konsep:** **Cost-Based Optimizer (CBO)** adalah komponen database yang membaca statistik distribusi data tabel untuk memilih rencana eksekusi termurah (*execution plan*), termasuk memilih algoritma `JOIN`: **Nested Loop** (cocok untuk tabel luar kecil + index), **Hash Join** (bangun hash table di RAM), atau **Merge Join** (dua sisi sudah terurut).
- **Konteks di Dunia Kerja:** *"Query ini lambat karena statistik tabel belum di-`ANALYZE`, jadi planner salah pilih Nested Loop padahal harusnya Hash Join."*
- **Contoh Nyata:** Menjalankan `EXPLAIN (ANALYZE, BUFFERS)` dan melihat `estimated rows=1` padahal `actual rows=500000`.

---

## N+1 Query Problem & Query Batching

- **Inti Konsep:**
  - **N+1 Query Problem:** Bug performa klasik ketika aplikasi menjalankan **1 query** untuk mengambil N data induk, lalu secara tidak sadar menjalankan **N query tambahan** di dalam loop untuk mengambil relasi tiap data.
  - **Query Batching:** Menggabungkan ratusan query kecil terpisah menjadi satu query massal (`WHERE id IN (...)` atau multi-row `INSERT`) untuk memangkas *round-trip* jaringan.
- **Konteks di Dunia Kerja:** *"Halaman daftar order ini lambat karena kena N+1 query saat ambil nama customer—pakai eager loading atau `WHERE IN`."*

---

## ORM vs Query Builder vs Raw SQL

- **Inti Konsep:**
  - **ORM (*Object-Relational Mapping*):** Memetakan tabel database ke objek/kelas di bahasa pemrograman (contoh: Prisma, Eloquent, GORM, SQLAlchemy).
  - **Query Builder:** Menyusun perintah SQL secara terprogram menggunakan method rantai (contoh: Knex, Kysely) tanpa abstraksi model penuh.
  - **Raw SQL:** Menulis query SQL murni langsung untuk kontrol penuh dan performa maksimal.
- **Konteks di Dunia Kerja:** *"Untuk CRUD biasa pakai ORM saja biar cepat, tapi untuk report analitik yang join banyak tabel, tulis Raw SQL."*

---

## Normalization vs Denormalization

- **Inti Konsep:**
  - **Normalization:** Memecah tabel agar tidak ada duplikasi data dan operasi tulis/update selalu konsisten di satu tempat.
  - **Denormalization:** Sengaja menduplikasi sebagian kolom agar query baca super cepat tanpa banyak `JOIN` (dengan konsekuensi sinkronisasi tulis lebih rumit).
- **Konteks di Dunia Kerja:** *"Di tabel `order_items`, kita denormalisasi `unit_price` saat transaksi terjadi supaya histori nota tidak berubah meski harga katalog naik."*

---

## Connection Pooling (*Session vs Transaction Pooling*)

- **Inti Konsep:** Menjaga sejumlah koneksi database tetap terbuka dan menempatkan perantara (seperti **PgBouncer**) di depan database agar ribuan koneksi aplikasi berbagi puluhan koneksi database aktif tanpa membayar *TCP + TLS + Auth handshake* berulang kali. Pada **Transaction Pooling**, koneksi DB dikembalikan ke pool segera setelah `COMMIT`/`ROLLBACK` selesai.
- **Konteks di Dunia Kerja:** *"Kita punya 300 pod Kubernetes—aktifkan transaction pooling di PgBouncer supaya Postgres tidak kehabisan RAM karena ribuan proses koneksi."*
- **Contoh Nyata:** 4.000 koneksi klien dari layanan microservice dilayani oleh `default_pool_size = 25` koneksi PostgreSQL.

---

## Schema, Migration, & Zero-Downtime Migration (Expand-Contract)

- **Inti Konsep:**
  - **Schema:** Struktur resmi tabel, kolom, tipe data, dan relasi di database (atau struktur JSON/Protobuf).
  - **Migration:** Skrip perubahan struktur database yang tercatat versinya (*versioned*).
  - **Expand-Contract:** Pola mengubah kolom/tabel di produksi tanpa mematikan aplikasi (*zero-downtime*) melalui 3 tahap: tambah kolom baru (*expand*), migrasikan pembacaan/penulisan kode, lalu hapus kolom lama (*contract*).
- **Konteks di Dunia Kerja:** *"Jangan langsung rename kolom `name` jadi `full_name` di satu deploy karena server versi lama masih query `name`—pakai pola expand-contract."*

---

## DDL Lock Linting

- **Inti Konsep:** Pemeriksaan statis terhadap skrip migrasi SQL untuk mendeteksi query berbahaya yang mengunci tabel produksi (misal `CREATE INDEX` tanpa `CONCURRENTLY`, atau menambah kolom `NOT NULL` tanpa nilai `DEFAULT`/validasi bertahap).
- **Contoh Nyata:** Menggunakan `squawk` untuk PostgreSQL DDL di pipeline CI sebelum migrasi dijalankan ke produksi.

---

## Orphan Record

- **Inti Konsep:** Baris data "yatim" yang relasi induknya sudah hilang atau tidak valid akibat kegagalan parsial, penghapusan tanpa *foreign key constraint*, atau validasi lintas-lapisan yang bolong.
- **Konteks di Dunia Kerja:** *"Ditemukan 14 orphan record di `order_items` yang `order_id`-nya sudah tidak ada; tambahkan foreign key constraint dan bersihkan lewat migrasi."*

---

## Atomic Transaction & Lock Ordering

- **Inti Konsep:**
  - **Atomic Transaction:** Eksekusi beberapa perubahan data dalam satu unit kerja (`BEGIN ... COMMIT`) yang bersifat *all-or-nothing*—jika satu langkah gagal, seluruh perubahan dibatalkan (*rollback*) tanpa menyisakan *partial writes*.
  - **Lock Ordering:** Disiplin selalu mengunci beberapa baris/tabel dalam urutan deterministik yang sama (misal `ORDER BY id ASC` sebelum `SELECT ... FOR UPDATE`) agar dua transaksi konkuren tidak saling menunggu dalam siklus *deadlock*.
- **Konteks di Dunia Kerja:** *"Saat memotong stok beberapa SKU sekaligus, urutkan `sku_id` secara ascending sebelum mengambil lock di dalam transaksi atomik supaya bebas deadlock."*

---

## Sequential Scan vs Index Scan (`EXPLAIN (ANALYZE, BUFFERS)`)

- **Inti Konsep:** Perbedaan strategi pembacaan tabel oleh *query planner*: **Sequential Scan** membaca seluruh halaman tabel satu per satu (mahal pada tabel jutaan baris), sedangkan **Index Scan** langsung melompat ke lokasi baris lewat struktur indeks; keduanya dibuktikan secara empiris menggunakan `EXPLAIN (ANALYZE, BUFFERS)` yang menampilkan rencana eksekusi, waktu nyata, dan jumlah *buffer hit/read*.
- **Konteks di Dunia Kerja:** *"Jangan menebak query sudah cepat—lampirkan output `EXPLAIN (ANALYZE, BUFFERS)` untuk membuktikan tidak ada sequential scan di tabel `invoices` yang berisi 2 juta baris."*
- **Bedanya dengan Istilah Mirip:** `EXPLAIN` tanpa `ANALYZE` hanya menampilkan **estimasi** biaya planner; `EXPLAIN (ANALYZE, BUFFERS)` benar-benar menjalankan query (gunakan di dalam `BEGIN; ... ROLLBACK;` untuk query mutasi) dan melaporkan metrik I/O aktual.

---

## Point-in-Time Recovery (PITR)

- **Inti Konsep:** Mekanisme pemulihan database ke **titik waktu spesifik di masa lalu** (hingga presisi detik) dengan menggabungkan *base backup* fisik penuh dan pemutaran ulang arsip *Write-Ahead Log (WAL)* secara berurutan.
- **Konteks di Dunia Kerja:** *"Jika migrasi destruktif atau `DELETE` tanpa `WHERE` terlanjur jalan pukul 14:03, PITR memungkinkan kita memulihkan database ke kondisi tepat pukul 14:02."*
- **Bedanya dengan Istilah Mirip:** Backup snapshot harian hanya memulihkan data ke jadwal snapshot terakhir (RPO hingga 24 jam); PITR menekan kehilangan data ke hitungan detik/menit selama arsip WAL terkelola dan rutin diuji *restore*-nya.
