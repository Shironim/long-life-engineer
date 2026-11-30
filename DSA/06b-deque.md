# Deque — operasi pada dua ujung

Deque (*double-ended queue*) mengizinkan tambah dan hapus di depan maupun belakang. Implementasi yang sesuai memberi tiap operasi ujung `O(1)` atau `O(1)` amortized. Ini lebih umum daripada [queue](06-queue.md), yang hanya menambah di belakang dan mengambil dari depan.

## Contoh A — Pekerjaan biasa dan pekerjaan mendesak

Queue awal `[A,B]`. Job biasa C ditaruh di belakang → `[A,B,C]`. Job mendesak X ditaruh di depan → `[X,A,B,C]`. `popFront` memproses X terlebih dahulu, lalu A. Deque memudahkan kebijakan ini secara mekanis; ia tidak memutuskan apakah X memang berhak mendahului A.

```text
pushBack(C)
pushFront(X)
popFront() -> X
```

## Contoh B — Kasus sama, job mendesak datang terus

Jika setiap menit ada X baru di depan, A dapat menunggu selamanya (*starvation*). Struktur deque tetap bekerja benar, tetapi kebijakan penjadwalan gagal memenuhi kebutuhan job biasa. Pilihan: batasi jumlah job prioritas yang diproses berturut-turut, gunakan dua queue dengan pembagian kapasitas, atau beri prioritas yang meningkat seiring umur job.

**Perbedaan:** A menunjukkan kemampuan data structure; B menunjukkan trade-off aturan penggunaan. Data structure tidak menyelesaikan fairness. Untuk sliding window tertentu, deque juga dipakai menjaga kandidat maksimum/minimum secara monotonic, tetapi pelajari dasar operasi dua ujung dulu.

**Latihan:** mulai deque kosong; jalankan `pushBack(A), pushFront(B), pushBack(C), popBack(), popFront()`. **Cek:** setelah tiga push `[B,A,C]`; keluaran `C`, lalu `B`; sisa `[A]`.
