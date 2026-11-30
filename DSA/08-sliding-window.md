# 08 — Sliding window

*Sliding window* menjaga rentang berurutan `[left..right]`. Cocok untuk pertanyaan tentang **subarray/substring kontigu**, bukan pilihan elemen sembarang. Saat `right` maju, kita menambah elemen; saat syarat rusak atau ingin mencari jendela minimal, `left` maju dan elemen lama dikeluarkan.

## Contoh A — Penjualan tertinggi selama tiga hari berurutan

Penjualan harian `[4,2,7,1,5]`. Jendela panjang 3 pertama `4+2+7=13`. Geser satu hari: kurangi 4, tambah 1 → `10`. Geser lagi: kurangi 2, tambah 5 → `13`. Jawaban 13. Setiap elemen masuk dan keluar paling sekali, jadi `O(n)` waktu dan `O(1)` ruang tambahan. Menghitung ulang tiga elemen per jendela berbiaya `O(nk)` untuk panjang `k`.

## Contoh B — Kasus sama, cari rentang terpendek dengan total ≥ 9

Panjang jendela tidak tetap. Pada `[4,2,7,1,5]`, perluas sampai `4+2+7=13`, lalu kecilkan dari kiri: keluarkan 4 → `9`, sehingga jendela `[2,7]` panjang 2. Tidak ada satu hari bernilai ≥9, jadi 2 adalah minimum. Untuk **angka nonnegatif**, ketika jumlah terlalu kecil, memperbesar `right` tidak menurunkan jumlah; ketika cukup, mengecilkan `left` dapat mencari solusi lebih pendek. Tiap pointer maju maksimal `n`: `O(n)`.

**Batas penting:** jika ada nilai negatif, logika ini bisa gagal. Pada `[1,-1,5]` dengan target 5, jumlah jendela penuh adalah 5. Aturan “kecilkan selama jumlah masih ≥5” membuang `1`, sehingga jumlah menjadi 4 dan berhenti; ia tidak pernah membuang `-1` untuk menemukan jendela `[5]` sepanjang 1. Solusi umum untuk angka negatif dapat memerlukan prefix sum dan struktur lain. Tentukan juga apakah jendela kosong diizinkan.

**Latihan:** untuk `[2,1,3,2]`, hitung jumlah semua jendela panjang 2. **Cek:** `3,4,5`; maksimum 5. Jelaskan elemen mana yang keluar dan masuk di setiap geser.
