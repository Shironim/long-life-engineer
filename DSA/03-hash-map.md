# 03 — Hash map

**Hash map** menyimpan pasangan `kunci → nilai`. Fungsi hash memilih lokasi awal; jika dua kunci menuju lokasi sama (*collision*), implementasi harus tetap membedakannya dengan membandingkan kunci. Lookup/insert pada implementasi umum diharapkan rata-rata `O(1)`, bukan jaminan semua input. `n` kunci memakai `O(n)` ruang.

## Contoh A — Temukan produk berdasarkan SKU

Katalog `[{sku:'A',harga:20},{sku:'B',harga:35}]`. Bangun `bySku` sekali: setelah produk A, map `{'A':produkA}`; setelah B, `{'A':produkA,'B':produkB}`. `bySku['B']` memberi produk B tanpa scan katalog. Membangun map `O(n)` waktu dan ruang; lookup berikutnya rata-rata diharapkan `O(1)`.

```text
bySku = empty map
for product in products:
    bySku[product.sku] = product
return bySku.get(targetSku)
```

Jika hanya ada satu pencarian, scan `O(n)` tanpa map mungkin lebih sederhana. Map membayar biaya persiapan dan RAM untuk mempercepat banyak lookup berikutnya.

## Contoh B — Kasus sama, SKU ganda masuk

Tambahkan produk baru `sku:'A', harga:25`. Assignment `bySku['A']=produkBaru` menimpa produk A lama. Hash map tidak memutuskan apakah SKU ganda sah. Jika tidak sah, validasi dan constraint unik di database harus menolaknya. Jika sah, nilai map perlu menjadi daftar produk per SKU. Struktur yang sama bisa menyimpan jenis nilai berbeda, tetapi kontrak bisnis harus jelas.

**Perbedaan:** A mengasumsikan satu SKU menunjuk satu produk; B menantang asumsi itu. Jika `"kopi"` dan `"KOPI"` dianggap sama, normalisasi sebelum memasukkan kunci. Hash map lokal tidak menggantikan constraint transaksi database.

**Latihan:** buat map frekuensi untuk `['K','T','K','K']` dan tulis isi setelah tiap item. **Cek:** `{K:1}`, `{K:1,T:1}`, `{K:2,T:1}`, `{K:3,T:1}`. Ini contoh lain ketika nilai map adalah angka, bukan produk.
