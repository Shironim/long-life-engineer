# 02 — Array

Array menyimpan urutan elemen dan memberi akses lewat indeks. Pada array dinamis, membaca `items[i]` biasanya `O(1)`, sedangkan menyisipkan di depan membutuhkan pergeseran `O(n)`. Indeks mulai dari 0 dalam contoh ini; indeks di luar rentang harus ditangani sesuai kontrak bahasa yang kamu pakai.

## Contoh A — Tampilkan tiga SKU pertama

```text
skus = ["A1", "B2", "C3", "D4"]
show skus[0], skus[1], skus[2]
```

Indeks `0,1,2` langsung menunjuk posisi, jadi tiga akses tetap memberi kerja konstan. Jika halaman ingin menampilkan *semua* SKU, loop membutuhkan `O(n)` waktu. Urutan array sesuai untuk daftar produk yang harus ditampilkan sesuai hasil query.

## Contoh B — Kasus sama, produk baru selalu dipasang di awal

Setiap produk baru masuk di indeks `0`. Untuk `[A1,B2,C3,D4]`, memasukkan `X0` menghasilkan `[X0,A1,B2,C3,D4]`; empat elemen lama bergeser. Biaya satu penyisipan `O(n)`. Jika operasi ini sering dan daftar sangat besar, pertimbangkan struktur lain atau simpan urutan di sumber data lalu bangun halaman yang diperlukan. Jangan mengganti array sebelum tahu pola baca/tulis: array tetap baik untuk iterasi dan akses indeks.

**Trade-off:** array ringkas dan mudah diiterasi; penyisipan/penghapusan di tengah mahal. `append` pada array dinamis biasanya `O(1)` amortized: sesekali kapasitas bertambah dan seluruh isi perlu disalin. Jika semua elemen harus ditampilkan, traversal tetap `O(n)` meskipun akses satu indeks `O(1)`.

**Latihan:** dari `['A','B','C']`, telusuri hasil setelah menyisipkan `X` di indeks 1 dan menghapus indeks 0. **Cek:** `['A','X','B','C']`, lalu `['X','B','C']`. Jelaskan elemen mana yang bergeser pada tiap operasi.
