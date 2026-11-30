# Pelajaran 3 — Hubungan data dan pekerjaan asinkron

**Kasus kelas:** setelah produk ditampilkan, toko perlu mengatur kategori dan mengirim email ketika pesanan dibuat. Dua masalah ini sama-sama tampak seperti “mengikuti urutan”, tetapi data dan kegagalannya berbeda. Lanjutkan dengan [latihan minggu 3](../minggu-3.md).

## 1. Tree: satu jalur induk untuk setiap kategori

Misal katalog memiliki kategori:

```text
Produk
├── Minuman
│   ├── Teh
│   └── Kopi
└── Makanan
    └── Roti
```

Tree cocok bila setiap kategori, kecuali akar, mempunyai tepat satu parent dan tidak ada siklus. **BFS** (*breadth-first search*) menelusuri per tingkat dengan queue: `Produk`, lalu `Minuman, Makanan`, lalu `Teh, Kopi, Roti`. **DFS preorder** menelusuri satu cabang dulu: `Produk, Minuman, Teh, Kopi, Makanan, Roti` bila anak dibaca kiri ke kanan. Keduanya mengunjungi `V` node sekali, jadi `O(V)` waktu. BFS membutuhkan memori sesuai lebar tingkat terpadat; DFS rekursif memakai call stack sesuai tinggi tree.

### Contoh A — Pelanggan melihat kategori tingkat atas

Jika UI ingin menampilkan kategori per tingkat, BFS sesuai: ambil node dari queue, tampilkan, lalu masukkan semua anak. Untuk tree di atas, setelah `Produk` diproses, queue berisi `[Minuman, Makanan]`; setelah `Minuman`, queue `[Makanan, Teh, Kopi]`. Langkah ini menjelaskan mengapa BFS menghasilkan urutan per tingkat.

```text
bfs(start):
    queue = [start]
    visited = {start}
    while queue is not empty:
        node = dequeue(queue)
        visit(node)
        for neighbor in node.children:
            if neighbor not in visited:
                add neighbor to visited
                enqueue(queue, neighbor)
```

`visited` diisi **saat enqueue**, sehingga dua parent tidak memasukkan node yang sama dua kali. Pada tree murni ia tidak wajib jika struktur dijamin benar; pada graph ia penting. Anggap `dequeue` memakai queue yang operasinya `O(1)`, seperti yang dibahas pada [pelajaran 2](02-urutan-dan-akses.md).

### Contoh B — Produk yang sama masuk beberapa kategori

Kopi sekarang berada di `Minuman` **dan** `Promo`. Jika kita menyalin node Kopi di dua cabang, perubahan nama satu salinan bisa tertinggal. Jika satu node Kopi mempunyai dua parent, struktur itu bukan lagi tree biasa; modelkan sebagai graph atau relasi many-to-many di database. Traversal graph perlu `visited` agar node Kopi tidak dihitung dua kali, dan untuk menghindari loop bila ada relasi yang keliru.

**Apa yang berubah?** Kebutuhan berbagi node. Tree memudahkan hierarki satu parent; graph memodelkan hubungan banyak-ke-banyak tetapi butuh aturan identitas node dan penanganan siklus. Jangan memaksakan satu struktur untuk dua bentuk data yang berbeda.

## 2. Graph untuk dependensi pekerjaan

Sekarang admin mengimpor katalog. Pekerjaan `validasi SKU` dan `ambil foto` boleh berjalan lebih dulu; `publikasi produk` harus menunggu keduanya.

```text
validasi SKU ──→ publikasi produk
ambil foto   ──→ publikasi produk
```

Panah `A → B` berarti A harus selesai sebelum B. Graph ini punya dua urutan sah: `validasi SKU, ambil foto, publikasi` atau `ambil foto, validasi SKU, publikasi`. BFS biasa tidak otomatis menghasilkan urutan dependensi yang sah dalam semua graph; gunakan *topological sort* untuk itu. Sebuah implementasi dapat menghitung jumlah prasyarat (*in-degree*) tiap pekerjaan, menjalankan yang berjumlah nol, lalu menurunkan hitungan penerusnya.

### Contoh A — Dependensi tanpa siklus

`publikasi` punya in-degree 2. Dua pekerjaan lain punya 0, jadi keduanya dapat dimulai. Setelah `validasi`, in-degree publikasi menjadi 1; setelah `ambil foto`, menjadi 0. Baru saat itu publikasi boleh berjalan.

### Contoh B — Kasus sama, aturan baru menciptakan siklus

Seseorang menambahkan “validasi SKU menunggu publikasi produk”. Kini ada `validasi → publikasi → validasi`. Tidak ada pekerjaan pertama yang bisa menyelesaikan keduanya. Jika topological sort tidak dapat mengeluarkan seluruh node, laporkan siklus sebagai kesalahan konfigurasi, bukan terus menunggu. Menambah worker tidak memperbaiki dependensi yang mustahil.

**Biaya:** adjacency list memakai `O(V + E)` ruang; topological sort berbasis in-degree berjalan `O(V + E)` waktu. `V` adalah pekerjaan, `E` adalah relasi prasyarat. Angka ini tidak memberi tahu lama *eksekusi* tiap pekerjaan; ia hanya biaya menghitung urutannya.

## 3. Kirim email: request sinkron atau pekerjaan asinkron?

Setelah pesanan berhasil disimpan, toko mengirim email konfirmasi. Email adalah efek samping; pesanan tetap harus tercatat meski penyedia email lambat.

### Contoh A — Kirim dalam request yang sama

```text
terima request → simpan pesanan → panggil penyedia email → balas client
```

Alur ini mudah ditelusuri. Tetapi jika penyedia email membutuhkan 8 detik, client menunggu 8 detik. Jika panggilan timeout setelah email sebenarnya terkirim, server tidak tahu pasti apakah aman mengirim ulang. Menggagalkan pesanan karena email gagal dapat bertentangan dengan aturan bisnis bahwa pesanan sudah sah setelah disimpan.

### Contoh B — Kasus sama, email melalui queue

```mermaid
sequenceDiagram
  participant C as Client
  participant A as Aplikasi
  participant D as Database
  participant Q as Queue
  participant W as Worker
  C->>A: Buat pesanan
  A->>D: Simpan pesanan
  A->>Q: Kirim email untuk order 42
  A-->>C: Pesanan diterima
  Q->>W: Job order 42
  W->>W: Kirim email dan ack
```

Client tidak perlu menunggu email, tetapi ada biaya baru: queue dan worker harus dipantau. Jika worker mati **sebelum** email dikirim, job perlu dicoba lagi. Jika worker mati **setelah** email dikirim tetapi **sebelum ack**, queue dapat mengirim job lagi; email bisa menjadi ganda. Simpan identitas job dan status pengiriman, atau gunakan kemampuan deduplikasi penyedia bila tersedia. Deduplikasi lokal tetap perlu dipikirkan bersama titik crash dan sifat API penyedia; jangan menjanjikan “sekali tepat” tanpa bukti end-to-end.

Ada celah lain: database berhasil menyimpan pesanan, tetapi enqueue gagal. Maka pesanan ada tanpa job email. Untuk kebutuhan yang menuntut pemulihan, *transactional outbox* menyimpan intent pengiriman di transaksi database yang sama dengan pesanan, lalu proses terpisah mengirimnya ke queue. Ini menambah tabel dan proses pemindah, jadi layak bila kehilangan email tidak bisa diterima.

| Pilihan | Kapan masuk akal | Trade-off |
| --- | --- | --- |
| Sinkron | Volume kecil, latensi penyedia dapat diterima, dan respons memang harus menunggu hasil efek samping | Request lambat; timeout dan hasil tak pasti tetap perlu ditangani |
| Queue sederhana | Pesanan boleh selesai sebelum email, dan retry dapat ditoleransi | Operasional worker/queue, duplikasi, celah simpan–enqueue |
| Queue + outbox | Intent pengiriman harus dapat dipulihkan bersama commit pesanan | Lebih banyak state, proses, dan observability |

**Apa yang berubah?** Persyaratan respons: email tidak lagi harus selesai sebelum client mendapat jawaban. Kita memilih queue untuk memisahkan latensi, lalu harus menerima dan mengelola mode kegagalannya.

## Coba sendiri

1. Tulis isi queue BFS setelah memproses `Produk`, lalu `Minuman`. Bagaimana hasilnya berubah jika `Makanan` dipasang sebelum `Minuman`?
2. Untuk graph impor, tambahkan `buat thumbnail → publikasi`. Hitung in-degree setiap node. Pekerjaan mana yang boleh dimulai bersamaan?
3. Gambar empat titik crash: sebelum simpan pesanan, setelah simpan sebelum enqueue, setelah email sebelum ack, setelah ack. Tulis keadaan akhir masing-masing.
4. Pilih sinkron, queue, atau outbox untuk toko yang mengirim 20 email per hari dan boleh mengirim ulang email secara manual. Ulangi untuk sistem yang wajib punya jejak pemulihan setiap email. Jelaskan perubahan pilihanmu.

**Cek pemahaman:** kamu dapat membedakan traversal dari urutan dependensi, mendeteksi siklus, serta menyebutkan satu cara job hilang dan satu cara job terduplikasi.
