---
type: Learning Lesson
title: 02 — Database SQL & Indexing
description: "Database relasional (PostgreSQL, MySQL) adalah sumber kebenaran (Source of Truth) utama bagi hampir semua aplikasi bisnis. Performa database sangat jarang dibatasi oleh kecepatan CPU mentah—90% kasus lambat berasal dari "
tags:
  - system-design
status: active
generated:
  by: process:okf-bootstrap
  at: 2026-12-23T23:53:00+07:00
---

# 02 — Database SQL & Indexing

Database relasional (PostgreSQL, MySQL) adalah sumber kebenaran (*Source of Truth*) utama bagi hampir semua aplikasi bisnis. Performa database sangat jarang dibatasi oleh kecepatan CPU mentah—90% kasus lambat berasal dari **tidak adanya Index yang tepat** atau **pola query N+1**.

---

## 1. Teori & Cara Kerja

Tanpa index, mencari `WHERE email = 'budi@example.com'` memaksa database melakukan **Sequential Scan (Full Table Scan)**: membaca seluruh baris tabel dari disk satu per satu (`O(n)`).

Dengan **B-Tree Index** (default di PostgreSQL/MySQL):
- Database memelihara struktur pohon seimbang terurut (lihat [Tree / BST](../data-structure/08-tree-bst.md)) di luar tabel utama, berisi nilai kolom yang diindeks + pointer ke lokasi baris (*heap/page*).
- Pencarian pada 10 juta baris hanya butuh **3–4 lompatan node pohon (`O(log n)`)**—selesai dalam `< 2 ms`.

| Operasi | Dengan Index yang Tepat | Tanpa Index (10 juta baris) |
| :--- | :--- | :--- |
| `SELECT ... WHERE user_id = ?` | `~1–5 ms` (Index Scan) | `~1.000–5.000 ms` (Seq Scan) |
| `INSERT / UPDATE / DELETE` | Sedikit lebih lambat (harus update B-Tree) | Lebih cepat per baris |
| Penggunaan Disk | Memakai storage tambahan | Lebih kecil |

**Aturan Emas Composite Index `(A, B)` (Leftmost Prefix):**
- Index pada `(user_id, created_at)` mempercepat:
  - `WHERE user_id = 10` ✅
  - `WHERE user_id = 10 AND created_at >= '2026-01-01'` ✅
  - `WHERE user_id = 10 ORDER BY created_at DESC LIMIT 20` ✅
- **TIDAK** mempercepat `WHERE created_at >= '2026-01-01'` saja ❌ (karena `user_id` di posisi paling kiri tidak difilter).

---

## 2. Contoh Sederhana: Membuat Index & Membaca `EXPLAIN ANALYZE`

```sql
-- Sebelum ada index: PostgreSQL melakukan "Seq Scan on orders"
EXPLAIN ANALYZE
SELECT id, total_cents, status
FROM orders
WHERE user_id = 'usr_123'
ORDER BY created_at DESC
LIMIT 20;

-- Tambahkan composite index yang cocok dengan WHERE + ORDER BY:
CREATE INDEX idx_orders_user_created
ON orders (user_id, created_at DESC);
```

Setelah index dibuat, `EXPLAIN ANALYZE` akan berubah dari `Seq Scan` + `Sort` menjadi **`Index Scan using idx_orders_user_created`**—PostgreSQL langsung membaca 20 baris teratas tanpa menyortir seluruh tabel!

---

## 3. Contoh Lebih Kompleks: Memperbaiki Masalah *N+1 Query*

**Masalah:** Kamu mengambil 50 pesanan terbaru (`1 query`), lalu di dalam loop kamu mengambil data user untuk setiap pesanan (`50 query` tambahan)—total **51 round-trip jaringan** ke database! Jika halaman menampilkan 200 item, menjadi 201 query.

### Pseudocode

```text
// BURUK (N+1 Queries):
orders = db.query("SELECT * FROM orders LIMIT 50")
for each o in orders:
    o.user = db.query("SELECT * FROM users WHERE id = ?", o.userId) // 50x round-trip!

// BAIK (JOIN atau Batch IN + Hash Map):
orders = db.query("
    SELECT o.id, o.total_cents, u.name AS user_name
    FROM orders o
    JOIN users u ON u.id = o.user_id
    LIMIT 50
") // Hanya 1 query!
```

### Implementasi Kode Nyata (SQL Batching dengan `ANY` / `IN`)

```sql
-- Alternatif jika tidak memakai JOIN (misal di microservice / ORM terpisah):
-- 1. Ambil 50 orders -> kumpulkan array unique user_ids di aplikasi
-- 2. Ambil semua users dalam 1 query saja:
SELECT id, name, email
FROM users
WHERE id = ANY($1::uuid[]);
-- Lalu pasangkan di memori memakai Hash Map (O(n))!
```

---

## 4. Studi Kasus Nyata: Optimasi Halaman Riwayat Transaksi dari `2.4 detik` ke `8 ms`

Di aplikasi e-commerce dengan 5 juta baris tabel `orders`, endpoint `GET /me/orders?status=PAID&page=500` semakin lambat setiap bulan:
1. **Masalah 1 (Missing Index):** Query memfilter `user_id` dan `status`, lalu `ORDER BY created_at DESC`. Karena hanya ada index tunggal di `user_id`, DB masih harus membaca ribuan order milik user aktif lalu menyortirnya.
   - **Fix:** Buat composite index `(user_id, status, created_at DESC)`.
2. **Masalah 2 (`OFFSET` Besar):** `LIMIT 20 OFFSET 10000` memaksa DB membaca dan membuang 10.000 baris pertama sebelum mengembalikan 20 baris!
   - **Fix:** Ganti ke **Cursor / Keyset Pagination**: `WHERE user_id = $1 AND status = $2 AND (created_at, id) < ($3, $4) ORDER BY created_at DESC, id DESC LIMIT 20`—waktunya konstan `~8 ms` di halaman ke-1 maupun ke-1.000!

---

## Pendalaman — Dari pola akses ke indeks dan model data

Mulai dari pola akses. URL shortener paling sering mencari satu baris berdasarkan `short_code`. Primary key pada kolom tersebut menegakkan keunikan dan menyediakan jalur pencarian terindeks pada PostgreSQL. Jika pengguna juga melihat daftar tautannya berdasarkan waktu, pertimbangkan indeks gabungan `(owner_id, created_at, short_code)` untuk filter, urutan, dan pemecah seri pada cursor pagination.

Tanpa indeks yang sesuai, database mungkin perlu memindai tabel. B-tree menavigasi halaman indeks untuk menemukan rentang atau kunci. Biayanya bergantung pada jumlah halaman yang dibaca, cache database, jumlah baris cocok, dan kebutuhan mengambil baris dari tabel. Untuk query yang membaca sebagian besar tabel, scan bisa lebih hemat. Setiap indeks tambahan memakai ruang dan menambah pekerjaan saat data berubah. Periksa query plan, jumlah baris, serta latensi dengan volume dan distribusi data yang representatif.

**SQL dan NoSQL.** Database relasional memudahkan pemodelan relasi, constraint, join, dan transaksi lintas baris. Key-value store cocok dievaluasi jika pola akses utama berupa lookup satu kunci. Document store masuk akal bila satu agregat sering dibaca utuh, sedangkan wide-column store menuntut pemilihan partition key dan rancangan tabel sesuai query. Kemampuan transaksi dan model konsistensi bergantung pada produk, operasi, dan konfigurasinya.

**ACID** membantu menjaga transaksi. Atomicity memastikan perubahan dalam transaksi berlaku bersama atau batal bersama. Consistency bergantung pada constraint dan aturan bisnis yang diterapkan. Isolation mengatur bagaimana transaksi bersamaan saling melihat atau mengganggu. Durability mengikuti konfigurasi penyimpanan dan batas kegagalan yang dijanjikan. Untuk kursi terakhir, gunakan constraint unik atau perubahan status atomik yang hanya berhasil jika kursi masih tersedia. Jika klien mengulang pembayaran setelah timeout, kunci idempotensi menangani identitas percobaan ulang. Kedua mekanisme menyelesaikan masalah yang berbeda.

## 5. Cek Pemahaman

1. Mengapa memberi index pada **semua** kolom di sebuah tabel justru merugikan performa tulis (`INSERT/UPDATE`) dan penyimpanan?
2. Jika kamu punya index `(tenant_id, status)`, apakah query `WHERE status = 'OPEN'` bisa memakai index tersebut secara optimal? Mengapa?
3. Mengapa *Keyset (Cursor) Pagination* jauh lebih cepat daripada `OFFSET` pada halaman data yang sangat dalam?
