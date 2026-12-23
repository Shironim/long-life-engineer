---
type: Learning Lesson
title: 03 — Transaksi, ACID & Locking
description: Ketika beberapa operasi database harus sukses atau gagal bersama-sama, atau ketika dua pengguna mengakses data yang sama pada milidetik yang sama, Transaksi dan Locking menjaga data agar tidak korup (misalnya saldo menja
tags:
  - system-design
status: active
generated:
  by: process:okf-bootstrap
  at: 2026-12-23T23:53:00+07:00
---

# 03 — Transaksi, ACID & Locking

Ketika beberapa operasi database harus sukses atau gagal bersama-sama, atau ketika dua pengguna mengakses data yang sama pada milidetik yang sama, **Transaksi** dan **Locking** menjaga data agar tidak korup (misalnya saldo menjadi negatif atau stok terjual melebihi jumlah tersedia).

---

## 1. Teori & Cara Kerja

Sebuah transaksi SQL (`BEGIN ... COMMIT / ROLLBACK`) menjamin properti **ACID**:
- **Atomicity (*All or Nothing*):** Jika langkah ke-2 gagal setelah langkah ke-1 mengurangi saldo, seluruh perubahan dibatalkan (`ROLLBACK`). Tidak ada transfer uang yang terpotong setengah.
- **Consistency:** Data selalu berpindah dari satu state valid ke state valid lain sesuai *constraint* (Foreign Key, `CHECK (stock >= 0)`, Unique).
- **Isolation:** Transaksi yang berjalan bersamaan tidak saling merusak data di tengah jalan.
- **Durability:** Setelah `COMMIT` berhasil, data tersimpan permanen di disk (WAL/*Write-Ahead Log*) meski listrik mati sedetik kemudian.

### Mengapa Read-Then-Write Biasa Gagal (*Race Condition*)
Bayangkan stok tersisa **1**, lalu User A dan User B menekan "Beli" bersamaan:
1. Request A membaca `stock = 1` → lolos validasi `1 >= 1`.
2. Request B membaca `stock = 1` → juga lolos validasi `1 >= 1`.
3. Request A mengurangi stok (`1 - 1 = 0`).
4. Request B mengurangi stok (`1 - 1 = 0` atau `0 - 1 = -1`) → **Overselling!**

Dua strategi utama mencegahnya:
1. **Pessimistic Locking (`SELECT ... FOR UPDATE`):** Mengunci baris di DB selama transaksi berlangsung sehingga Request B menunggu sampai Request A selesai `COMMIT`.
2. **Atomic Conditional Update / Optimistic Locking:** Melakukan pengecekan dan pengurangan dalam **satu statement SQL atomik** (`WHERE stock >= $qty`) atau memakai kolom `version`.

---

## 2. Contoh Sederhana: Transfer Saldo dengan Transaksi Atomik

### Pseudocode

```text
function transfer(fromId, toId, amount):
    if amount <= 0: throw Error("Nominal harus > 0")

    db.beginTransaction()
    try:
        // Atomic update: pastikan saldo cukup saat pengurangan terjadi
        updated = db.exec("
            UPDATE accounts SET balance = balance - ?
            WHERE id = ? AND balance >= ?
        ", amount, fromId, amount)

        if updated.rowsAffected == 0:
            throw Error("Saldo tidak mencukupi")

        db.exec("UPDATE accounts SET balance = balance + ? WHERE id = ?", amount, toId)
        db.commit()
    catch err:
        db.rollback()
        throw err
```

---

## 3. Contoh Lebih Kompleks: Mencegah *Deadlock* saat Mengunci Banyak Baris

**Masalah:** Transaksi 1 mengunci `Account A` lalu ingin mengunci `Account B`. Di saat bersamaan, Transaksi 2 mengunci `Account B` lalu ingin mengunci `Account A`. Keduanya saling menunggu selamanya (**Deadlock**)!

**Solusi:** Selalu kunci baris dalam **urutan yang deterministik** (misalnya urutkan ID secara ascending: kunci ID lebih kecil dulu, baru ID lebih besar).

```sql
-- Untuk transfer antara akun 'A' dan 'B', selalu kunci 'A' lalu 'B'
BEGIN;
SELECT id, balance FROM accounts WHERE id IN ('A', 'B') ORDER BY id ASC FOR UPDATE;
-- Lakukan validasi & UPDATE setelah kedua baris terkunci dalam urutan tetap
COMMIT;
```

---

## 4. Studi Kasus Nyata: *Flash Sale* Stok Terbatas Tanpa Overselling

Saat flash sale 100 unit barang diserbu 5.000 request per detik:
- Jika memakai `SELECT * FROM products WHERE id = 1` lalu `UPDATE` di aplikasi tanpa lock, stok akan jebol (*oversold*).
- Jika memakai `SELECT ... FOR UPDATE` untuk 1 produk yang sama pada 5.000 request sekaligus, 4.999 koneksi akan mengantri di lock database dan menghabiskan *connection pool*.
- **Pola yang lebih tangguh:**
  1. Gunakan **Atomic Conditional Update** di SQL:
     `UPDATE products SET stock = stock - $1 WHERE id = $2 AND stock >= $1 RETURNING stock;`
  2. Jika di scale sangat tinggi, kurangi stok sementara di **Redis** secara atomik (`DECRBY` atau Lua script) dengan TTL reservasi, lalu selesaikan transaksi final di PostgreSQL secara terkendali, dan selalu pasang `CHECK (stock >= 0)` di skema DB sebagai jaring pengaman terakhir.

---

## 5. Cek Pemahaman

1. Mengapa mengecek `if (product.stock >= qty)` di kode aplikasi lalu menjalankan `UPDATE products SET stock = stock - qty` tetap bisa menyebabkan stok minus saat ada trafik bersamaan?
2. Apa perbedaan mendasar antara *Pessimistic Locking* (`FOR UPDATE`) dan *Atomic Conditional Update* (`WHERE stock >= qty`)?
3. Bagaimana cara paling sederhana mencegah *Deadlock* ketika satu transaksi harus mengunci lebih dari satu baris di tabel yang sama?
