# 19 — Greedy: memilih yang tampak terbaik sekarang

Algoritma greedy mengambil pilihan lokal dan tidak kembali mengubahnya. Ia cepat ketika ada **alasan pembuktian** bahwa pilihan lokal dapat menjadi bagian solusi optimal. Contoh yang berhasil pada satu input belum membuktikan algoritma benar untuk semua input.

## Contoh A — Beri kembalian dengan pecahan 1, 5, 10

Untuk kembalian 18, pilih 10, lalu 5, lalu 1+1+1: lima keping. Dengan pecahan ini, memilih nilai terbesar yang tidak melebihi sisa memberi jawaban minimum. Alasannya dapat dilihat lewat pertukaran: lima keping 1 bisa diganti satu keping 5, dan dua keping 5 bisa diganti satu keping 10 tanpa mengubah nilai, sambil mengurangi jumlah keping. Solusi minimum tidak perlu memuat lima keping 1 atau dua keping 5. Tetapi jangan menggeneralisasi dari satu contoh saja; sifat sistem pecahan menentukan apakah greedy selalu benar.

## Contoh B — Kasus sama, pecahan diubah menjadi 1, 3, 4

Untuk kembalian 6, greedy memilih 4+1+1: tiga keping. Pilihan optimal adalah 3+3: dua keping. Perubahan kecil pada aturan menghapus jaminan greedy. Untuk pecahan umum, dynamic programming dapat menghitung minimum: `best[0]=0`, `best[x]=1+min(best[x-coin])` untuk coin yang valid; waktu `O(amount × jumlahPecahan)` dan ruang `O(amount)`.

**Perbedaan:** algoritmanya sama, himpunan pecahan berubah. Greedy cocok bila sifat masalah mendukung keputusan lokal; bila tidak, pakai pencarian/DP atau bukti lain. Dalam desain software, “ambil opsi tercepat saat ini” juga perlu diuji terhadap tujuan keseluruhan.

**Latihan:** untuk pecahan `1,3,4`, bandingkan greedy dan solusi terbaik pada 8. **Cek:** greedy `4+4` dan optimal juga dua keping. Satu hasil yang cocok tidak membatalkan contoh kegagalan pada 6.
