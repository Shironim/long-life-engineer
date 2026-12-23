---
type: Learning Lesson
title: 08 — Tree & Binary Search Tree (BST)
description: "Tree adalah struktur data hierarkis yang terdiri dari node-node terhubung tanpa siklus (punya satu root di puncak, parent, dan children). Binary Search Tree (BST) adalah jenis khusus di mana setiap node punya maksimal 2 "
tags:
  - data-structure
status: active
generated:
  by: process:okf-bootstrap
  at: 2026-12-23T23:53:00+07:00
---

# 08 — Tree & Binary Search Tree (BST)

Tree adalah struktur data **hierarkis** yang terdiri dari node-node terhubung tanpa siklus (punya satu `root` di puncak, `parent`, dan `children`). **Binary Search Tree (BST)** adalah jenis khusus di mana setiap node punya maksimal 2 anak dan memenuhi aturan urutan: semua nilai di sub-pohon kiri `< node.val <` semua nilai di sub-pohon kanan.

---

## 1. Teori & Cara Kerja

Tree memodelkan data bercabang, sedangkan BST (dan variannya seperti **B-Tree** di database atau **Red-Black Tree**) menjaga data tetap **terurut secara dinamis**.

Pada BST yang seimbang (*balanced*), setiap langkah perbandingan langsung membuang setengah sisa pohon, sehingga pencarian, penyisipan, dan penghapusan berjalan dalam **`O(log n)`**. Namun jika data dimasukkan sudah terurut (misalnya `1, 2, 3, 4, 5`) ke BST biasa tanpa penyeimbangan (*self-balancing*), pohon akan miring seperti Linked List dan memburuk menjadi **`O(n)`**.

| Operasi | BST Seimbang | BST Miring (*Skewed*) | Array Terurut |
| :--- | :--- | :--- | :--- |
| Cari nilai (`search`) | `O(log n)` | `O(n)` | `O(log n)` |
| Sisip nilai baru (`insert`) | `O(log n)` | `O(n)` | `O(n)` (geser elemen) |
| Hapus nilai (`delete`) | `O(log n)` | `O(n)` | `O(n)` (geser elemen) |
| Ambil data terurut (*in-order*) | `O(n)` | `O(n)` | `O(n)` |

**Kapan dipakai:**
- Data berbentuk hierarki alami: DOM browser, folder sistem file, menu kategori bertingkat, struktur organisasi.
- Membutuhkan data yang selalu terurut sekaligus sering disisip/dihapus, atau query rentang (*range query*, seperti **B-Tree index di PostgreSQL/MySQL**).

**Kapan dihindari:**
- Hanya butuh lookup kunci exact (`get(id)`). [Hash Map](03-object-hash-map.md) lebih cepat (`O(1)` vs `O(log n)`).

---

## 2. Contoh Sederhana

**Masalah:** Lakukan pencarian nilai pada Binary Search Tree (*search*) dan traversal terurut (*in-order traversal*: kiri → diri sendiri → kanan).

### Pseudocode

```text
function searchBST(node, target):
    if node == null:
        return false
    if target == node.val:
        return true
    if target < node.val:
        return searchBST(node.left, target)
    return searchBST(node.right, target)

function inOrder(node, output):
    if node == null:
        return
    inOrder(node.left, output)
    append node.val to output
    inOrder(node.right, output)
```

### Implementasi Kode Nyata (TypeScript)

```ts
class TreeNode {
  constructor(
    public val: number,
    public left: TreeNode | null = null,
    public right: TreeNode | null = null,
  ) {}
}

function searchBST(root: TreeNode | null, target: number): boolean {
  let curr = root
  while (curr !== null) {
    if (target === curr.val) return true
    curr = target < curr.val ? curr.left : curr.right
  }
  return false
}

function inOrder(root: TreeNode | null, out: number[] = []): number[] {
  if (!root) return out
  inOrder(root.left, out)
  out.push(root.val)
  inOrder(root.right, out)
  return out
}
```

---

## 3. Contoh Lebih Kompleks: *Range Query* (Ambil Semua Nilai dalam Rentang `[min, max]`)

**Masalah:** Pada BST berisi harga produk, ambil semua harga antara `100_000` dan `250_000` secara terurut **tanpa mengunjungi cabang yang pasti di luar rentang** (*pruning*).

### Pseudocode

```text
function rangeQuery(node, minVal, maxVal, result):
    if node == null:
        return

    // Hanya telusuri kiri jika masih ada kemungkinan >= minVal
    if node.val > minVal:
        rangeQuery(node.left, minVal, maxVal, result)

    if minVal <= node.val and node.val <= maxVal:
        append node.val to result

    // Hanya telusuri kanan jika masih ada kemungkinan <= maxVal
    if node.val < maxVal:
        rangeQuery(node.right, minVal, maxVal, result)
```

### Implementasi Kode Nyata (Python)

```python
from typing import Optional


class BSTNode:
    def __init__(self, val: int, left: Optional["BSTNode"] = None, right: Optional["BSTNode"] = None):
        self.val = val
        self.left = left
        self.right = right


def range_query(node: Optional[BSTNode], low: int, high: int, out: list[int]) -> None:
    if node is None:
        return
    if node.val > low:
        range_query(node.left, low, high, out)
    if low <= node.val <= high:
        out.append(node.val)
    if node.val < high:
        range_query(node.right, low, high, out)
```

---

## 4. Studi Kasus Nyata: Membangun *Nested Category Tree* dari Data Flat Database

Di e-commerce atau CMS, tabel `categories` di database SQL biasanya disimpan secara flat (`id`, `name`, `parent_id`). API perlu mengirim struktur **Tree bersarang** ke frontend agar sidebar kategori bisa dirender bertingkat dalam satu kali query (`O(n)`), bukan query rekursif N+1 ke database.

```ts
interface FlatCategory {
  id: string
  name: string
  parentId: string | null
}

interface CategoryTreeNode extends FlatCategory {
  children: CategoryTreeNode[]
}

function buildCategoryTree(rows: FlatCategory[]): CategoryTreeNode[] {
  const byId = new Map<string, CategoryTreeNode>()
  const roots: CategoryTreeNode[] = []

  // Pass 1: Siapkan semua node di Map agar lookup parent O(1)
  for (const row of rows) {
    byId.set(row.id, { ...row, children: [] })
  }

  // Pass 2: Hubungkan setiap anak ke parent-nya
  for (const row of rows) {
    const node = byId.get(row.id)!
    if (row.parentId === null) {
      roots.push(node)
    } else {
      const parent = byId.get(row.parentId)
      if (parent) {
        parent.children.push(node)
      }
    }
  }

  return roots
}
```

> **Koneksi ke Database:** Di balik layar, index database relasional memakai **B-Tree** (generalisasi BST dengan banyak anak per node) agar `WHERE price BETWEEN 100000 AND 250000` cukup menelusuri beberapa level pohon daripada memindai jutaan baris tabel.

---

## 5. Cek Pemahaman

1. Mengapa BST yang tidak seimbang bisa mengalami penurunan performa dari `O(log n)` menjadi `O(n)`?
2. Dalam urutan traversal apa kamu harus mengunjungi BST jika ingin mendapatkan semua elemen dalam keadaan terurut dari kecil ke besar?
3. Mengapa membangun *Category Tree* di memori dari satu query flat lebih baik daripada melakukan query `WHERE parent_id = ?` berulang-ulang?
