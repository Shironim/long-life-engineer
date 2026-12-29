---
type: Learning Lesson
title: "07 — Distributed SQL, Sharding & Arsitektur CockroachDB / Spanner"
description: Membedah arsitektur Distributed SQL modern (Google Spanner, CockroachDB, TiDB) mulai dari Multi-Raft per range, transaksi terdistribusi 2PC + MVCC, sinkronisasi waktu TrueTime vs Hybrid Logical Clock (HLC), hingga strategi pemilihan shard key dan resharding tanpa hotspot.
tags:
  - database-engineering
  - distributed-sql
  - sharding
  - raft
  - transactions
status: active
generated:
  by: process:swarm-expansion
  at: 2026-12-29T12:45:00+07:00
---

# 07 — Distributed SQL, Sharding & Arsitektur CockroachDB / Spanner

Ketika satu mesin PostgreSQL atau MySQL mencapai batas vertikalnya (CPU, IOPS disk, atau ukuran RAM), tim sering memilih **manual sharding** di level aplikasi—memecah pelanggan ke 16 *database instance* terpisah. Masalahnya, *manual sharding* menghancurkan transaksi lintas-shard, mempersulit *JOIN*, dan membuat *resharding* menjadi mimpi buruk operasional.

**Distributed SQL** (*NewSQL*) seperti **Google Spanner**, **CockroachDB**, dan **TiDB** hadir untuk menyelesaikan paradoks ini: tetap menyajikan antarmuka SQL dengan **ACID terkuat (*Serializable* / *External Consistency*)**, sambil menskalakan baca dan tulis secara horizontal layaknya sistem terdistribusi.

> **Prasyarat:** Pahami dasar [Storage Engine: B-Tree vs LSM-Tree](01-storage-engine-btree-lsm.md), [WAL & Crash Recovery](02-wal-crash-recovery-buffer-pool.md), dan [MVCC](03-mvcc-vacuum-bloat.md) sebelum menyelami lapisan konsensus terdistribusi ini.

---

## 1. Arsitektur Distributed SQL: *Multi-Raft per Range*

Alih-alih mereplikasi seluruh database dalam satu grup konsensus (yang tidak bisa diskalakan), Distributed SQL memetakan seluruh baris tabel ke dalam satu ruang *sorted key-value* monolitik (biasanya disimpan di atas **LSM-Tree** seperti Pebble atau RocksDB), lalu memotongnya menjadi potongan berukuran tetap (misalnya `512 MiB` di CockroachDB atau `96 MiB` di TiDB) yang disebut **Range** atau **Region**.

Setiap *Range* memiliki grup konsensus **Raft** (atau **Paxos** di Spanner) independen yang terdiri dari 3 atau 5 replika di node/zona berbeda. Pola ini disebut **Multi-Raft**.

```mermaid
flowchart TD
    Client["Aplikasi / SQL Client"] --> SQL["SQL Layer (Gateway Node)"]
    SQL --> Dist["Distributed Transaction Coordinator (2PC + MVCC)"]
    Dist --> R1L["Range 1 Leaseholder (Node A)"]
    Dist --> R2L["Range 2 Leaseholder (Node B)"]

    subgraph Raft1["Raft Group 1 (Keys: a - m)"]
        R1L -- "Raft AppendEntries" --> R1F1["Follower (Node B)"]
        R1L -- "Raft AppendEntries" --> R1F2["Follower (Node C)"]
    end

    subgraph Raft2["Raft Group 2 (Keys: n - z)"]
        R2L -- "Raft AppendEntries" --> R2F1["Follower (Node A)"]
        R2L -- "Raft AppendEntries" --> R2F2["Follower (Node C)"]
    end

    R1L --> KV1["LSM-Tree / Pebble (Node A)"]
    R2L --> KV2["LSM-Tree / Pebble (Node B)"]
```

### Peran Komponen Kunci
1. **SQL Layer (Stateless):** Node mana pun dapat menerima koneksi SQL, melakukan *parsing*, *query planning*, dan menerjemahkan query menjadi operasi baca/tulis *key-value* ke *Range* yang relevan.
2. **Range / Region & Leaseholder:** Satu replika dalam grup Raft memegang **Lease** (sering berimpit dengan *Raft Leader*). *Leaseholder* melayani pembacaan lokal (*consistent read*) tanpa perlu *round-trip* kuorum Raft selama *lease* masih berlaku, sehingga latensi baca tetap rendah.
3. **Range Split & Rebalance Otomatis:** Jika *Range 1* tumbuh melampaui batas ukuran atau beban QPS-nya terlalu tinggi, sistem otomatis membelah *Range* menjadi dua dan memindahkan replika ke node lain yang lebih lengang.

---

## 2. Perbandingan Arsitektur: Spanner vs CockroachDB vs TiDB

| Dimensi | Google Cloud Spanner | CockroachDB | TiDB (TiKV + PD) |
| :--- | :--- | :--- | :--- |
| **Konsensus per Shard** | Multi-Paxos | Multi-Raft | Multi-Raft (TiKV) + Placement Driver (PD) |
| **Storage Engine Lokal** | Colossus + Ressi (LSM-like) | Pebble (Go LSM-Tree) | RocksDB (C++ LSM-Tree) |
| **Sinkronisasi Waktu** | **TrueTime** (Atomic Clock + GPS) | **HLC** (*Hybrid Logical Clock*) + NTP/PTP | **TSO** (*Timestamp Oracle* terpusat di PD) |
| **Isolasi Default** | *External Consistency* (Strict Serializable) | *Serializable* (SSI / Write Intents) | *Snapshot Isolation* (default, bisa *Pessimistic*) |
| **Kompatibilitas Wire** | Spanner SQL / PostgreSQL interface | PostgreSQL wire protocol | MySQL wire protocol |
| **Kelebihan Utama** | Latensi baca lintas-region terukur berkat TrueTime | *Shared-nothing*, tanpa *single-point* TSO, kuat untuk multi-region | Pemisahan *compute* (TiDB) & *storage* (TiKV) + *HTAP* (TiFlash) |
| **Trade-off Utama** | Terikat *hardware* khusus GCP | *Read restart* saat *clock skew* tinggi | Ketergantungan latensi jaringan ke node PD (TSO) |

---

## 3. Transaksi Terdistribusi: *2PC + MVCC* dan *Parallel Commits*

Ketika sebuah transaksi `TRANSFER` mengurangi saldo `user_10` di **Range 1** dan menambah saldo `user_99` di **Range 2**, satu grup Raft tidak cukup. Sistem menggabungkan **Two-Phase Commit (2PC)** dengan **MVCC** (*Multi-Version Concurrency Control*).

### A. Masalah 2PC Klasik
Pada 2PC klasik, koordinator membutuhkan **2 kali *round-trip* konsensus** sebelum membalas klien:
1. **Prepare:** Menulis *lock/intent* ke semua shard peserta (1x Raft round-trip).
2. **Commit:** Menulis status `COMMITTED` ke *transaction record* lalu membersihkan *intent* di semua shard (1x Raft round-trip tambahan).

### B. Optimasi Modern: *Write Intents* & *Parallel Commits* (CockroachDB)
CockroachDB memangkas latensi commit menjadi **1 kali *round-trip* konsensus** menggunakan *Transaction Record* dan *Parallel Commits*:

1. Koordinator menulis **Write Intent** (nilai MVCC sementara yang menunjuk ke *Transaction Record*) di Range 1 dan Range 2, **sekaligus** menulis *Transaction Record* berstatus `STAGING` secara paralel.
2. Begitu seluruh *Write Intent* dan *Transaction Record* terkonfirmasi oleh kuorum Raft masing-masing, transaksi **secara implisit sudah COMMITTED**—klien langsung menerima respons sukses!
3. Secara asinkron di latar belakang, koordinator mengubah *Transaction Record* menjadi `COMMITTED` dan mengubah *Write Intent* menjadi nilai MVCC permanen (*intent resolution*).
4. Jika pembaca lain menemui *Write Intent* yang belum diselesaikan, pembaca cukup memeriksa status *Transaction Record* untuk memutuskan apakah harus menunggu, membaca versi lama, atau memicu resolusi.

---

## 4. Clock Skew: *TrueTime* vs *Hybrid Logical Clock (HLC)*

Dalam database terdistribusi, *MVCC* membutuhkan *timestamp* untuk menentukan urutan transaksi ($T_1 < T_2$). Masalahnya, jam fisik (*wall clock*) di server berbeda selalu melenceng (*clock skew*) beberapa milidetik akibat *NTP drift*.

### A. Google TrueTime (Commit-Wait)
- TrueTime tidak mengembalikan satu angka waktu, melainkan rentang ketidakpastian `[earliest, latest]` dengan lebar rata-rata $2\epsilon \approx 1\text{–}7\text{ ms}$ (berkat jam atom + penerima GPS di setiap datacenter Google).
- **Aturan Commit-Wait:** Sebelum mengembalikan respons `COMMIT` ke klien, Spanner **menunggu** selama $2\epsilon$ hingga `TrueTime.now().earliest > commit_timestamp`.
- Hasilnya: dijamin secara fisik bahwa transaksi apa pun yang dimulai setelah klien menerima sukses akan mendapat *timestamp* yang lebih besar (**External Consistency**).

### B. Hybrid Logical Clock (HLC) di CockroachDB
- Tanpa jam atom, CockroachDB menggabungkan waktu fisik NTP (`physical`) dengan *logical counter* (`logical`).
- Setiap transaksi baca membawa batas atas ketidakpastian (*uncertainty window*) `[read_ts, read_ts + max_offset]` (default `max_offset = 500 ms`).
- Jika pembaca menemukan data dengan *timestamp* di dalam rentang ketidakpastian tersebut, sistem tidak tahu apakah data itu ditulis sebelum atau sesudah pembacaan dimulai—sehingga transaksi dipaksa melakukan **Read Restart** (mengulang baca di *timestamp* yang lebih tinggi).
- **Implikasi Operasional:** Jika *clock skew* antar node melebihi `max_offset` (mis. NTP mati), CockroachDB **sengaja mematikan node tersebut** (*node suicide*) untuk melindungi konsistensi *Serializable*.

---

## 5. Pemilihan *Shard Key*, Hotspot & Strategi Resharding

Dalam Distributed SQL berbasis *ordered key-value* (*range partitioning*), **desain Primary Key menentukan langsung distribusi beban tulis di seluruh cluster**.

### Anti-Pattern: *Monotonically Increasing Key* (`SERIAL`, `BIGSERIAL`, `TIMESTAMP`)
Jika Primary Key berupa integer auto-increment (`1, 2, 3, ...`) atau `UUIDv7` murni tanpa *hash prefix*:
- Semua `INSERT` baru selalu jatuh ke **ujung paling kanan** (*last Range*) pada **1 Leaseholder di 1 Node saja**.
- Meskipun cluster memiliki 30 node, throughput tulis mentok di kapasitas 1 node (**Write Hotspot**).

### Solusi Desain Key & SQL Nyata (CockroachDB / Distributed SQL)

```sql
-- ❌ BURUK: Menumpuk seluruh INSERT di 1 Range terakhir (Write Hotspot)
CREATE TABLE events_bad (
    id BIGSERIAL PRIMARY KEY,
    tenant_id UUID NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    payload JSONB
);

-- ✅ BAIK 1: UUIDv4 acak menyebar rata ke seluruh Range
CREATE TABLE events_uuid (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    payload JSONB
);

-- ✅ BAIK 2: Hash-Sharded Index untuk kolom monotonik (created_at / order_seq)
-- Memecah range index menjadi 16 bucket hash sehingga INSERT paralel ke 16 Range
CREATE INDEX idx_events_created_at_sharded
ON events_uuid (created_at DESC)
USING HASH WITH (bucket_count = 16);

-- ✅ BAIK 3: Multi-Region Locality / Geo-Partitioning (Survival & Low Latency)
-- Menyimpan baris pelanggan Indonesia di region Asia-Southeast agar latensi baca lokal
ALTER TABLE customers
SET LOCALITY REGIONAL BY ROW;
```

### Trade-Off Strategi *Partitioning / Sharding*

| Strategi Key | Distribusi Tulis | Performa *Range Scan* (`ORDER BY created_at`) | Cocok Untuk |
| :--- | :--- | :--- | :--- |
| **Monotonik (`BIGSERIAL`, `UUIDv7`)** | Buruk (hotspot di 1 range) | Sangat cepat (1 range berurutan) | Tabel kecil / *single-node* |
| **Random (`UUIDv4`)** | Sangat merata | Lambat (harus *scatter-gather* ke banyak range) | Lookup by ID (`WHERE id = $1`) |
| **Composite `(tenant_id, id)`** | Merata antar tenant (*multi-tenant*) | Cepat per tenant (semua data 1 tenant di range berdekatan) | SaaS B2B (awas *noisy neighbor* jika 1 tenant raksasa!) |
| **Hash-Sharded `(hash_bucket, created_at)`** | Merata ke `N` bucket | Sedang (merge dari `N` bucket, mis. 8–16) | *Time-series* / *event log* bervolume tinggi |

---

## 6. *Production Failure Modes* & Mitigasi

1. **Clock Drift & Node Crash Massal:**
   - *Gejala:* Node tiba-tiba keluar dari cluster dengan log `clock offset exceeded max_offset`.
   - *Mitigasi:* Gunakan `chrony` atau PTP (*Precision Time Protocol*) dengan minimal 4 sumber NTP lokal (*AWS Time Sync Service* / *GCP metadata NTP*), aktifkan *alert* saat *clock offset* melewati 50% dari `max_offset`.
2. **Transaction Retry Storm (`40001: restart transaction`):**
   - *Gejala:* Lonjakan error `SQLSTATE 40001` (*serialization failure*) saat banyak transaksi memperbarui baris yang sama (mis. saldo akun utama / *merchant hot row*).
   - *Mitigasi:* Terapkan *client-side retry loop* dengan *exponential backoff*, perkecil ukuran transaksi, dan pecah *hot counter* menjadi *sub-account / sharded counter* (mis. 16 baris saldo yang dijumlahkan saat baca).
3. **Cross-Region Write Latency Explosion:**
   - *Gejala:* Query `INSERT` naik dari `4 ms` menjadi `180 ms` setelah cluster diperluas lintas benua.
   - *Penyebab:* Kuorum Raft (2 dari 3 replika) harus melintasi tautan WAN lintas benua pada setiap commit.
   - *Mitigasi:* Tempatkan mayoritas voting replica di region lokal (`REGIONAL BY ROW` atau *non-voting read replicas* untuk region analitik/baca jauh).
4. **Range Split Storm saat Bulk Load:**
   - *Gejala:* CPU & I/O disk melonjak saat impor 100 juta baris sekaligus ke tabel baru.
   - *Mitigasi:* Gunakan fitur `IMPORT INTO` (yang membangun SSTable langsung) atau *pre-split ranges* sebelum *bulk ingestion* dimulai.

---

## 7. Checklist Operasional Distributed SQL

- [ ] Seluruh tabel *high-write* tidak menggunakan Primary Key auto-increment polos; gunakan `UUIDv4`, composite `(tenant_id, ...)`, atau *hash-sharded index*.
- [ ] Aplikasi menangani error `SQLSTATE 40001` (*serialization / retryable error*) secara idempoten dengan *backoff*.
- [ ] Sinkronisasi jam (`chrony`/PTP) dipantau di dashboard observabilitas dengan batas peringatan `< 100 ms`.
- [ ] Jumlah node dan zona penyebaran (*Availability Zone*) minimal 3 zona terpisah agar kehilangan 1 AZ tidak memutus kuorum Raft.
- [ ] Topologi *leaseholder* dan *survival goal* (`ZONE` vs `REGION`) disesuaikan dengan SLA latensi dan RPO bisnis.

---

## 8. Cek Pemahaman

1. Mengapa *Leaseholder* di CockroachDB dapat melayani pembacaan konsisten secara lokal tanpa mengirim pesan ke seluruh anggota grup Raft pada setiap `SELECT`?
2. Apa perbedaan fundamental antara cara **Google Spanner (TrueTime)** dan **CockroachDB (HLC)** menjamin urutan transaksi di tengah ketidakpastian jam server (*clock skew*)?
3. Mengapa penggunaan `BIGSERIAL PRIMARY KEY` pada tabel transaksi bervolume tinggi menjadi masalah besar di Distributed SQL berbasis *range partitioning*, dan bagaimana *hash-sharded index* menyelesaikannya?
