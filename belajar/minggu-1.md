# Minggu 1 — Data di memori dan satu request

**Target:** memahami biaya operasi dasar dan mengetahui ke mana data pergi saat aplikasi menerima request.

**Pelajaran rinci:** [Data, Big-O, dan perjalanan satu request](pelajaran/01-data-dan-request.md). Baca contoh A dan B sebelum mengerjakan latihan di bawah.

## Sesi 1 — Big-O dan array

Big-O menggambarkan pertumbuhan biaya ketika ukuran input `n` membesar. `O(1)` berarti jumlah kerja tidak bertambah bersama `n`; `O(n)` berarti kerja kira-kira sebanding dengan `n`. Ini **bukan** durasi dalam milidetik. Sebutkan juga memori tambahan (*auxiliary space*), terpisah dari input.

```text
contains(items, target):
    for item in items:
        if item == target: return true
    return false
```

Pada kasus terburuk, `contains` memeriksa semua `n` elemen: waktu `O(n)`, memori tambahan `O(1)`. Jika elemen pertama cocok, hanya satu pemeriksaan; Big-O terburuk tidak menjanjikan bahwa setiap panggilan mengambil waktu sama.

Array menyimpan elemen berurutan sehingga akses lewat indeks biasanya `O(1)`. Menyisipkan di depan array dinamis perlu menggeser elemen: `O(n)`. `append` biasanya `O(1)` **amortized**, tetapi satu operasi dapat menjadi `O(n)` saat kapasitas bertambah dan isi disalin.

**Latihan:** tulis fungsi yang mengembalikan indeks nilai pertama yang cocok, atau `-1` jika tidak ada. Uji `[]`, satu elemen, duplikat, dan nilai yang tidak ditemukan. Jelaskan biaya waktu dan memori.

## Sesi 2 — Hash map dan set

Hash map menghubungkan kunci ke nilai; set menyimpan keanggotaan kunci. *Hash function* memilih lokasi awal. Tabrakan kunci (*collision*) harus ditangani, dan tabel sesekali diperbesar. Lookup/insert rata-rata yang diharapkan adalah `O(1)` untuk implementasi umum, tetapi bukan jaminan mutlak pada input buruk. Menyimpan `n` kunci memerlukan `O(n)` memori.

Contoh mencari duplikat pertama saat membaca dari kiri:

```text
firstDuplicate(items):
    seen = empty set
    for item in items:
        if item in seen: return item
        add item to seen
    return none
```

Untuk `[4, 2, 4, 2]` hasilnya `4`. Algoritma ini `O(n)` waktu yang diharapkan dan `O(n)` memori tambahan. Dua loop bersarang tanpa set akan memakai `O(1)` memori tambahan tetapi `O(n²)` waktu terburuk. Catat apakah definisi “duplikat pertama” berarti elemen kedua yang pertama ditemukan; definisi lain dapat menghasilkan jawaban berbeda.

**Latihan:** buat `frequency(items)` yang menghitung berapa kali tiap nilai muncul. Uji `[]`, `["a"]`, dan `["a", "b", "a"]`. Jelaskan mengapa `frequency` perlu ruang tambahan.

## Sesi 3 — Dari browser ke database

Untuk aplikasi web sederhana, urutan mentalnya:

```mermaid
flowchart LR
  C[Client] -->|HTTP request| A[Server aplikasi]
  A -->|Query| D[(Database)]
  D -->|Rows| A
  A -->|HTTP response| C
```

DNS membantu client menemukan alamat server. Koneksi dan protokol membawa request; server memvalidasi input, menjalankan logika, dan mungkin meminta data ke database. Response memuat status (misalnya `200`, `404`, `500`) dan body. Kegagalan dapat terjadi pada jaringan, server, atau database; status `500` saja tidak menunjukkan penyebabnya.

**Latihan:** untuk `GET /products/42`, tulis urutan tindakan dan hasil ketika produk ada, tidak ada, serta database gagal. Bedakan “produk tidak ditemukan” dari “query tidak bisa dijalankan”.

## Sesi 4 — Praktik gabungan

Buat fungsi `hasDuplicateProductId(ids)` dengan set. Gambarkan alur `GET /products/42`. Di samping setiap langkah tulis data yang masuk/keluar dan satu kemungkinan gagal. Tidak perlu memasang database atau server minggu ini.

### Periksa hasil

- `hasDuplicateProductId([])` dan `[42]` bernilai `false`; `[42, 7, 42]` bernilai `true`.
- Fungsi tidak mengubah input; sebutkan waktu yang diharapkan `O(n)` dan memori `O(n)`.
- Diagram memiliki client, server, database, dan arah response. Produk tak ada menghasilkan `404` menurut kontrak contoh; database gagal menghasilkan kesalahan server (misalnya `500`), bukan `404`.
- Kamu bisa menjelaskan mengapa set mempercepat pemeriksaan dibanding dua loop, dengan biaya memori tambahan.

**Petunjuk jika macet:** tulis isi `seen` setelah tiap elemen; untuk request, mulai dari pertanyaan “siapa mengetahui bahwa produk 42 ada?”
