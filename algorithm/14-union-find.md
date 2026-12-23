---
type: Learning Lesson
title: 14 — Union-Find (Disjoint Set Union)
description: Union-Find (DSU) mengelola sekumpulan elemen yang terbagi ke dalam grup-grup yang saling terpisah (disjoint sets), dan mendukung dua operasi—cek apakah dua elemen satu grup (find) serta gabungkan dua grup (union)—dalam w
tags:
  - algorithm
status: active
generated:
  by: process:okf-bootstrap
  at: 2026-12-23T23:53:00+07:00
---

# 14 — Union-Find (Disjoint Set Union)

**Union-Find (DSU)** mengelola sekumpulan elemen yang terbagi ke dalam grup-grup yang saling terpisah (*disjoint sets*), dan mendukung dua operasi—**cek apakah dua elemen satu grup (`find`)** serta **gabungkan dua grup (`union`)**—dalam waktu rata-rata hampir **`O(1)`**.

---

## 1. Teori & Cara Kerja

Bayangkan kamu harus mengecek ribuan kali apakah dua user terhubung dalam jaringan relasi yang terus bertambah koneksinya secara dinamis:
- Jika memakai [BFS/DFS](07-bfs-dfs.md) setiap kali ada pertanyaan *"apakah A dan B terhubung?"*, tiap cek butuh `O(V + E)`.
- Dengan **Union-Find**, setiap grup diwakili oleh satu elemen pemimpin (*representative/root*) dalam array `parent`:
  1. **`find(x)` dengan *Path Compression*:** Saat mencari root dari `x`, kita sekaligus menyambungkan setiap node di sepanjang jalur langsung ke root-nya (`parent[x] = find(parent[x])`), sehingga pencarian berikutnya menjadi datar (`O(1)`).
  2. **`union(a, b)` dengan *Union by Size/Rank*:** Selalu tempelkan pohon grup yang lebih kecil ke root grup yang lebih besar agar pohon tidak pernah tumbuh tinggi/miring.

Dengan dua optimasi ini, kompleksitas per operasi adalah **`O(α(n))`** (Inverse Ackermann function, nilainya `<= 4` untuk semua ukuran input di alam semesta—praktis **`O(1)`**).

---

## 2. Contoh Sederhana

**Masalah:** Gabungkan koneksi antar node dan jawab secara cepat apakah dua node berada di klaster yang sama.

### Pseudocode

```text
class UnionFind(n):
    parent = [0, 1, ..., n - 1]
    size = [1, 1, ..., 1]

    function find(x):
        if parent[x] != x:
            parent[x] = find(parent[x]) // Path compression
        return parent[x]

    function union(a, b):
        rootA = find(a)
        rootB = find(b)
        if rootA == rootB: return false // sudah satu grup

        if size[rootA] < size[rootB]:
            swap(rootA, rootB)
        parent[rootB] = rootA
        size[rootA] = size[rootA] + size[rootB]
        return true
```

### Implementasi Kode Nyata (TypeScript)

```ts
class UnionFind {
  private parent: number[]
  private size: number[]

  constructor(n: number) {
    this.parent = Array.from({ length: n }, (_, i) => i)
    this.size = new Array(n).fill(1)
  }

  find(x: number): number {
    if (this.parent[x] !== x) {
      this.parent[x] = this.find(this.parent[x])
    }
    return this.parent[x]
  }

  union(a: number, b: number): boolean {
    let rootA = this.find(a)
    let rootB = this.find(b)
    if (rootA === rootB) return false

    if (this.size[rootA] < this.size[rootB]) {
      ;[rootA, rootB] = [rootB, rootA]
    }
    this.parent[rootB] = rootA
    this.size[rootA] += this.size[rootB]
    return true
  }

  connected(a: number, b: number): boolean {
    return this.find(a) === this.find(b)
  }
}
```

---

## 3. Contoh Lebih Kompleks: *Deduplikasi & Penggabungan Akun* Berdasarkan Banyak Atribut

**Masalah:** Di sistem CRM atau anti-fraud, kamu punya daftar akun user:
- Akun 0: `["a@mail.com", "0811"]`
- Akun 1: `["b@mail.com", "0811"]` (berbagi nomor HP dengan Akun 0!)
- Akun 2: `["b@mail.com", "0822"]` (berbagi email dengan Akun 1!)
- Akun 3: `["c@mail.com", "0899"]`

Akun 0, 1, dan 2 sebenarnya milik **orang yang sama** secara transitif. Dengan memetakan setiap atribut (`email`/`phone`) ke indeks akun pertama yang memilikinya di Hash Map, lalu memanggil `uf.union(firstAccountIdx, currentAccountIdx)`, semua akun yang terhubung langsung maupun transitif menyatu menjadi satu klaster dalam `O(N)`.

### Implementasi Kode Nyata (Python)

```python
def merge_accounts(accounts: list[list[str]]) -> list[list[int]]:
    n = len(accounts)
    parent = list(range(n))

    def find(x: int) -> int:
        while parent[x] != x:
            parent[x] = parent[parent[x]]  # path halving iteratif
            x = parent[x]
        return x

    def union(a: int, b: int) -> None:
        ra, rb = find(a), find(b)
        if ra != rb:
            parent[rb] = ra

    seen_attr: dict[str, int] = {}
    for idx, attrs in enumerate(accounts):
        for attr in attrs:
            if attr in seen_attr:
                union(seen_attr[attr], idx)
            else:
                seen_attr[attr] = idx

    groups: dict[int, list[int]] = {}
    for idx in range(n):
        root = find(idx)
        groups.setdefault(root, []).append(idx)
    return list(groups.values())


print(merge_accounts([["a@m", "0811"], ["b@m", "0811"], ["b@m", "0822"], ["c@m", "0899"]]))
# Output: [[0, 1, 2], [3]]
```

---

## 4. Studi Kasus Nyata: *Fraud Ring Detection* & *Customer Identity Resolution*

Di platform fintech atau marketplace, satu pelaku penyalahgunaan promo (*promo abuser*) sering membuat 20 akun berbeda, tetapi beberapa di antaranya berbagi `device_fingerprint`, `rekening_bank`, atau `alamat_pengiriman` yang sama.

**Mengapa Union-Find menjadi tulang punggungnya:**
- Setiap kali akun baru bertransaksi, sistem cukup menyatukan (`union`) akun tersebut dengan akun lain yang berbagi atribut berisiko.
- Tidak perlu membangun ulang seluruh graph atau menjalankan BFS berulang kali untuk mengetahui apakah akun baru ini terhubung ke klaster akun yang sudah di-blacklist—cukup cek `find(newAccount) == find(bannedCluster)` dalam **`O(1)`**.

---

## 5. Cek Pemahaman

1. Apa peran *Path Compression* pada `find()` dan *Union by Size* pada `union()`?
2. Kapan Union-Find lebih unggul dibanding BFS/DFS untuk mengecek keterhubungan dua node?
3. Mengapa Union-Find cocok untuk *Undirected Graph* (hubungan dua arah), tetapi **tidak** bisa langsung dipakai untuk mendeteksi siklus pada *Directed Graph* (arah satu sisi)?
