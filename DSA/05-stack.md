# 05 — Stack

Stack mengikuti **LIFO**: elemen terakhir masuk keluar pertama. Operasi `push`, `pop`, dan `peek` pada ujung array dinamis biasanya `O(1)` amortized untuk `push` dan `O(1)` untuk `pop/peek`. Stack cocok ketika masalah harus kembali ke keputusan paling baru: undo, call stack, dan pemeriksaan tanda kurung.

## Contoh A — Undo perubahan harga

Harga bergerak `100 → 110 → 120`. Simpan harga sebelumnya saat tiap perubahan: setelah perubahan pertama stack `[100]`, setelah kedua `[100,110]`. `pop()` mengembalikan `110`, sehingga undo terakhir mengubah harga `120 → 110`. Undo berikutnya mengambil `100`. Urutan ini tidak bisa didapat dari queue FIFO.

```text
changePrice(newPrice):
    push(history, currentPrice)
    currentPrice = newPrice
undo():
    if history empty: return false
    currentPrice = pop(history)
    return true
```

## Contoh B — Kasus sama, ada perubahan dari dua admin

Jika masing-masing admin memiliki stack lokal, undo milik admin A mungkin menimpa perubahan terbaru admin B. Stack benar untuk urutan **lokal**, tetapi tidak menyelesaikan konkurensi atau kepemilikan state. Untuk harga bersama, butuh versioning/aturan konflik pada penyimpanan. Data structure yang tepat tidak otomatis memberi aturan bisnis yang benar.

**Kasus batas:** `pop` pada stack kosong harus punya hasil yang jelas; contoh mengembalikan `false`. Menyimpan `n` riwayat memakai `O(n)` memori. Bila riwayat dibatasi, tentukan kebijakan membuang yang paling lama.

**Latihan:** mulai harga 100, jalankan `changePrice(105)`, `changePrice(110)`, `undo()`, `changePrice(107)`, `undo()`. **Cek:** harga akhir `105`; setelah perubahan ke 107, riwayat `[100,105]`.
