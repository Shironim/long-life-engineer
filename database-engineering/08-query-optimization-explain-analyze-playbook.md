---
type: Learning Lesson
title: "08 — Query Optimization & EXPLAIN ANALYZE Playbook"
description: Panduan lapangan membaca EXPLAIN (ANALYZE, BUFFERS) PostgreSQL secara mendalam—membedakan Seq/Index/Bitmap/Index-Only Scan, menyusun composite & covering index (aturan ESR), memperbaiki statistik planner, hingga membasmi N+1 query dan offset pagination lambat.
tags:
  - database-engineering
  - query-optimization
  - postgresql
  - indexing
  - performance
status: active
generated:
  by: process:swarm-expansion
  at: 2026-12-29T12:45:00+07:00
---

# 08 — Query Optimization & `EXPLAIN ANALYZE` Playbook

Di [04 — Query Planner & Join Algorithms](04-query-planner-join-algorithms.md), kita sudah mempelajari bagaimana *Cost-Based Optimizer* memilih *Nested Loop*, *Hash Join*, atau *Merge Join*. Pelajaran ini adalah **playbook produksi** untuk membedah output `EXPLAIN (ANALYZE, BUFFERS)` baris demi baris, merancang indeks yang presisi, dan menyembuhkan pola query aplikasi yang paling sering melumpuhkan database OLTP.

---

## 1. Anatomi `EXPLAIN (ANALYZE, BUFFERS)`

Jangan pernah hanya menjalankan `EXPLAIN` tanpa `ANALYZE` dan `BUFFERS` saat mendiagnosis masalah performa (kecuali untuk `UPDATE`/`DELETE` yang harus dibungkus `BEGIN; EXPLAIN (ANALYZE, BUFFERS) ...; ROLLBACK;`).

- `EXPLAIN` saja hanya menampilkan **tebakan planner** (*estimated cost & rows*).
- `ANALYZE` benar-benar mengeksekusi query dan menampilkan **waktu & jumlah baris aktual**.
- `BUFFERS` menampilkan **berapa banyak 8 KB page** yang dibaca dari RAM (`shared hit`) vs disk/OS cache (`shared read`), atau tumpah ke disk sementara (`temp read/written`).

### Alur Diagnosis Query Lambat

```mermaid
flowchart TD
    Start["Query Lambat di Produksi"] --> Run["Jalankan EXPLAIN (ANALYZE, BUFFERS)"]
    Run --> CheckEst{"Estimated rows jauh\nbeda dari Actual rows?"}
    CheckEst -- "Ya (>10x)" --> Stats["Jalankan ANALYZE / CREATE STATISTICS\natau cek korelasi kolom"]
    CheckEst -- "Tidak" --> CheckBuf{"Buffers: shared read tinggi\natau temp written > 0?"}
    CheckBuf -- "temp written > 0" --> WorkMem["Sort/Hash spill ke disk:\ntune work_mem atau kurangi data sebelum sort"]
    CheckBuf -- "shared hit/read masif" --> ScanType{"Ada Seq Scan / Heap Fetches\natau Rows Removed by Filter tinggi?"}
    ScanType -- "Ya" --> FixIdx["Buat Composite / Covering / Partial Index\n(Ikuti aturan ESR)"]
    ScanType -- "Tidak" --> CheckApp{"Loops tinggi di Nested Loop\natau OFFSET besar?"}
    CheckApp -- "Ya" --> FixApp["Ubah ke Keyset Pagination\natau hilangkan N+1 Query"]
```

### Contoh Output `EXPLAIN (ANALYZE, BUFFERS)` — Sebelum vs Sesudah Optimasi

**Query Bermasalah (Mengambil 20 pesanan terakhir milik 1 tenant dengan status `'PAID'`):**
```sql
EXPLAIN (ANALYZE, BUFFERS)
SELECT id, total_amount, created_at
FROM orders
WHERE tenant_id = 42 AND status = 'PAID'
ORDER BY created_at DESC
LIMIT 20;
```

**Output SEBELUM Optimasi (Hanya ada index tunggal di `tenant_id`):**
```text
Limit  (cost=48210.12..48210.17 rows=20 width=24) (actual time=312.441..312.445 rows=20 loops=1)
  Buffers: shared hit=1420 read=18940
  ->  Sort  (cost=48210.12..48415.62 rows=82200 width=24) (actual time=312.439..312.441 rows=20 loops=1)
        Sort Key: created_at DESC
        Sort Method: top-N heapsort  Memory: 26kB
        Buffers: shared hit=1420 read=18940
        ->  Bitmap Heap Scan on orders  (cost=940.20..46022.40 rows=82200 width=24) (actual time=18.210..284.102 rows=84110 loops=1)
              Recheck Cond: (tenant_id = 42)
              Filter: (status = 'PAID'::text)
              Rows Removed by Filter: 61290
              Heap Blocks: exact=20110
              Buffers: shared hit=1420 read=18940
              ->  Bitmap Index Scan on idx_orders_tenant  (cost=0.00..919.65 rows=145400 width=0) (actual time=14.012..14.012 rows=145400 loops=1)
                    Index Cond: (tenant_id = 42)
                    Buffers: shared hit=250
Planning Time: 0.412 ms
Execution Time: 312.509 ms
```

**Bedah Sinyal Bahaya:**
1. `Rows Removed by Filter: 61290` — Database membaca 145.400 baris dari *heap*, lalu membuang 61.290 baris karena `status` tidak ada di indeks.
2. `Buffers: shared read=18940` — Hampir **151 MB** (`18.940 × 8 KB`) dibaca dari disk hanya untuk mengambil **20 baris**!
3. `Sort` — Karena hasil indeks tidak terurut menurut `created_at DESC`, Postgres harus mengurutkan 84.110 baris dulu.

**Solusi: Composite + Covering Index (`INCLUDE`):**
```sql
CREATE INDEX CONCURRENTLY idx_orders_tenant_status_created_cov
ON orders (tenant_id, status, created_at DESC)
INCLUDE (id, total_amount);
```

**Output SESUDAH Optimasi:**
```text
Limit  (cost=0.56..1.84 rows=20 width=24) (actual time=0.042..0.058 rows=20 loops=1)
  Buffers: shared hit=5
  ->  Index Only Scan using idx_orders_tenant_status_created_cov on orders
        (cost=0.56..5412.20 rows=84110 width=24) (actual time=0.041..0.055 rows=20 loops=1)
        Index Cond: ((tenant_id = 42) AND (status = 'PAID'::text))
        Heap Fetches: 0
        Buffers: shared hit=5
Planning Time: 0.310 ms
Execution Time: 0.079 ms
```
Waktu eksekusi turun dari **312,5 ms → 0,079 ms** (~3.950× lebih cepat), dan I/O page turun dari **20.360 page → 5 page**!

---

## 2. Empat Jenis Scan Utama & Kapan Planner Memilihnya

| Jenis Scan | Cara Kerja | Biaya I/O | Kapan Optimal / Dipilih Planner |
| :--- | :--- | :--- | :--- |
| **Seq Scan** | Membaca seluruh *heap pages* tabel dari awal hingga akhir secara berurutan | *Sequential I/O* (murah per page) | Tabel kecil, atau query mengambil `> 15%–25%` isi tabel (selektivitas rendah) |
| **Index Scan** | Menelusuri B-Tree lalu melompat ke *heap page* untuk setiap baris yang cocok | *Random I/O* (mahal jika baris banyak) | Selektivitas tinggi (sedikit baris cocok) atau butuh hasil sudah terurut (`ORDER BY ... LIMIT`) |
| **Bitmap Index + Heap Scan** | Mengumpulkan semua lokasi *page* di memori (*bitmap*), mengurutkannya berdasarkan nomor *page*, lalu membaca *heap* berurutan | Jauh lebih sedikit *random I/O* dibanding *Index Scan* | Jumlah baris menengah (mis. 1%–15% tabel), atau menggabungkan dua indeks dengan `AND`/`OR` (`BitmapAnd`/`BitmapOr`) |
| **Index-Only Scan** | Mengambil semua kolom `SELECT` langsung dari *leaf page* B-Tree tanpa menyentuh *heap* | Minimal (paling cepat) | Semua kolom ada di indeks (atau `INCLUDE`) **dan** *Visibility Map* menandai page sudah bersih oleh `VACUUM` (`Heap Fetches: 0`) |

> **Catatan Penting `Heap Fetches`:** Jika `Index Only Scan` menampilkan `Heap Fetches: 45000`, berarti *Visibility Map* belum diperbarui oleh `autovacuum`. Postgres tetap terpaksa membuka *heap* untuk mengecek visibilitas MVCC. Jalankan tuning `autovacuum` pada tabel yang sering di-`INSERT`/`UPDATE`.

---

## 3. Desain Indeks Presisi: Urutan Kolom (Aturan ESR), Covering & Partial Index

### A. Aturan Urutan Kolom Komposit: **E → S → R**
Saat merancang `CREATE INDEX ON tbl (col1, col2, col3)`:
1. **E — Equality (`=`):** Letakkan kolom filter kesetaraan di paling kiri (`tenant_id = 42`, `status = 'PAID'`).
2. **S — Sort (`ORDER BY`):** Letakkan kolom pengurutan setelah *Equality* (`created_at DESC`) agar B-Tree menyediakan urutan gratis tanpa node `Sort`.
3. **R — Range (`>`, `<`, `BETWEEN`):** Letakkan kolom rentang di paling kanan, karena setelah kolom *range*, kolom di sebelah kanannya tidak lagi terurut secara global di B-Tree.

*(Pengecualian: Jika query punya filter `range` yang sangat selektif tanpa `LIMIT` kecil, kadang `E → R → S` lebih sedikit membaca baris sebelum sort—selalu verifikasi dengan `EXPLAIN ANALYZE`.)*

### B. Covering Index (`INCLUDE`) vs Kolom Kunci
- Kolom di dalam `INCLUDE (total_amount, currency)` hanya disimpan di **leaf pages** B-Tree, bukan di *branch/internal pages*.
- Keuntungannya: B-Tree tetap ramping (tinggi pohon tidak bertambah) dan tetap mendukung *Index-Only Scan*.

### C. Partial Index untuk Data Miring (*Skewed Data*)
Jika 99% baris `orders` berstatus `'COMPLETED'` dan worker hanya sering mencari `'PENDING'`:
```sql
-- Ukuran indeks 100x lebih kecil, muat sepenuhnya di RAM!
CREATE INDEX CONCURRENTLY idx_orders_pending_created
ON orders (created_at)
WHERE status = 'PENDING';
```
Syaratnya, klausa `WHERE` di query aplikasi **wajib menyertakan** predikat `status = 'PENDING'` agar planner dapat memanfaatkan *partial index* tersebut.

---

## 4. Statistik Planner, Selektivitas & Multi-Column Correlation

Planner mengandalkan tabel sistem `pg_stats` yang berisi `n_distinct`, `most_common_vals` (MCV), `histogram_bounds`, dan `correlation`.

### Masalah Korelasi Antar Kolom
Misalkan tabel `addresses` punya kolom `city = 'Bandung'` (5% baris) dan `province = 'Jawa Barat'` (15% baris). Secara default, PostgreSQL mengasumsikan kedua kolom **independen**, sehingga memperkirakan selektivitas:
$$0.05 \times 0.15 = 0.0075 \text{ (0.75\% baris)}$$
Padahal kenyataannya, 100% baris `Bandung` pasti berada di `Jawa Barat` (selektivitas asli **5%** — meleset hampir 7×!). Kesalahan estimasi ini sering menipu planner untuk memilih *Nested Loop* yang lambat.

```sql
-- Memperbaiki estimasi korelasi multi-kolom di PostgreSQL
CREATE STATISTICS stat_addresses_city_prov (dependencies, ndistinct, mcv)
ON city, province FROM addresses;

ANALYZE addresses;

-- Memperbesar resolusi histogram untuk kolom dengan distribusi sangat miring
ALTER TABLE orders ALTER COLUMN tenant_id SET STATISTICS 1000;
ANALYZE orders;
```

---

## 5. Membasmi *N+1 Query* dan *Offset Pagination*

### A. N+1 Query Problem
Mengambil 100 pesanan lalu melakukan 100 query terpisah `SELECT * FROM users WHERE id = $1` dalam loop menghasilkan 101 *network round-trip* dan mengunci slot koneksi pool.
- **Perbaikan:** Gabungkan dengan `JOIN` atau *batched query* `WHERE id = ANY($1::bigint[])` (menggunakan 1 *array parameter* agar *prepared statement* tetap ter-cache, bukan `IN (1, 2, 3, ...)` dengan panjang variabel).

### B. Offset Pagination vs Keyset (Cursor) Pagination
Query `OFFSET 100000 LIMIT 20` **memaksa database membaca dan membuang 100.000 baris pertama** setiap kali user berpindah halaman—kompleksitasnya $O(\text{offset} + \text{limit})$.

```sql
-- ❌ LAMBAT di halaman dalam (Execution Time ~450 ms pada offset 500.000)
SELECT id, created_at, total_amount
FROM orders
WHERE tenant_id = 42
ORDER BY created_at DESC, id DESC
LIMIT 20 OFFSET 500000;

-- ✅ CEPAT KONSTAN O(log N + limit) (~0.1 ms di halaman mana pun!)
-- Memanfaatkan index (tenant_id, created_at DESC, id DESC)
SELECT id, created_at, total_amount
FROM orders
WHERE tenant_id = 42
  AND (created_at, id) < ('2026-12-20 10:15:00+07', 981234)
ORDER BY created_at DESC, id DESC
LIMIT 20;
```

> **Perhatian Tie-Breaker:** Selalu sertakan kolom unik seperti `id` pada tuple `(created_at, id)` agar baris dengan *timestamp* identik tidak pernah terlewat atau terduplikasi saat berpindah halaman.

---

## 6. *Production Failure Modes* & Mitigasi

1. **Function Wrapping Mematikan Indeks (*Non-Sargable Predicate*):**
   - *Contoh:* `WHERE LOWER(email) = 'a@b.com'` atau `WHERE date_trunc('day', created_at) = '2026-12-29'` tidak bisa memakai indeks biasa pada `email` / `created_at`.
   - *Mitigasi:* Tulis ulang menjadi rentang terbuka (`created_at >= '2026-12-29' AND created_at < '2026-12-30'`) atau buat *expression index* `ON users (LOWER(email))`.
2. **Implicit Type Cast Mematikan Indeks:**
   - *Contoh:* Kolom `phone` bertipe `VARCHAR`, tetapi aplikasi mengirim parameter integer `WHERE phone = 628123456`. Postgres melakukan cast ke numerik pada setiap baris → *Seq Scan*.
   - *Mitigasi:* Pastikan tipe data parameter ORM/driver persis sama dengan tipe kolom tabel.
3. **Over-Indexing (Terlalu Banyak Indeks):**
   - *Gejala:* `INSERT`/`UPDATE` melambat drastis, WAL membengkak, dan *HOT (Heap-Only Tuple) updates* di PostgreSQL gagal karena kolom yang di-update masuk ke indeks.
   - *Mitigasi:* Audit rutin indeks yang tidak terpakai via `pg_stat_user_indexes` (`idx_scan = 0`) dan hapus indeks redundan (indeks `(a)` redundan jika sudah ada `(a, b)`).

---

## 7. Checklist Optimasi Query Produksi

- [ ] Setiap investigasi performa dimulai dengan `EXPLAIN (ANALYZE, BUFFERS)` menggunakan parameter representatif dari produksi.
- [ ] Periksa rasio `estimated rows` vs `actual rows`; jalankan `ANALYZE` atau buat `CREATE STATISTICS` jika selisih `> 10x`.
- [ ] Pastikan `Buffers: shared hit + read` proporsional dengan jumlah baris yang dikembalikan.
- [ ] Semua halaman daftar (*infinite scroll* / API *feed*) menggunakan **Keyset Pagination**, bukan `OFFSET` besar.
- [ ] Aktifkan `pg_stat_statements` dan `auto_explain` (mis. `log_min_duration = '500ms'`) untuk menangkap regresi query plan secara otomatis.

---

## 8. Cek Pemahaman

1. Mengapa PostgreSQL terkadang tetap memilih **Seq Scan** meskipun kolom di klausa `WHERE` sudah memiliki B-Tree index?
2. Mengapa `Index Only Scan` bisa tetap lambat jika nilai `Heap Fetches` pada output `EXPLAIN (ANALYZE, BUFFERS)` sangat tinggi, dan proses latar belakang apa yang memperbaikinya?
3. Diberikan query `WHERE org_id = $1 AND created_at >= $2 ORDER BY priority DESC LIMIT 10`, mengapa urutan indeks `(org_id, created_at, priority DESC)` tetap membutuhkan langkah `Sort`, dan apa konsekuensi jika urutannya dibalik menjadi `(org_id, priority DESC, created_at)`?
