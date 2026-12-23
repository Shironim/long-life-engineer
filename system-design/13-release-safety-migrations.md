---
type: Learning Lesson
title: 13 — Release Reliability, Safe Migrations & Verifikasi Kode Produksi
description: Menulis fitur hingga berjalan di komputer lokal baru separuh jalan. Di produksi—terutama saat tim merilis perubahan cepat atau memakai kode hasil generasi AI—sebagian besar gangguan layanan (outage) terjadi saat proses d
tags:
  - system-design
status: active
generated:
  by: process:okf-bootstrap
  at: 2026-12-23T23:53:00+07:00
---

# 13 — Release Reliability, Safe Migrations & Verifikasi Kode Produksi

Menulis fitur hingga berjalan di komputer lokal baru separuh jalan. Di produksi—terutama saat tim merilis perubahan cepat atau memakai kode hasil generasi AI—sebagian besar gangguan layanan (*outage*) terjadi **saat proses deploy** atau akibat **perubahan skema database yang tidak kompatibel**. Bab ini membahas cara memastikan rilis aman, dapat dibatalkan cepat, dan bebas jebakan tersembunyi.

---

## 1. Teori & Cara Kerja

### A. Mengapa Rilis di Produksi Sering Memicu Insiden?

1. **Versi Kode Lama dan Baru Berjalan Bersamaan:** Saat *rolling deployment*, selama beberapa detik/menit server `App-v1` dan `App-v2` melayani trafik secara bersamaan terhadap **1 database yang sama**.
2. **Perubahan Skema Database yang Memblokir (*Locking*):** Mengubah tipe kolom atau menambah `NOT NULL` tanpa nilai default yang aman pada tabel besar bisa mengunci seluruh tabel (*table lock*) sehingga request pengguna menumpuk hingga timeout.
3. **Kode Tampak Benar Secara Sintaks, Tetapi Rapuh di Skala Produksi:** Hal ini sangat sering terjadi pada kode yang ditulis terburu-buru atau dihasilkan AI tanpa verifikasi—misalnya query tanpa `LIMIT`, panggilan jaringan tanpa timeout, *race condition*, atau *exception* yang ditelan diam-diam (*silent catch*).

### B. *CI/CD Quality Gates* Minimal untuk Produksi

Sebelum kode boleh digabung (*merge*) dan di-deploy, pipeline otomatis wajib memverifikasi:
1. **Static Checks:** Typecheck (`tsc` / compiler), linter, dan *secret scanning* (mencegah API key/token ikut ter-commit).
2. **Unit & Boundary Integration Tests:** Menguji logika bisnis murni serta perilaku nyata pada batas DB/API (termasuk kasus gagal: input cacat, akses user lain, transaksi konkuren).
3. **Build & Dependency Audit:** Memastikan dependensi tidak mengandung celah kritis dan build berjalan deterministik.

### C. *Zero-Downtime Database Migration* (Pola *Expand-and-Contract*)

Jangan pernah langsung mengganti nama atau menghapus kolom yang masih dibaca oleh `App-v1`! Gunakan 3 fase terpisah:

```mermaid
flowchart LR
    F1["Fase 1: Expand\nTambah kolom baru (nullable)\nApp-v2 tulis ke kolom lama & baru"] --> F2["Fase 2: Backfill & Switch Read\nSalin data lama ke kolom baru\nSemua App baca dari kolom baru"]
    F2 --> F3["Fase 3: Contract\nSetelah v1 mati total,\nhapus kolom lama"]
```

| Perubahan Skema | Cara Berbahaya (Berisiko Downtime) | Cara Aman (*Zero-Downtime*) |
| :--- | :--- | :--- |
| **Ganti nama kolom** (`name` → `display_name`) | `ALTER TABLE users RENAME COLUMN name TO display_name` (`App-v1` langsung error `500`) | *Expand* tambah `display_name` → *dual-write* & backfill → ubah baca ke `display_name` → *Contract* hapus `name` di rilis berikutnya |
| **Hapus kolom lama** | `DROP COLUMN` bersamaan dengan deploy kode | Hapus referensi di kode dulu, deploy hingga `v1` mati, baru `DROP COLUMN` di migrasi terpisah |
| **Tambah Index pada tabel besar** | `CREATE INDEX idx_...` biasa (memblokir seluruh `INSERT/UPDATE/DELETE`) | Gunakan **`CREATE INDEX CONCURRENTLY`** (di PostgreSQL) agar tabel tetap bisa ditulis selama proses pembuatan index |

### D. Strategi Rilis & Pemulihan Cepat (*Canary & Feature Flag*)

- **Feature Flag (Memisahkan *Deploy* dari *Release*):** Bungkus fitur baru di balik flag konfigurasi (`if flags.isEnabled('new_checkout', userId)`). Jika fitur baru memicu lonjakan error `5xx` atau latensi, matikan flag dalam **1 detik** tanpa harus menunggu proses build & rollback container!
- **Canary Release:** Arahkan hanya `5%` trafik ke `App-v2` lebih dulu, pantau *error rate* dan *latency p99* selama 10–15 menit, baru naikkan ke `25% → 100%`.

---

## 2. Contoh Sederhana: Migrasi Aman *Expand-and-Contract*

Misalkan kita ingin mengganti kolom `full_name` menjadi `display_name` pada tabel `users` (5 juta baris). Ketiga tahap berikut dijalankan dalam **rilis yang terpisah**:

**Rilis 1 (Expand):** Tambah kolom baru sebagai `NULLABLE` (instan di PostgreSQL karena tidak mengisi ulang seluruh baris), lalu perbarui `App-v2` agar menulis ke kedua kolom (*dual-write*) dan membaca dengan `COALESCE(display_name, full_name)`:

```sql
ALTER TABLE users ADD COLUMN display_name TEXT;
```

**Rilis 2 (Backfill bertahap):** Jalankan query di bawah **berulang kali dalam loop** (dengan jeda singkat antar-batch, misalnya oleh skrip migrasi) hingga jumlah baris yang diperbarui menjadi `0`, agar I/O database tidak langsung penuh:

```sql
UPDATE users
SET display_name = full_name
WHERE id IN (
  SELECT id FROM users WHERE display_name IS NULL LIMIT 5000
);
```

**Rilis 3 (Contract):** Setelah 100% baris terisi dan seluruh instance `App-v1` sudah dimatikan, kunci kolom baru dan hapus kolom lama:

```sql
ALTER TABLE users ALTER COLUMN display_name SET NOT NULL;
ALTER TABLE users DROP COLUMN full_name;
```

---

## 3. Contoh Lebih Kompleks: *Checklist Audit Produksi* (Untuk Kode Manusia maupun Kode Hasil AI)

Sebelum meloloskan *Pull Request* ke `main`, periksa 6 titik kegagalan produksi yang paling sering terlewat:

| Kategori Risiko | Pertanyaan Audit Wajib | Contoh Perbaikan |
| :--- | :--- | :--- |
| **1. Unbounded Query / Memory** | Apakah `SELECT` atau pemuatan file bisa mengembalikan jutaan baris sekaligus ke RAM? | Wajib pasang `LIMIT`, *cursor pagination*, atau *streaming* |
| **2. Missing Timeout / Retry** | Apakah panggilan `fetch`/HTTP/RPC punya batas waktu (`AbortSignal.timeout`)? | Pasang timeout eksplisit (mis. `3s`) & batasi jumlah retry |
| **3. Non-Atomic State Update** | Apakah ada cek saldo/stok di memori lalu `UPDATE` terpisah (*race condition*)? | Pakai `UPDATE ... WHERE stock >= $1` atau `SELECT ... FOR UPDATE` |
| **4. Silent Failure** | Apakah blok `catch (err) {}` mengembalikan sukses palsu atau menelan error tanpa log? | Log dengan `request_id` atau propagasikan error dengan status code tepat |
| **5. Security & AuthZ** | Apakah endpoint sudah memvalidasi input **dan** kepemilikan resource (anti-IDOR)? | Scope query ke `user_id / tenant_id`, pakai *parameterized query* |
| **6. PII & Secret Leak** | Apakah objek `user`, password, atau header `Authorization` ikut tercetak di `console.log`? | Redact field sensitif sebelum menulis *structured log* |

---

## 4. Studi Kasus Nyata: *Locking Outage* 45 Menit Saat Jam Sibuk

Sebuah tim e-commerce men-deploy perubahan kecil pada Jumat sore: menambah index baru `CREATE INDEX idx_orders_promo ON orders (promo_code);` dan mengganti nama kolom di tabel `orders` (8 juta baris) dalam satu skrip migrasi sebelum container aplikasi diperbarui.
1. **Apa yang terjadi:** `CREATE INDEX` biasa di PostgreSQL menahan `SHARE` lock yang **memblokir semua `INSERT` dan `UPDATE`** pada tabel `orders` selama 12 menit proses pembuatan index. Seluruh checkout pengguna gagal `504 Gateway Timeout`, connection pool aplikasi penuh, dan versi aplikasi yang masih hidup ikut error `500` karena kolom lama sudah berubah nama sebelum container selesai berganti.
2. **Perbaikan Struktural:**
   - Wajibkan `CREATE INDEX CONCURRENTLY` (yang tidak memblokir operasi tulis) di luar transaksi migrasi.
   - Pisahkan migrasi skema (*Expand*) dari deploy kode penghapus kolom (*Contract*).
   - Setel `lock_timeout = '2s'` di awal skrip migrasi agar jika migrasi gagal mendapatkan lock cepat, skrip langsung batal dengan aman daripada membuat antrian ribuan koneksi checkout macet di belakangnya.

---

## 5. Cek Pemahaman / Latihan Mini

1. Mengapa menjalankan `ALTER TABLE orders RENAME COLUMN total TO total_cents` secara langsung saat *rolling deployment* hampir pasti menyebabkan error `500` sementara di produksi?
2. Jelaskan 3 tahapan pola **Expand-and-Contract** beserta fungsi *dual-write* di tengah transisi!
3. Mengapa `CREATE INDEX CONCURRENTLY` lebih aman daripada `CREATE INDEX` biasa pada tabel transaksi yang aktif dipakai pengguna?
4. Sebutkan minimal **4 hal kritis** yang wajib kamu audit ketika meninjau kode endpoint backend hasil generasi AI sebelum mengizinkannya masuk ke produksi!
