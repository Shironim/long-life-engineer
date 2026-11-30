# 12 — Backtracking

Backtracking mencoba satu pilihan, melanjutkan ke pilihan berikut, lalu **membatalkan** pilihan itu untuk mencoba cabang lain. Ini sering dipakai ketika perlu menghasilkan semua solusi yang memenuhi syarat. Biaya dapat tumbuh eksponensial karena jumlah kombinasi, sehingga pruning penting.

## Contoh A — Paket promo dari dua produk

Ada produk `A`, `B`, `C`. Toko ingin semua paket berisi tepat dua produk. Mulai `chosen=[]`, pilih `A` → `[A]`, lalu `B` → `[A,B]` (catat), batalkan B → `[A]`, pilih C → `[A,C]` (catat), batalkan A, lalu pilih B dan C → `[B,C]`. Hasil tiga paket. Gunakan indeks berikutnya agar `[B,A]` tidak dihitung lagi jika urutan tidak penting.

```text
search(start, chosen):
    if length(chosen) == 2: emit copy(chosen); return
    for i from start to n-1:
        append items[i] to chosen
        search(i+1, chosen)
        remove last item from chosen
```

## Contoh B — Kasus sama, paket maksimal Rp50

Harga `A=20`, `B=35`, `C=25`. `[A,B]` berharga 55, jadi tidak sah; `[A,C]=45` dan `[B,C]=60`, sehingga hanya `[A,C]`. Jika semua harga **nonnegatif**, cabang yang sudah melebihi 50 boleh dipangkas karena tambahan produk tidak menurunkan total. Jika diskon dapat membuat total turun atau harga negatif diizinkan, pruning itu tidak sah.

**Biaya:** untuk memilih tepat `k` dari `n`, ada `C(n,k)` kandidat; pekerjaan per kandidat bergantung pada cara menghitung dan menyalin hasil. Jangan mengklaim `O(n²)` untuk semua backtracking: saat semua subset diminta, jumlah output sendiri `2^n`.

**Latihan:** tambah produk D harga 10; daftar paket dua produk yang ≤50. **Cek:** `A+C=45`, `A+D=30`, `B+D=45`, `C+D=35`. Jelaskan mengapa `B+C` dipangkas.
