---
type: Learning Lesson
title: 02 — Analytical Data Modeling (Star Schema & SCD)
description: Struktur tabel yang dinormalisasi penuh (3NF) sangat bagus untuk mencegah anomali tulis di OLTP, tetapi menyiksa untuk analitik karena setiap laporan membutuhkan puluhan JOIN. Di Data Warehouse, kita memodelkan data meng
tags:
  - data-engineering
status: active
generated:
  by: process:okf-bootstrap
  at: 2026-12-23T23:53:00+07:00
---

# 02 — Analytical Data Modeling (Star Schema & SCD)

Struktur tabel yang dinormalisasi penuh (*3NF*) sangat bagus untuk mencegah anomali tulis di OLTP, tetapi menyiksa untuk analitik karena setiap laporan membutuhkan puluhan `JOIN`. Di Data Warehouse, kita memodelkan data menggunakan **Dimensional Modeling (Star Schema)**.

---

## 1. Teori & Cara Kerja

### A. Star Schema: Fact Table & Dimension Table
- **Fact Table (`fct_orders`, `fct_payments`):** Menyimpan **peristiwa/kejadian kuantitatif** yang bisa diagregasi (`amount`, `quantity`, `duration_ms`) beserta *foreign key* ke dimensi dan waktu. Ukurannya sangat besar (*append-only*).
- **Dimension Table (`dim_users`, `dim_products`, `dim_date`):** Menyimpan **konteks deskriptif** (*siapa, apa, di mana, kapan*) yang dipakai untuk `GROUP BY` dan `WHERE`. Ukurannya jauh lebih kecil.

### B. Slowly Changing Dimensions (SCD)
Bagaimana jika alamat atau *membership tier* seorang user berubah dari `Free` menjadi `Pro` bulan ini? Bagaimana laporan penjualan bulan lalu seharusnya mencatat tier user saat transaksi itu terjadi?

| Tipe SCD | Cara Menangani Perubahan Atribut | Dampak ke Laporan Historis |
| :--- | :--- | :--- |
| **SCD Type 1** | **Timpa (*Overwrite*)** nilai lama dengan nilai baru | Riwayat lama hilang (transaksi tahun lalu ikut terlihat sebagai `Pro`) |
| **SCD Type 2** | **Tambah baris baru** dengan `valid_from`, `valid_to`, dan `is_current` | **Riwayat akurat** (transaksi bulan lalu tetap tertaut ke versi `Free`, bulan ini ke `Pro`) |
| **SCD Type 3** | Tambah kolom `previous_tier` di baris yang sama | Hanya menyimpan 1 perubahan terakhir |

---

## 2. Contoh Sederhana: Desain *SCD Type 2* pada `dim_customers`

```sql
CREATE TABLE dim_customers (
    customer_sk BIGINT PRIMARY KEY,   -- Surrogate Key unik per versi
    customer_id VARCHAR(64) NOT NULL, -- Natural Key dari OLTP
    tier VARCHAR(32) NOT NULL,
    city VARCHAR(64) NOT NULL,
    valid_from TIMESTAMP NOT NULL,
    valid_to TIMESTAMP,               -- NULL jika versi masih aktif
    is_current BOOLEAN NOT NULL
);

-- Contoh data historis untuk 1 user yang naik kelas dari 'silver' ke 'gold':
-- (101, 'usr_9', 'silver', 'Jakarta', '2026-01-01', '2026-06-01', false)
-- (205, 'usr_9', 'gold',   'Jakarta', '2026-06-01', NULL,         true)
```

Saat mencatat transaksi di `fct_orders`, kita menautkan `customer_sk` yang aktif pada `order_created_at` (atau `JOIN` dengan kondisi `order_created_at >= valid_from AND (order_created_at < valid_to OR valid_to IS NULL)`).

---

## 3. Studi Kasus Nyata: *Laporan Komisi Sales & Perubahan Wilayah*

Seorang manajer penjualan dipindahkan dari wilayah `Jawa Barat` ke `Jawa Timur` pada 1 Juli. Jika `dim_sales_rep` memakai **SCD Type 1**, maka seluruh penjualan kuartal 1 & 2 ikut berpindah ke `Jawa Timur` sehingga audit komisi kacau. Dengan **SCD Type 2**, setiap periode tertaut ke *surrogate key* wilayah masing-masing dan laporan historis tetap 100% dapat diaudit.

---

## 4. Cek Pemahaman

1. Apa perbedaan antara **Natural Key** (`user_id`) dan **Surrogate Key** (`customer_sk`) dalam *Star Schema*?
2. Kapan **SCD Type 1** lebih disarankan daripada **SCD Type 2** (misalnya untuk memperbaiki salah ketik nama)?
3. Mengapa **Fact Table** sebaiknya memiliki *granularity* (tingkat detail per baris) yang seragam dan eksplisit?
