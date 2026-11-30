# Binary search tree — urutan kunci di dalam tree

Binary search tree (BST) adalah binary tree dengan aturan: semua kunci subtree kiri lebih kecil daripada node dan semua kunci subtree kanan lebih besar. Bila duplikat diizinkan, aturan penempatannya harus ditentukan. Pencarian mengikuti satu cabang pada tiap langkah, sehingga biayanya mengikuti **tinggi tree**, bukan otomatis `O(log n)`.

## Contoh A — Cari harga 40

```text
       50
      /  \
    30    70
   /  \
 20   40
```

Mulai 50: `40<50`, pergi kiri ke 30. `40>30`, pergi kanan ke 40, lalu cocok. Tiga node diperiksa. Tree cukup seimbang sehingga tinggi kira-kira `log n`; lookup seperti ini `O(log n)`. Traversal inorder (kiri, node, kanan) menghasilkan `20,30,40,50,70`, sehingga BST juga membantu mengambil kunci terurut.

## Contoh B — Kasus sama, harga dimasukkan berurutan

Masukkan `20,30,40,50,70` ke BST dasar tanpa balancing. Setiap kunci baru menjadi anak kanan sebelumnya. Untuk mencari 70, kita melewati kelima node: `O(n)` pada bentuk terburuk. Aturan BST tetap benar, tetapi bentuknya miring. Bila perlu jaminan tinggi kecil, gunakan balanced tree yang disediakan library atau database.

**Perbedaan:** A dan B menyimpan lima harga yang sama, tetapi urutan insert mengubah bentuk dan biaya lookup. Untuk lookup tepat tanpa kebutuhan urutan, hash map bisa lebih sederhana. Untuk range dan urutan, struktur terurut berguna.

**Latihan:** pada tree A, cari 35. **Cek:** `50 → 30 → 40 → tidak ada`; karena 35<40 dan 40 tidak punya anak kiri, pencarian selesai.
