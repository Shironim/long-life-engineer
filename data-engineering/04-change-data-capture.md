---
type: Learning Lesson
title: 04 — Change Data Capture (CDC)
description: Bagaimana cara menyalin setiap perubahan data (INSERT, UPDATE, DELETE) dari database produksi (PostgreSQL/MySQL) ke Data Warehouse, Search Engine, atau Kafka secara near real-time tanpa membebani database produksi dengan
tags:
  - data-engineering
status: active
generated:
  by: process:okf-bootstrap
  at: 2026-12-23T23:53:00+07:00
---

# 04 — Change Data Capture (CDC)

Bagaimana cara menyalin setiap perubahan data (`INSERT`, `UPDATE`, `DELETE`) dari database produksi (PostgreSQL/MySQL) ke Data Warehouse, Search Engine, atau Kafka secara *near real-time* tanpa membebani database produksi dengan query `SELECT * WHERE updated_at > ...`?

---

## 1. Teori & Cara Kerja

Tiga pendekatan sinkronisasi data dari OLTP:

| Metode | Mekanisme | Kelebihan | Kelemahan |
| :--- | :--- | :--- | :--- |
| **Query Polling (`updated_at`)** | Cron menjalankan `SELECT ... WHERE updated_at > last_run` tiap N menit | Sederhana | Membebani DB produksi, **melewatkan `DELETE`** (hard delete), butuh indeks `updated_at` |
| **Log-Based CDC (Debezium)** | Membaca langsung **WAL / Binlog** database secara *streaming* | **Beban DB minimal**, menangkap `INSERT/UPDATE/DELETE` berurutan, latensi milidetik | Terikat skema internal tabel DB; butuh pengelolaan slot replikasi |
| **Transactional Outbox** | Aplikasi menulis event bisnis ke tabel `outbox` dalam transaksi yang sama | Kontrak event bersih (terpisah dari skema internal tabel) | Aplikasi harus memelihara tabel & penulisan outbox |

### Bagaimana Log-Based CDC Bekerja?
1. Konektor (mis. **Debezium**) mendaftar sebagai *logical replication consumer* di PostgreSQL (atau pembaca *binlog* di MySQL).
2. Setiap `COMMIT` di WAL memancarkan event JSON terstruktur berisi `before` (nilai lama), `after` (nilai baru), `op` (`c`=create, `u`=update, `d`=delete), dan `ts_ms`.
3. Event dikirim ke **Apache Kafka** topik `db.public.orders`, lalu dikonsumsi oleh Warehouse Sink / Elasticsearch / Cache Invalidator.

---

## 2. Contoh Sederhana: Struktur Payload Event CDC & Konsumer Idempoten

### Bentuk Event CDC (Debezium-style)

```json
{
  "op": "u",
  "ts_ms": 1765947600123,
  "before": { "id": 42, "status": "PENDING", "amount": 150000 },
  "after":  { "id": 42, "status": "PAID",    "amount": 150000 }
}
```

### Pseudocode Konsumer CDC ke Warehouse (*Idempotent Upsert/Delete*)

```text
function handleCDCEvent(event):
    if event.op == "d":
        warehouse.deleteById(event.before.id, version = event.ts_ms)
    else: // "c" atau "u"
        // Hanya terapkan jika ts_ms lebih baru dari versi yang sudah tersimpan
        warehouse.upsertIfNewer(event.after, version = event.ts_ms)
```

---

## 3. Studi Kasus Nyata: *Bahaya Replication Slot Penuh di PostgreSQL*

Di PostgreSQL, *logical replication slot* menahan file WAL agar tidak dihapus sebelum dibaca oleh Debezium. Jika konektor Debezium mati selama akhir pekan dan tidak ada monitoring, WAL terus menumpuk hingga **disk server produksi penuh 100% dan database crash**.
**Mitigasi wajib:** Pasang alert ukuran `pg_replication_slots` dan atur batas aman `max_slot_wal_keep_size` di PostgreSQL.

---

## 4. Cek Pemahaman

1. Mengapa *Query Polling* dengan kolom `updated_at` tidak dapat mendeteksi baris yang dihapus permanen (*hard delete*)?
2. Apa perbedaan fungsi antara **Log-Based CDC** dan **Transactional Outbox Pattern**?
3. Mengapa konsumer CDC tetap harus memeriksa *version/timestamp* saat menerapkan `upsert` ke target Warehouse?
