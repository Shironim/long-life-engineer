# 11 — Recursion

Recursion adalah fungsi yang memanggil dirinya untuk masalah yang lebih kecil. Dua syaratnya: **base case** yang memberi jawaban langsung, dan setiap pemanggilan mendekati base case. Tiap panggilan memakai call stack; kedalaman yang terlalu besar dapat menyebabkan stack overflow.

## Contoh A — Hitung produk di pohon kategori

Kategori `Minuman` memiliki 2 produk sendiri dan anak `Kopi` (3 produk) serta `Teh` (1 produk). Definisikan:

```text
count(category):
    total = category.ownProducts
    for child in category.children:
        total += count(child)
    return total
```

`count(Kopi)=3`, `count(Teh)=1`, maka `count(Minuman)=2+3+1=6`. Leaf tanpa anak adalah base case implisit: loop kosong, langsung mengembalikan `ownProducts`. Waktu `O(V)` untuk `V` kategori, ruang call stack `O(h)` untuk tinggi tree `h`.

## Contoh B — Kasus sama, kategori bisa merujuk balik

Jika `Kopi → Minuman` ditambahkan, data menjadi graph bersiklus. Recursion di atas tidak pernah berhenti. Tambahkan `visited` berdasarkan identitas node, atau tolak siklus bila domain mengharuskan tree. Jika satu kategori dapat memiliki dua parent, `visited` juga mencegah menghitung produk dua kali—tetapi pastikan aturan bisnis memang menginginkan hitungan unik.

**Perbedaan:** pada tree, struktur data menjamin progres menuju leaf; pada graph, progres harus dijaga eksplisit. Alternatif iteratif memakai stack buatan sendiri untuk menghindari batas call stack, tetapi tetap perlu `visited` pada graph.

**Latihan:** tree `A(1)` dengan anak `B(2)` dan `C(3)`, sedangkan B punya anak `D(4)`. Telusuri nilai return dari bawah. **Cek:** `D=4`, `B=6`, `C=3`, `A=10`.
