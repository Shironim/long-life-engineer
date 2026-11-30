# Pelajaran 1 — Data, Big-O, dan perjalanan satu request

**Kasus kelas:** pelanggan mencari produk berdasarkan SKU (`"KOPI-250"`) di toko online. Kita mulai dari satu daftar produk di memori, lalu mengubah kebutuhan sedikit demi sedikit. Ikuti [latihan minggu 1](../minggu-1.md) setelah pelajaran ini.

## 1. Mengapa perlu menghitung biaya?

Komputer mengerjakan operasi satu per satu. Saat data bertambah dari 10 menjadi 1 juta produk, pertanyaan pentingnya bukan “apakah kode ini terlihat singkat?”, melainkan “berapa banyak elemen yang harus diperiksa?” `n` berarti jumlah produk. `O(n)` menyatakan jumlah kerja tumbuh sebanding dengan `n`; `O(1)` menyatakan jumlah kerja yang diharapkan tidak tumbuh bersama `n`. Big-O tidak menyatakan waktu persis: akses disk, jaringan, konstanta implementasi, dan bentuk input tetap berpengaruh.

### Contoh A — Satu pencarian pada daftar kecil

```text
products = [
  {sku: "TEH-100", name: "Teh"},
  {sku: "KOPI-250", name: "Kopi"},
  {sku: "GULA-1K", name: "Gula"}
]

findBySku(products, wanted):
    for product in products:
        if product.sku == wanted:
            return product
    return none
```

Untuk `wanted = "KOPI-250"`, pemeriksaan pertama gagal (`TEH-100`), kedua cocok, lalu fungsi berhenti. Untuk SKU yang tidak ada, ketiga produk diperiksa. Dengan `n` produk, waktu terburuk `O(n)` dan memori tambahan `O(1)`: fungsi hanya menyimpan variabel loop dan target. Untuk daftar kecil dan satu pencarian, ini sederhana dan cukup.

**Prediksi sebelum membaca B:** bagaimana jika halaman menerima 10.000 permintaan pencarian SKU selama hidup proses, tetapi daftar produk hanya berubah sekali per hari?

### Contoh B — Kasus sama, pencarian berulang

Bangun hash map sekali, dengan SKU sebagai kunci:

```text
bySku = empty map
for product in products:
    bySku[product.sku] = product

findBySku(wanted):
    return bySku.get(wanted)  // none bila tidak ada
```

Membangun map memerlukan `O(n)` waktu dan `O(n)` memori tambahan. Setelah itu, setiap lookup rata-rata yang diharapkan `O(1)` pada implementasi hash map umum. Dengan `q` pencarian, scan berulang kira-kira `O(q × n)` kerja; map kira-kira `O(n + q)` kerja yang diharapkan. Ini bukan kemenangan gratis: map memakai RAM, harus diperbarui saat SKU berubah, dan tabrakan hash dapat memperburuk lookup. Jika `q = 1`, biaya membangun map sering tidak layak. Jika SKU tidak unik, `bySku[sku] = product` diam-diam menimpa produk lama; perbaiki kontrak data atau simpan daftar per SKU.

*Collision* berarti dua kunci berbeda diarahkan ke lokasi awal yang sama oleh fungsi hash. Implementasi map harus tetap membandingkan kunci dan menaruhnya dengan cara yang dapat ditemukan lagi; collision tidak berarti dua SKU menjadi sama. Ia menambah kerja lookup, sehingga `O(1)` di sini adalah perilaku rata-rata yang diharapkan, bukan jaminan untuk semua input.

**Apa yang berubah?** Data sama, tetapi frekuensi operasi berubah. Pilihan struktur data mengikuti *pola penggunaan*, bukan ukuran data saja. Jangan menyimpulkan bahwa hash map lokal otomatis cocok untuk database: database memiliki disk, cache halaman, transaksi, dan planner query.

## 2. Dari array ke set: memeriksa SKU ganda

Masalah berikutnya: sebelum menyimpan katalog, kita harus menolak SKU ganda.

### Contoh A — Bandingkan dengan semua produk sebelumnya

```text
for i from 0 to n - 1:
    for j from 0 to i - 1:
        if products[i].sku == products[j].sku:
            return true
return false
```

Pada `TEH, KOPI, TEH`, saat `i = 2`, `j = 0` cocok. Pada katalog tanpa duplikat, jumlah perbandingan ialah `0 + 1 + ... + (n-1) = n(n-1)/2`, sehingga waktu `O(n²)`. Memori tambahan `O(1)`. Untuk tiga item tanpa duplikat, tepat `0 + 1 + 2 = 3` perbandingan; rumus memberi `3 × 2 / 2 = 3`. Perhitungan kecil ini membantu memeriksa bahwa kita memahami loop, bukan hanya menghafal simbol `O(n²)`.

### Contoh B — Katalog sama, gunakan set

```text
seen = empty set
for product in products:
    if product.sku in seen:
        return true
    add product.sku to seen
return false
```

Pada `TEH, KOPI, TEH`: mula-mula `seen = {}`, setelah dua produk `seen = {TEH, KOPI}`, lalu `TEH` ditemukan dan fungsi berhenti. Waktu rata-rata yang diharapkan `O(n)`, memori tambahan sampai `O(n)`. Kita menukar RAM untuk mengurangi perbandingan. Jika katalog tidak boleh menyimpan SKU ganda dalam jangka panjang, pemeriksaan di aplikasi saja tidak cukup ketika dua request datang bersamaan; database juga perlu batas unik pada `sku`.

**Perbedaan inti:** A cocok ketika RAM sangat terbatas dan input kecil; B cocok ketika katalog lebih besar dan memori tersedia. Keduanya harus memutuskan perlakuan untuk huruf besar/kecil (`"kopi"` vs `"KOPI"`) sebelum membandingkan.

## 3. SKU yang sama kini diakses lewat HTTP

Bayangkan `GET /products/KOPI-250`. Client tidak mengakses array atau database secara langsung. Ia meminta server; server memvalidasi SKU, mencari data, lalu membalas.

```mermaid
sequenceDiagram
  participant C as Client
  participant A as Aplikasi
  participant D as Database
  C->>A: GET /products/KOPI-250
  A->>D: SELECT ... WHERE sku = ?
  D-->>A: satu baris / tidak ada / error
  A-->>C: 200 / 404 / error server
```

DNS dipakai untuk menemukan alamat tujuan ketika nama host perlu diresolusi; koneksi dan HTTP membawa request. Dalam aplikasi nyata ada lapisan lain, tetapi diagram ini cukup untuk mengenali siapa memiliki data dan di mana kegagalan dapat terjadi.

### Contoh A — Produk memang tidak ada

Query berjalan dengan baik dan mengembalikan nol baris. Server mengubahnya menjadi `404` menurut kontrak contoh. Ini **hasil bisnis yang sah**, bukan kerusakan database.

### Contoh B — SKU sama, database tidak merespons

Query tidak menghasilkan keputusan “ada atau tidak ada”. Server mencatat kesalahan teknis dan mengirim respons kegagalan yang sesuai kontrak, misalnya `503` untuk ketergantungan sementara tidak tersedia. Mengirim `404` di sini menyesatkan: pelanggan akan percaya produk tidak ada. Retry bisa membantu untuk kegagalan sementara, tetapi harus dibatasi agar tidak menambah beban pada database yang sudah bermasalah.

**Apa yang berubah?** Input request tidak berubah; kondisi dependensi berubah. Karena itu keputusan `404` tidak boleh berasal dari `catch` atas semua error. Ini contoh awal pemisahan *hasil kosong* dari *kegagalan operasi*.

## Coba sendiri

1. Ubah `findBySku` agar mengembalikan `none` untuk daftar kosong. Jelaskan biaya jika ada 100 produk dan 1 pencarian, lalu 100 produk dan 10.000 pencarian.
2. Untuk `['A', 'B', 'C', 'B']`, tulis isi `seen` sebelum setiap pemeriksaan. Apa yang terjadi jika set diisi **setelah** memeriksa dibanding sebelum?
3. Gambar ulang alur HTTP ketika produk tidak ada dan ketika database gagal. Tulis bukti apa yang perlu dilihat di log untuk membedakan keduanya.

**Cek pemahaman:** kamu bisa menjelaskan kapan scan lebih sederhana, kapan map/set bermanfaat, biaya memori tambahannya, serta mengapa `404` tidak mewakili kegagalan database. Jika belum, telusuri input tiga elemen dengan tangan sebelum lanjut.
