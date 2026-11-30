# Jalur awal: DSA + System Design

Jika ingin memperlambat tempo DSA dan membaca satu topik setiap kali, gunakan [DSA per materi](../DSA/README.md). Jalur di halaman ini menunjukkan hubungan DSA dengan System Design melalui kasus toko online.

## Hasil yang dituju

Setelah empat minggu, kamu bisa memilih struktur data sederhana untuk suatu masalah, menjelaskan biaya waktu dan memorinya, mengikuti alur satu request sampai database, lalu menggambar desain aplikasi kecil beserta satu skenario kegagalannya. Empat minggu adalah **fondasi**, bukan ukuran bahwa semua DSA atau System Design sudah dikuasai.

## Cara memakai materi

- Pilih **satu bahasa pemrograman** yang sudah paling nyaman. Contoh di materi memakai pseudocode; terjemahkan ke bahasamu. Untuk lab SQL, gunakan PostgreSQL lokal jika tersedia. Jangan mengubah database produksi.
- Empat sesi per minggu adalah **urutan**, bukan tenggat. Materi rinci dapat memerlukan lebih dari satu duduk per sesi; lanjutkan setelah bisa menjelaskan contoh dan menyelesaikan latihan, bukan karena waktu habis. Sesi 1–2 berisi DSA, sesi 3 System Design, sesi 4 latihan gabungan.
- Untuk tiap topik: baca contoh, tutup materi, jelaskan ulang, kerjakan latihan, lalu cek perilaku pada kasus normal, kosong, dan batas. Simpan jawaban di catatan sendiri. Gunakan timer hanya untuk mengamati progres, bukan syarat kelulusan.
- Jika macet sekitar 20 menit, lihat **petunjuk** yang tersedia, lalu ulangi sendiri dari awal. Ulang soal sejenis beberapa hari kemudian.
- Gunakan [peta sumber belajar](sumber-belajar.md) untuk memilih **satu** bacaan atau visualisasi yang cocok dengan topik minggu itu. Latihan tetap menjadi bukti pemahaman.

| Minggu | Materi | Hasil praktik |
| --- | --- | --- |
| [1](minggu-1.md) | Big-O, array, hash map; satu request dan penyimpanan | Pencarian duplikat + diagram request |
| [2](minggu-2.md) | Stack, queue, binary search; index dan cache | Antrian pekerjaan + keputusan index/cache |
| [3](minggu-3.md) | Tree, graph, BFS/DFS; async jobs dan kegagalan | Urutan dependensi + desain worker |
| [4](minggu-4.md) | Recursion, DP dasar; transaksi dan desain utuh | Soal DP + rancangan pemesanan stok |

## Penjelasan seperti di kelas

Materi mingguan di atas adalah peta dan latihan. Pelajaran di bawah membedah **satu kasus toko online** dari berbagai sudut. Tiap bab mempunyai contoh A, perubahan kondisi pada contoh B, lalu alasan mengapa solusi perlu dipertahankan atau diganti. Coba prediksi hasil contoh B sebelum membaca penjelasannya.

1. [Data, Big-O, dan alur request](pelajaran/01-data-dan-request.md) — pendalaman minggu 1.
2. [Urutan kerja, pencarian, index, dan cache](pelajaran/02-urutan-dan-akses.md) — pendalaman minggu 2.
3. [Tree, graph, dan pekerjaan asinkron](pelajaran/03-relasi-dan-async.md) — pendalaman minggu 3.
4. [DP, transaksi, dan rancangan pesanan](pelajaran/04-dp-dan-transaksi.md) — pendalaman minggu 4.
5. [Desain kode dan design pattern](pelajaran/05-design-pattern.md) — latihan sesudah fondasi minggu 4.

## Ukur pemahaman dengan bukti

Gunakan rubrik ini **per topik**, bukan untuk menilai dirimu secara umum.

| Tingkat | Bukti yang bisa kamu hasilkan |
| --- | --- |
| Mengerti | Menjelaskan konsep dan satu contoh dengan kata sendiri tanpa melihat catatan. |
| Paham | Menyelesaikan latihan baru yang serupa dan menguji kasus batasnya; untuk System Design, menggambar alur dan menjelaskan alasan setiap komponen. |
| Terampil | Membandingkan dua pendekatan pada batasan yang berbeda, memperkirakan biayanya, dan menjelaskan cara mendeteksi serta memperbaiki kegagalan yang masuk akal. |

**Syarat lanjut minggu:** hasilkan artefak sesi praktik; cek sendiri dengan bagian “Periksa hasil” di tiap berkas. Jika belum bisa, ulangi bagian yang belum kuat. Kecepatan mengerjakan soal dan jumlah komponen pada diagram bukan bukti tunggal.

## Setelah empat minggu

1. Perkuat DSA: two pointers, sliding window, heap, sorting, backtracking, greedy, lalu graph dan DP yang lebih sulit. Pelajari satu pola, kerjakan 2–3 variasi, dan ulangi soal tanpa catatan seminggu kemudian.
2. Perdalam System Design lewat [fase fundamen](../System%20Design/panduan-belajar/fase-1-fundamen.md), [database](../System%20Design/panduan-belajar/fase-2-database-tier.md), dan [kerangka desain](../System%20Design/panduan-belajar/fase-3-framework.md). Ambil satu konsep saat masalah kasusmu membutuhkannya.
3. Untuk design pattern, gunakan [pelajaran desain kode](pelajaran/05-design-pattern.md). Mulai dari masalah perubahan aturan, batas API luar, dan transisi status; pilih pattern setelah melihat masalah yang diselesaikannya.

Diskusi di `note.md` memuat target lanjut seperti LSM-tree, sharding, CAP/PACELC, distributed lock, dan soal medium dengan batas waktu. Semua itu layak dipelajari **setelah** alur request, database, dan algoritma dasar terasa kokoh.
