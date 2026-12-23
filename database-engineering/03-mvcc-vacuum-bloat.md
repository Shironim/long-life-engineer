---
type: Learning Lesson
title: 03 — MVCC, Snapshot Isolation & Vacuum
description: Bagaimana database modern mengizinkan ribuan query SELECT berjalan lancar tanpa memblokir proses UPDATE atau DELETE di tabel yang sama? Jawabannya adalah MVCC (Multi-Version Concurrency Control).
tags:
  - database-engineering
status: active
generated:
  by: process:okf-bootstrap
  at: 2026-12-23T23:53:00+07:00
---

# 03 — MVCC, Snapshot Isolation & Vacuum

Bagaimana database modern mengizinkan ribuan query `SELECT` berjalan lancar tanpa memblokir proses `UPDATE` atau `DELETE` di tabel yang sama? Jawabannya adalah **MVCC (*Multi-Version Concurrency Control*)**.

---

## 1. Teori & Cara Kerja

Prinsip inti MVCC: **Readers never block writers, and writers never block readers.**
Setiap transaksi melihat "foto sesaat" (*snapshot*) data yang konsisten pada saat transaksi dimulai.

Dua pendekatan implementasi MVCC di industri:

| Mekanisme | PostgreSQL (Append-Only Tuple) | MySQL InnoDB (Undo Log) |
| :--- | :--- | :--- |
| **Saat `UPDATE` terjadi** | Menyimpan **versi baris baru** (*tuple*) di tabel utama; baris lama ditandai `xmax` (kedaluwarsa) | Mengubah baris di tempat (*in-place*), lalu menyalin versi lama ke **Undo Log** |
| **Saat `SELECT` membaca** | Memilih versi tuple yang `xmin ≤ tx_id < xmax` sesuai snapshot | Jika baris lebih baru dari snapshot, telusuri rantai pointer ke Undo Log |
| **Masalah sampah versi lama** | Menumpuk sebagai **dead tuples** (*table/index bloat*) di file utama | Menumpuk di Undo Log (*history list length*) |
| **Pembersih** | **Autovacuum** menandai ruang dead tuple agar bisa dipakai ulang | **Purge thread** membersihkan Undo Log |

### Jebakan Operasional PostgreSQL: *Bloat* & *XID Wraparound*
1. **Table & Index Bloat:** Jika tabel sering di-`UPDATE` tanpa `VACUUM` yang memadai, ukuran tabel bisa membengkak 5x–10x lipat padahal jumlah baris aktif tetap sama—membuat *Sequential Scan* dan *Buffer Pool* melambat.
2. **Long-Running Transaction:** Transaksi `BEGIN; SELECT ...` yang dibiarkan terbuka berjam-jam (mis. *idle in transaction*) mencegah `VACUUM` menghapus dead tuples yang lebih baru dari transaksi tersebut!
3. **Transaction ID (XID) Wraparound:** Postgres memakai XID 32-bit (~4 miliar transaksi). `VACUUM FREEZE` menandai baris lama sebagai "beku" (*visible* untuk semua transaksi masa depan) agar XID bisa berputar kembali tanpa merusak visibilitas data lama.

---

## 2. Contoh Sederhana: Aturan Visibilitas *Snapshot* MVCC

### Pseudocode

```text
struct Tuple:
    xmin   // ID transaksi yang membuat baris ini
    xmax   // ID transaksi yang menghapus/mengupdate (0 jika masih aktif)
    data

function isVisible(tuple, readerTxId, activeTxSet):
    // Dibuat oleh transaksi yang belum selesai atau lebih baru dari kita
    if tuple.xmin > readerTxId or tuple.xmin in activeTxSet:
        return false

    // Belum pernah dihapus
    if tuple.xmax == 0:
        return true

    // Dihapus oleh transaksi yang belum commit saat snapshot kita diambil
    if tuple.xmax > readerTxId or tuple.xmax in activeTxSet:
        return true

    return false
```

### Implementasi Kode Nyata (SQL — Mengecek *Dead Tuples* & Transaksi Menggantung di Postgres)

```sql
-- 1. Cek tabel dengan rasio dead tuples tinggi (kandidat bloat)
SELECT
    relname AS table_name,
    n_live_tup,
    n_dead_tup,
    ROUND(n_dead_tup::numeric / GREATEST(n_live_tup + n_dead_tup, 1) * 100, 2) AS dead_pct,
    last_autovacuum
FROM pg_stat_user_tables
ORDER BY n_dead_tup DESC
LIMIT 10;

-- 2. Deteksi transaksi idle yang menahan vacuum
SELECT pid, state, now() - xact_start AS duration, left(query, 80) AS query
FROM pg_stat_activity
WHERE state <> 'idle' AND xact_start IS NOT NULL
ORDER BY duration DESC;
```

---

## 3. Studi Kasus Nyata: *High-Churn Queue Table di PostgreSQL*

Menggunakan tabel PostgreSQL sebagai *job queue* dengan ribuan `INSERT`/`UPDATE`/`DELETE` per detik sering memicu *bloat* parah jika `autovacuum` default terlalu lambat (default menunggu 20% tabel berubah). Solusinya:
- Gunakan message broker khusus (Redis/Kafka/RabbitMQ) untuk antrean berkecepatan tinggi, **atau**
- Tuning `autovacuum_vacuum_scale_factor` lebih agresif pada tabel tersebut + gunakan `SKIP LOCKED` (`SELECT ... FOR UPDATE SKIP LOCKED`) dengan transaksi sependek mungkin.

---

## 4. Cek Pemahaman

1. Mengapa sebuah transaksi `SELECT` yang dibiarkan *idle in transaction* selama 6 jam bisa membuat ukuran disk tabel lain membengkak?
2. Apa perbedaan utama cara PostgreSQL dan MySQL InnoDB menyimpan versi baris lama pada MVCC?
3. Mengapa `VACUUM` biasa di PostgreSQL tidak langsung mengecilkan ukuran file di OS (berbeda dengan `VACUUM FULL`)?
