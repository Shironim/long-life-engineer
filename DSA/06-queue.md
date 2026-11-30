# 06 — Queue

Queue mengikuti **FIFO**: yang masuk lebih dulu keluar lebih dulu. `enqueue` menambah di belakang dan `dequeue` mengambil dari depan. Keduanya dapat `O(1)` dengan implementasi yang sesuai, misalnya circular buffer atau linked list. Menghapus indeks 0 dari array dinamis umumnya `O(n)` karena elemen lain bergeser.

## Contoh A — Proses impor produk sesuai kedatangan

Masukkan job `A`, `B`, `C`; queue berisi `[A,B,C]`. `dequeue` memberi `A`, lalu `[B,C]`. Ini sesuai jika urutan kedatangan harus dipertahankan. Pseudocode dengan indeks kepala:

```text
items = []; head = 0
enqueue(x): append x to items
dequeue():
    if head == length(items): return none
    x = items[head]
    head = head + 1
    return x
```

## Contoh B — Kasus sama, proses berjalan berhari-hari

Setelah sejuta dequeue, array di atas masih menyimpan sejuta slot lama. Biaya `dequeue` memang `O(1)`, tetapi memori tidak pulih. Gunakan deque bawaan atau circular buffer yang menggunakan ulang slot; alternatifnya padatkan array saat bagian yang sudah dibaca cukup besar. Kebijakan pemadatan membuat biaya sesekali `O(n)`, tetapi dapat amortized baik.

**Kapan dipakai?** Saat urutan kedatangan penting, misalnya BFS atau pekerjaan lokal. Untuk pekerjaan lintas proses yang harus bertahan saat aplikasi mati, queue di memori tidak cukup—perlukan penyimpanan/layanan queue. Jika harus mengoperasikan kedua ujung, lanjutkan ke [deque](06b-deque.md).

**Latihan:** jalankan `enqueue(A), enqueue(B), dequeue(), enqueue(C), dequeue(), dequeue()`. **Cek:** keluaran `A,B,C`; `dequeue` berikutnya `none`. Jelaskan mengapa stack akan memberi urutan berbeda.
