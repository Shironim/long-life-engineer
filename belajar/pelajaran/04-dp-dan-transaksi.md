# Pelajaran 4 — Mengingat submasalah dan menjaga stok

**Kasus kelas:** toko menjual kopi per unit. Kita menghitung cara mengemas `n` unit, lalu menangani dua pelanggan yang memesan unit terakhir secara bersamaan. Tujuannya belajar dua jenis penalaran: **algoritma dalam satu proses** dan **invariant data saat ada konkurensi**. Kerjakan [latihan minggu 4](../minggu-4.md) sesudahnya.

## 1. Recursion dan dynamic programming lewat kemasan

Misal pesanan `n` unit dapat disusun dari kemasan berisi 1 atau 2 unit. **Urutan kemasan dihitung berbeda**: untuk 3 unit, `1+2` dan `2+1` adalah dua susunan. Definisikan `ways(n)` sebagai jumlah susunan untuk tepat `n` unit.

Untuk `n = 0`, ada satu cara: tidak mengambil kemasan. Untuk `n = 1`, hanya `[1]`. Untuk `n ≥ 2`, susunan terakhir berakhir dengan kemasan 1 atau 2. Jika terakhir 1, bagian depan berjumlah `n-1`; jika terakhir 2, bagian depan berjumlah `n-2`. Jadi:

```text
ways(0) = 1
ways(1) = 1
ways(n) = ways(n-1) + ways(n-2)
```

### Contoh A — Pesanan 4 unit, ukuran kemasan 1 dan 2

Susunannya: `1+1+1+1`, `1+1+2`, `1+2+1`, `2+1+1`, `2+2`: total **5**. Rumus memberi `ways(2)=2`, `ways(3)=3`, `ways(4)=5`. Rekursi polos akan menghitung `ways(2)` berulang melalui `ways(4) → ways(3) → ways(2)` dan `ways(4) → ways(2)`. *Memoization* menyimpan hasil per `n`, sedangkan *tabulation* mengisi dari `0` ke `n`. Keduanya membuat waktu `O(n)` untuk kasus ini. Versi iteratif yang hanya menyimpan dua hasil terakhir memakai `O(1)` memori tambahan.

### Contoh B — Kasus sama, ukuran kemasan berubah menjadi 1 dan 3

Rumus lama **salah** karena tidak ada kemasan ukuran 2. Sekarang:

```text
ways(n) = ways(n-1) + ways(n-3)
ways(0) = 1
ways(n) = 0 bila n < 0
```

Untuk 4 unit, susunannya `1+1+1+1`, `1+3`, `3+1`: total **3**. `ways(4) = ways(3) + ways(1) = 2 + 1 = 3`. Mengubah ukuran kemasan mengubah **transisi state**, bukan sekadar angka pada output. Jika urutan tidak dihitung berbeda, `1+3` dan `3+1` menjadi satu cara; definisi masalah berubah lagi dan recurrence di atas tidak lagi tepat.

**Kapan DP berguna?** Ketika submasalah yang sama muncul berulang dan hasilnya dapat dipakai ulang. Jangan memakai DP hanya karena ada recursion. Pastikan arti `state`, pilihan/transisi, base case, dan apakah urutan dihitung berbeda telah ditetapkan sebelum coding. Untuk `n` besar, jumlah cara bisa melampaui integer tetap.

## 2. Stok satu unit dan dua pembeli

Sekarang stok kopi tinggal `1`. Invariant bisnisnya: **stok tidak boleh negatif** dan **pesanan sukses tidak boleh melebihi stok yang tersedia**. Dua request A dan B bisa berjalan bersamaan.

### Contoh A — Baca lalu tulis tanpa pengaman

```text
A membaca stock = 1
B membaca stock = 1
A menulis stock = 0, membuat order A
B menulis stock = 0, membuat order B
```

Stok akhir tampak `0`, tetapi ada dua pesanan sukses. Nilai akhir yang tampak masuk akal tidak membuktikan invariant terpenuhi. Membungkus setiap alur dalam transaksi saja belum cukup jika pola baca–ubah–tulis masih mengizinkan hasil ini pada konfigurasi isolasi yang dipakai.

### Contoh B — Kasus sama, update bersyarat

Dalam **satu transaksi database relasional**, jalankan:

```sql
UPDATE products
SET stock = stock - 1
WHERE id = :product_id AND stock >= 1;
```

Hanya jika jumlah baris yang berubah **tepat satu**, buat order, lalu commit. Jika nol, rollback dan balas stok habis. Pada database relasional yang mengunci dan mengevaluasi ulang baris yang diubah sesuai semantik isolasinya, dua update pada baris sama akan diserialkan melalui konflik/lock; salah satu sukses dan yang lain melihat stok tidak cukup atau perlu retry transaksi. Detail tepatnya bergantung pada DBMS dan isolation level, jadi uji pada database yang benar-benar dipakai. Jika pembuatan order gagal, transaksi harus rollback agar stok kembali.

| Pilihan | Kapan dipilih | Risiko dan biaya |
| --- | --- | --- |
| Baca–ubah–tulis biasa | Hanya aman jika tidak ada konkurensi **atau** ada mekanisme lain yang menjamin serialisasi | Oversell saat dua request membaca stok sama |
| Update bersyarat dalam transaksi | Satu baris stok, aturan sederhana, dan DB mendukung transaksi | Perlu cek jumlah baris, tangani konflik/retry dan kegagalan commit |
| Lock eksplisit, misalnya `SELECT ... FOR UPDATE` | Transisi membutuhkan membaca beberapa nilai dan aturan lebih rumit dalam transaksi | Lock dapat menambah waktu tunggu dan risiko deadlock; urutan penguncian harus konsisten |

**Apa yang berubah?** Operasi bisnis tetap “buat satu pesanan”, tetapi jumlah request serentak berubah. Karena database adalah pemilik stok, pengaman harus berada pada operasi yang memodifikasi stok, bukan hanya pemeriksaan di UI.

## 3. Timeout setelah commit: masalah yang berbeda dari stok

Misal order A sukses dan commit, tetapi respons ke client hilang. Client mengirim ulang `POST /orders`. Jika stok masih ada, dua order dapat tercipta dari **satu niat pelanggan**. Update stok bersyarat menjaga stok tidak negatif, tetapi tidak mengatasi duplikasi niat.

### Contoh A — Retry tanpa identitas operasi

Server melihat request kedua sebagai permintaan baru. Dengan stok awal 2, request pertama dan retry sama-sama dapat berhasil: stok 0, dua order. Ini konsisten terhadap stok tetapi melanggar kontrak “satu klik = satu order”.

### Contoh B — Kasus sama, idempotency key

Client mengirim key unik untuk satu niat pembelian, misalnya `user-7:checkout-abc`. Dalam transaksi, server mencatat key dengan batas unik pada cakupan pengguna dan menyimpan hasil order serta ringkasan payload. Jika key yang sama datang lagi dengan payload sama, kembalikan hasil order pertama. Jika payload berbeda, tolak agar key tidak diam-diam dipakai untuk pembelian lain. Key perlu aturan masa simpan dan penanganan request bersamaan dengan key sama; constraint unik membantu mencegah dua transaksi mengklaim key itu.

```mermaid
flowchart LR
  C[Client] -->|POST order + key| A[Aplikasi]
  A -->|transaksi| D[(DB: key unik, stok, order)]
  D -->|hasil lama atau commit baru| A
  A --> C
```

**Trade-off:** idempotency memerlukan penyimpanan, definisi identitas operasi, dan kebijakan retensi. Ia tidak menggantikan update stok bersyarat: keduanya menjaga invariant yang berbeda.

## 4. Menyusun desain dari kebutuhan

Mulai dari kontrak yang kecil: satu item per order, kuantitas 1, satu database, dan email konfirmasi boleh menyusul. Alur awal: validasi input → cek/rekam key → kurangi stok secara bersyarat → buat order → commit → respons. Semua perubahan data yang harus atomik berada dalam satu transaksi. Setelah itu, email dapat diproses menurut keputusan dari [pelajaran 3](03-relasi-dan-async.md).

Jangan langsung memasang cache untuk stok atau memecah database. Cache mempercepat bacaan tertentu tetapi dapat menyajikan stok basi; sharding mempersulit transaksi lintas partisi. Pertimbangkan keduanya hanya setelah kebutuhan dan pengukuran menunjukkan manfaatnya.

## Coba sendiri

1. Ubah kemasan menjadi ukuran `2` dan `3`, lalu hitung `ways(0..6)` dengan definisi “urutan berbeda”. Tentukan base case untuk nilai negatif.
2. Dengan stok awal `2`, telusuri dua request berlainan dan satu retry salah satunya. Berapa order dan stok akhir jika memakai update bersyarat **tanpa** idempotency? Lalu bagaimana dengan idempotency?
3. Tentukan respons untuk stok habis, key yang sama dengan payload sama, dan key yang sama dengan payload berbeda. Tulis alasan setiap keputusan.
4. Tulis satu uji konkurensi yang dapat membuktikan invariant stok pada DB pilihanmu, serta satu kondisi yang belum dibuktikan oleh uji tersebut.

**Cek pemahaman:** kamu dapat menurunkan recurrence dari pilihan kemasan, membedakan keselamatan stok dari deduplikasi request, serta menjelaskan mengapa transaksi, constraint unik, dan penanganan retry bekerja bersama.
