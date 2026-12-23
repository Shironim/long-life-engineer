---
type: Learning Lesson
title: 06 — Specialized Database Engines
description: Tidak semua data cocok disimpan di tabel B-Tree relasional standar. Ketika skala data atau pola query berubah (metrik setiap detik, pencarian kata kunci di jutaan dokumen, atau pencarian kemiripan embedding AI), diperluk
tags:
  - database-engineering
status: active
generated:
  by: process:okf-bootstrap
  at: 2026-12-23T23:53:00+07:00
---

# 06 — Specialized Database Engines

Tidak semua data cocok disimpan di tabel B-Tree relasional standar. Ketika skala data atau pola query berubah (metrik setiap detik, pencarian kata kunci di jutaan dokumen, atau pencarian kemiripan *embedding AI*), diperlukan *storage engine* dan *index* khusus.

---

## 1. Teori & Cara Kerja

| Jenis Engine / Index | Struktur Inti | Pola Query Utama | Contoh Sistem |
| :--- | :--- | :--- | :--- |
| **Time-Series DB** | Partisi berbasis waktu (*chunk*) + kompresi delta/Gorilla/XOR | *Append* tinggi, query rentang waktu & agregasi (`avg`, `p95` per 5 menit) | TimescaleDB, InfluxDB, Prometheus |
| **Full-Text Search** | **Inverted Index** (kata → daftar ID dokumen + posisi + skor TF-IDF/BM25) | Pencarian kata kunci, *typo tolerance*, *faceted filter* | Elasticsearch, OpenSearch, Postgres GIN |
| **Vector DB / Index** | **HNSW** (*Hierarchical Navigable Small World* graph) atau **IVFFlat** | *Approximate Nearest Neighbor (ANN)* via *Cosine Similarity* / *L2* | pgvector, Qdrant, Milvus, Pinecone |

### Mengapa B-Tree Gagal untuk Pencarian Teks & Vektor?
- **Pencarian teks (`LIKE '%keyword%'`):** B-Tree hanya mengindeks awalan string; wildcard di depan memaksa *Full Table Scan* `O(n)`. **Inverted Index** membalik peta dari `kata -> [doc_1, doc_8, ...]` sehingga pencarian kata jadi instan.
- **Pencarian vektor 1536 dimensi (RAG / AI):** B-Tree hanya bekerja untuk urutan 1 dimensi. Menghitung jarak ke seluruh vektor secara eksak butuh `O(n · d)` (*curse of dimensionality*). **HNSW** membangun graf berlapis agar pencarian vektor terdekat berjalan dalam waktu sub-linear dengan akurasi (*recall*) ~`95–99%`.

---

## 2. Contoh Sederhana: *Inverted Index* Minimal

### Pseudocode

```text
function buildInvertedIndex(docs):
    index = map of word -> set of docIds
    for each (docId, text) in docs:
        for each word in tokenizeLowercase(text):
            index[word].add(docId)
    return index

function search(index, word):
    return index.getOrDefault(lowercase(word), emptySet)
```

### Implementasi Kode Nyata (SQL — `pgvector` dengan Index HNSW)

```sql
CREATE EXTENSION IF NOT EXISTS vector;

CREATE TABLE document_chunks (
    id bigserial PRIMARY KEY,
    content text NOT NULL,
    embedding vector(1536) NOT NULL
);

-- Membuat index HNSW untuk Cosine Distance (<=>)
CREATE INDEX idx_chunks_embedding_hnsw
ON document_chunks
USING hnsw (embedding vector_cosine_ops)
WITH (m = 16, ef_construction = 64);

-- Mencari 5 potongan teks paling mirip secara semantik
SELECT id, content, 1 - (embedding <=> $1) AS similarity
FROM document_chunks
ORDER BY embedding <=> $1
LIMIT 5;
```

---

## 3. Studi Kasus Nyata: *Hybrid Architecture (Postgres + Specialized Engine)*

1. **Observability & IoT:** Menyimpan 10 juta metrik/menit di tabel relasional biasa membuat B-Tree index membengkak dan lambat saat *retention drop*. Menggunakan *Time-Series chunking* (mis. TimescaleDB hypertable) membuat penghapusan data > 30 hari cukup berupa `DROP` partisi instan tanpa memicu *vacuum bloat*.
2. **E-Commerce Search + RAG AI:** Data transaksi tetap di PostgreSQL (ACID), katalog produk disinkronkan ke Inverted Index untuk filter + pencarian cepat, dan *embedding* dokumen disimpan di `pgvector` (HNSW) atau Vector DB terpisah.

---

## 4. Cek Pemahaman

1. Mengapa `WHERE title LIKE '%sepatu%'` tidak bisa menggunakan B-Tree index standar?
2. Apa *trade-off* utama pada index vektor **HNSW** dibandingkan *exact scan* (*Sequential Scan*)?
3. Mengapa menghapus data lama per *time-partition* jauh lebih murah daripada menjalankan `DELETE FROM metrics WHERE created_at < ...`?
