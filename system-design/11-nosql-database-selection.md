---
type: Learning Lesson
title: 11 — Basis Data NoSQL & Pemilihan SQL vs. NoSQL
description: Database relasional (SQL) seperti PostgreSQL sangat kuat untuk transaksi ACID dan relasi antar-tabel (lihat Database SQL & Indexing serta Transaksi, ACID & Locking). Namun, ketika struktur data sangat bervariasi atau vol
tags:
  - system-design
status: active
generated:
  by: process:okf-bootstrap
  at: 2026-12-23T23:53:00+07:00
---

# 11 — Basis Data NoSQL & Pemilihan SQL vs. NoSQL

Database relasional (SQL) seperti PostgreSQL sangat kuat untuk transaksi ACID dan relasi antar-tabel (lihat [Database SQL & Indexing](02-database-sql-indexing.md) serta [Transaksi, ACID & Locking](03-transactions-acid-locks.md)). Namun, ketika struktur data sangat bervariasi atau volume tulis (*write*) melampaui kapasitas satu node SQL, arsitek sistem perlu memahami **NoSQL** beserta kriteria objektif untuk memilihnya.

---

## 1. Teori & Cara Kerja

**NoSQL (*Not Only SQL*)** bukan berarti "tanpa skema sama sekali" atau "lebih modern dari SQL"—melainkan keluarga database yang menukar fitur relasional umum (seperti `JOIN` lintas tabel atau transaksi multi-node penuh) demi fleksibilitas model data atau skalabilitas horizontal tulis yang tinggi.

### A. Tipe Utama NoSQL

```mermaid
flowchart TD
    Root["Pemilihan Database"] --> Rel{"Data butuh relasi ketat & ACID multi-baris?"}
    Rel -->|Ya| SQL["Relational / SQL (PostgreSQL, MySQL)"]
    Rel -->|Tidak / Pola Akses Spesifik| Type{"Bentuk Data & Pola Akses?"}
    Type -->|Dokumen hierarkis / atribut beragam| Doc["Document Store (MongoDB, Firestore)"]
    Type -->|Write sangat tinggi by Partition Key| Wide["Wide-Column Store (Cassandra, ScyllaDB)"]
    Type -->|Lookup key sederhana sub-ms| KV["Key-Value Store (Redis, DynamoDB KV)"]
```

1. **Document Databases (Berbasis JSON/BSON — MongoDB, Firestore):**
   - Menyimpan data sebagai **dokumen** mirip objek JSON yang dikelompokkan dalam *collection* (bukan *table* dan *row* kaku).
   - Mendukung **embedded sub-documents & arrays**: satu dokumen produk bisa langsung menyimpan spesifikasi dinamis (misalnya baju punya `ukuran/warna`, laptop punya `ram/cpu/gpu`) tanpa puluhan kolom `NULL` atau tabel *Entity-Attribute-Value* yang rumit.
   - Menggunakan *schema-on-read* (fleksibel per dokumen), tetapi di produksi tetap disarankan validasi skema di level aplikasi atau *JSON Schema* database agar data tidak berantakan.

2. **Wide-Column Stores (Berbasis *Column-Family* — Cassandra, ScyllaDB):**
   - Data diorganisasikan berdasarkan **Partition Key** (menentukan di node/mesin mana data disimpan) dan **Clustering / Sort Key** (menentukan urutan baris di dalam partisi tersebut).
   - **Mengapa penulisan (*write*) sangat cepat:** Alih-alih memperbarui struktur pohon B-Tree di lokasi acak pada disk seperti SQL, data baru langsung dicatat berurutan di akhir log (*append-only* via *Commit Log + Memtable + SSTable*). Pola ini mudah diskalakan secara horizontal ke banyak node.
   - **Konsekuensi penting:** Kamu harus mendesain tabel berdasarkan **query yang akan dijalankan** (*query-first modeling*). Tidak ada `JOIN` ad-hoc, dan query tanpa *Partition Key* memaksa database memindai seluruh node di klaster (*scatter-gather*) sehingga performanya sangat lambat.

3. **Key-Value Stores (Redis, Memcached) & Graph Databases:**
   - *Key-Value* unggul untuk akses super cepat `O(1)` berbasis satu key (cache, session, rate limit counter). *Graph* (Neo4j) unggul untuk penelusuran relasi berantai dalam (*friend-of-a-friend*, deteksi fraud jaringan).

### B. Matriks Perbandingan SQL vs. NoSQL

| Kriteria | Relational (SQL — PostgreSQL/MySQL) | Document (NoSQL — MongoDB) | Wide-Column (NoSQL — Cassandra/ScyllaDB) |
| :--- | :--- | :--- | :--- |
| **Struktur Data** | Tabel, baris, kolom ketat | Dokumen JSON/BSON bersarang | Partition Key + Clustering Key + Kolom dinamis |
| **Skema** | *Schema-on-write* (ketat, migrasi eksplisit) | Fleksibel (*schema-on-read*) | Terstruktur di key, kolom fleksibel per baris |
| **Relasi & `JOIN`** | Sangat kuat (`JOIN`, Foreign Key) | Terbatas (prefer *embedding* atau `$lookup` terbatas) | **Tidak ada `JOIN`** (denormalisasi per query) |
| **Konsistensi & Transaksi** | **ACID penuh** secara bawaan | ACID per-dokumen (multi-dokumen lebih mahal) | Umumnya *Tunable / Eventual Consistency* |
| **Skalabilitas Tulis** | Kuat di 1 node besar + *Read Replica*; *sharding* kompleks | *Replica set* + *auto-sharding* berbasis shard key | **Sangat tinggi** (multi-node linear write scale-out) |
| **Cocok Untuk** | Keuangan, order, inventory, SaaS B2B | Katalog produk variatif, CMS, profil/konfigurasi | Log event/IoT, time-series, riwayat chat masif |

### C. Trade-offs & Pitfalls

- **Memilih NoSQL karena mengira "tidak perlu desain skema":** Jika data aslinya sangat relasional (user, order, invoice, item, refund), memakai Document DB hanya memindahkan logika `JOIN` ke kode aplikasi (*N+1 query* di server) dan membuat data sulit dijaga konsistensinya.
- **Unbounded Document Growth (Document DB):** Memasukkan array yang tumbuh tanpa batas (misal semua komentar atau seluruh riwayat log ke dalam 1 dokumen user/post) akan menabrak batas ukuran dokumen (16 MB di MongoDB) dan memperlambat pembacaan.
- **Hot Partition (Wide-Column):** Memilih `Partition Key` yang buruk (misalnya `status = "ACTIVE"` atau tanggal hari ini saja) membuat seluruh trafik tulis menumpuk di 1 node saja sehingga keunggulan terdistribusi hilang.

---

## 2. Contoh Sederhana: Pemodelan Data Sama di SQL vs. Document vs. Wide-Column

Misalkan kita menyimpan **Katalog Produk** (atribut berbeda tiap kategori) dan **Event Log Aktivitas**:

### A. Document Store (MongoDB-style JSON untuk Produk Multi-Kategori)

Satu *collection* `products` dapat menyimpan struktur spesifikasi yang berbeda antar-kategori dalam satu format dokumen:

```json
{
  "_id": "prod_laptop_01",
  "category": "electronics",
  "name": "ThinkBook 14",
  "priceRupiah": 12500000,
  "specs": { "cpu": "Ryzen 7", "ramGb": 16, "storageGb": 512 }
}
```

### B. Wide-Column Store (CQL-style untuk Event Log per Perangkat IoT)

```sql
-- Query target: "Ambil 50 event terbaru milik device_id tertentu"
CREATE TABLE device_events (
    device_id text,
    event_time timestamp,
    metric_name text,
    value double,
    PRIMARY KEY ((device_id), event_time)
) WITH CLUSTERING ORDER BY (event_time DESC);
```
Dengan `device_id` sebagai **Partition Key** dan `event_time DESC` sebagai **Clustering Key**, semua event milik satu perangkat tersimpan berurutan di disk sehingga `SELECT * FROM device_events WHERE device_id = 'dev_9' LIMIT 50` berjalan sangat cepat!

---

## 3. Contoh Lebih Kompleks: *Decision Framework* Memilih Database di Kode/Arsitektur

Sebelum memilih database baru, evaluasi **4 pertanyaan wajib**:
1. **Apakah butuh transaksi atomik lintas banyak entitas & integritas ketat?** (Contoh: transfer saldo, potong stok, ledger pembayaran) → **Wajib SQL**.
2. **Apakah pola query belum semua diketahui di awal dan sering butuh filter/agregasi ad-hoc?** → **SQL** jauh lebih fleksibel daripada Wide-Column.
3. **Apakah satu entitas punya bentuk atribut sangat heterogen dan hampir selalu dibaca utuh?** (Contoh: form dinamis, artikel CMS, metadata produk) → **Document DB** (atau PostgreSQL dengan `JSONB` jika masih butuh `JOIN` dengan tabel order/user!).
4. **Apakah beban tulis mencapai puluhan ribu hingga jutaan *insert/sec* dengan pola baca terikat 1 key utama?** (Contoh: telemetri sensor, audit stream, pesan chat per `channel_id`) → **Wide-Column Store**.

---

## 4. Studi Kasus Nyata: Menentukan Database untuk 3 Aplikasi Berbeda

| Skenario Aplikasi | Pilihan Tepat | Alasan Teknis & Pola Data |
| :--- | :--- | :--- |
| **1. Dompet Digital & Checkout E-Commerce** | **SQL (PostgreSQL)** | Saldo rekening dan stok barang tidak boleh korup/negatif; butuh transaksi ACID, `CHECK` constraint, `JOIN` order-payment-user, dan laporan keuangan akurat. |
| **2. Marketplace dengan 500 Kategori Produk Berbeda** | **Hybrid: PostgreSQL + Document DB (atau `JSONB`)** | Transaksi/order tetap di PostgreSQL; katalog spesifikasi produk dinamis (sepatu vs elektronik vs properti) disimpan di Document DB agar tidak perlu mengubah skema tabel setiap ada kategori baru. |
| **3. Sistem Pelacakan GPS Armada & Log Sensor IoT (100rb titik/detik)** | **Wide-Column (ScyllaDB / Cassandra)** | Beban *write-heavy* sangat tinggi dan data selalu diakses berdasarkan `(vehicle_id, time_bucket)` terbaru tanpa perlu `JOIN` lintas entitas. |

---

## 5. Cek Pemahaman / Latihan Mini

1. Sebuah tim membangun aplikasi **Sistem Booking Hotel** (kamar, reservasi, pembayaran, pembatalan, refund). Mereka tergoda memakai Wide-Column NoSQL karena mendengar "NoSQL lebih cepat dan mudah di-scale". Masalah apa saja yang akan mereka hadapi? Database apa yang sebenarnya lebih tepat?
2. Pada Document Database, kapan sebaiknya kita melakukan **embedding** (menyimpan sub-dokumen di dalam dokumen induk) dibanding **referencing** (menyimpan ID dan melakukan query terpisah)?
3. Mengapa di Cassandra/ScyllaDB sebuah query `SELECT * FROM device_events WHERE metric_name = 'cpu_temp'` (tanpa menyertakan `Partition Key`) sangat berbahaya di klaster produksi?
4. Kapan fitur `JSONB` di PostgreSQL sudah cukup sehingga tim tidak perlu menambah infrastruktur Document Database terpisah?
