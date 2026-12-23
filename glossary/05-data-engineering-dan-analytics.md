---
type: Glossary Domain
title: 05. Data Engineering & Analytics
description: Istilah-istilah di domain ini membahas pipeline data analitik, pemodelan data warehouse & lakehouse, stream processing, serta tata kelola kualitas data.
tags:
  - glossary
status: active
generated:
  by: process:okf-bootstrap
  at: 2026-12-23T23:53:00+07:00
---

# 05. Data Engineering & Analytics

Istilah-istilah di domain ini membahas **pipeline data analitik**, **pemodelan data warehouse & lakehouse**, **stream processing**, serta **tata kelola kualitas data**.

> **Batas Domain:** Fokus pada pemrosesan dan penyimpanan data analitik (OLAP, ETL/ELT, CDC, streaming). Database transaksional (OLTP), query planner, dan locking dibahas di [04. Database Engineering & Internals](04-database-engineering-dan-internals.md).

---

## OLTP vs OLAP & Columnar Storage (Parquet)

- **Inti Konsep:** **OLTP** (*Online Transaction Processing*) melayani transaksi aplikasi harian secara *row-oriented* (PostgreSQL/MySQL), sedangkan **OLAP** (*Online Analytical Processing*) melayani agregasi jutaan baris secara **column-oriented** (BigQuery, ClickHouse, file **Apache Parquet**).
- **Konteks di Dunia Kerja:** *"Jangan jalankan query dashboard bulanan ke DB OLTP produksi; ekspor ke format columnar Parquet di Data Lake dan query lewat OLAP."*
- **Contoh Nyata:** Query `SELECT SUM(amount)` pada file Parquet hanya membaca blok kolom `amount` (*column pruning*) dan melompati blok yang tidak relevan (*predicate pushdown*).

---

## Star Schema & SCD Type 2 (*Slowly Changing Dimension*)

- **Inti Konsep:** **Star Schema** memisahkan **Fact Table** (data peristiwa kuantitatif seperti transaksi) dan **Dimension Table** (konteks seperti profil user/produk). **SCD Type 2** menyimpan perubahan atribut dimensi sebagai baris baru dengan rentang `valid_from`–`valid_to` agar riwayat masa lalu tetap akurat.
- **Konteks di Dunia Kerja:** *"Gunakan SCD Type 2 untuk `dim_customers` supaya transaksi tahun lalu tetap tercatat di tier `Silver` meskipun user-nya sekarang sudah `Gold`."*
- **Contoh Nyata:** Menautkan transaksi di `fct_orders` ke `customer_sk` (*surrogate key*) versi pelanggan pada tanggal transaksi terjadi.

---

## ETL vs ELT & Idempotent Backfill

- **Inti Konsep:** **ETL** (*Extract-Transform-Load*) mengolah data sebelum masuk Warehouse, sedangkan **ELT** (*Extract-Load-Transform*) memuat data mentah dulu lalu mengolahnya di dalam Warehouse dengan SQL (misal dbt). **Idempotent Backfill** menjamin menjalankan ulang pipeline untuk tanggal yang sama tidak pernah menghasilkan data ganda.
- **Konteks di Dunia Kerja:** *"Pastikan job harian kita idempoten dengan partition overwrite, jadi kalau gagal di tengah malam bisa langsung di-rerun aman."*
- **Contoh Nyata:** Menghapus partisi `dt = '2026-12-10'` lalu mengisinya kembali dalam satu transaksi atomik.

---

## CDC (*Change Data Capture*)

- **Inti Konsep:** Teknik menangkap setiap perubahan `INSERT`, `UPDATE`, dan `DELETE` dari **WAL/Binlog** database secara *near real-time* (misal memakai **Debezium**) tanpa membebani database produksi dengan query polling berkala.
- **Konteks di Dunia Kerja:** *"Pakai log-based CDC ke Kafka supaya Data Warehouse dan Elasticsearch dapat update real-time termasuk event hard delete."*
- **Bedanya dengan Istilah Mirip:** CDC membaca skema internal tabel langsung dari WAL, sedangkan **Outbox Pattern** (di [06. Distributed Systems & System Design](06-distributed-systems-dan-system-design.md)) menulis payload event domain khusus ke tabel `outbox` oleh aplikasi.

---

## Watermark, Windowing & Late Data (*Stream Processing*)

- **Inti Konsep:** Pada *Stream Processing* (Flink/Kafka Streams), **Windowing** membagi aliran event tak terbatas menjadi potongan waktu (*Tumbling/Sliding/Session*). **Watermark** adalah batas waktu kesabaran sistem sebelum menutup window; event yang tiba setelah watermark disebut **Late Data**.
- **Konteks di Dunia Kerja:** *"Agregasi metrik wajib pakai Event Time dengan watermark 30 detik supaya sinyal HP yang putus sebentar tidak mengacaukan grafik."*
- **Contoh Nyata:** Event transaksi pukul `10:00:10` yang baru sampai ke server pukul `10:00:25` tetap masuk ke window `[10:00–10:01)` selama watermark belum lewat.

---

## Data Lakehouse & Time Travel

- **Inti Konsep:** Arsitektur yang menambahkan lapisan metadata transaksi **ACID** (seperti **Apache Iceberg** atau **Delta Lake**) di atas file Parquet pada Object Storage (S3/GCS). Fitur **Time Travel** memungkinkan query membaca kondisi tabel pada snapshot/waktu masa lalu.
- **Konteks di Dunia Kerja:** *"Dengan Iceberg di S3, kita bisa `MERGE` data CDC secara ACID dan melakukan Time Travel kalau pipeline kemarin sempat salah transformasi."*
- **Contoh Nyata:** Menjalankan `SELECT * FROM orders TIMESTAMP AS OF '2026-12-16 09:00:00'` untuk audit.

---

## Data Contract & Write-Audit-Publish (WAP)

- **Inti Konsep:** **Data Contract** adalah perjanjian skema & SLA antara tim produser (backend) dan konsumer (data/ML) yang divalidasi di CI/CD. **Write-Audit-Publish (WAP)** adalah pola menulis hasil pipeline ke cabang staging dulu, menjalankan tes kualitas, baru mempublikasikannya ke produksi jika lolos.
- **Konteks di Dunia Kerja:** *"Terapkan Data Contract dan WAP supaya perubahan tipe kolom di backend tidak diam-diam merusak dashboard revenue."*
- **Contoh Nyata:** Pipeline menahan publikasi tabel `fct_orders` karena tes `not_null` atau `unique` gagal di tahap *Audit*.
