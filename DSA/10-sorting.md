# 10 — Sorting dan comparator

Sorting mengubah urutan data menurut aturan perbandingan. Banyak sorting umum berjalan `O(n log n)` waktu; biaya ruang dan kestabilan (*stability*) tergantung algoritma/implementasi. **Comparator** harus konsisten: jika A dianggap sebelum B dan B sebelum C, jangan membuat C sebelum A karena hasil bisa tidak dapat diprediksi.

## Contoh A — Harga termurah dulu

Produk `[(A,30),(B,10),(C,20)]` diurutkan menurut harga naik menjadi `B,C,A`. Jika hanya butuh produk termurah, scan `O(n)` lebih murah daripada mengurutkan seluruh katalog `O(n log n)`. Sorting masuk akal bila seluruh daftar memang harus tampil terurut atau banyak operasi berikutnya memerlukan urutan.

## Contoh B — Kasus sama, harga bisa sama

Tambahkan `(D,20)`. “Harga naik” tidak menentukan urutan C dan D. Tetapkan aturan kedua, misalnya `harga naik, lalu SKU naik`: hasil `B,C,D,A`. Ini membuat hasil stabil secara **kontrak**, terlepas dari apakah algoritma sorting yang dipakai stable. Untuk pagination, tie-breaker unik penting agar item dengan harga sama tidak berpindah-pindah halaman.

```text
compare(a,b):
    if a.price != b.price: return compareNumber(a.price,b.price)
    return compareText(a.sku,b.sku)
```

**Pilihan algoritma:** merge sort memberi `O(n log n)` waktu terburuk dan biasanya memakai `O(n)` ruang tambahan untuk array; quicksort rata-rata `O(n log n)` tetapi versi dasar dapat jatuh ke `O(n²)` pada pivot buruk. Untuk kode aplikasi, gunakan sort pustaka bahasa kecuali ada alasan terukur untuk implementasi sendiri. Sorting query database mengikuti aturan dan biaya database, bukan otomatis biaya sort array di RAM.

**Latihan:** urutkan `[(B,20),(A,20),(C,10)]` dengan comparator di atas. **Cek:** `C,A,B`. Jelaskan mengapa `min` scan cukup jika hanya perlu satu harga terendah.
