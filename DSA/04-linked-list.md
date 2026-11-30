# 04 — Linked list

Linked list menyimpan node yang menunjuk node berikutnya. Tidak perlu menggeser seluruh elemen ketika menyisipkan setelah node yang **sudah diketahui**. Namun mencari node ke-`i` harus mengikuti pointer dari awal: `O(i)`. Pada doubly linked list, tiap node punya `prev` dan `next`, sehingga penghapusan node yang referensinya sudah ada dapat `O(1)` dengan memperbarui tetangga; biaya memorinya lebih besar.

## Contoh A — Antrean revisi produk

Daftar `A → B → C`. Kita sudah memegang referensi node `B` dan ingin menyisipkan `X` setelahnya:

```text
X.next = B.next   // X menunjuk C
B.next = X        // B menunjuk X
```

Hasil `A → B → X → C`. Urutan assignment penting: jika `B.next = X` dilakukan dulu tanpa menyimpan `C`, hubungan ke `C` bisa hilang. Penyisipan `O(1)` **setelah B ditemukan**; menemukan `B` dari head tetap `O(n)`.

## Contoh B — Kasus sama, UI sering meminta item ke-500

Linked list harus berjalan dari head sampai node ke-500, `O(n)`. Array memberi akses indeks `O(1)` dan biasanya lebih sederhana untuk halaman yang sering membaca posisi. Jadi alasan “insert linked list O(1)” belum cukup; hitung biaya menemukan tempat insert dan pola baca berikutnya. Jika UI perlu menampilkan semua item, keduanya tetap `O(n)` untuk traversal.

**Use case nyata:** doubly linked list + map dapat membangun LRU cache: map menemukan node berdasarkan kunci, list memindahkan node ke depan dan menghapus yang paling lama di belakang. Jangan memilih linked list hanya karena contoh interview; sering kali array/deque bawaan lebih cocok.

**Latihan:** dari `A → B → C`, hapus `B` bila kamu memegang referensi `A`. **Cek:** `A.next = B.next`, hasil `A → C`. Jelaskan apa yang harus terjadi jika yang dihapus adalah head.
