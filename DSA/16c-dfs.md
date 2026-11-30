# DFS — telusuri satu cabang sampai dalam

Depth-first search (DFS) menelusuri satu cabang sejauh mungkin sebelum kembali (*backtrack*) ke cabang lain. Implementasi rekursif memakai call stack; implementasi iteratif memakai stack buatan. Pada adjacency list, traversal dengan `visited` berjalan `O(V+E)` waktu dan sampai `O(V)` memori tambahan. Urutan kunjungan bergantung pada urutan tetangga.

## Contoh A — Tampilkan semua kategori di bawah Produk

Tree: `Produk → [Minuman, Makanan]`, `Minuman → [Kopi, Teh]`. DFS preorder kiri dahulu menghasilkan `Produk, Minuman, Kopi, Teh, Makanan`. Setelah Kopi tidak punya anak, fungsi kembali ke Minuman untuk memproses Teh; setelah itu kembali ke Produk untuk Makanan.

```text
dfs(node):
    if node in visited: return
    add node to visited
    visit(node)
    for next in adjacency[node]: dfs(next)
```

Pada tree yang terjamin tanpa siklus, `visited` tidak wajib. Pada graph umum ia mencegah loop dan penghitungan ganda.

## Contoh B — Kasus sama, kategori dapat saling merujuk

Tambahkan `Teh → Produk`. Tanpa `visited`, DFS kembali ke Produk dan mengulang selamanya. Dengan `visited`, edge itu dilewati karena Produk sudah diproses. Jika tujuanmu **mendeteksi** siklus, satu set visited saja tidak cukup untuk graph berarah: bedakan node yang sedang ada di jalur recursion (*active*) dari yang sudah selesai. Edge ke node active menandakan siklus.

**Perbedaan:** A hanya hierarki; B graph bersiklus. DFS bisa menemukan node yang terjangkau, tetapi tidak menjamin jalur dengan edge paling sedikit; gunakan [BFS](16b-bfs.md) untuk tujuan itu. DFS rekursif pada graph sangat dalam dapat melampaui batas call stack; gunakan stack iteratif bila perlu.

**Latihan:** pada contoh A, tulis urutan return recursion setelah mengunjungi Kopi. **Cek:** kembali ke Minuman, kunjungi Teh, kembali ke Minuman, lalu Produk, kemudian Makanan.
