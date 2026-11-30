# 13 — Tree

Tree adalah node dengan relasi parent–child tanpa siklus. Satu node punya satu parent, kecuali akar. Binary tree membatasi maksimal dua anak, tetapi tree kategori produk boleh punya banyak anak. Struktur hierarkis ini berguna untuk kategori, komentar bertingkat, atau struktur folder.

## Contoh A — Hitung semua produk di kategori

```text
Produk (1 produk sendiri)
├── Minuman (2 produk sendiri)
│   ├── Kopi (3)
│   └── Teh (1)
└── Makanan (4)
```

Hitung dari leaf: Kopi 3, Teh 1, sehingga Minuman `2+3+1=6`; Makanan 4; total akar `1+6+4=11`. DFS rekursif mengunjungi tiap node sekali, `O(V)` waktu dengan call stack `O(h)` untuk tinggi tree. BFS bisa menampilkan kategori per tingkat, memakai queue yang besarnya tergantung lebar tingkat.

## Contoh B — Kasus sama, Kopi muncul di dua cabang

Kopi juga muncul di cabang Promo. Bila dua node salinan Kopi dibuat, total hitungan dapat menjadi 14 padahal produk Kopi yang sama tidak bertambah. Bila satu node Kopi direferensikan dari dua parent, struktur bukan tree murni lagi, melainkan graph. Tentukan apakah tampilan kategori boleh menghitung produk yang sama dua kali; bila tidak, gunakan identitas produk dan `visited` saat menghitung unik.

**Perbedaan:** A memiliki hierarki satu parent; B memiliki hubungan banyak-ke-banyak. Tree menjelaskan alur hierarkis dengan sederhana, tetapi tidak cocok untuk menyembunyikan relasi ganda. Untuk pencarian terurut menurut kunci, pelajari [BST](13b-bst.md).

**Latihan:** jika Minuman punya anak baru Susu dengan 2 produk, berapa total akar? **Cek:** 13. Jelaskan node mana yang berubah hasil hitungannya.
