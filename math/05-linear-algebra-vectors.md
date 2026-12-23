---
type: Learning Lesson
title: 05 — Aljabar Linear, Vektor & Cosine Similarity
description: Di balik Semantic Search, RAG (AI Document Search), dan sistem rekomendasi produk, teks dan preferensi pengguna diubah menjadi vektor angka, lalu kemiripannya dihitung langsung menggunakan rumus Dot Product dan Cosine Si
tags:
  - math
status: active
generated:
  by: process:okf-bootstrap
  at: 2026-12-23T23:53:00+07:00
---

# 05 — Aljabar Linear, Vektor & Cosine Similarity

Di balik *Semantic Search*, *RAG (AI Document Search)*, dan sistem rekomendasi produk, teks dan preferensi pengguna diubah menjadi **vektor angka**, lalu kemiripannya dihitung langsung menggunakan rumus **Dot Product** dan **Cosine Similarity**.

---

## 1. Teori & Rumus Matematika → Kode

Sebuah vektor $n$-dimensi di kode hanyalah **array angka**: `A = [a₁, a₂, ..., aₙ]`.

1. **Dot Product (Perkalian Titik):**
   $$\vec{A} \cdot \vec{B} = \sum_{i=1}^{n} A_i B_i$$
   Semakin besar nilai positifnya, semakin searah kedua vektor.
2. **Norm / Panjang Vektor (Magnitude):**
   $$\|\vec{A}\| = \sqrt{\sum_{i=1}^{n} A_i^2}$$
3. **Cosine Similarity (Kemiripan Sudut):**
   $$\cos(\theta) = \frac{\vec{A} \cdot \vec{B}}{\|\vec{A}\| \, \|\vec{B}\|}$$
   Nilainya selalu berada di rentang **`[-1, 1]`**:
   - `1.0` = identik / searah sempurna.
   - `0.0` = tidak berhubungan (*orthogonal*).
   - `-1.0` = berlawanan arah.

**Mengapa Cosine Similarity lebih sering dipakai daripada Euclidean Distance untuk teks?**
Karena dua dokumen dengan topik yang sama persis bisa memiliki panjang kata berbeda (dokumen panjang punya nilai vektor lebih besar). Cosine Similarity **hanya mengukur sudut/arahnya**, mengabaikan perbedaan panjang!

---

## 2. Contoh Sederhana (*Dot Product* & *Cosine Similarity*)

### Pseudocode

```text
function cosineSimilarity(vecA, vecB):
    dot = 0, normA = 0, normB = 0
    for i from 0 to length(vecA) - 1:
        dot = dot + (vecA[i] * vecB[i])
        normA = normA + (vecA[i] * vecA[i])
        normB = normB + (vecB[i] * vecB[i])

    if normA == 0 or normB == 0: return 0
    return dot / (sqrt(normA) * sqrt(normB))
```

### Implementasi Kode Nyata (TypeScript)

```ts
function cosineSimilarity(a: number[], b: number[]): number {
  if (a.length !== b.length || a.length === 0) {
    throw new Error('Panjang vektor harus sama dan tidak kosong')
  }

  let dot = 0
  let normA = 0
  let normB = 0
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i]
    normA += a[i] * a[i]
    normB += b[i] * b[i]
  }

  const denom = Math.sqrt(normA) * Math.sqrt(normB)
  return denom === 0 ? 0 : dot / denom
}
```

---

## 3. Contoh Lebih Kompleks: *Top-K Semantic Search* dengan *Pre-Normalized Vectors*

**Masalah:** Jika kamu mencari di 50.000 dokumen embedding (misal 1.536 dimensi), menghitung `sqrt(normA)` dan `sqrt(normB)` di setiap perbandingan membuang CPU.

**Optimasi matematika:** Jika setiap vektor sudah dinormalisasi sekali saat disimpan ($\|\vec{V}\| = 1$, yaitu membagi tiap elemen dengan $\|\vec{V}\|$), maka penyebutnya selalu `1 × 1 = 1`—sehingga **Cosine Similarity menyusut menjadi Dot Product murni saja!**

### Implementasi Kode Nyata (Python)

```python
import math


def normalize(vec: list[float]) -> list[float]:
    norm = math.sqrt(sum(x * x for x in vec))
    return vec if norm == 0 else [x / norm for x in vec]


def dot(a: list[float], b: list[float]) -> float:
    return sum(x * y for x, y in zip(a, b))


# Dokumen disimpan sudah ternormalisasi
docs = [
    ("doc-1", normalize([0.9, 0.2, 0.1])),
    ("doc-2", normalize([0.1, 0.8, 0.5])),
]
query = normalize([0.85, 0.25, 0.05])

ranked = sorted(((dot(query, vec), doc_id) for doc_id, vec in docs), reverse=True)
print(ranked)  # doc-1 paling mirip
```

---

## 4. Studi Kasus Nyata: *RAG (Retrieval-Augmented Generation)* & *Rekomendasi Produk*

Di aplikasi AI modern, sebelum LLM menjawab pertanyaan pengguna tentang dokumentasi perusahaan:
1. Pertanyaan user diubah oleh model embedding menjadi vektor 1.536 angka.
2. Vector database (`pgvector`, Qdrant, Pinecone) membandingkan vektor pertanyaan dengan jutaan potongan dokumen menggunakan **Cosine Similarity** (dipercepat dengan indeks HNSW).
3. Top-5 potongan dokumen paling mirip dikirim ke LLM sebagai konteks—mencegah halusinasi dan tetap akurat tanpa melatih ulang model.

---

## 5. Cek Pemahaman

1. Mengapa Cosine Similarity tidak terpengaruh oleh panjang absolut vektor dibanding *Euclidean Distance*?
2. Bagaimana *pre-normalization* vektor saat indexing mengubah perhitungan Cosine Similarity menjadi Dot Product murni?
3. Apa arti jika `cosineSimilarity(vecA, vecB)` bernilai `0`?
