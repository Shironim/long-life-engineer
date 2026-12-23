---
type: Learning Lesson
title: 06 — Data Warehouse vs Data Lakehouse
description: "Dulu perusahaan harus memelihara dua sistem terpisah: Data Lake (S3 berisi file mentah murah, tapi kacau tanpa transaksi) dan Data Warehouse (terstruktur dengan SQL & ACID, tapi mahal dan terkunci pada satu vendor). Data"
tags:
  - data-engineering
status: active
generated:
  by: process:okf-bootstrap
  at: 2026-12-23T23:53:00+07:00
---

# 06 — Data Warehouse vs Data Lakehouse

Dulu perusahaan harus memelihara dua sistem terpisah: **Data Lake** (S3 berisi file mentah murah, tapi kacau tanpa transaksi) dan **Data Warehouse** (terstruktur dengan SQL & ACID, tapi mahal dan terkunci pada satu vendor). **Data Lakehouse** menyatukan keduanya.

---

## 1. Teori & Cara Kerja

| Arsitektur | Penyimpanan | Format & Tata Kelola | Kelebihan & Kekurangan |
| :--- | :--- | :--- | :--- |
| **Data Warehouse** (Snowflake, BigQuery, Redshift) | Proprietary terkelola | Tabel SQL terkelola, ACID penuh | Performa SQL tinggi & mudah dipakai, tetapi biaya storage/compute terikat vendor (*vendor lock-in*) |
| **Data Lake Tradisional** (S3 + Parquet mentah) | Object Storage (S3/GCS) | File Parquet/JSON tanpa metadata transaksi | Sangat murah & terbuka untuk ML/Spark, tetapi rawan *corrupt read* saat tulis paralel, sulit `UPDATE/DELETE` (GDPR) |
| **Data Lakehouse** (Apache Iceberg, Delta Lake, Hudi) | Object Storage (S3/GCS) | **Metadata Layer** (*manifest/transaction log*) di atas file Parquet | **ACID transactions, Schema Evolution, Time Travel**, dan bisa dibaca multi-engine (Spark, Trino, DuckDB, Flink) |

### Bagaimana Apache Iceberg / Delta Lake Memberikan ACID di Atas S3?
Object Storage (S3) tidak mendukung modifikasi sebagian file atau transaksi lintas-file. Lakehouse menyelesaikannya dengan **Snapshot Metadata**:
- Setiap `INSERT`, `UPDATE`, atau `DELETE` **tidak mengubah file Parquet lama**; ia menulis file Parquet baru lalu membuat file **snapshot metadata baru** secara atomik (*optimistic concurrency*).
- Pembaca (*reader*) selalu membaca daftar file dari snapshot terbaru yang sudah di-`commit`—sehingga pembaca tidak pernah melihat file setengah tertulis!
- Karena snapshot lama masih tersimpan (hingga di-`expire`), kita bisa menjalankan **Time Travel** (`SELECT * FROM orders VERSION AS OF 123` atau `TIMESTAMP AS OF 'yesterday'`).

---

## 2. Contoh Sederhana: *Time Travel & ACID Merge* di Lakehouse (Iceberg SQL)

```sql
-- 1. Upsert (MERGE) aman secara ACID di atas file Parquet S3
MERGE INTO lakehouse.orders AS target
USING staging.orders_cdc AS src
ON target.order_id = src.order_id
WHEN MATCHED AND src.op = 'd' THEN DELETE
WHEN MATCHED THEN UPDATE SET status = src.status, updated_at = src.updated_at
WHEN NOT MATCHED THEN INSERT *;

-- 2. Time Travel: memeriksa kondisi tabel sebelum job bermasalah berjalan
SELECT COUNT(*), SUM(amount)
FROM lakehouse.orders
TIMESTAMP AS OF '2026-12-16 09:00:00';
```

---

## 3. Studi Kasus Nyata: *Menghindari Duplikasi Data & Kepatuhan GDPR*

1. **Penghapusan Data User (GDPR / UU PDP):** Pada Data Lake Parquet mentah, menghapus 1 `user_id` mengharuskan menulis ulang ratusan GB file secara manual dan berisiko merusak query yang sedang jalan. Dengan **Iceberg/Delta Lake**, perintah `DELETE FROM users WHERE user_id = 99` berjalan atomik lewat metadata snapshot dan *copy-on-write* / *merge-on-read*.
2. **Multi-Engine Tanpa Salin Data:** Tim Data Analyst memakai **Trino/DuckDB** untuk dashboard SQL, sementara tim ML memakai **Spark/PyTorch** membaca file Parquet yang sama persis dari S3 tanpa perlu ETL ganda.

---

## 4. Cek Pemahaman

1. Mengapa Data Lake tradisional (hanya menaruh file Parquet di S3) tidak mendukung transaksi ACID saat ada pembaca dan penulis bersamaan?
2. Bagaimana mekanisme **Snapshot** di Apache Iceberg / Delta Lake memungkinkan fitur *Time Travel*?
3. Apa keuntungan menggunakan *open table format* (Iceberg/Delta) dibandingkan mengunci seluruh data analitik di format internal satu vendor Warehouse?
