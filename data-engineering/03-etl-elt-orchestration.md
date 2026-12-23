---
type: Learning Lesson
title: 03 — ETL vs ELT & Pipeline Orchestration
description: "Memindahkan data dari sumber mentah ke Data Warehouse membutuhkan orkestrasi yang andal. Dua paradigma utamanya adalah ETL dan ELT, dengan satu syarat mutlak di produksi: pipeline harus idempoten."
tags:
  - data-engineering
status: active
generated:
  by: process:okf-bootstrap
  at: 2026-12-23T23:53:00+07:00
---

# 03 — ETL vs ELT & Pipeline Orchestration

Memindahkan data dari sumber mentah ke Data Warehouse membutuhkan orkestrasi yang andal. Dua paradigma utamanya adalah **ETL** dan **ELT**, dengan satu syarat mutlak di produksi: **pipeline harus idempoten**.

---

## 1. Teori & Cara Kerja

- **ETL (*Extract → Transform → Load*):** Data diambil dari sumber, dibersihkan/diagregasi di server pemroses terpisah (mis. Spark/Python), baru hasilnya dimuat ke Warehouse. Cocok jika data mengandung PII sensitif yang wajib disamarkan (*redacted*) sebelum masuk Warehouse.
- **ELT (*Extract → Load → Transform*):** Data mentah dimuat apa adanya ke Cloud Warehouse / Lakehouse terlebih dahulu, lalu ditransformasi menggunakan kekuatan komputasi SQL Warehouse itu sendiri (mis. dengan **dbt**). Keunggulannya: data mentah tersimpan sehingga jika logika bisnis berubah, transformasi bisa dijalankan ulang tanpa menarik ulang data dari sumber.

### Prinsip Emas Orkestrasi: *Idempotent Backfill*
Pipeline pasti akan gagal suatu hari (network timeout, OOM, bug logika). Jika job tanggal `2026-12-10` dijalankan ulang (*retry* atau *backfill*), hasilnya **harus identik**—tidak boleh menggandakan baris!

Cara membuat pipeline idempoten:
- **Delete-Write / Partition Overwrite:** Hapus atau timpa partisi tanggal target (`dt = '2026-12-10'`) secara atomik, alih-alih sekadar `INSERT INTO`.
- **MERGE / Upsert:** Gunakan kunci unik bisnis untuk memperbarui baris yang sudah ada dan menyisipkan yang baru.

---

## 2. Contoh Sederhana: Transformasi SQL Idempoten (*Partition Overwrite*)

```sql
-- Jalankan dalam satu transaksi (atau atomic partition replace di BigQuery/Iceberg)
BEGIN;

DELETE FROM analytics.daily_revenue
WHERE report_date = DATE '2026-12-10';

INSERT INTO analytics.daily_revenue (report_date, country, total_revenue, order_count)
SELECT
    DATE(created_at) AS report_date,
    country,
    SUM(amount) AS total_revenue,
    COUNT(*) AS order_count
FROM raw.orders
WHERE created_at >= TIMESTAMP '2026-12-10 00:00:00'
  AND created_at <  TIMESTAMP '2026-12-11 00:00:00'
  AND status = 'PAID'
GROUP BY 1, 2;

COMMIT;
```

**Mengapa memakai rentang setengah-terbuka (`>= 00:00:00` dan `< hari_berikutnya`)?**
Agar baris pada `23:59:59.999` tidak pernah terlewat atau terhitung ganda di dua hari berbeda!

---

## 3. Studi Kasus Nyata: *Orkestrasi DAG (Airflow / Dagster / Temporal)*

Dalam pipeline harian:
1. `extract_orders` dan `extract_users` berjalan **paralel** (tidak saling bergantung).
2. `build_fct_orders` hanya berjalan jika **kedua** ekstraksi di atas sukses (*dependency edge* di DAG).
3. `test_data_quality` berjalan setelah `build_fct_orders`; jika gagal (mis. ada `total_revenue < 0`), task `publish_dashboard_cache` dibatalkan dan tim menerima alert sebelum angka rusak tampil ke eksekutif.

---

## 4. Cek Pemahaman

1. Mengapa pola **ELT** memudahkan tim melakukan *re-processing* saat definisi metrik bisnis (mis. definisi *Active User*) berubah?
2. Apa yang terjadi jika pipeline harian hanya menggunakan `INSERT INTO` tanpa `DELETE` partisi atau `MERGE` saat terjadi *retry* otomatis?
3. Mengapa *Orchestrator* (seperti Airflow/Dagster) memodelkan pipeline sebagai **DAG (*Directed Acyclic Graph*)**?
