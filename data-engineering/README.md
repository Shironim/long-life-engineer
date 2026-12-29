---
type: Section Index
title: Data Engineering (Pipeline, Analitik & Lakehouse)
description: Data Engineering berfokus pada merancang, membangun, dan menjaga keandalan jalur aliran data (data pipeline)—dari database operasional aplikasi (OLTP) hingga menjadi dataset analitik, laporan bisnis, dan fitur Machine Le
tags:
  - data-engineering
status: active
generated:
  by: process:okf-bootstrap
  at: 2026-12-23T23:53:00+07:00
---

# Data Engineering (Pipeline, Analitik & Lakehouse)

Data Engineering berfokus pada **merancang, membangun, dan menjaga keandalan jalur aliran data (*data pipeline*)**—dari database operasional aplikasi (OLTP) hingga menjadi dataset analitik, laporan bisnis, dan fitur Machine Learning (OLAP / Lakehouse) yang akurat dan tepat waktu.

## Peta Topik

| Urutan | Topik | Fokus Utama | Studi Kasus Nyata |
| :--- | :--- | :--- | :--- |
| 01 | [OLTP vs OLAP & Columnar Storage](01-oltp-olap-columnar-storage.md) | *Row vs Columnar*, *Parquet/ORC*, *compression & predicate pushdown* | Menghemat 90% biaya scan analitik dengan format Parquet |
| 02 | [Analytical Data Modeling](02-analytical-data-modeling.md) | *Star Schema*, *Fact vs Dimension*, *SCD Type 2* | Melacak riwayat perubahan tier harga/alamat pelanggan secara akurat |
| 03 | [ETL vs ELT & Pipeline Orchestration](03-etl-elt-orchestration.md) | *Idempotent backfill*, *DAG*, *partitioned processing* | Membangun pipeline harian yang aman dijalankan ulang tanpa duplikasi |
| 04 | [Change Data Capture (CDC)](04-change-data-capture.md) | *Log-based CDC (WAL/Debezium)* vs *Polling* vs *Outbox* | Replikasi real-time dari PostgreSQL ke Data Warehouse tanpa beban query |
| 05 | [Batch vs Stream Processing](05-batch-vs-stream-processing.md) | *Event time vs Processing time*, *Watermarks*, *Windowing*, *Late Data* | Menghitung deteksi fraud & metrik agregasi real-time |
| 06 | [Data Warehouse vs Data Lakehouse](06-warehouse-vs-lakehouse.md) | *Apache Iceberg / Delta Lake*, *ACID on Object Storage*, *Time Travel* | Menyatukan fleksibilitas S3 dengan transaksi ACID ala Warehouse |
| 07 | [Data Quality, Contracts & Lineage](07-data-quality-contracts-lineage.md) | *Schema evolution*, *pipeline assertions*, *data lineage* | Mencegah perubahan kolom backend merusak dashboard keuangan |
| 08 | [Streaming State, Windowing, Watermark, Kafka & Flink](08-streaming-state-windowing-watermark-dan-kafka.md) | *Event time*, *windows & late data*, *Kafka ISR & EOS*, *Flink RocksDB & checkpointing* | Menjamin *exactly-once* & *stateful recovery* pada deteksi fraud real-time |
| 09 | [Feature Store, ML Pipelines & Data Governance](09-feature-store-ml-pipelines-dan-data-governance.md) | *Offline vs online feature store*, *point-in-time joins*, *Data Mesh*, *PII masking, RLS & UU PDP* | Menghilangkan *training-serving skew* & memenuhi hak hapus data (*crypto-shredding*) |
