---
type: Learning Lesson
title: 07 — Data Quality, Contracts & Lineage
description: "Pipeline data yang berjalan hijau (status: SUCCESS) belum tentu menghasilkan data yang benar. Sering kali seorang backend engineer mengubah nama kolom atau tipe data di API/DB, lalu diam-diam merusak puluhan dashboard ke"
tags:
  - data-engineering
status: active
generated:
  by: process:okf-bootstrap
  at: 2026-12-23T23:53:00+07:00
---

# 07 — Data Quality, Contracts & Lineage

Pipeline data yang berjalan hijau (*status: SUCCESS*) belum tentu menghasilkan data yang benar. Sering kali seorang backend engineer mengubah nama kolom atau tipe data di API/DB, lalu diam-diam merusak puluhan dashboard keuangan keesokan paginya (*silent data corruption*).

---

## 1. Teori & Cara Kerja

Tiga pilar keandalan (*Data Reliability*) pada *data platform* modern:

1. **Data Contracts:**
   - Perjanjian formal (*schema + semantics + SLA*) antara **produser data** (tim backend/aplikasi) dan **konsumer data** (tim data/ML).
   - Divalidasi otomatis di CI/CD (mis. JSON Schema, Protobuf, atau Avro Schema Registry) sehingga perubahan yang merusak (*breaking change*, seperti menghapus kolom atau mengubah `amount` dari integer sen ke float rupiah) **ditolak sebelum masuk produksi**.

2. **Data Quality Assertions (Testing di Pipeline):**
   Menjalankan pengujian otomatis pada setiap tabel hasil transformasi sebelum dipublikasikan (*Write-Audit-Publish*):
   - **Completeness:** Kolom wajib (`order_id`, `user_id`) tidak boleh `NULL`.
   - **Uniqueness:** Primary key tidak boleh duplikat setelah `JOIN` atau `backfill`.
   - **Validity & Domain:** `amount >= 0`, `status IN ('PENDING', 'PAID', 'REFUNDED')`.
   - **Freshness & Volume:** Data hari ini sudah masuk maksimal pukul `06:00` dan jumlah barisnya tidak turun drastis > 50% dari rata-rata 7 hari terakhir.

3. **Data Lineage:**
   - Peta ketergantungan dari hulu ke hilir: `postgres.orders` → `kafka.cdc.orders` → `stg_orders` → `fct_orders` → `Dashboard Revenue Q4`.
   - Saat terjadi insiden data salah, *lineage* menjawab dua pertanyaan kritis dalam hitungan detik: **"Dari mana asal data rusak ini?"** (*root cause*) dan **"Dashboard/model ML mana saja yang terdampak?"** (*blast radius*).

---

## 2. Contoh Sederhana: Deklarasi *Data Quality Tests* (dbt-style YAML)

```yaml
models:
  - name: fct_orders
    description: "Tabel fakta transaksi final yang sudah tervalidasi"
    columns:
      - name: order_id
        tests:
          - not_null
          - unique
      - name: status
        tests:
          - accepted_values:
              values: ['PENDING', 'PAID', 'CANCELLED', 'REFUNDED']
      - name: total_amount
        tests:
          - not_null
          - dbt_utils.expression_is_true:
              expression: ">= 0"
```

---

## 3. Studi Kasus Nyata: *Pola Write-Audit-Publish (WAP)*

Daripada menulis hasil pipeline langsung ke tabel produksi `analytics.fct_orders` lalu baru mengecek kualitasnya:
1. **Write:** Pipeline menulis hasil ke cabang/tabel staging sementara (`branch_2026_12_17` di Iceberg atau `stg_fct_orders`).
2. **Audit:** Jalankan seluruh tes kualitas (`unique`, `not_null`, *row count anomaly*). Jika ada yang gagal, **hentikan proses** dan kirim alert ke Slack—tabel produksi tetap bersih berisi data kemarin!
3. **Publish:** Jika seluruh tes lulus, lakukan *atomic swap / fast-forward* ke tabel produksi sehingga user hanya pernah melihat data yang sudah terverifikasi.

---

## 4. Cek Pemahaman

1. Mengapa status job orkestrasi yang `SUCCESS` tidak menjamin kualitas data di dalam tabel?
2. Bagaimana **Data Contract** mencegah tim backend secara tidak sengaja merusak pipeline analitik hilir?
3. Jelaskan keuntungan pola **Write-Audit-Publish (WAP)** dibandingkan menulis langsung ke tabel produksi lalu menjalankan tes sesudahnya.
