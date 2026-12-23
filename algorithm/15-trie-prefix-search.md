---
type: Learning Lesson
title: 15 — Trie (Prefix Tree)
description: Trie (diucapkan "try") adalah struktur pohon di mana setiap node mewakili satu karakter (atau potongan string pada Radix Tree), sehingga pencarian kata dan pencocokan awalan (prefix matching) berjalan dalam waktu O(L)—di
tags:
  - algorithm
status: active
generated:
  by: process:okf-bootstrap
  at: 2026-12-23T23:53:00+07:00
---

# 15 — Trie (Prefix Tree)

**Trie** (diucapkan *"try"*) adalah struktur pohon di mana setiap node mewakili **satu karakter** (atau potongan string pada *Radix Tree*), sehingga pencarian kata dan pencocokan awalan (*prefix matching*) berjalan dalam waktu **`O(L)`**—di mana `L` adalah panjang kata yang dicari, **tidak bergantung pada berapa juta kata yang tersimpan**.

---

## 1. Teori & Cara Kerja

Bayangkan kamu menyimpan 1.000.000 nama produk dan pengguna mengetik `"sep"` di kolom pencarian:
- **Array:** Harus memindai semua 1.000.000 string (`O(n × L)`).
- **Hash Map:** Bisa mencari kata utuh `"sepatu"` dalam `O(1)`, tetapi **tidak bisa** mencari semua kata yang diawali `"sep"` tanpa memindai seluruh key!
- **Trie:** Berjalan 3 langkah dari root (`'s' -> 'e' -> 'p'`), lalu semua keturunan di bawah node `'p'` adalah kata-kata yang diawali `"sep"`. Kata yang berbagi awalan yang sama juga **berbagi memori node awalannya**.

| Operasi | Trie (`L` = panjang kata) | Hash Map (`N` = jumlah kata) |
| :--- | :--- | :--- |
| Sisip kata (`insert`) | `O(L)` | `O(L)` (hashing string) |
| Cari kata persis (`search`) | `O(L)` | `O(L)` |
| Cek awalan / Autocomplete (`startsWith`) | **`O(L + jumlah hasil)`** | `O(N × L)` (scan semua key) |
| Penggunaan memori | Lebih besar (banyak pointer/map per huruf) | Lebih ringkas untuk lookup exact |

**Optimasi Produksi (*Radix Tree / Compressed Trie*):** Menggabungkan rantai node yang hanya punya 1 anak (misal `'u'->'s'->'e'->'r'->'s'` digabung menjadi satu edge `"users"`). Ini menghemat RAM drastis dan dipakai oleh router HTTP modern serta index teks tertentu.

---

## 2. Contoh Sederhana

**Masalah:** Implementasikan Trie dengan operasi `insert(word)`, `search(word)`, dan `startsWith(prefix)`.

### Pseudocode

```text
record TrieNode:
    children = Map<Char, TrieNode>()
    isEndOfWord = false

class Trie:
    root = new TrieNode()

    function insert(word):
        curr = root
        for each ch in word:
            if ch not in curr.children:
                curr.children[ch] = new TrieNode()
            curr = curr.children[ch]
        curr.isEndOfWord = true

    function startsWith(prefix):
        curr = root
        for each ch in prefix:
            if ch not in curr.children:
                return false
            curr = curr.children[ch]
        return true
```

### Implementasi Kode Nyata (TypeScript)

```ts
class TrieNode {
  children = new Map<string, TrieNode>()
  isEndOfWord = false
}

class Trie {
  private readonly root = new TrieNode()

  insert(word: string): void {
    let curr = this.root
    for (const ch of word) {
      let next = curr.children.get(ch)
      if (!next) {
        next = new TrieNode()
        curr.children.set(ch, next)
      }
      curr = next
    }
    curr.isEndOfWord = true
  }

  search(word: string): boolean {
    const node = this.walk(word)
    return node !== null && node.isEndOfWord
  }

  startsWith(prefix: string): boolean {
    return this.walk(prefix) !== null
  }

  private walk(text: string): TrieNode | null {
    let curr = this.root
    for (const ch of text) {
      const next = curr.children.get(ch)
      if (!next) return null
      curr = next
    }
    return curr
  }
}
```

---

## 3. Contoh Lebih Kompleks: *Autocomplete* Mengembalikan Maksimal `K` Saran

**Masalah:** Saat pengguna mengetik `"go"` di search bar dokumentasi, kembalikan maksimal `5` kata kunci yang paling awal cocok tanpa harus mengumpulkan jutaan kata terlebih dahulu.

### Implementasi Kode Nyata (Python)

```python
class AutoNode:
    def __init__(self) -> None:
        self.children: dict[str, AutoNode] = {}
        self.is_end = False


class AutocompleteTrie:
    def __init__(self) -> None:
        self.root = AutoNode()

    def insert(self, word: str) -> None:
        curr = self.root
        for ch in word:
            curr = curr.children.setdefault(ch, AutoNode())
        curr.is_end = True

    def suggest(self, prefix: str, limit: int = 5) -> list[str]:
        curr = self.root
        for ch in prefix:
            if ch not in curr.children:
                return []
            curr = curr.children[ch]

        results: list[str] = []

        def dfs(node: AutoNode, path: list[str]) -> None:
            if len(results) >= limit:
                return
            if node.is_end:
                results.append("".join(path))
            for ch in sorted(node.children.keys()):
                path.append(ch)
                dfs(node.children[ch], path)
                path.pop()

        dfs(curr, list(prefix))
        return results


trie = AutocompleteTrie()
for term in ["golang", "go-routine", "google", "graphql", "git"]:
    trie.insert(term)
print(trie.suggest("go", limit=2))  # ['go-routine', 'golang']
```

---

## 4. Studi Kasus Nyata: *HTTP URL Router* pada Web Framework (Radix Trie)

Di framework web berkinerja tinggi (seperti Go `chi`/`gin`, Rust `axum`, atau JS `hono`), aplikasi bisa memiliki ratusan route seperti:
- `GET /api/v1/users`
- `GET /api/v1/users/:id`
- `GET /api/v1/users/:id/orders`
- `GET /api/v1/orders`

Daripada mengevaluasi 200 ekspresi Regex satu per satu untuk setiap HTTP request yang masuk (`O(N)`), router modern menyusun segmen URL ke dalam **Radix Tree (Compressed Trie)**:
- Segmen `/api/v1/` hanya dicocokkan **satu kali**.
- Pencocokan route berjalan dalam **`O(panjang URL)`** dengan alokasi memori hampir nol—membuat routing tetap secepat kilat meski aplikasi memiliki ribuan endpoint.

---

## 5. Cek Pemahaman

1. Mengapa Hash Map tidak bisa menggantikan Trie secara efisien untuk fitur *autocomplete* (`startsWith`)?
2. Apa itu *Radix Tree* (Compressed Trie) dan masalah apa yang diselesaikannya dibanding Trie karakter per karakter biasa?
3. Mengapa router HTTP modern lebih memilih *Radix Trie* daripada mencocokkan daftar Regex satu per satu?
