---
type: Learning Lesson
title: 09 — Teori Himpunan, Hukum De Morgan & Jaccard Similarity
description: Teori Himpunan dan Aljabar Boolean mengatur cara kita menyaring data, menyederhanakan kondisi logika if / SQL WHERE, dan mengukur kemiripan dua kumpulan item (Jaccard Similarity).
tags:
  - math
status: active
generated:
  by: process:okf-bootstrap
  at: 2026-12-23T23:53:00+07:00
---

# 09 — Teori Himpunan, Hukum De Morgan & Jaccard Similarity

**Teori Himpunan** dan **Aljabar Boolean** mengatur cara kita menyaring data, menyederhanakan kondisi logika `if` / SQL `WHERE`, dan mengukur kemiripan dua kumpulan item (*Jaccard Similarity*).

---

## 1. Teori & Rumus Matematika → Kode

1. **Operasi Himpunan Dasar:**
   - **Intersection ($A \cap B$):** Ada di A dan B.
   - **Union ($A \cup B$):** Ada di A atau B.
   - **Difference ($A \setminus B$):** Ada di A, tetapi tidak di B.
   - **Symmetric Difference ($A \triangle B$):** Ada di A atau B, tetapi tidak di keduanya.
2. **Hukum De Morgan (Menyederhanakan Negasi Logika):**
   $$\neg(A \land B) \equiv \neg A \lor \neg B$$
   $$\neg(A \lor B) \equiv \neg A \land \neg B$$
   Di kode: `!(isAdmin && isActive)` sama persis dengan `!isAdmin || !isActive`. Ini sering membuat *guard clause* (early return) jauh lebih mudah dibaca daripada `if` bersarang!
3. **Jaccard Similarity (Kemiripan Dua Himpunan):**
   $$J(A, B) = \frac{|A \cap B|}{|A \cup B|} \in [0, 1]$$

---

## 2. Contoh Sederhana: Hukum De Morgan untuk *Early Return* yang Bersih

### Pseudocode

```text
// Sulit dibaca (negasi membungkus kondisi majemuk):
if not (user.isVerified and user.hasSubscription):
    return FORBIDDEN

// Lebih jelas dengan De Morgan:
if not user.isVerified or not user.hasSubscription:
    return FORBIDDEN
```

**Jebakan klasik di SQL / Filter:**
*"Tampilkan semua order yang BUKAN (`status = 'CANCELLED'` ATAU `total = 0`)"* → `WHERE status != 'CANCELLED' AND total != 0` (ingat tanda `OR` berubah jadi `AND` saat dinegasikan!).

---

## 3. Banyak Use Case Nyata di Pekerjaan SWE

### Use Case 1: *Jaccard Similarity* untuk Deteksi Duplikat & Rekomendasi Produk
Jika dua artikel memiliki himpunan tag `A = {"go", "sql", "postgres", "index"}` dan `B = {"go", "postgres", "redis", "cache"}`:
- $|A \cap B| = |\{\text{"go"}, \text{"postgres"}\}| = 2$
- $|A \cup B| = 6$
- $J(A, B) = 2 / 6 = 0.333$.
Di marketplace atau berita, Jaccard pada *n-gram* kata dipakai untuk mendeteksi judul produk duplikat (*spam listing*) atau merekomendasikan artikel dengan topik mirip.

### Use Case 2: *Sync* Relasi Many-to-Many Tanpa Hapus-Semua-Lalu-Insert
Saat user mengedit daftar anggota grup (`oldMembers` → `newMembers`):
- `toAdd = newMembers \ oldMembers` (Difference)
- `toRemove = oldMembers \ newMembers` (Difference)
- `unchanged = oldMembers ∩ newMembers` (Intersection — tidak perlu disentuh di DB!).

### Use Case 3: Evaluasi Aturan *Allowlist & Blocklist* (*Feature Flags*)
Untuk menentukan apakah user boleh mengakses fitur Beta:
`eligible = (userSegments ∩ targetSegments != ∅) AND (userId ∉ blockedUsers)`.

---

## 4. Contoh Lebih Kompleks: *Jaccard Similarity* untuk Deteksi Judul Produk Mirip

### Implementasi Kode Nyata (Python)

```python
def tokenize(text: str) -> set[str]:
    return {w.strip(".,!?").lower() for w in text.split() if w.strip(".,!?")}


def jaccard_similarity(text_a: str, text_b: str) -> float:
    set_a = tokenize(text_a)
    set_b = tokenize(text_b)
    if not set_a and not set_b:
        return 1.0
    if not set_a or not set_b:
        return 0.0
    intersection = len(set_a & set_b)
    union = len(set_a | set_b)
    return intersection / union


s1 = "Sepatu Lari Pria Ringan Hitam"
s2 = "Sepatu Lari Pria Hitam Murah"
print(f"Kemiripan: {jaccard_similarity(s1, s2):.2f}")  # 0.67
```

---

## 5. Cek Pemahaman

1. Ubah ekspresi `!(a > 10 || b < 5)` menjadi bentuk tanpa negasi luar menggunakan Hukum De Morgan.
2. Mengapa `!(A && B)` yang diubah menjadi `!A || !B` tetap mempertahankan perilaku *short-circuit evaluation* dengan benar?
3. Apa kelebihan *Jaccard Similarity* dibanding sekadar menghitung jumlah kata yang sama ($|A \cap B|$) tanpa membagi dengan $|A \cup B|$?
