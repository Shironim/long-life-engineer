# 14 — Heap / priority queue

Heap menyimpan elemen sehingga nilai prioritas tertinggi atau terendah selalu di akar. **Min-heap** memberi nilai terkecil; **max-heap** memberi terbesar. `peek` biasanya `O(1)`, insert dan remove akar `O(log n)`. Heap tidak mengurutkan semua elemen secara penuh.

## Contoh A — Proses tiket dengan deadline terdekat

Tiket memiliki deadline `[17:00, 09:00, 12:00]`. Masukkan ke min-heap menurut deadline. `peek` memberi tiket 09:00. Setelah diproses dan akar dihapus, heap memperbaiki posisinya sehingga 12:00 menjadi berikutnya. Jika setiap kali kita scan seluruh daftar untuk deadline minimum, tiap pengambilan `O(n)`; heap membantu ketika banyak insert dan banyak pengambilan.

## Contoh B — Kasus sama, dua tiket punya deadline 09:00

Heap hanya menjamin prioritas minimum, bukan urutan stabil untuk prioritas yang sama. Jika tiket lama harus diproses dulu, pakai kunci gabungan `(deadline, sequenceNumber)`. Tiket 09:00 dengan sequence 3 keluar sebelum sequence 8. Comparator harus konsisten dan sequence harus unik dalam cakupan queue.

**Top-K:** untuk menemukan `k` produk termahal dari `n`, simpan min-heap berukuran `k`. Jika harga baru lebih besar dari akar, ganti akar. Waktu `O(n log k)`, memori `O(k)`; sorting penuh `O(n log n)` bila hanya k teratas diperlukan. Jika `k≈n`, keuntungan menyusut.

**Latihan:** dengan prioritas `(jam, urutan)` = `(9,2),(9,1),(12,3)`, tulis urutan keluar. **Cek:** `(9,1),(9,2),(12,3)`. Jelaskan mengapa heap tanpa `urutan` tidak menjamin hasil itu.
