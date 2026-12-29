---
type: Learning Lesson
title: "09 — Zero-Downtime Schema Migration & Backup / Disaster Recovery"
description: Strategi melakukan migrasi skema database produksi tanpa downtime—mencegah lock queue starvation di PostgreSQL/MySQL, pola expand-contract, CREATE INDEX CONCURRENTLY, backfill throttling, serta arsitektur PITR (WAL archiving), RPO/RTO, dan restore drills.
tags:
  - database-engineering
  - schema-migration
  - zero-downtime
  - backup-dr
  - pitr
status: active
generated:
  by: process:swarm-expansion
  at: 2026-12-29T12:45:00+07:00
---

# 09 — Zero-Downtime Schema Migration & Backup / Disaster Recovery

Dua peristiwa yang paling sering menyebabkan *outage* parah di perusahaan teknologi adalah: (1) menjalankan `ALTER TABLE` ceroboh yang membekukan seluruh trafik produksi, dan (2) baru menyadari bahwa *backup* database rusak atau butuh 14 jam untuk dipulihkan tepat ketika bencana terjadi. Pelajaran ini membahas teknik **Zero-Downtime Migration** dan rekayasa **Backup & Disaster Recovery (DR)** berstandar produksi.

> **Prasyarat:** Pahami mekanisme [WAL & Crash Recovery](02-wal-crash-recovery-buffer-pool.md) dan [MVCC & Vacuum Bloat](03-mvcc-vacuum-bloat.md) karena keduanya sangat menentukan perilaku *backfill* dan *Point-in-Time Recovery (PITR)*.

---

## 1. Bahaya Tersembunyi: *Lock Queue Starvation*

Banyak engineer mengira `ALTER TABLE orders ADD COLUMN note TEXT;` aman di PostgreSQL karena hanya mengubah metadata dalam `2 ms`. **Itu hanya benar jika tidak ada query panjang yang sedang berjalan!**

### Bagaimana Lock Queue Melumpuhkan Produksi
Di PostgreSQL (dan *Metadata Lock* di MySQL), antrean kunci bersifat **FIFO**:
1. Query laporan lambat (`SELECT ... FROM orders`) memegang `ACCESS SHARE` lock selama 45 detik.
2. Migrasi `ALTER TABLE orders ...` datang meminta `ACCESS EXCLUSIVE` lock. Ia harus menunggu query laporan selesai.
3. **Bencana terjadi di sini:** Seluruh `SELECT`, `INSERT`, dan `UPDATE` produksi yang datang **setelah** `ALTER TABLE` ikut mengantre di belakang `ACCESS EXCLUSIVE` lock! Dalam 5 detik, seluruh *connection pool* aplikasi habis dan situs mati total.

```mermaid
sequenceDiagram
    participant Report as Query Analitik (45s)
    participant Mig as ALTER TABLE (Migrasi)
    participant App as Trafik Produksi (1000 QPS)
    participant PG as PostgreSQL Lock Queue

    Report->>PG: Acquire ACCESS SHARE (Berhasil, jalan 45s)
    Mig->>PG: Request ACCESS EXCLUSIVE (MENUNGGU Report)
    App->>PG: Request ACCESS SHARE / ROW EXCLUSIVE
    Note over App,PG: Terblokir di belakang Mig! Pool penuh -> OUTAGE
    Report->>PG: Release Lock (t=45s)
    Mig->>PG: Acquire & Release (2ms)
    App->>PG: Baru boleh jalan setelah 45s
```

### Pertahanan Wajib: `lock_timeout` + Retry Loop
Selalu pasang `lock_timeout` singkat (mis. `2s`) dan `statement_timeout` agar migrasi **gagal cepat dan mencoba ulang**, alih-alih menahan antrean trafik produksi:

```sql
SET lock_timeout = '2s';
SET statement_timeout = '10s';
ALTER TABLE orders ADD COLUMN note TEXT;
```

---

## 2. Pola *Expand-Contract* untuk Migrasi Tanpa Downtime

Selama proses *rolling deployment*, versi aplikasi **lama (v1)** dan **baru (v2)** berjalan bersamaan. Oleh karena itu, perubahan skema yang memecah kompatibilitas (*rename* kolom, ubah tipe data, hapus kolom) **harus dipecah menjadi 3–4 fase terpisah**:

| Fase | Aksi Database | Aksi Aplikasi | Status Kompatibilitas |
| :--- | :--- | :--- | :--- |
| **1. Expand** | Tambah kolom baru (`nullable`), buat indeks `CONCURRENTLY` | Deploy v2: *dual-write* ke kolom lama & baru; baca dari kolom lama | v1 & v2 aman bersamaan |
| **2. Backfill** | Salin data historis dari kolom lama ke baru secara bertahap (*throttled*) | Verifikasi konsistensi data (`COUNT` selisih = 0) | v1 & v2 tetap aman |
| **3. Switch Read** | Tambah constraint `NOT NULL` secara aman (`NOT VALID` → `VALIDATE`) | Deploy v3: baca dari kolom baru, tetap tulis ke keduanya (untuk *rollback* cepat) | Aman untuk *rollback* |
| **4. Contract** | Hapus kolom lama (`DROP COLUMN`) setelah v1/v2 mati total | Deploy v4: hanya baca & tulis kolom baru | Skema bersih |

### Teknik Migrasi Aman di PostgreSQL vs MySQL

#### A. Menambah `NOT NULL` Tanpa *Table Rewrite* / Lock Lama (PostgreSQL)
Menjalankan `ALTER TABLE orders ALTER COLUMN currency SET NOT NULL;` langsung akan memindai seluruh tabel sambil memegang `ACCESS EXCLUSIVE` lock! Cara aman:

```sql
-- Langkah 1: Tambah CHECK constraint NOT VALID (hanya butuh SHARE UPDATE EXCLUSIVE / metadata cepat)
SET lock_timeout = '2s';
ALTER TABLE orders
ADD CONSTRAINT orders_currency_not_null CHECK (currency IS NOT NULL) NOT VALID;

-- Langkah 2: Validasi di latar belakang (hanya SHARE UPDATE EXCLUSIVE: SELECT/INSERT/UPDATE tetap jalan!)
ALTER TABLE orders VALIDATE CONSTRAINT orders_currency_not_null;

-- Langkah 3 (Postgres 12+): SET NOT NULL langsung instan karena constraint sudah terbukti valid!
SET lock_timeout = '2s';
ALTER TABLE orders ALTER COLUMN currency SET NOT NULL;
ALTER TABLE orders DROP CONSTRAINT orders_currency_not_null;
```

#### B. `CREATE INDEX CONCURRENTLY`
- `CREATE INDEX` biasa memegang `SHARE` lock yang **memblokir semua `INSERT`/`UPDATE`/`DELETE`** selama pembangunan indeks.
- `CREATE INDEX CONCURRENTLY` melakukan 2 fase pemindaian tanpa memblokir penulisan.
- **Aturan & Risiko:**
  1. Tidak dapat dijalankan di dalam blok transaksi (`BEGIN ... COMMIT`).
  2. Jika gagal di tengah jalan (mis. pelanggaran `UNIQUE`), ia meninggalkan indeks berstatus **`INVALID`** yang tetap membebani penulisan. Cek via `pg_index WHERE NOT indisvalid`, lalu `DROP INDEX CONCURRENTLY` sebelum mencoba ulang.

#### C. MySQL Online DDL (`INSTANT` / `INPLACE` vs `gh-ost`)
- Di MySQL 8.0+, selalu eksplisit tentukan `ALGORITHM=INSTANT` atau `ALGORITHM=INPLACE, LOCK=NONE` agar operasi gagal cepat jika ternyata memicu *table copy*.
- Untuk perubahan yang memaksa *table rebuild* pada tabel raksasa (`> 50 GB`), gunakan alat *shadow table* seperti **`gh-ost`** (berbasis *binlog*, tanpa *trigger*) atau **`pt-online-schema-change`** yang dapat di-*pause* otomatis saat *replication lag* naik.

---

## 3. *Backfill Throttling* (Mengisi Ulang Jutaan Baris Tanpa Mematikan DB)

Menjalankan `UPDATE orders SET currency = 'IDR' WHERE currency IS NULL;` pada 50 juta baris sekaligus akan memicu:
1. **Replication lag** berjam-jam karena banjir WAL/binlog.
2. **Table bloat** masif (50 juta *dead tuples* di PostgreSQL) karena `autovacuum` tidak bisa membersihkan baris sampai transaksi tunggal tersebut selesai.
3. **Lock contention** dan *buffer pool eviction*.

### Pola Backfill Aman (Batched by Primary Key + Throttling)

```python
import time
import psycopg

BATCH_SIZE = 2000
MAX_REPL_LAG_BYTES = 50 * 1024 * 1024  # 50 MB

def backfill_currency(conn: psycopg.Connection, start_id: int, max_id: int) -> None:
    cursor_id = start_id
    while cursor_id <= max_id:
        # 1. Cek replication lag sebelum setiap batch
        lag = conn.execute(
            "SELECT COALESCE(MAX(pg_wal_lsn_diff(pg_current_wal_lsn(), replay_lsn)), 0) "
            "FROM pg_stat_replication"
        ).fetchone()[0]
        if lag > MAX_REPL_LAG_BYTES:
            time.sleep(2.0)
            continue

        # 2. Update hanya 1 batch kecil per transaksi agar WAL & dead tuples terkendali
        with conn.transaction():
            res = conn.execute(
                """
                UPDATE orders
                SET currency = 'IDR'
                WHERE id >= %s AND id < %s AND currency IS NULL
                """,
                (cursor_id, cursor_id + BATCH_SIZE),
            )
            updated = res.rowcount

        cursor_id += BATCH_SIZE
        # 3. Jeda singkat untuk memberi ruang I/O dan autovacuum
        if updated > 0:
            time.sleep(0.05)
```

---

## 4. Backup & Disaster Recovery: *PITR*, *RPO*, dan *RTO*

Backup `pg_dump` / `mysqldump` harian **tidak cukup** untuk sistem produksi kritis karena:
1. Jika database rusak pukul 14:55 dan backup terakhir pukul 00:00, Anda kehilangan **14 jam 55 menit data**!
2. Memulihkan dump SQL 1 TB dengan `CREATE INDEX` ulang bisa memakan waktu **12–24 jam**.

### A. Memahami RPO dan RTO

| Metrik | Definisi | Contoh Target Tier-1 | Mekanisme Teknis |
| :--- | :--- | :--- | :--- |
| **RPO** (*Recovery Point Objective*) | Maksimal durasi data yang boleh hilang saat bencana | `< 1 menit` (atau `0` dengan *sync replica*) | **Continuous WAL Archiving** (`archive_timeout = 60s`) atau *synchronous replication* |
| **RTO** (*Recovery Time Objective*) | Maksimal waktu sistem boleh mati sampai pulih | `< 15 menit` | *Hot standby failover* (Patroni/RDS Multi-AZ) + *physical base backup* (pgBackRest/WAL-G) |

### B. Arsitektur *Point-in-Time Recovery (PITR)* dengan WAL Archiving
Alih-alih dump logis, PITR menggabungkan:
1. **Physical Base Backup** (salinan blok file data berkala, mis. harian/mingguan dengan *incremental backup* via `pgBackRest` atau `WAL-G`).
2. **Continuous WAL Archive** (setiap segmen WAL `16 MB` yang selesai ditulis langsung diunggah dan dienkripsi ke *Object Storage* seperti S3/GCS lintas-region).

```mermaid
flowchart LR
    Primary["PostgreSQL Primary"] -->|"Base Backup Harian"| Obj["Object Storage (S3/GCS Cross-Region)"]
    Primary -->|"archive_command (WAL 16MB kontinu)"| Obj
    Obj -->|"1. Restore Base Backup"| Recovery["Instance Pemulihan"]
    Obj -->|"2. Replay WAL sampai 14:54:59"| Recovery
    Recovery -->|"Database pulih tepat 1 detik sebelum DROP TABLE!"| Ready["Siap Promosi"]
```

**Contoh Konfigurasi Pemulihan PITR (PostgreSQL + `pgBackRest`):**
```bash
# Memulihkan database tepat ke 1 detik sebelum insiden DELETE tanpa WHERE
pgbackrest --stanza=prod-main \
  --type=time \
  --target="2026-12-29 14:54:59+07" \
  --target-action=promote \
  restore
```

---

## 5. *Production Failure Modes* & *Restore Drills*

1. **Backup "Schrödinger" (Tidak Pernah Diuji Restore):**
   - *Kejadian nyata:* `pg_dump` atau `archive_command` diam-diam gagal karena *disk penuh*, *credential* S3 kedaluwarsa, atau satu segmen WAL hilang—baru ketahuan saat database utama hancur.
   - *Mitigasi:* Jalankan **Automated Restore Drill** minimal sebulan sekali (atau mingguan): *pipeline* otomatis memulihkan *base backup* + WAL ke *instance* terisolasi, menjalankan `amcheck` / query validasi integritas, lalu mencatat durasi RTO aktual.
2. **Bencana Logis (*Accidental `DROP TABLE` / `DELETE` tanpa `WHERE`*) pada Replika:**
   - *Kesalahpahaman:* "Kita sudah punya Multi-AZ *Synchronous Replica*, jadi aman!"
   - *Kenyataan:* Replikasi menyalin `DROP TABLE` ke replika dalam **hitungan milidetik**! Replikasi melindungi dari kerusakan *hardware* (**HA**), **bukan** dari kesalahan manusia. Hanya **PITR + Immutable Backup (Object Lock / WORM)** yang melindungi dari *human error* dan *ransomware*.
3. **Backup Enkripsi Tanpa Akses KMS saat DR:**
   - *Mitigasi:* Simpan kunci enkripsi DR di *region* sekunder dengan prosedur akses darurat (*break-glass*) yang terdokumentasi dan diuji.

---

## 6. Checklist Migrasi & Disaster Recovery

- [ ] Setiap skrip migrasi DDL memasang `lock_timeout` (mis. `2s`) dan memiliki *linting* otomatis di CI (mis. *Squawk* untuk PostgreSQL).
- [ ] Perubahan kolom destruktif (*rename*, ubah tipe, hapus) selalu memakai pola **Expand-Contract** lintas-release.
- [ ] Semua penambahan indeks produksi memakai `CREATE INDEX CONCURRENTLY` dan memeriksa keberadaan indeks `INVALID`.
- [ ] *Backfill* besar dipecah per batch PK dengan pemantauan *replication lag* dan jeda *throttling*.
- [ ] WAL archiving aktif ke *Object Storage* lintas-region dengan *immutability* (Object Lock), dan **Restore Drill** diuji secara berkala untuk memverifikasi RPO & RTO nyata.

---

## 7. Cek Pemahaman

1. Mengapa sebuah `ALTER TABLE` yang hanya memakan waktu `2 ms` dapat menyebabkan *outage* total selama 60 detik di PostgreSQL, dan parameter apa yang mencegahnya?
2. Mengapa penambahan `NOT NULL` pada tabel berukuran 500 juta baris sebaiknya menggunakan `CHECK (...) NOT VALID` diikuti `VALIDATE CONSTRAINT` alih-alih langsung `SET NOT NULL`?
3. Mengapa memiliki *Multi-AZ Synchronous Standby Replica* tetap tidak menggantikan kebutuhan **PITR + WAL Archiving**?
