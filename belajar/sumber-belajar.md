# Peta sumber belajar

Daftar ini mendampingi [jalur empat minggu](README.md). Kamu cukup memilih **satu sumber utama per topik**. Baca bagian yang sedang dipraktikkan, tutup sumbernya, lalu kerjakan latihan dalam materi. Buku berbayar bersifat opsional; tautan situs dan kursus di bawah menyediakan alternatif gratis.

| Saat belajar | Buka bagian ini | Apa yang perlu kamu hasilkan |
| --- | --- | --- |
| [Minggu 1](minggu-1.md): Big-O, array, hash | Pilih [*A Common-Sense Guide to Data Structures and Algorithms*, edisi 2](https://pragprog.com/titles/jwdsal2/) **atau** [*Grokking Algorithms*, edisi 2](https://www.manning.com/books/grokking-algorithms-second-edition) untuk intuisi. Coba visualisasi [VisuAlgo](https://visualgo.net/en) saat menelusuri operasi. | Jelaskan biaya lookup dan duplikat; implementasikan fungsi minggu 1 tanpa menyalin kode. |
| [Minggu 1](minggu-1.md): satu request | Baca bagian latensi, TCP, dan HTTP pada [*High Performance Browser Networking*](https://hpbn.co/). | Gambar perjalanan request dan bedakan respons data tidak ada dari kegagalan database. |
| [Minggu 2](minggu-2.md): stack, queue, binary search | Lanjutkan buku DSA pilihanmu. Jika ingin latihan yang lebih ketat, pilih modul terkait di [Princeton Algorithms, Part I](https://www.coursera.org/learn/algorithms-part1). | Implementasikan queue dan telusuri binary search dengan tangan. |
| [Minggu 2](minggu-2.md): index dan cache | Baca bagian terkait pada [System Design Primer](https://github.com/donnemartin/system-design-primer), lalu bandingkan dengan [materi database lokal](../System%20Design/panduan-belajar/fase-2-database-tier.md). | Tulis kapan index/cache membantu, biaya tambahannya, dan bukti yang perlu diukur. |
| [Minggu 3](minggu-3.md): tree dan graph | Gunakan [VisuAlgo](https://visualgo.net/en) untuk BFS/DFS. Untuk pendalaman formal, lanjutkan [Princeton Algorithms, Part II](https://www.coursera.org/learn/algorithms-part2). | Telusuri traversal dan deteksi siklus pada contoh dependensi. |
| [Minggu 3](minggu-3.md): worker dan kegagalan | Baca bagian yang relevan di [*Understanding Distributed Systems*](https://understandingdistributed.systems/) atau [System Design Primer](https://github.com/donnemartin/system-design-primer). | Gambar titik retry, duplikasi, dan pekerjaan yang bisa hilang. |
| [Minggu 4](minggu-4.md): transaksi dan retry | Setelah contoh dasar dipahami, gunakan [*Designing Data-Intensive Applications*, edisi 2](https://www.oreilly.com/library/view/designing-data-intensive-applications/9781098119058/) sebagai pendalaman storage, transaksi, dan replikasi. Cari **judul topik**, karena nomor bab dapat berubah antar edisi. | Jelaskan interleaving dua pembeli dan invariant stok. |

## Desain kode, setelah fondasi empat minggu

- [Refactoring.Guru: Design Patterns](https://refactoring.guru/design-patterns) memberi katalog web dan contoh. Mulai dari Strategy, Adapter, lalu State ketika ada masalah nyata di kodemu. Katalog web dapat dibaca; ebook mereka merupakan produk terpisah.
- [*Head First Design Patterns*, edisi 2](https://www.oreilly.com/library/view/head-first-design/9781492077992/) cocok jika ingin belajar pola lewat contoh dan latihan yang lebih panjang. Buku ini menggunakan pendekatan berorientasi objek; terjemahkan idenya ke bahasa dan gaya kode yang kamu pakai.
- [*A Philosophy of Software Design*, edisi 2](https://web.stanford.edu/~ouster/cgi-bin/book.php) membahas pengelolaan kompleksitas dan batas modul. Gunakan saat meninjau kode yang sudah kamu tulis, bukan sebagai alasan menambah abstraksi sebelum ada masalah yang jelas.

## Catatan akurasi sumber

- [*High Performance Browser Networking*](https://hpbn.co/) mencantumkan HTTP/1.1 dan HTTP/2 dalam cakupan bukunya; **HTTP/3 tidak tercakup di daftar isinya**. Bagian protokolnya tetap berguna untuk fondasi, tetapi beberapa contoh angka dan praktik jaringan mencerminkan masa penulisannya. Untuk HTTP/3, gunakan rujukan yang lebih baru ketika topik itu benar-benar dibutuhkan.
- [Princeton Algorithms, Part I](https://www.coursera.org/learn/algorithms-part1) menyatakan fitur kursus tersedia gratis dan tidak memberi sertifikat; tugas pemrograman dikumpulkan dalam **Java**. Ia kursus yang lebih intensif, sehingga tidak perlu dikejar bersamaan dengan seluruh latihan empat minggu.
- [VisuAlgo](https://visualgo.net/en) dibuat untuk pembelajaran di National University of Singapore dan menyediakan antarmuka bahasa Indonesia. Visualisasinya membantu melihat langkah algoritma, tetapi pemahaman tetap diuji lewat implementasi sendiri.
- Edisi kedua [*Designing Data-Intensive Applications*](https://www.oreilly.com/library/view/designing-data-intensive-applications/9781098119058/) ditulis **Martin Kleppmann dan Chris Riccomini**. Bacaan ini lebih tepat sebagai pendalaman setelah kamu bisa mengikuti satu request, query, dan transaksi sederhana.
