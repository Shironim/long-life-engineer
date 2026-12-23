---
type: Learning Lesson
title: 07 — BFS & DFS (Graph & Tree Traversal)
description: BFS (Breadth-First Search) dan DFS (Depth-First Search) adalah dua algoritma fundamental untuk menelusuri seluruh node dalam Tree atau Graph. Keduanya berbiaya O(V + E), tetapi urutan kunjungannya bertolak belakang.
tags:
  - algorithm
status: active
generated:
  by: process:okf-bootstrap
  at: 2026-12-23T23:53:00+07:00
---

# 07 — BFS & DFS (Graph & Tree Traversal)

**BFS (*Breadth-First Search*)** dan **DFS (*Depth-First Search*)** adalah dua algoritma fundamental untuk menelusuri seluruh node dalam [Tree](../data-structure/08-tree-bst.md) atau [Graph](../data-structure/10-graph.md). Keduanya berbiaya **`O(V + E)`**, tetapi urutan kunjungannya bertolak belakang.

---

## 1. Teori & Cara Kerja

- **BFS (Melebar / Level-by-Level):**
  Memakai **[Queue](../data-structure/07-queue-deque.md)**. Mulai dari node awal, kunjungi semua tetangga jarak 1, lalu semua tetangga jarak 2, dst. Karena bergerak lapis demi lapis, **BFS menjamin menemukan jalur terpendek (*minimum hops*) pada unweighted graph**.
- **DFS (Mendalam / Deep-First):**
  Memakai **Rekursi (Call Stack)** atau **[Stack](../data-structure/06-stack.md) eksplisit**. Pilih satu cabang dan telusuri sampai mentok (*dead end*), lalu mundur (*backtrack*) untuk mencoba cabang lain. Cocok untuk mendeteksi siklus, *topological sort*, atau menjelajahi seluruh kemungkinan jalur.

**Aturan Wajib pada Graph:** Selalu simpan `visited` ([Hash Set](../data-structure/04-hash-set.md)) sebelum/saat memasukkan node ke Queue atau Stack. Tanpa `visited`, graph yang memiliki siklus akan membuat BFS/DFS berputar selamanya (*infinite loop*).

| Kriteria | BFS | DFS |
| :--- | :--- | :--- |
| Struktur data utama | **Queue** (FIFO) | **Stack / Rekursi** (LIFO) |
| Menjamin jalur terpendek (unweighted) | **Ya** | Tidak |
| Penggunaan memori | Besar jika graph melebar (*wide*) | Besar jika graph sangat dalam (*deep*) |
| Cocok untuk | Jarak terdekat, *level-order* | Deteksi siklus, *impact tree*, *path existence* |

---

## 2. Contoh Sederhana (*BFS* untuk Jarak Terdekat)

**Masalah:** Cari berapa langkah minimum (*hops*) dari node `start` ke node `target` di jaringan koneksi.

### Pseudocode

```text
function shortestHops(graph, start, target):
    if start == target: return 0

    queue = Queue([(start, 0)])
    visited = Set([start])

    while not queue.isEmpty():
        (curr, dist) = queue.dequeue()
        for each neighbor in graph[curr]:
            if neighbor == target:
                return dist + 1
            if neighbor not in visited:
                visited.add(neighbor)
                queue.enqueue((neighbor, dist + 1))

    return -1 // tidak terjangkau
```

### Implementasi Kode Nyata (Python)

```python
from collections import deque


def shortest_hops(graph: dict[str, list[str]], start: str, target: str) -> int:
    if start == target:
        return 0

    queue: deque[tuple[str, int]] = deque([(start, 0)])
    visited = {start}

    while queue:
        curr, dist = queue.popleft()
        for neighbor in graph.get(curr, []):
            if neighbor == target:
                return dist + 1
            if neighbor not in visited:
                visited.add(neighbor)
                queue.append((neighbor, dist + 1))

    return -1
```

---

## 3. Contoh Lebih Kompleks (*DFS* Iteratif): Mencari Semua Node yang Terdampak (*Reachability*)

**Masalah:** Sebuah modul inti `auth-core` mengalami *breaking change*. Dari peta dependensi terbalik (`module -> [modules_that_import_it]`), temukan semua modul yang terdampak secara langsung maupun tidak langsung—menggunakan **DFS iteratif** agar aman dari *stack overflow* jika rantai dependensi sangat dalam.

### Pseudocode

```text
function findImpactedModules(reverseGraph, changedModule):
    stack = Stack([changedModule])
    visited = Set([changedModule])
    impacted = []

    while not stack.isEmpty():
        curr = stack.pop()
        for each dependent in reverseGraph[curr]:
            if dependent not in visited:
                visited.add(dependent)
                append dependent to impacted
                stack.push(dependent)

    return impacted
```

### Implementasi Kode Nyata (TypeScript)

```ts
function findImpactedModules(
  reverseDeps: Map<string, string[]>,
  changedModule: string,
): string[] {
  const stack: string[] = [changedModule]
  const visited = new Set<string>([changedModule])
  const impacted: string[] = []

  while (stack.length > 0) {
    const curr = stack.pop()!
    for (const dependent of reverseDeps.get(curr) ?? []) {
      if (!visited.has(dependent)) {
        visited.add(dependent)
        impacted.push(dependent)
        stack.push(dependent)
      }
    }
  }

  return impacted
}
```

---

## 4. Studi Kasus Nyata: *Blast Radius Analysis* di Monorepo & *Cache Invalidation*

1. **CI/CD Selective Testing (DFS):** Saat developer hanya mengubah 1 file di `packages/pricing`, sistem CI seperti Turborepo atau Bazel tidak perlu menjalankan seluruh 500 test suite. Dengan menelusuri *reverse dependency graph* menggunakan DFS dari file yang berubah, CI hanya menjalankan test untuk paket yang benar-benar terdampak (*blast radius*).
2. **Social / Recommendation Hop (BFS):** Fitur "Koneksi tingkat ke-2" atau "Jalur perkenalan terdekat" di LinkedIn menggunakan BFS karena kita ingin berhenti tepat di kedalaman 2 atau 3 tanpa menelusuri seluruh jutaan user di graf.

---

## 5. Cek Pemahaman

1. Mengapa BFS menjamin menemukan jalur dengan jumlah *hop* paling sedikit pada unweighted graph, sedangkan DFS tidak?
2. Apa yang terjadi jika kita menandai `visited` **setelah** `dequeue` bukan **saat** `enqueue` pada BFS? (Petunjuk: node yang sama bisa masuk antrian berkali-kali).
3. Kapan lebih baik menulis DFS secara iteratif menggunakan explicit Stack daripada rekursi?
