---
type: Learning Lesson
title: 04 — Query Planner & Join Algorithms
description: Menulis query SQL yang secara logika benar baru separuh pekerjaan. Query Planner / Cost-Based Optimizer (CBO) menentukan apakah query tersebut berjalan dalam 2 ms atau 20 detik berdasarkan statistik tabel dan pilihan alg
tags:
  - database-engineering
status: active
generated:
  by: process:okf-bootstrap
  at: 2026-12-23T23:53:00+07:00
---

# 04 — Query Planner & Join Algorithms

Menulis query SQL yang secara logika benar baru separuh pekerjaan. **Query Planner / Cost-Based Optimizer (CBO)** menentukan apakah query tersebut berjalan dalam `2 ms` atau `20 detik` berdasarkan statistik tabel dan pilihan algoritma `JOIN`.

---

## 1. Teori & Cara Kerja

### A. Alur Kerja Query Planner
1. **Parse & Rewrite:** SQL diubah menjadi pohon ekspresi (*parse tree*).
2. **Statistics Lookup:** Optimizer membaca metadata tabel (`pg_statistic` / histogram distribusi nilai, jumlah baris, rasio null, korelasi fisik).
3. **Plan Enumeration & Cost Estimation:** Menghitung perkiraan biaya I/O + CPU (*cost*) untuk beberapa rencana alternatif, lalu memilih rencana dengan **estimated cost terendah**.

### B. Tiga Algoritma `JOIN` Utama

| Algoritma | Cara Kerja | Waktu & Memori | Kapan Optimal |
| :--- | :--- | :--- | :--- |
| **Nested Loop Join** | Untuk setiap baris tabel luar (*outer*), cari kecocokan di tabel dalam (*inner*) | `O(N · M)` tanpa index, atau `O(N log M)` jika *inner* punya index | Tabel luar sangat kecil (`N` kecil) + *inner* terindeks |
| **Hash Join** | Bangun *hash table* dari tabel yang lebih kecil di RAM (`work_mem`), lalu *probe* dengan tabel besar | `O(N + M)` waktu, `O(min(N, M))` RAM | Join kesetaraan (`=`) pada dataset sedang/besar tanpa urutan |
| **Merge Join** | Kedua tabel sudah terurut pada kolom join (dari *Index Scan* atau *Sort*), lalu dipindai bersamaan (*Two Pointers*) | `O(N + M)` jika sudah terurut; `O(N log N + M log M)` jika perlu sort | Kedua sisi besar & sudah terurut atau output butuh `ORDER BY` |

---

## 2. Contoh Sederhana: Implementasi *Hash Join* vs *Nested Loop*

### Pseudocode

```text
function hashJoin(smallRows, largeRows, key):
    hashTable = map of key -> list of rows
    for each row in smallRows:
        hashTable[row[key]].append(row)

    result = []
    for each row in largeRows:
        for each match in hashTable[row[key]]:
            result.append(combine(match, row))
    return result
```

### Implementasi Kode Nyata (SQL — Membaca `EXPLAIN (ANALYZE, BUFFERS)`)

```sql
EXPLAIN (ANALYZE, BUFFERS)
SELECT o.id, o.total, u.email
FROM orders o
JOIN users u ON u.id = o.user_id
WHERE o.created_at >= now() - interval '7 days';
```

**Tiga sinyal bahaya di output `EXPLAIN (ANALYZE, BUFFERS)`:**
1. **`rows=1` (estimated) vs `actual rows=450000`:** Statistik `ANALYZE` basi → planner salah memilih *Nested Loop* padahal seharusnya *Hash Join*.
2. **`Buffers: shared read=...` tinggi vs `shared hit=...`:** Data tidak muat di Buffer Pool sehingga harus membaca dari disk berulang kali.
3. **`Sort Method: external merge Disk: 120MB`:** `work_mem` terlalu kecil untuk *Hash Join* / *Sort*, sehingga operasi tumpah (*spill*) ke disk!

---

## 3. Studi Kasus Nyata: *Bad Plan Karena Statistik Basi Setelah Bulk Import*

Setelah mengimpor 2 juta baris baru ke tabel `orders`, query dashboard tiba-tiba melambat dari `15 ms` menjadi `18 detik` karena `autovacuum/autoanalyze` belum sempat memperbarui statistik, sehingga planner mengira tabel masih kecil dan memilih *Nested Loop*. Menjalankan `ANALYZE orders;` memperbarui histogram planner dalam hitungan detik dan langsung mengembalikan rencana ke *Hash Join* / *Index Scan*.

---

## 4. Cek Pemahaman

1. Kapan *Nested Loop Join* justru lebih cepat daripada *Hash Join*?
2. Apa yang terjadi pada *Hash Join* jika ukuran *hash table* melebihi batas `work_mem`?
3. Mengapa `estimated rows` yang meleset jauh dari `actual rows` di `EXPLAIN ANALYZE` hampir selalu berujung pada *query plan* yang buruk?
