---
type: Learning Lesson
title: "03 — RAG Architecture: Chunking & Hybrid Search"
description: Merancang pipeline Retrieval-Augmented Generation (RAG) kelas produksi—embeddings, strategi chunking dokumen, hybrid search BM25 + dense vector, Reciprocal Rank Fusion (RRF), cross-encoder reranking, dan metadata filtering.
tags:
  - ai-agent-engineering
status: active
generated:
  by: process:swarm-expansion
  at: 2026-12-29T12:45:00+07:00
---

# 03 — RAG Architecture: Chunking & Hybrid Search

**Retrieval-Augmented Generation (RAG)** memungkinkan LLM menjawab pertanyaan menggunakan pengetahuan privat dan terkini tanpa *fine-tuning* ulang. Namun, "Naive RAG" (potong dokumen per 500 karakter -> *embed* -> ambil *top-5 vector search*) hampir selalu gagal di produksi: ia meleset pada kode error eksak, memotong tabel di tengah baris, dan menyuapi LLM potongan teks yang kehilangan konteks dokumennya.

---

## 1. Teori & Cara Kerja

### A. Dense Embeddings vs Sparse Retrieval (BM25)
- **Dense Vector Search (Embeddings):** Mengubah teks menjadi vektor berdimensi tinggi (mis. 768–3072 dimensi) yang menangkap **kesamaan semantik**. Pencarian dilakukan menggunakan *Approximate Nearest Neighbor (ANN)* seperti **HNSW** (*Hierarchical Navigable Small World*).
  - *Kuat di:* Sinonim, parafrase, pertanyaan konseptual (*"cara reset kata sandi"* cocok dengan *"prosedur pemulihan akun"*).
  - *Lemah di:* Kode error eksak (`ERR_PG_40P01`), nomor SKU (`SKU-9921-B`), singkatan internal, atau nama fungsi spesifik.
- **Sparse Lexical Search (BM25):** Berbasis *inverted index* dengan bobot frekuensi kata (*TF-IDF* yang dinormalisasi panjang dokumen).
  - *Kuat di:* Pencocokan istilah eksak, kode unik, nama produk, dan kata kunci teknis langka.
  - *Lemah di:* Sinonim dan pertanyaan berbahasa alami yang tidak berbagi kata persis dengan dokumen.

### B. Strategi Chunking Dokumen
Kualitas *retrieval* dimulai dari bagaimana dokumen dipecah saat *ingestion*. Potongan yang terlalu kecil kehilangan konteks; potongan yang terlalu besar mengencerkan makna vektor (*embedding dilution*) dan memboroskan *context budget*.
- **Recursive / Structure-Aware Chunking:** Memecah mengikuti hierarki alami dokumen (judul Markdown `#`, `##`, paragraf, kalimat) bukan memotong membabi-buta di tengah kalimat atau tabel.
- **Contextual Retrieval (Prefix Enrichment):** Menyisipkan konteks dokumen ke awal setiap *chunk* sebelum di-*embed* dan diindeks BM25 (mis. `[Dokumen: Kebijakan Cuti 2026 | Bagian: Cuti Tahunan] ...`). Ini menyelesaikan masalah *orphan chunks* (potongan yang menyebut *"kebijakan ini berlaku 14 hari"* tanpa menyebut kebijakan apa).
- **Parent-Child (Small-to-Big) Retrieval:** Mengindeks *child chunk* kecil (200–300 token) agar vektor sangat tajam untuk pencarian, tetapi saat ditemukan, sistem mengirimkan **parent chunk** yang lebih utuh (800–1200 token) ke LLM.

### C. Hybrid Search, Reciprocal Rank Fusion (RRF), & Cross-Encoder Reranking
Karena skor BM25 (tidak terikat, mis. `0` hingga `45+`) dan skor *cosine similarity* (`-1` hingga `1`) memiliki skala yang berbeda, kita tidak bisa langsung menjumlahkannya.
- **Reciprocal Rank Fusion (RRF):** Menggabungkan hasil beberapa *retriever* hanya berdasarkan **peringkat (rank)** masing-masing, dengan rumus:
  $$\text{RRF}(d) = \sum_{r \in R} \frac{1}{k + \text{rank}_r(d)}$$
  dengan konstanta $k$ (umumnya `60`) untuk meredam dominasi satu sumber saja.
- **Two-Stage Retrieval + Cross-Encoder Reranking:**
  1. **Stage 1 (Recall-oriented):** Ambil kandidat luas (mis. *top-50* dari BM25 + *top-50* dari Vector, gabungkan via RRF menjadi *top-30*).
  2. **Stage 2 (Precision-oriented):** Jalankan **Cross-Encoder Reranker** pada 30 kandidat tersebut. Berbeda dengan *bi-encoder* (yang meng-*embed* query dan dokumen secara terpisah), *cross-encoder* membaca pasangan `(query, chunk)` bersama-sama melalui *full cross-attention* untuk memberi skor relevansi yang jauh lebih akurat, lalu ambil **top-5** terbaik untuk dikirim ke LLM.

### D. Metadata Filtering & Access Control (ACL)
Di sistem *multi-tenant* atau perusahaan, *retrieval* wajib menerapkan **pre-filtering** berbasis metadata (`tenant_id`, `role_access`, `doc_status = 'published'`, `effective_date`) **sebelum** atau terintegrasi di dalam traversal indeks—bukan *post-filtering* setelah *top-5* diambil (yang bisa berakhir dengan 0 hasil atau kebocoran data lintas-tenant).

```mermaid
flowchart LR
    Q["User Query + Auth Context (tenant_id, roles)"] --> F["Pre-Filter ACL & Metadata"]
    F --> B["BM25 Sparse Search (Top-50)"]
    F --> V["Vector HNSW Search (Top-50)"]
    B --> RRF["Reciprocal Rank Fusion (Top-30)"]
    V --> RRF
    RRF --> RE["Cross-Encoder Reranker (Top-5)"]
    RE --> P["Expand to Parent Chunks + Citations"]
    P --> LLM["LLM Generation (Grounded)"]
```

### E. Perbandingan Strategi Chunking

| Strategi Chunking | Akurasi Retrieval | Kompleksitas Ingestion | Risiko Utama | Cocok Untuk |
| :--- | :--- | :--- | :--- | :--- |
| **Fixed-Size + Overlap** | Rendah–Sedang | Sangat rendah | Memotong tabel, kode, dan kalimat di tengah | Baseline cepat / teks polos homogen |
| **Structure-Aware (Markdown/AST)** | Tinggi | Sedang | Bagian panjang tanpa sub-judul tetap perlu fallback split | Dokumentasi teknis, SOP, *source code* |
| **Parent-Child (Small-to-Big)** | Sangat tinggi | Sedang–Tinggi | Penyimpanan *parent store* tambahan | Dokumen hukum, manual panjang, laporan keuangan |
| **Contextual Enrichment** | **Sangat tinggi** | Tinggi (butuh LLM ringan saat *ingest*) | Biaya *indexing* awal lebih tinggi | Basis pengetahuan internal dengan banyak rujukan implisit |

---

## 2. Contoh Implementasi: Hybrid Search + RRF + Rerank Hook (Python)

Contoh berikut memperlihatkan penggabungan hasil BM25 dan Vector Search menggunakan **Reciprocal Rank Fusion (RRF)** beserta *metadata pre-filter* dan langkah *reranking*.

```python
from dataclasses import dataclass
from typing import Dict, List, Callable

@dataclass(frozen=True)
class Chunk:
    chunk_id: str
    parent_id: str
    tenant_id: str
    text: str
    source_url: str

def reciprocal_rank_fusion(
    ranked_lists: List[List[Chunk]],
    k: int = 60,
    top_n: int = 30,
) -> List[tuple[Chunk, float]]:
    """Gabungkan beberapa daftar hasil retrieval menggunakan RRF."""
    scores: Dict[str, float] = {}
    chunk_map: Dict[str, Chunk] = {}

    for ranked in ranked_lists:
        for rank, chunk in enumerate(ranked, start=1):
            chunk_map[chunk.chunk_id] = chunk
            scores[chunk.chunk_id] = scores.get(chunk.chunk_id, 0.0) + 1.0 / (k + rank)

    sorted_ids = sorted(scores.keys(), key=lambda cid: scores[cid], reverse=True)
    return [(chunk_map[cid], scores[cid]) for cid in sorted_ids[:top_n]]

def hybrid_retrieve(
    query: str,
    tenant_id: str,
    bm25_search: Callable[[str, str, int], List[Chunk]],
    vector_search: Callable[[str, str, int], List[Chunk]],
    rerank: Callable[[str, List[Chunk], int], List[Chunk]],
) -> List[Chunk]:
    # 1. Pre-filtered Stage 1 retrieval (recall tinggi, wajib scoped per tenant_id)
    bm25_hits = bm25_search(query, tenant_id, 50)
    vector_hits = vector_search(query, tenant_id, 50)

    # 2. Gabungkan peringkat dengan RRF
    fused = reciprocal_rank_fusion([bm25_hits, vector_hits], k=60, top_n=30)
    candidates = [chunk for chunk, _ in fused]

    if not candidates:
        return []

    # 3. Stage 2 Cross-Encoder Reranking untuk presisi tinggi (top-5)
    return rerank(query, candidates, 5)
```

---

## 3. Mode Kegagalan Produksi (*Production Failure Modes*)

1. **Stale Index & Document Drift:** Dokumen sumber di Notion/Confluence sudah diperbarui atau dihapus, tetapi *chunk* lama masih tertinggal di *vector DB*. LLM akhirnya menjawab dengan kebijakan tahun lalu yang sudah tidak berlaku. **Mitigasi:** Bangun *incremental sync pipeline* berbasis `document_id` + *content hash* yang menghapus seluruh *chunk* lama secara atomik sebelum menyisipkan versi baru (*upsert + tombstone delete*).
2. **Table & PDF Extraction Garbling:** *Parser* PDF naif mengubah tabel keuangan multi-kolom menjadi satu baris teks tak terbaca sehingga angka tertukar antar kolom. **Mitigasi:** Gunakan *layout-aware parser* (mengubah tabel ke Markdown/HTML terstruktur) dan simpan ringkasan tabel terpisah agar dapat ditemukan secara semantik.
3. **Embedding Model Mismatch / Silent Upgrade:** Tim mengganti model *embedding* saat *query* tanpa melakukan *re-indexing* seluruh korpus. Karena ruang vektor antar model tidak kompatibel, pencarian menjadi acak total. **Mitigasi:** Simpan `embedding_model_version` pada metadata indeks dan gunakan *blue-green index migration* saat mengganti model.
4. **Post-Filtering Empty Results & ACL Leakage:** Mengambil *top-10* global lalu membuang hasil milik *tenant* lain di kode aplikasi sering menghasilkan daftar kosong ketika dokumen *tenant* tersebut berada di peringkat 11–50. **Mitigasi:** Tegakkan *tenant/ACL filter* langsung di dalam *database engine* (*pre-filtering* atau *filtered HNSW*).

---

## 4. Checklist Keputusan Arsitektur

- [ ] Apakah sistem menggunakan **Hybrid Search (BM25 + Dense Vector)** yang digabung dengan RRF, bukan *vector-only* semata?
- [ ] Apakah kita menerapkan **Cross-Encoder Reranking** di Stage 2 untuk memangkas *noise* sebelum masuk ke *context window* LLM?
- [ ] Apakah *chunking* menghormati struktur dokumen (heading, paragraf, tabel) dan menyertakan konteks judul dokumen (*contextual enrichment*)?
- [ ] Apakah *access control* (`tenant_id`, *roles*) diterapkan sebagai **pre-filter** di lapisan *retrieval* untuk mencegah kebocoran data?
- [ ] Apakah *ingestion pipeline* mendukung pembaruan inkremental dan penghapusan (*tombstone*) saat dokumen sumber berubah atau dihapus?
- [ ] Apakah setiap *chunk* menyimpan metadata sumber (`document_id`, `url`, `updated_at`, `section`) agar LLM dapat menghasilkan sitasi yang dapat diverifikasi?
