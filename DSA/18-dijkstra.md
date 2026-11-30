# 18 — Dijkstra untuk jalur berbobot nonnegatif

Dijkstra mencari biaya terendah dari satu titik ke titik lain pada graph dengan **bobot edge tidak negatif**. Simpan biaya terbaik yang diketahui `dist[node]`, dan ambil kandidat termurah dari min-heap. Saat biaya lama yang lebih buruk muncul di heap, lewati. Dengan adjacency list dan binary heap, biaya umum `O((V+E) log V)` dan ruang `O(V+E)` termasuk graph.

## Contoh A — Pilih rute pengiriman termurah

Rute `Gudang → Hub A` biaya 2, `Gudang → Hub B` biaya 5, `Hub A → Hub B` biaya 1, `Hub B → Rumah` biaya 2, `Hub A → Rumah` biaya 7. Dari Gudang: kandidat A=2, B=5. Ambil A, perbaiki B menjadi 3 dan Rumah menjadi 9. Ambil B, perbaiki Rumah menjadi 5. Hasil termurah `Gudang → A → B → Rumah`, total 5.

## Contoh B — Kasus sama, rute langsung ditambah

Tambah `Gudang → Rumah` biaya 4. Sekarang rute langsung lebih murah daripada 5. Dijkstra akan menyimpan kandidat Rumah=4 dan akhirnya memilihnya. **Jumlah hop** satu versus tiga bukan alasan umum; yang dipilih adalah total bobot. BFS memilih hop paling sedikit dan kebetulan juga memilih langsung di B, tetapi pada A bisa memberi jalur yang lebih mahal.

**Mengapa bobot negatif dilarang?** Dijkstra menganggap node yang diambil paling murah tidak akan membaik melalui edge berikutnya. Edge negatif dapat membatalkan asumsi itu. Untuk biaya negatif, gunakan algoritma yang mendukungnya dan periksa siklus negatif. Bila “biaya” adalah waktu tempuh yang berubah selama perjalanan, model graph statis ini juga perlu ditinjau.

**Latihan:** pada A, ubah `Hub A → Rumah` menjadi biaya 2. Rute mana termurah? **Cek:** `Gudang → A → Rumah` total 4.
