# Minggu 4 — Menalar solusi dan menjaga konsistensi

**Target:** memecah masalah menjadi submasalah dan merancang perubahan data yang aman saat request bersamaan.

**Pelajaran rinci:** [DP, transaksi, dan rancangan pesanan](pelajaran/04-dp-dan-transaksi.md). Baca contoh A dan B sebelum mengerjakan latihan di bawah. Lanjutkan dengan [design pattern](pelajaran/05-design-pattern.md) setelahnya.

## Sesi 1 — Recursion dan dynamic programming dasar

Recursion memanggil fungsi untuk versi masalah yang lebih kecil. Harus ada *base case* dan setiap langkah harus mendekatinya. Dynamic programming (DP) berguna saat submasalah yang sama berulang dan hasilnya bisa disimpan.

Contoh: jumlah cara menaiki `n` anak tangga jika setiap langkah 1 atau 2. Definisikan `ways(n)` sebagai jumlah cara mencapai tangga `n`. `ways(0) = 1`, `ways(1) = 1`, dan `ways(n) = ways(n-1) + ways(n-2)` untuk `n ≥ 2`. Rekursi polos menghitung hal sama berulang; simpan hasil (*memoization*) atau isi tabel dari bawah (*tabulation*).

```text
ways(n):
    if n < 0: error
    previous2 = 1; previous1 = 1
    if n == 0 or n == 1: return 1
    for step from 2 through n:
        current = previous1 + previous2
        previous2 = previous1
        previous1 = current
    return previous1
```

Waktu `O(n)`, memori tambahan `O(1)`. Untuk `n` besar, nilai bisa melebihi rentang integer tetap; pilih tipe angka dan batas input yang sesuai.

**Latihan:** hitung `ways(0)` sampai `ways(5)` dengan tangan, lalu implementasikan versi memoization. Bandingkan hasilnya. Jelaskan apa yang disimpan sebagai *state*.

## Sesi 2 — Transaksi dan request bersamaan

Misal stok barang `1`. Dua pembeli membaca stok `1` bersamaan. Jika keduanya menulis `0` dan membuat pesanan, barang terjual dua kali. Membungkus operasi dalam transaksi saja belum tentu cukup: cara membaca dan menulis harus mencegah interleaving yang salah.

Salah satu bentuk perbaikan pada database relasional adalah update bersyarat dalam transaksi:

```sql
UPDATE products
SET stock = stock - 1
WHERE id = :product_id AND stock >= 1;
-- lanjutkan membuat pesanan hanya jika tepat satu baris berubah;
-- jika tidak, rollback dan laporkan stok habis.
```

Pada desain nyata, pastikan pengurangan stok dan pembuatan pesanan berada dalam **transaksi yang sama**, cek jumlah baris yang berubah, dan tangani retry atau kegagalan commit. Ini contoh satu produk dengan kuantitas satu, bukan rancangan lengkap untuk reservasi, pembayaran, atau banyak gudang.

**Latihan:** tulis urutan dua request A dan B pada pendekatan baca–ubah–tulis yang rusak. Lalu jelaskan hasil jika keduanya mencoba update bersyarat di atas dan transaksi pertama berhasil commit.

## Sesi 3 — Kerangka desain sistem kecil

Gunakan kasus “pesan satu barang”:

1. **Kebutuhan:** pengguna memilih barang; satu request berhasil membuat satu pesanan jika stok tersedia. Tentukan arti “berhasil” dan respons saat stok habis.
2. **Data dan kontrak:** `products(id, stock)`, `orders(id, product_id, status)`. Buat batas input dan status yang jelas.
3. **Alur sederhana:** client → aplikasi → database. Mulai dari satu database yang mengatur transaksi. Tambah komponen hanya bila masalah terukur memerlukannya.
4. **Kegagalan:** client timeout setelah commit lalu mengulang request bisa membuat pesanan kedua jika stok masih ada. Gunakan *idempotency key* yang disimpan unik bersama hasil operasi jika kontrak mengharuskan satu aksi pengguna menghasilkan satu pesanan.
5. **Bukti:** uji dua request bersamaan saat stok `1`, retry request dengan kunci sama, dan kegagalan sebelum commit. Catat hasil akhir stok serta jumlah pesanan.

```mermaid
flowchart LR
  C[Client] -->|POST order + key| A[App]
  A -->|transaksi: key, stok, pesanan| D[(Database)]
  D -->|hasil commit/rollback| A
  A -->|response| C
```

**Latihan:** tulis respons yang kamu inginkan untuk stok habis, key sama diulang, dan key sama dengan isi request berbeda. Jelaskan mengapa retry aman membutuhkan penyimpanan key dan pemeriksaan payload secara konsisten, bukan hanya header.

## Sesi 4 — Ujian praktik kecil

1. Kerjakan `ways(n)` tanpa melihat contoh, lalu uji `n = 0, 1, 2, 5`.
2. Gambar desain pemesanan satu barang. Sertakan data, satu transaksi, respons stok habis, dan jalur retry.
3. Jelaskan dua keputusan dengan batasan: mengapa memakai database relasional dulu; kondisi apa yang akan membuatmu mempertimbangkan cache atau queue nanti. Jangan menambahnya ke diagram tanpa kebutuhan.

### Periksa hasil

- `ways(0..5)` menghasilkan `1, 1, 2, 3, 5, 8`; kompleksitas versi iteratif `O(n)` waktu dan `O(1)` memori tambahan.
- Dua permintaan untuk satu stok tidak menghasilkan dua pesanan sukses; cek berdasarkan hasil update dan transaksi, bukan asumsi urutan request.
- Retry dengan key yang sama dan payload yang sama mengembalikan hasil operasi yang sama menurut kontrak yang kamu tetapkan; payload berbeda ditolak. Kunci perlu cakupan yang tepat (misalnya per pengguna) dan aturan kedaluwarsa yang jelas.
- Kamu bisa menyebutkan bagian yang belum diuji, seperti crash di antara operasi atau beban besar, tanpa mengklaim desain sudah siap produksi.

**Petunjuk jika macet:** untuk DP, tulis `ways(2)` dari dua keadaan sebelumnya; untuk transaksi, mulai dari keadaan akhir yang harus selalu benar: `stock >= 0` dan jumlah pesanan sukses tidak melebihi stok awal.

## Langkah berikutnya

Ulangi bagian yang belum memenuhi rubrik di [panduan](README.md). Jika fondasi sudah stabil, gunakan [studi kasus TinyURL](../System%20Design/studi-kasus/tinyurl-shortener.md) untuk berlatih kebutuhan, estimasi, desain sederhana, dan kegagalan. Angka dan pilihan desain pada studi kasus adalah asumsi latihan yang perlu diuji terhadap konteks nyata.
