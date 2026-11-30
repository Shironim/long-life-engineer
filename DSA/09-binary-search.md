# 09 — Binary search

Binary search membuang separuh ruang kemungkinan pada setiap langkah. Pada array terurut, waktu `O(log n)` dan memori `O(1)` dengan loop. Kuncinya bukan nama algoritmanya, melainkan **predikat monotonic**: setelah suatu batas, jawaban berubah satu arah dan tidak kembali.

## Contoh A — Cari SKU pada daftar terurut

`[A1,B2,C3,D4,E5]`, target `D4`. Indeks awal `low=0`, `high=4`; `mid=2` memberi `C3`, terlalu kecil. Jadi `low=3`. Sekarang `mid=3` memberi `D4`, ketemu. Jika target tidak ada, loop berhenti saat `low > high` dan mengembalikan `none`.

```text
while low <= high:
    mid = low + floor((high-low)/2)
    if items[mid] == target: return mid
    if items[mid] < target: low = mid+1
    else: high = mid-1
```

## Contoh B — Kasus sama, cari SKU pertama yang ≥ `C5`

Kini hasil bukan kecocokan persis. Pada daftar tadi, jawabannya `D4` di indeks 3. Gunakan predikat `items[mid] >= 'C5'`: bila benar, simpan `mid` sebagai kandidat dan cari lebih kiri (`high=mid-1`); bila salah, cari kanan (`low=mid+1`). Ini disebut *lower bound*. Jika semua SKU lebih kecil, hasilnya posisi setelah elemen terakhir, bukan indeks valid.

**Perbedaan:** A boleh berhenti saat cocok; B harus terus mencari batas paling kiri. Salah memilih `<=` versus `<` atau berhenti terlalu dini menghasilkan *off-by-one error*. Pada data tidak terurut, keduanya tidak sah tanpa mengurutkan lebih dulu.

**Latihan:** cari lower bound `C3` pada `[A1,C3,C3,D4]`. **Cek:** indeks 1, bukan 2. Uji pula target `Z9`: hasil posisi 4.
