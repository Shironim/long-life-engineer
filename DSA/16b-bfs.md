# BFS — telusuri graph per lapisan

Breadth-first search (BFS) memakai **queue**. Mulai dari satu node, kunjungi semua tetangganya sebelum menjelajah tetangga tingkat berikutnya. Dengan adjacency list dan set `visited`, biaya `O(V+E)` waktu dan `O(V)` memori tambahan untuk queue/visited. Pada graph tanpa bobot, BFS dapat menemukan jalur dengan jumlah edge paling sedikit.

## Contoh A — Cari kategori Promo dari Kopi

Graph berarah: `Kopi → Minuman → Promo`; ada juga `Kopi → Makanan`. Mulai queue `[Kopi]`, visited `{Kopi}`. Keluarkan Kopi, masukkan Minuman dan Makanan: queue `[Minuman,Makanan]`. Keluarkan Minuman, masukkan Promo: queue `[Makanan,Promo]`. Keluarkan Makanan, lalu Promo. Jarak Promo dari Kopi adalah 2 edge.

```text
queue = [start]; visited = {start}; distance[start] = 0
while queue not empty:
    node = dequeue(queue)
    for next in adjacency[node]:
        if next not in visited:
            add next to visited
            distance[next] = distance[node] + 1
            enqueue(queue, next)
```

Tandai `visited` saat **enqueue** agar dua parent tidak memasukkan node sama dua kali. Jika hanya ingin tahu keterjangkauan tanpa jarak, map `distance` tidak perlu.

## Contoh B — Kasus sama, tambah edge langsung `Kopi → Promo`

Promo kini ditemukan pada lapisan pertama; jarak minimum menjadi 1 edge. BFS menjamin ini karena semua node pada jarak 1 diproses sebelum jarak 2. Jika edge memiliki biaya berbeda—misalnya jalur langsung ongkir 100 dan lewat Minuman ongkir 10—BFS tetap memilih satu edge, bukan ongkir terendah. Untuk bobot nonnegatif, pelajari [Dijkstra](18-dijkstra.md).

**Latihan:** tambahkan siklus `Promo → Kopi`. Apa yang mencegah loop tanpa akhir? **Cek:** Kopi sudah ada di `visited`, jadi tidak di-enqueue lagi.
