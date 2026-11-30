# Minggu 2 — Urutan kerja dan akses data

**Target:** memilih cara memproses urutan pekerjaan dan memahami kapan index atau cache membantu.

**Pelajaran rinci:** [Urutan kerja, pencarian, index, dan cache](pelajaran/02-urutan-dan-akses.md). Baca contoh A dan B sebelum mengerjakan latihan di bawah.

## Sesi 1 — Stack dan queue

**Stack** mengambil elemen yang terakhir masuk (*last in, first out*). Cocok untuk riwayat `undo` dan memeriksa tanda kurung. **Queue** mengambil elemen yang paling awal masuk (*first in, first out*). Cocok untuk antrean pekerjaan sederhana. `push`/`pop` pada ujung stack dan `enqueue`/`dequeue` pada queue yang tepat umumnya `O(1)`. Menghapus elemen pertama dari array dinamis bisa `O(n)` karena sisanya bergeser; gunakan deque, circular buffer, atau indeks kepala.

```text
balanced(text):
    stack = empty
    for char in text:
        if char is opening bracket: push char
        if char is closing bracket:
            if stack empty: return false
            if pop() does not match char: return false
    return stack empty
```

**Latihan:** implementasikan pemeriksa `()[]{}`. Uji `""`, `"([])"`, `"([)]"`, dan `"("`. Biayanya `O(n)` waktu dan `O(n)` memori terburuk.

## Sesi 2 — Binary search

Pada array **terurut**, binary search membuang separuh rentang tiap langkah: `O(log n)` waktu dan `O(1)` memori dengan loop. Pada array tidak terurut, klaim ini tidak berlaku. Jika data harus diurutkan terlebih dahulu, biaya pengurutan ikut dihitung.

```text
find(sortedItems, target):
    low = 0; high = length(sortedItems) - 1
    while low <= high:
        mid = low + floor((high - low) / 2)
        if sortedItems[mid] == target: return mid
        if sortedItems[mid] < target: low = mid + 1
        else: high = mid - 1
    return -1
```

**Latihan:** telusuri `find([2, 5, 8, 11, 14], 11)` dengan menulis `low`, `mid`, `high` tiap putaran. Uji pula array kosong dan target di luar rentang. Jika ada duplikat, algoritma ini boleh mengembalikan indeks mana pun yang cocok; untuk indeks pertama perlu modifikasi.

## Sesi 3 — Index database dan cache

Index database adalah struktur tambahan yang membantu menemukan baris untuk pola query tertentu. Ia memakan ruang dan menambah kerja saat data berubah. Contoh: untuk `SELECT * FROM products WHERE sku = ?`, index pada `sku` dapat membantu. Pada tabel kecil atau query yang mengembalikan sebagian besar baris, database bisa memilih scan. Periksa *execution plan* dan pengukuran; jangan menganggap setiap query berindex pasti lebih cepat.

Cache menyimpan salinan sementara hasil yang mahal didapat. Pada *cache-aside*, aplikasi mencoba cache, lalu membaca sumber data jika miss dan menyimpan hasilnya. Untuk data yang berubah, tentukan kapan salinan kedaluwarsa atau dihapus. Cache tidak menyelesaikan sumber data yang salah dan dapat menyajikan data lama.

```mermaid
flowchart LR
  A[App] -->|lookup| C[(Cache)]
  C -->|miss| A
  A -->|query| D[(Database)]
  D -->|result| A
  A -->|store result| C
```

**Latihan:** ada halaman produk yang sering dibaca dan harga sesekali berubah. Jelaskan pilihan awal tanpa cache, kapan index `sku` membantu, dan apa yang harus dilakukan saat harga berubah jika hasil halaman disimpan di cache.

## Sesi 4 — Praktik gabungan

Implementasikan queue pekerjaan kecil (`enqueue`, `dequeue`) di memori. Buat tiga pekerjaan, proses satu per satu, dan catat urutannya. Lalu buat satu catatan keputusan untuk query produk: pola query, index yang mungkin, bukti yang perlu diukur, dan risiko data lama jika menambah cache.

### Periksa hasil

- Tiga pekerjaan `A`, `B`, `C` keluar sebagai `A`, `B`, `C`; dequeue pada queue kosong punya perilaku yang jelas.
- Queue tidak memakai penghapusan elemen pertama array pada setiap dequeue jika kamu mengklaim `O(1)`.
- Binary search hanya diterapkan pada data terurut; `[]` menghasilkan `-1`.
- Keputusan index menjelaskan biaya tulis/ruang. Keputusan cache menyebutkan invalidasi saat harga berubah, termasuk risiko jika proses invalidasi gagal.

**Petunjuk jika macet:** untuk queue array, simpan indeks elemen terdepan; untuk index, mulai dari `WHERE`, bukan nama tabel saja.
