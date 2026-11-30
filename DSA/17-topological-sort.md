# 17 — Topological sort untuk dependensi

Topological sort menghasilkan urutan node sehingga setiap prasyarat muncul sebelum pekerjaan yang bergantung padanya. Ia hanya ada untuk **directed acyclic graph** (DAG). Representasi umum: edge `A → B` berarti A selesai sebelum B. Algoritma Kahn menghitung *in-degree* (jumlah prasyarat) tiap node, lalu memproses node dengan in-degree nol.

## Contoh A — Publikasi produk

`validasi SKU → publikasi` dan `unggah foto → publikasi`. In-degree validasi=0, foto=0, publikasi=2. Queue awal `[validasi, foto]`. Selesaikan validasi: publikasi turun menjadi 1. Selesaikan foto: turun menjadi 0, maka publikasi boleh masuk queue. Dua urutan sah: validasi–foto–publikasi atau foto–validasi–publikasi. Pada adjacency list, waktu dan ruang `O(V+E)`.

## Contoh B — Kasus sama, aturan tambahan yang salah

Tambahkan `publikasi → validasi SKU`. Kini validasi menunggu publikasi, sementara publikasi menunggu validasi. Setelah foto selesai, tidak ada node in-degree nol. Algoritma mengeluarkan lebih sedikit dari `V` node: itu bukti ada siklus. Menambah worker atau retry tidak menyelesaikan aturan yang kontradiktif.

```text
queue = semua node dengan indegree 0
while queue not empty:
    node = dequeue(queue); output node
    for next in adjacency[node]:
        indegree[next] -= 1
        if indegree[next] == 0: enqueue(next)
if length(output) != V: error "siklus"
```

**Use case:** urutan migrasi, build tasks, dan proses impor. Ini menghitung urutan yang **mungkin**, bukan jadwal optimal dengan durasi dan kapasitas worker.

**Latihan:** ganti edge langsung `validasi SKU → publikasi` dengan `validasi SKU → hitung harga → publikasi`; pertahankan edge foto. Hitung in-degree publikasi. **Cek:** 2, dari foto dan hitung harga.
