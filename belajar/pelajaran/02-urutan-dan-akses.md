# Pelajaran 2 — Urutan kerja, pencarian, index, dan cache

**Kasus kelas:** toko menerima perubahan katalog dan pelanggan mencari produk. Kali ini yang berubah adalah **urutan pekerjaan**, **cara data disusun**, dan **berapa sering data dibaca**. Kerjakan [latihan minggu 2](../minggu-2.md) setelah membaca.

## 1. Stack dan queue menjawab pertanyaan berbeda

Bayangkan admin mengubah harga `100 → 110 → 120`. Untuk fitur **undo**, perubahan terakhir (`110 → 120`) harus dibatalkan lebih dahulu. Ini *stack* atau LIFO (*last in, first out*): `push` saat perubahan terjadi, `pop` saat undo. Jika isi stack `[ubah-ke-110, ubah-ke-120]`, `pop` mengembalikan `ubah-ke-120`.

### Contoh A — Pekerjaan masuk sedikit dan diproses sesuai kedatangan

Admin mengunggah tiga perubahan katalog: `A`, `B`, `C`. Server harus memproses `A` dulu, lalu `B`, lalu `C`. Ini *queue* atau FIFO (*first in, first out*).

```text
enqueue(A); enqueue(B); enqueue(C)
dequeue() -> A
dequeue() -> B
dequeue() -> C
```

Untuk tiga item, array dengan `removeFirst()` mungkin cukup. Tetapi pada array dinamis, menghapus elemen pertama biasanya menggeser semua elemen berikutnya: satu `dequeue` bisa `O(n)`. Klaim `O(1)` hanya benar untuk implementasi queue yang mendukungnya, misalnya deque atau circular buffer.

### Contoh B — Kasus sama, 100.000 pekerjaan

Pertahankan array dan indeks `head`, bukan menghapus elemen depan setiap kali:

```text
items = []; head = 0
enqueue(x): append x to items
dequeue():
    if head == length(items): return none
    x = items[head]
    head = head + 1
    return x
```

`dequeue` sekarang `O(1)` pada setiap panggilan. Tetapi array masih menyimpan elemen yang sudah diproses. Jika queue hidup lama, kita perlu memadatkan array sesekali, memakai circular buffer, atau memakai deque bawaan bahasa. Pemadatan berkala memberi biaya amortized yang dapat diterima jika dilakukan dengan kebijakan yang jelas.

**Apa yang berubah?** Kebutuhan FIFO tidak berubah; skala dan umur queue berubah. Struktur data yang tampak benar secara fungsi bisa boros waktu atau memori ketika dipakai terus-menerus. Stack tidak bisa menggantikan queue karena akan memproses `C` sebelum `A`.

## 2. Binary search hanya bekerja jika ada urutan

### Contoh A — SKU terurut dan jarang berubah

Misal SKU dalam array `['A1','B2','C3','D4','E5']`. Cari `D4`. Ambil tengah `C3`; karena `D4 > C3`, buang bagian kiri termasuk `C3`. Tengah rentang `D4..E5` adalah `D4`, ketemu. Hanya dua pemeriksaan, sedangkan scan mungkin memeriksa empat. Pada `n` item, binary search `O(log n)` waktu dan `O(1)` memori dengan loop.

Syaratnya **urutan konsisten dengan pembanding**. Jika data diurutkan berdasarkan nama tetapi dicari berdasarkan SKU, binary search SKU tidak valid. Jika ada SKU ganda, algoritma dasar hanya menjamin menemukan *salah satu* posisi; mencari posisi pertama perlu menggeser batas saat cocok.

### Contoh B — Kasus sama, SKU berubah setiap menit

Admin terus menambah produk. Menjaga array terurut dapat memerlukan penyisipan yang menggeser `O(n)` elemen, walau pencarian tetap `O(log n)`. Jika hanya mencari berdasarkan SKU, hash map dapat memberi lookup rata-rata yang diharapkan `O(1)` dan perubahan tanpa pergeseran array. Namun map memakai ruang tambahan dan tidak memberi urutan SKU. Jika halaman juga harus menampilkan SKU berdasarkan rentang (`B2` sampai `D4`), array terurut atau struktur terurut lain berguna.

**Pilihan:** scan untuk data kecil atau sekali pakai; array terurut + binary search untuk banyak baca dan sedikit perubahan; map untuk lookup tepat berdasarkan kunci yang sering berubah. Hitung **seluruh siklus baca dan tulis**, bukan biaya lookup saja.

## 3. Index database bukan salinan persis dari map di aplikasi

Sekarang katalog berada di database. Query `SELECT id, name, price FROM products WHERE sku = ?` mungkin membutuhkan index `sku`. Index adalah struktur tambahan yang dipelihara database untuk mempersempit pencarian; ia juga menambah ruang dan biaya perubahan data.

| Pilihan | Bermanfaat saat | Biaya/risiko |
| --- | --- | --- |
| Tanpa index tambahan | Tabel kecil atau query mengembalikan sebagian besar baris | Pencarian spesifik pada tabel besar dapat membaca banyak baris |
| Index pada `sku` | Lookup tepat SKU sering dilakukan dan SKU selektif | Ruang disk dan kerja saat `INSERT`/`UPDATE`; planner tetap boleh memilih scan |
| Index gabungan, misalnya `(category_id, price)` | Query sering memfilter kategori lalu rentang harga | Urutan kolom penting; tidak semua query terbantu; biaya tulis bertambah |

### Contoh A — Cari satu SKU

Ada 100.000 produk dan SKU unik. Lookup satu SKU sering dilakukan. Coba index pada `sku`, lalu bandingkan `EXPLAIN ANALYZE` sebelum/sesudah pada data uji yang realistis. Jika SKU harus unik, gunakan constraint/index unik agar dua request tidak dapat menyimpan SKU sama; pemeriksaan di aplikasi saja rentan balapan.

### Contoh B — Kasus sama, tampilkan hampir semua produk

Query berubah menjadi “ambil 90% katalog untuk ekspor”. Index SKU hampir tidak menyaring apa pun. Scan tabel bisa lebih murah daripada melompat dari index ke banyak baris. Index yang tepat untuk A tidak otomatis mempercepat B. Periksa rencana aktual, jumlah baris, dan waktu, bukan hanya keberadaan index.

## 4. Cache: salinan cepat yang bisa basi

Misal halaman produk `KOPI-250` sering dibaca. Dalam *cache-aside*, server mencoba cache dulu; jika tidak ada, membaca database lalu menyimpan salinan dengan batas waktu. Database tetap pemilik data harga.

### Contoh A — Harga hampir tidak berubah

Tanpa cache, satu query per request mungkin sudah cukup. Bila pengukuran menunjukkan database kewalahan oleh bacaan produk yang sama, cache dapat mengurangi sebagian query. Pilih masa berlaku sesuai toleransi data lama. Cache miss tetap harus punya jalur ke database; cache hit harus dilihat bersama biaya pemeliharaannya.

### Contoh B — Kasus sama, harga berubah dan harus segera terlihat

Admin mengubah harga dari `25.000` menjadi `27.000`, tetapi cache masih berisi `25.000`. Menunggu TTL lima menit berarti pelanggan bisa melihat harga lama selama lima menit. Pilihan: hapus/ubah key setelah commit, gunakan TTL pendek, atau jangan cache harga bila konsistensi yang diminta terlalu ketat. Penghapusan setelah commit pun dapat gagal; perlu perilaku yang jelas saat cache tidak sinkron. Jangan menjadikan nilai cache sebagai dasar otoritatif untuk transaksi pembayaran.

**Trade-off:** cache menukar kesegaran data dan kompleksitas invalidasi dengan potensi pengurangan beban baca. Tambahkan setelah ada bukti bottleneck dan batas staleness yang disepakati.

## Coba sendiri

1. Implementasikan queue dengan `head`. Jalankan `enqueue(A), enqueue(B), dequeue(), enqueue(C), dequeue(), dequeue()`. Jelaskan kapan array perlu dipadatkan.
2. Telusuri binary search pada `['A1','B2','C3','D4','E5']` untuk `B2` dan `Z9`; tulis `low`, `mid`, `high` setiap langkah.
3. Tulis dua query: satu mencari SKU tunggal dan satu mengekspor hampir semua produk. Prediksi mana yang mungkin memakai index SKU, lalu sebutkan cara membuktikannya.
4. Harga berubah pukul 10.00. Jika TTL cache 5 menit dan tidak ada invalidasi, berapa lama harga lama **mungkin** terlihat? Apa keputusanmu jika harga di checkout harus selalu terbaru?

**Cek pemahaman:** kamu bisa menjelaskan FIFO vs LIFO, biaya `removeFirst`, prasyarat binary search, mengapa index tidak selalu dipakai, dan apa yang harus terjadi ketika cache berisi harga lama.
