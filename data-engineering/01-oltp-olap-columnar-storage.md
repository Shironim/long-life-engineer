---
type: Learning Lesson
title: 01 — OLTP vs OLAP & Columnar Storage
description: Mengapa menjalankan query analitik (SUM, GROUP BY jutaan baris) langsung di database produksi aplikasi sering membuat aplikasi ikut lambat—dan mengapa format penyimpanan Columnar seperti Apache Parquet jauh lebih cepat u
tags:
  - data-engineering
status: active
generated:
  by: process:okf-bootstrap
  at: 2026-12-23T23:53:00+07:00
---

# 01 — OLTP vs OLAP & Columnar Storage

Mengapa menjalankan query analitik (`SUM`, `GROUP BY` jutaan baris) langsung di database produksi aplikasi sering membuat aplikasi ikut lambat—dan mengapa format penyimpanan **Columnar** seperti **Apache Parquet** jauh lebih cepat untuk analitik?

---

## 1. Teori & Cara Kerja

| Dimensi | OLTP (*Online Transaction Processing*) | OLAP (*Online Analytical Processing*) |
| :--- | :--- | :--- |
| **Tujuan** | Melayani user aplikasi (*checkout*, login, transfer) | Analitik bisnis, BI dashboard, training ML |
| **Pola Query** | Baca/tulis beberapa baris per transaksi (`WHERE id = ...`) | Scan jutaan baris, agregasi beberapa kolom (`SUM`, `AVG`) |
| **Orientasi Penyimpanan** | **Row-oriented** (semua kolom 1 baris bersebelahan) | **Column-oriented** (nilai dari 1 kolom disimpan bersebelahan) |
| **Contoh Sistem** | PostgreSQL, MySQL | ClickHouse, BigQuery, Snowflake, DuckDB |

### Mengapa Columnar Storage (Parquet) Sangat Cepat untuk Analitik?
1. **Column Pruning:** Jika tabel punya 50 kolom dan query hanya butuh `SELECT SUM(amount) FROM orders`, mesin OLAP hanya membaca file/blok kolom `amount` (mengabaikan 49 kolom lainnya!).
2. **Kompresi Tinggi:** Nilai dalam satu kolom bertipe sama dan sering berulang (mis. `status = 'PAID'`, `country = 'ID'`), sehingga *Run-Length Encoding (RLE)* dan *Dictionary Encoding* memampatkan data hingga 5x–10x lebih kecil.
3. **Predicate Pushdown (*Min/Max Zone Maps*):** Setiap *Row Group* di Parquet menyimpan statistik `min` dan `max` tiap kolom. Query `WHERE date = '2026-12-01'` langsung melompati blok yang rentangnya tidak mencakup tanggal tersebut tanpa mendekode isinya.

---

## 2. Contoh Sederhana: Perbedaan Layout *Row vs Columnar*

### Representasi Data Memori

```text
Data Tabel:
(id=1, country="ID", amount=50000)
(id=2, country="ID", amount=75000)
(id=3, country="SG", amount=20000)

Row-Oriented (OLTP):
[1, "ID", 50000 | 2, "ID", 75000 | 3, "SG", 20000]
-> Cepat mengambil seluruh profil id=2, lambat jika hanya ingin menjumlahkan amount.

Column-Oriented (OLAP / Parquet):
col_id:      [1, 2, 3]
col_country: ["ID" x2, "SG" x1]   <-- Run-Length Encoded!
col_amount:  [50000, 75000, 20000]
-> Menjumlahkan amount hanya membaca blok col_amount secara berurutan (SIMD/cache-friendly).
```

### Contoh Query Analitik Parquet Langsung dengan DuckDB (SQL)

```sql
-- Membaca hanya 2 kolom dari file Parquet di Object Storage/lokal
SELECT
    country,
    COUNT(*) AS total_orders,
    SUM(amount) AS revenue
FROM read_parquet('s3://data-lake/orders/year=2026/*.parquet')
WHERE status = 'PAID'
GROUP BY country;
```

---

## 3. Studi Kasus Nyata: *Memangkas Biaya Scan Cloud Warehouse*

Sebuah tim menyimpan log klik 5 TB dalam format JSON/CSV terkompresi di S3. Setiap query Athena/BigQuery memindai seluruh 5 TB karena parser harus membaca setiap baris dari awal hingga akhir. Setelah mengonversi ke **Apache Parquet** yang dipartisi per tanggal (`dt=YYYY-MM-DD`), query dashboard harian yang hanya membaca 3 kolom dari 7 hari terakhir turun dari scan `5 TB` menjadi `~12 GB`—memangkas biaya dan waktu eksekusi > 95%.

---

## 4. Cek Pemahaman

1. Mengapa format **Row-Oriented** tetap lebih unggul untuk transaksi *insert/update* 1 baris pelanggan di aplikasi OLTP?
2. Jelaskan bagaimana *Min/Max Zone Maps* pada file Parquet mempercepat query `WHERE amount > 1000000`.
3. Mengapa kompresi pada penyimpanan kolom jauh lebih efisien dibandingkan penyimpanan baris?
