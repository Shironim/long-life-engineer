---
type: Learning Lesson
title: "08 — Streaming State, Windowing, Watermark, Kafka & Flink Internals"
description: Pendalaman produksi arsitektur stream processing—event time vs processing time, tumbling/sliding/session windows, watermark & late data, internal Apache Kafka (partisi, consumer group, ISR, exactly-once semantics), serta Apache Flink stateful operators & checkpointing.
tags:
  - data-engineering
  - streaming
  - kafka
  - flink
  - distributed-systems
status: active
generated:
  by: process:swarm-expansion
  at: 2026-12-29T12:45:00+07:00
---

# 08 — Streaming State, Windowing, Watermark, Kafka & Flink Internals

Di [05 — Batch vs Stream Processing](05-batch-vs-stream-processing.md), kita telah mengenal konsep dasar *Event Time*, *Window*, dan *Watermark*. Di lingkungan produksi berskala ratusan ribu event per detik, tantangan sesungguhnya muncul ketika kita harus menjaga **state terdistribusi yang persisten**, menjamin **Exactly-Once Semantics (EOS)** saat broker atau worker mati, dan menangani data terlambat tanpa membuat memori *Out-Of-Memory (OOM)*.

Pelajaran ini membedah dua tulang punggung *real-time data engineering* modern: **Apache Kafka** sebagai *distributed commit log* dan **Apache Flink** sebagai *stateful stream processor*.

---

## 1. Arsitektur End-to-End: Kafka + Flink Stateful Pipeline

```mermaid
flowchart LR
    subgraph KafkaIn["Kafka Topic: payments (3 Partisi)"]
        P0["Partition 0 (Leader: B1, ISR: B1,B2)"]
        P1["Partition 1 (Leader: B2, ISR: B2,B3)"]
        P2["Partition 2 (Leader: B3, ISR: B3,B1)"]
    end

    subgraph Flink["Apache Flink Job (Keyed by user_id)"]
        Src["Kafka Source + Watermark Generator"]
        Op["Window & Stateful Operator\n(RocksDB Local State)"]
        Sink["Transactional Kafka Sink\n(2PC / EOS)"]
    end

    S3["Object Storage (S3/GCS)\nIncremental Checkpoints"]

    P0 --> Src
    P1 --> Src
    P2 --> Src
    Src -->|"Event + Watermark + Checkpoint Barrier"| Op
    Op -->|"Async State Snapshot"| S3
    Op --> Sink
    Sink -->|"Committed Offset (read_committed)"| Out["Kafka Topic: fraud-alerts"]
```

---

## 2. *Event Time*, *Windowing*, *Watermark* & *Late Data* di Produksi

### A. Tiga Tipe Window & Implikasi Memori State

| Tipe Window | Pola Pemotongan | Kompleksitas State | Contoh Kasus Nyata |
| :--- | :--- | :--- | :--- |
| **Tumbling Window** | Ukuran tetap, tidak tumpang tindih (`[10:00, 10:05)`) | Rendah (1 bucket aktif per key) | GMV & jumlah transaksi per menit |
| **Sliding (Hopping) Window** | Ukuran `W`, bergeser tiap `S` (`W=10m, S=1m`) | Tinggi (`W/S` bucket aktif simultan per key!) | *Rate limiting* / deteksi lonjakan error 10 menit terakhir setiap 1 menit |
| **Session Window** | Dinamis berdasarkan jeda diam (*inactivity gap*, mis. `30m`) | Sedang–Tinggi (harus bisa *merge* dua window saat event terlambat menjembatani jeda) | Analisis *clickstream* & *conversion funnel* sesi pengguna |

### B. *Bounded-Out-Of-Orderness Watermark* & *Idle Partition Problem*
Watermark dihitung secara periodik:
$$W(t) = \max(\text{event\_time}) - \text{max\_out\_of\_orderness}$$
Ketika operator menerima beberapa *input partition*, **watermark efektif operator adalah nilai MINIMUM dari semua partisi hulu**:
$$W_{\text{operator}} = \min(W_{P0}, W_{P1}, W_{P2})$$

> **Jebakan Klasik (*Idle Partition Trap*):** Jika `Partition 2` sepi (tidak ada event masuk selama 20 menit), nilai $W_{P2}$ berhenti maju. Akibatnya $W_{\text{operator}}$ ikut membeku dan **tidak ada satu pun window yang pernah ditutup atau mengeluarkan output!**
> **Solusi:** Wajib aktifkan `withIdleness(Duration.ofMinutes(1))` pada *WatermarkStrategy* Flink agar partisi yang diam sementara diabaikan dalam perhitungan nilai minimum.

### C. Strategi Menangani *Late Data*
1. **Drop (Default):** Event yang tiba setelah `watermark > window_end` langsung dibuang.
2. **Allowed Lateness:** Pertahankan state window selama durasi ekstra (mis. `allowedLateness = 15 menit`). Jika data terlambat datang dalam masa tenggang, operator memancarkan **hasil pembaruan (*retraction / late firing*)**.
3. **Side Output (Recommended untuk Audit):** Arahkan data yang melampaui *allowed lateness* ke *side output* (mis. topic `late-events` atau tabel Iceberg) untuk rekonsiliasi batch harian.

---

## 3. Internal Apache Kafka: Partisi, Consumer Group, ISR & Exactly-Once

### A. Partisi & Jaminan Urutan (*Ordering*)
- Urutan pesan di Kafka **hanya dijamin di dalam satu partisi**, bukan lintas partisi.
- Gunakan `partition_key` yang tepat (mis. `user_id` atau `order_id`) agar semua perubahan status satu entitas selalu masuk ke partisi yang sama.
- **Peringatan:** Menambah jumlah partisi pada topic yang sudah berjalan mengubah hasil `hash(key) % num_partitions`, sehingga *routing* key baru bergeser. Rencanakan jumlah partisi di awal (mis. 12, 24, atau 48) untuk ruang skala *consumer*.

### B. *Consumer Groups* & *Rebalancing*
- Setiap partisi hanya boleh dibaca oleh **maksimal 1 consumer** dalam satu *Consumer Group* (jika jumlah consumer > jumlah partisi, consumer berlebih akan menganggur).
- **Eager Rebalance (Lama):** Menghentikan seluruh consumer di grup (*Stop-The-World*) saat satu pod restart.
- **Cooperative Sticky Rebalance (Modern):** Gunakan `partition.assignment.strategy=CooperativeStickyAssignor` agar hanya partisi yang terdampak yang dipindahkan tanpa menghentikan seluruh konsumsi.

### C. Durabilitas: *ISR (In-Sync Replicas)* & `acks=all`
Untuk mencegah kehilangan data (*zero data loss*) saat broker Kafka mati:
- **`replication.factor = 3`** (di 3 *Availability Zone* berbeda).
- **`min.insync.replicas = 2`** (minimal 2 replika harus sinkron di dalam himpunan **ISR**).
- **`acks = all` (`-1`)** pada producer: broker baru membalas sukses setelah seluruh anggota ISR menulis pesan ke log mereka. Jika hanya 1 replika tersisa, producer menerima `NotEnoughReplicasException` alih-alih menulis data yang rentan hilang.

### D. *At-Least-Once* vs *Exactly-Once Semantics (EOS)* di Kafka

| Jaminan | Konfigurasi Producer & Consumer | Trade-Off |
| :--- | :--- | :--- |
| **At-Most-Once** | `acks=0`, auto-commit sebelum proses | Tercepat, tapi pesan bisa hilang saat crash |
| **At-Least-Once** | `acks=all`, commit offset manual *setelah* proses | Tidak hilang, tapi **duplikasi** mungkin terjadi → downstream wajib idempoten |
| **Exactly-Once (EOS)** | `enable.idempotence=true`, `transactional.id` + *Transaction Coordinator*, consumer `isolation.level=read_committed` | Aman dari duplikasi & *partial write* pada alur *Kafka → Transform → Kafka*, dengan tambahan latensi commit transaksi |

```properties
# Konfigurasi Producer Kafka untuk Durabilitas Tinggi & EOS
acks=all
enable.idempotence=true
max.in.flight.requests.per.connection=5
retries=2147483647
transactional.id=fraud-detector-tx-01

# Konfigurasi Consumer Downstream
isolation.level=read_committed
enable.auto.commit=false
partition.assignment.strategy=org.apache.kafka.clients.consumer.CooperativeStickyAssignor
```

---

## 4. Apache Flink: *Stateful Operators*, RocksDB & *Checkpointing*

### A. *State Backend*: HashMap vs RocksDB
- **HashMapStateBackend:** Menyimpan state sebagai objek Java di JVM Heap. Sangat cepat, tetapi terbatas kapasitas RAM dan rentan *GC pause* besar jika state mencapai puluhan GB.
- **EmbeddedRocksDBStateBackend (Standar Produksi Besar):** Menyimpan state terurut di disk lokal (SSD NVMe) berbasis LSM-Tree (*off-heap*), mampu menampung **terabyte state** dengan dukungan **Incremental Checkpointing** (hanya mengunggah file SSTable baru ke S3/GCS, bukan seluruh state).
- **Wajib State TTL:** Selalu pasang `StateTtlConfig` (mis. 7 hari) pada *keyed state* yang tidak punya batas window agar state tidak tumbuh tanpa batas hingga disk penuh.

### B. *Checkpointing* (Algoritma Chandy-Lamport)
Bagaimana Flink mengambil *snapshot* yang konsisten secara global tanpa menghentikan aliran data?
1. *JobManager* menyuntikkan token khusus bernama **Checkpoint Barrier** ke dalam *stream* di setiap *Source*.
2. Saat *barrier* mengalir melalui operator, tiap operator mencatat offset Kafka dan memotret state lokalnya secara **asinkron** ke S3/GCS.
3. **Aligned vs Unaligned Checkpoint:**
   - *Aligned:* Operator menunggu *barrier* dari semua input channel sejajar sebelum memotret state (presisi, tapi bisa melambat/timeout jika terjadi **backpressure** berat).
   - *Unaligned:* Memotret *in-flight buffers* sekaligus agar *checkpoint* tetap selesai cepat di bawah *backpressure*, dengan konsekuensi ukuran file checkpoint lebih besar.
4. **Checkpoint vs Savepoint:** *Checkpoint* dikelola otomatis oleh Flink untuk *crash recovery*; **Savepoint** dipicu manual oleh engineer dalam format portabel sebelum *upgrade* kode atau mengubah paralelisme job.

### Contoh Nyata: Flink SQL / DataStream (Watermark + Tumbling Window + Late Data)

```sql
-- Flink SQL: Menghitung total transaksi mencurigakan per user dalam jendela 5 menit
CREATE TABLE payments (
    tx_id STRING,
    user_id BIGINT,
    amount DECIMAL(18, 2),
    event_time TIMESTAMP_LTZ(3),
    -- Watermark memberi toleransi keterlambatan 10 detik
    WATERMARK FOR event_time AS event_time - INTERVAL '10' SECOND
) WITH (
    'connector' = 'kafka',
    'topic' = 'payments',
    'properties.bootstrap.servers' = 'kafka:9092',
    'properties.group.id' = 'flink-fraud-engine',
    'scan.startup.mode' = 'group-offsets',
    'properties.isolation.level' = 'read_committed',
    'format' = 'json'
);

SELECT
    user_id,
    window_start,
    window_end,
    COUNT(*) AS tx_count,
    SUM(amount) AS total_amount
FROM TABLE(
    TUMBLE(TABLE payments, DESCRIPTOR(event_time), INTERVAL '5' MINUTE)
)
GROUP BY user_id, window_start, window_end
HAVING COUNT(*) >= 10 OR SUM(amount) > 50000000;
```

---

## 5. *Production Failure Modes* & Mitigasi

1. **Consumer Lag Explosion & Backpressure Cascade:**
   - *Gejala:* *Consumer lag* terus naik, checkpoint Flink mulai *timeout*, dan akhirnya job mengalami *restart loop*.
   - *Penyebab:* Operator melakukan panggilan HTTP sinkron ke API eksternal di dalam *stream*, atau terjadi **Data Skew (Hot Key)** di mana 1 `user_id` menerima 60% trafik sehingga 1 subtask Flink jenuh 100% CPU.
   - *Mitigasi:* Gunakan *Async I/O* / *local cache* alih-alih panggilan sinkron, dan terapkan **two-phase aggregation (local pre-aggregation + global merge)** atau *salting* untuk memecah *hot key*.
2. **State Explosion (Disk / RAM Penuh):**
   - *Gejala:* RocksDB disk penuh setelah 3 minggu berjalan lancar.
   - *Penyebab:* *Keyed state* atau *stream-stream join* tanpa batas waktu (*unbounded join*) dan tanpa `StateTtlConfig`.
   - *Mitigasi:* Wajib tentukan *interval join bounds* (`a.ts BETWEEN b.ts - INTERVAL '1' HOUR AND b.ts + INTERVAL '1' HOUR`) serta TTL state.
3. **Poison Pill Message:**
   - *Gejala:* Satu pesan JSON korup menyebabkan consumer crash dan restart berulang kali pada offset yang sama selamanya.
   - *Mitigasi:* Validasi skema ketat (*Schema Registry* + Avro/Protobuf) dan arahkan error deserialisasi ke **Dead-Letter Queue (DLQ)** dengan *alerting*.

---

## 6. Checklist Produksi Streaming Pipeline

- [ ] Partisi Kafka dan `partition_key` dirancang untuk menghindari *hot partition* sekaligus menjaga urutan per entitas.
- [ ] Topic kritis memakai `replication.factor=3`, `min.insync.replicas=2`, dan producer `acks=all`.
- [ ] *Watermark strategy* memiliki toleransi keterlambatan yang terukur, `withIdleness` aktif untuk partisi sepi, dan *side output* untuk *late data*.
- [ ] Semua *keyed state* Flink memakai `EmbeddedRocksDBStateBackend` + *incremental checkpointing* + `StateTtlConfig`.
- [ ] Uji *failure recovery* (matikan 1 TaskManager / 1 Kafka broker) untuk memastikan tidak ada duplikasi atau kehilangan pesan (*EOS verified*).

---

## 7. Cek Pemahaman

1. Mengapa satu partisi Kafka yang tidak menerima pesan (*idle partition*) dapat menghentikan seluruh output *window* pada operator Flink yang membaca dari 12 partisi?
2. Apa peran kombinasi `acks=all`, `min.insync.replicas=2`, dan `enable.idempotence=true` dalam menjamin keamanan data di Apache Kafka?
3. Kapan sebaiknya Anda memilih **Unaligned Checkpoint** dibanding **Aligned Checkpoint** di Apache Flink, dan apa *trade-off* yang harus dibayar?
