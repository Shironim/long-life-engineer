---
type: Section Index
title: Database Engineering (Internals & Engine Tuning)
description: Database Engineering membedah cara kerja mesin database di balik layar—bagaimana data ditulis ke disk, bagaimana transaksi tetap konsisten saat ribuan koneksi berjalan bersamaan, bagaimana query planner memilih rencana e
tags:
  - database-engineering
status: active
generated:
  by: process:okf-bootstrap
  at: 2026-12-23T23:53:00+07:00
---

# Database Engineering (Internals & Engine Tuning)

Database Engineering membedah **cara kerja mesin database di balik layar**—bagaimana data ditulis ke disk, bagaimana transaksi tetap konsisten saat ribuan koneksi berjalan bersamaan, bagaimana *query planner* memilih rencana eksekusi, serta bagaimana memilih *engine* khusus untuk beban kerja spesifik.

> **Prasyarat Arsitektur:** Untuk keputusan level aplikasi (indeks SQL dasar, transaksi & locking, pemilihan SQL vs NoSQL, safe migration, replikasi, dan sharding), lihat fondasinya di [System Design](../system-design/README.md).

## Peta Topik

| Urutan | Topik | Fokus Utama | Studi Kasus Nyata |
| :--- | :--- | :--- | :--- |
| 01 | [Storage Engine: B-Tree vs LSM-Tree](01-storage-engine-btree-lsm.md) | *Page layout*, *write/read/space amplification*, *compaction* | Memilih Postgres/InnoDB vs RocksDB/Cassandra untuk *write-heavy* |
| 02 | [WAL, Crash Recovery & Buffer Pool](02-wal-crash-recovery-buffer-pool.md) | *Write-Ahead Log*, *dirty pages*, *checkpoint*, `fsync` | Menjaga data nol-hilang saat server mati mendadak |
| 03 | [MVCC, Snapshot Isolation & Vacuum](03-mvcc-vacuum-bloat.md) | *Tuple versioning*, *Undo Log*, *table bloat*, *autovacuum* | Mendiagnosis *PostgreSQL Transaction ID Wraparound* & *bloat* |
| 04 | [Query Planner & Join Algorithms](04-query-planner-join-algorithms.md) | *Cost-Based Optimizer*, *Nested Loop*, *Hash Join*, *Merge Join* | Membaca `EXPLAIN (ANALYZE, BUFFERS)` dan memperbaiki *bad plan* |
| 05 | [Connection Pooling & Concurrency](05-connection-pooling-concurrency.md) | *PgBouncer*, *session vs transaction pooling*, *prepared statements* | Mencegah *CPU thrashing* saat 5.000 pod membuka koneksi DB |
| 06 | [Specialized Database Engines](06-specialized-engines.md) | *Time-Series*, *Inverted Index (Full-Text)*, *Vector DB (HNSW)* | Menyimpan metrik IoT, pencarian teks, dan *embedding AI* |
| 07 | [Distributed SQL, Sharding & CockroachDB / Spanner](07-distributed-sql-sharding-dan-cockroachdb.md) | *Multi-Raft per range*, *2PC + MVCC*, *TrueTime vs HLC*, *shard key & resharding* | Menskalakan OLTP lintas-region tanpa *write hotspot* |
| 08 | [Query Optimization & EXPLAIN ANALYZE Playbook](08-query-optimization-explain-analyze-playbook.md) | `EXPLAIN (ANALYZE, BUFFERS)`, *scan types*, *covering/ESR index*, *keyset pagination* | Memangkas latensi query dari 312 ms ke < 1 ms & membasmi *N+1* |
| 09 | [Zero-Downtime Schema Migration & Backup / DR](09-zero-downtime-schema-migration-dan-backup-dr.md) | *Lock queue*, *expand-contract*, `CONCURRENTLY`, *backfill throttling*, *PITR & restore drills* | Migrasi tabel 500 juta baris tanpa *outage* & memulihkan data 1 detik sebelum insiden |
