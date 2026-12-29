---
type: Learning Lesson
title: "09 — Feature Store, ML Pipelines & Data Governance"
description: Arsitektur Feature Store untuk mencegah training-serving skew (offline vs online store, point-in-time joins), perbandingan Data Mesh vs Centralized Data Platform, serta implementasi Data Governance praktis (klasifikasi PII, RBAC/ABAC, masking, RLS, dan kebijakan retensi / UU PDP).
tags:
  - data-engineering
  - feature-store
  - mlops
  - data-governance
  - privacy
status: active
generated:
  by: process:swarm-expansion
  at: 2026-12-29T12:45:00+07:00
---

# 09 — Feature Store, ML Pipelines & Data Governance

Membangun *data pipeline* yang rapi hingga ke Data Lakehouse ([06 — Data Warehouse vs Data Lakehouse](06-warehouse-vs-lakehouse.md)) dan menjaga kualitasnya ([07 — Data Quality, Contracts & Lineage](07-data-quality-contracts-lineage.md)) barulah separuh perjalanan. Di organisasi modern, dua tantangan terbesar berikutnya adalah:
1. **Menyuplai fitur Machine Learning secara konsisten** antara pelatihan (*offline training*) dan inferensi real-time (*online serving*).
2. **Mengelola tata kelola data (*Data Governance*)**—siapa boleh melihat data pribadi (PII), bagaimana mematuhi regulasi (GDPR / **UU PDP Indonesia**), dan bagaimana menskalakan kepemilikan data di seluruh organisasi.

---

## 1. *Training-Serving Skew* & Arsitektur *Feature Store*

### Apa itu *Training-Serving Skew*?
Model ML mendapat akurasi `0.94` di notebook *training*, tetapi anjlok drastis ke `0.71` saat di-deploy ke produksi. Penyebab utamanya adalah **Training-Serving Skew**—perbedaan distribusi atau logika perhitungan fitur antara saat *training* dan saat *serving*:
1. **Code Divergence:** Data Scientist menghitung `avg_tx_7d` dengan Pandas/SQL di warehouse, sedangkan Backend Engineer menulis ulang logika berbeda di Go/Java untuk API produksi (beda definisi zona waktu, beda penanganan `NULL`, atau beda batas inklusif/eksklusif).
2. **Data Leakage (*Future Leakage*):** Dataset *training* secara tidak sengaja memakai nilai fitur dari **masa depan** (mis. memakai `total_lifetime_spend` hari ini untuk melatih transaksi 3 bulan lalu).
3. **Feature Staleness:** Fitur di produksi terlambat diperbarui dibanding asumsi saat pelatihan.

### Arsitektur *Offline vs Online Feature Store*
**Feature Store** (seperti *Feast*, *Tecton*, *Databricks Feature Store*) menyatukan **satu definisi transformasi fitur** (*single source of truth*) yang melakukan materialisasi ke dua penyimpanan berbeda:

```mermaid
flowchart LR
    Batch["Batch Sources\n(Lakehouse / Iceberg)"] --> Transform["Unified Feature Definitions\n(Spark / dbt / Flink)"]
    Stream["Stream Sources\n(Kafka / Flink)"] --> Transform

    Transform -->|"Write Historical Features"| Offline["Offline Feature Store\n(Parquet / Iceberg / BigQuery)"]
    Transform -->|"Materialize Latest Values"| Online["Online Feature Store\n(Redis / DynamoDB / Bigtable)"]

    Offline -->|"Point-in-Time Join\n(High Throughput)"| Train["ML Training Pipeline"]
    Online -->|"Low-Latency Lookup (<10 ms)"| Serve["Real-Time Model Serving API"]
```

| Dimensi | Offline Feature Store | Online Feature Store |
| :--- | :--- | :--- |
| **Tujuan Utama** | Membuat dataset historis untuk *model training* & *batch scoring* | Melayani vektor fitur untuk inferensi real-time (*fraud*, rekomendasi) |
| **Teknologi Umum** | Apache Iceberg, Delta Lake, Parquet, BigQuery, Snowflake | Redis, DynamoDB, Cassandra, Google Bigtable |
| **Pola Akses** | *Bulk scan* jutaan baris + *Point-in-Time Join* | *Point lookup* berdasarkan `entity_id` (`user_id`, `merchant_id`) |
| **SLA Latensi** | Menit – jam | **`< 5–15 ms` (p99)** |
| **Data yang Disimpan** | Seluruh riwayat perubahan nilai fitur beserta `event_timestamp` | Hanya nilai fitur **terbaru (*latest snapshot*)** per entitas |

---

## 2. *Point-in-Time (PIT) Joins*: Mencegah *Data Leakage*

Bayangkan kita melatih model *credit scoring* pada pengajuan pinjaman tanggal `2026-10-01 10:00`. Jika kita melakukan `LEFT JOIN` biasa ke tabel fitur pengguna, kita akan mengambil nilai fitur terbaru dari bulan Desember—**model "mengintip masa depan" (*data leakage*)**!

**Point-in-Time Join** (`ASOF JOIN`) mencari nilai fitur **terakhir yang diketahui tepat sebelum atau pada saat kejadian (`feature.ts <= label.ts`)**, sering dengan batas kesegaran maksimal (*TTL / lookback window*).

### Implementasi SQL Nyata (*Point-in-Time Join*)

```sql
-- Menggunakan DuckDB / Snowflake / BigQuery / Spark SQL pola Point-in-Time Join
-- Label: pengajuan pinjaman (entity_id, application_ts, is_default)
-- Features: riwayat skor & rasio utang (entity_id, feature_ts, debt_to_income, avg_balance_30d)

WITH ranked_features AS (
    SELECT
        l.application_id,
        l.user_id,
        l.application_ts,
        l.is_default,
        f.debt_to_income,
        f.avg_balance_30d,
        f.feature_ts,
        ROW_NUMBER() OVER (
            PARTITION BY l.application_id
            ORDER BY f.feature_ts DESC
        ) AS rn
    FROM loan_applications l
    LEFT JOIN user_financial_features f
        ON l.user_id = f.user_id
        -- KRITIS: Hanya ambil fitur yang sudah tersedia SEBELUM aplikasi dibuat!
        AND f.feature_ts <= l.application_ts
        -- Batas kesegaran (TTL): abaikan fitur yang lebih tua dari 30 hari
        AND f.feature_ts >= l.application_ts - INTERVAL '30 days'
)
SELECT
    application_id,
    user_id,
    application_ts,
    is_default,
    debt_to_income,
    avg_balance_30d
FROM ranked_features
WHERE rn = 1;
```

*(Catatan: Pada mesin modern seperti DuckDB, ClickHouse, atau Snowflake, pola di atas juga dapat ditulis jauh lebih cepat menggunakan operator native `ASOF LEFT JOIN`.)*

---

## 3. *Data Mesh* vs *Centralized Data Platform*

Seiring pertumbuhan perusahaan, tim *Central Data Engineering* sering berubah menjadi **bottleneck**: 200 *product engineer* terus mengubah skema microservice, sementara 8 *data engineer* kewalahan memperbaiki pipeline yang rusak tanpa memahami konteks bisnis tiap domain.

**Data Mesh** (dipopulerkan Zhamak Dehghani) menawarkan pendekatan sosio-teknikal berbasis 4 pilar:
1. **Domain Ownership:** Tim domain (mis. tim *Payments*, tim *Logistics*) memiliki dan merawat data analitiknya sendiri, bukan melemparnya ke tim pusat.
2. **Data as a Product:** Setiap domain menerbitkan *Data Product* dengan SLA kesegaran, skema terdokumentasi, dan *data contract* yang jelas.
3. **Self-Serve Data Infrastructure:** Tim platform pusat tidak membangun pipeline bisnis, melainkan menyediakan *tooling* standar (CI/CD pipeline, Iceberg catalog, pemantauan kualitas, *access control* otomatis).
4. **Federated Computational Governance:** Standar keamanan, PII, dan interoperabilitas ditegakkan secara otomatis oleh kode/kebijakan di platform, bukan rapat birokrasi manual.

### Trade-Off: Kapan Tetap Centralized vs Kapan Adopsi Data Mesh?

| Dimensi | Centralized Data Platform | Data Mesh (Federated) |
| :--- | :--- | :--- |
| **Skala Organisasi Ideal** | Startup – menengah (`< 100` engineer, `< 5` domain inti) | Perusahaan besar (`> 150–200` engineer, banyak domain independen) |
| **Kecepatan Awal** | Sangat cepat dibangun, biaya koordinasi rendah | Butuh investasi besar di *self-serve platform* & kultur domain |
| **Risiko Utama** | Tim data pusat menjadi *bottleneck* & kurang paham konteks bisnis | Duplikasi metrik, inkonsistensi definisi antar domain jika *governance* lemah |
| **Prasyarat Sukses** | *Data Contract* & kolaborasi erat dengan tim backend | Setiap tim domain punya kapabilitas *data engineering* & standar platform otomatis |

> **Peringatan Pragmatis:** Jangan mengadopsi Data Mesh di organisasi kecil hanya karena tren. Mulailah dari **Centralized Platform dengan Data Contracts** ([07 — Data Quality, Contracts & Lineage](07-data-quality-contracts-lineage.md)), lalu desentralisasikan kepemilikan secara bertahap per domain ketika *bottleneck* benar-benar terasa.

---

## 4. *Data Governance*: Klasifikasi PII, *Access Control* & *Retention Policies*

Di Indonesia (**UU No. 27 Tahun 2022 tentang Pelindungan Data Pribadi / UU PDP**) maupun global (**GDPR**), kebocoran data atau ketidakmampuan menghapus data pengguna membawa sanksi hukum dan denda besar. *Data Governance* harus diterapkan sebagai **kode (*Governance-as-Code*)**, bukan sekadar dokumen PDF.

### A. Klasifikasi Data & PII (*Personally Identifiable Information*)
1. **Restricted / Sensitive PII:** NIK/KTP, nomor kartu pembayaran, data biometrik, rekam medis, kata sandi. (Wajib enkripsi *envelope/KMS*, akses *zero-standing*, audit ketat).
2. **Confidential / Direct PII:** Nama lengkap, email, nomor telepon, alamat rumah. (Wajib *column masking* untuk analis umum).
3. **Internal / Quasi-Identifier:** `user_id` ter-hash, kode pos, tanggal lahir, IP address (bisa mengidentifikasi individu jika digabung → terapkan *k-anonymity* atau agregasi).
4. **Public:** Katalog produk, harga publik, kode wilayah.

### B. *Access Control*: RBAC, ABAC, *Column Masking* & *Row-Level Security (RLS)*
- **RBAC (*Role-Based Access Control*):** Izin diberikan berdasarkan peran (`role_analyst`, `role_finance`, `role_ml_prod`). Mudah dikelola di awal.
- **ABAC (*Attribute-Based Access Control*):** Kebijakan dinamis berbasis *tag* kolom dan atribut pengguna (mis. *"Semua kolom bertag `pii:direct` otomatis di-mask kecuali pemanggil punya atribut `clearance=pii_approved` dan region cocok"*). Jauh lebih skalabel untuk ribuan tabel!

**Contoh Implementasi *Row-Level Security (RLS)* & *Dynamic Column Masking* (SQL / Lakehouse):**
```sql
-- 1. Dynamic Masking: Analis biasa melihat email tersamar, tim Fraud melihat asli
CREATE MASKING POLICY mask_email AS (val STRING) RETURNS STRING ->
  CASE
    WHEN CURRENT_ROLE() IN ('ROLE_FRAUD_INVESTIGATOR', 'ROLE_DPO') THEN val
    ELSE REGEXP_REPLACE(val, '(^.).*(@.*$)', '\\1***\\2')
  END;

ALTER TABLE gold.customers
MODIFY COLUMN email SET MASKING POLICY mask_email;

-- 2. Row-Level Security (RLS): Analis regional hanya melihat data negaranya
CREATE ROW ACCESS POLICY region_isolation_policy AS (country_code STRING) RETURNS BOOLEAN ->
  CURRENT_ROLE() = 'ROLE_GLOBAL_ADMIN'
  OR country_code = CURRENT_USER_ATTRIBUTE('assigned_country');

ALTER TABLE gold.orders
ADD ROW ACCESS POLICY region_isolation_policy ON (country_code);
```

### C. *Retention Policies* & *Right to be Forgotten* (*Crypto-Shredding*)
Menghapus 1 baris data pengguna dari ribuan file Parquet *immutable* di Data Lake sangat mahal dan lambat jika dilakukan per permintaan. Dua teknik produksi yang efektif:
1. **Lakehouse ACID `DELETE` + Compaction & `VACUUM`:** Di Apache Iceberg / Delta Lake, jalankan `DELETE FROM gold.events WHERE user_id = ...` secara *batch* berkala (mis. mingguan), lalu jalankan `expire_snapshots` / `VACUUM` agar file fisik lama benar-benar lenyap dari S3/GCS.
2. **Crypto-Shredding (Paling Efektif untuk Backup & Immutable Log):** Enkripsi seluruh kolom PII milik `user_id = X` dengan **kunci enkripsi unik per pengguna ($K_X$)** yang disimpan di *Key Management Store*. Ketika pengguna meminta penghapusan data (*Right to Erasure*), cukup **hancurkan kunci $K_X$**—seluruh salinan PII pengguna tersebut di Data Lake, Kafka archive, maupun backup lama seketika menjadi teks acak yang tidak dapat didekripsi selamanya!

---

## 5. *Production Failure Modes* & Mitigasi

1. **Silent Data Leakage di Model ML:**
   - *Gejala:* Metrik offline AUC `0.98`, tetapi saat A/B testing di produksi performa lebih buruk dari *heuristic* sederhana.
   - *Mitigasi:* Wajib gunakan **Point-in-Time Join** terotomasi di Feature Store dan tambahkan *unit test* yang memverifikasi tidak ada `feature_ts > label_ts`.
2. **Online Feature Store Staleness / Cache Miss Storm:**
   - *Gejala:* *Materialization job* dari Lakehouse ke Redis gagal diam-diam selama 4 hari; model *fraud* memakai fitur usang dan meloloskan transaksi curang.
   - *Mitigasi:* Simpan `feature_updated_at` bersama vektor fitur, pasang *alert* kesegaran (*freshness SLA*), dan siapkan *fallback value* yang aman saat fitur kedaluwarsa.
3. **PII Bocor ke Tabel Analitik / Log Aplikasi:**
   - *Gejala:* Engineer menaruh seluruh *payload JSON* mentah (berisi NIK & nomor HP) ke kolom `raw_event` yang bisa diakses semua analis BI.
   - *Mitigasi:* Terapkan pemindai PII otomatis di CI/CD dan *ingestion pipeline* (mis. *Presidio* / *AWS Macie* / *Google Cloud DLP*), pisahkan *PII Vault* di skema terisolasi dengan *surrogate key*.

---

## 6. Checklist Feature Store & Data Governance

- [ ] Fitur ML didefinisikan di satu tempat (*single definition*) untuk *offline training* dan *online serving* guna mencegah *training-serving skew*.
- [ ] Semua dataset *training* dibangun dengan **Point-in-Time Join** (`feature_ts <= label_ts`) dan batas kesegaran (*TTL*).
- [ ] Seluruh tabel produksi memiliki *metadata tag* klasifikasi PII (`public`, `internal`, `pii:direct`, `pii:sensitive`).
- [ ] Kebijakan *Dynamic Masking* dan *Row-Level Security* diterapkan di level katalog/engine, bukan hanya di lapisan BI dashboard.
- [ ] Jadwal *retention* otomatis (TTL tabel, `expire_snapshots` Iceberg/Delta) dan prosedur *Right to Erasure* (batch delete / *crypto-shredding*) terdokumentasi dan diuji.

---

## 7. Cek Pemahaman

1. Mengapa `LEFT JOIN` biasa antara tabel *label* historis dan tabel *fitur* saat membuat dataset pelatihan ML menyebabkan *data leakage*, dan bagaimana **Point-in-Time Join** mencegahnya?
2. Jelaskan perbedaan kebutuhan *storage* dan pola akses antara **Offline Feature Store** dan **Online Feature Store**.
3. Bagaimana teknik **Crypto-Shredding** membantu organisasi memenuhi permintaan penghapusan data (*Right to be Forgotten* di UU PDP / GDPR) bahkan pada *backup* atau file *immutable* di Object Storage?
