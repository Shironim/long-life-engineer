# 01 — Kompleksitas waktu dan ruang

**Pertanyaan utama:** jika jumlah produk `n` membesar, bagaimana jumlah kerja dan memori tambahan berubah? Big-O menjelaskan *laju pertumbuhan*, bukan durasi pasti. Tetapkan dulu operasi yang dihitung dan apakah kita membahas kasus terburuk, rata-rata, atau amortized.

## Contoh A — Cari satu SKU

```text
for product in products:
    if product.sku == target: return product
return none
```

Dengan `[A, B, C, D]`, mencari `C` memeriksa tiga produk. Mencari `Z` memeriksa empat. Untuk `n` produk, kasus terburuk memeriksa `n` elemen: waktu `O(n)`. Variabel `product` dan `target` tidak bertambah bersama `n`: memori tambahan `O(1)`. Input `products` sendiri tidak dihitung sebagai memori **tambahan**.

## Contoh B — Kasus sama, 1.000 pencarian

Scan 1.000 kali berbiaya `O(1.000 × n)`. Bangun map `sku → product` sekali dalam `O(n)` waktu dan `O(n)` ruang, kemudian lakukan 1.000 lookup yang rata-rata diharapkan `O(1)` tiap pencarian. Totalnya kira-kira `O(n + 1.000)`. Untuk satu pencarian dan daftar kecil, map justru menambah kerja dan RAM. Untuk pencarian berulang, biaya persiapan dapat terbayar.

**Perubahan yang penting:** jumlah operasi, bukan hanya jumlah data. Jika jumlah query juga variabel `q`, tulis `O(qn)` versus `O(n+q)` agar perbandingan tetap bermakna.

**Amortized:** `append` pada array dinamis biasanya `O(1)` amortized walau sesekali perlu menyalin `n` elemen saat kapasitas penuh. “Amortized” berarti biaya rata-rata per operasi dalam rangkaian operasi, bukan jaminan setiap operasi `O(1)`.

**Gunakan ketika:** setiap kali membandingkan dua solusi. Hitung pula biaya I/O bila data ada di database; Big-O loop di RAM tidak menjelaskan latensi jaringan.

**Latihan:** untuk dua loop bersarang yang membandingkan setiap pasangan produk, hitung jumlah perbandingan saat `n=4`, lalu rumus untuk `n`. **Cek:** bila tiap pasangan hanya dihitung sekali, `4×3/2=6` dan pertumbuhan `O(n²)`.
