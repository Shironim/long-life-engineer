# 16 — Graph dan representasinya

Graph memiliki node dan edge. Tidak seperti tree, graph bisa punya siklus dan banyak jalur ke node yang sama. Edge bisa berarah (`A → B`) atau dua arah (`A ↔ B`), dan bisa punya bobot. Pilih model itu sebelum memilih algoritma. **Adjacency list** menyimpan tetangga tiap node dengan ruang `O(V+E)`; matrix memakai `O(V²)` ruang tetapi memudahkan cek apakah edge tertentu ada.

## Contoh A — Relasi kategori berarah

Relasi `Kopi → Minuman`, `Minuman → Promo`, `Promo → Kopi` membentuk siklus. Adjacency list: `Kopi:[Minuman]`, `Minuman:[Promo]`, `Promo:[Kopi]`. Jika kita ingin mengetahui semua node yang terjangkau dari Kopi, algoritma traversal harus mengingat node yang sudah dikunjungi agar tidak berputar. Dengan adjacency list, setiap node dan edge perlu diperiksa paling sekali: `O(V+E)`.

```text
adjacency = {
  Kopi: [Minuman],
  Minuman: [Promo],
  Promo: [Kopi]
}
```

## Contoh B — Kasus sama, hubungan ternyata dua arah

Jika hubungan berarti “kategori terkait”, mungkin perlu edge balik. `Kopi ↔ Minuman` berarti adjacency Kopi memuat Minuman **dan** adjacency Minuman memuat Kopi. Algoritma yang mengabaikan arah edge bisa menemukan jalur yang tidak sah bila relasi sebenarnya berarah. Sebaliknya, bila relasi dua arah tetapi kita hanya menyimpan satu edge, hasil pencarian dari titik lain bisa kehilangan hubungan.

**Perbedaan:** A dan B menggunakan node sama tetapi makna edge berubah. Representasi harus mengikuti aturan domain. Setelah graph benar, pilih [BFS](16b-bfs.md) untuk menjelajah per lapisan atau [DFS](16c-dfs.md) untuk menelusuri cabang.

**Latihan:** ubah `Kopi → Minuman` menjadi hubungan dua arah. Edge apa yang perlu ditambah? **Cek:** `Minuman → Kopi`. Tulis adjacency list lengkap setelah perubahan.
