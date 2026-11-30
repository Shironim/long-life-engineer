# 07 — Two pointers

*Two pointers* memakai dua indeks yang bergerak menurut **invariant**: pernyataan yang harus tetap benar selama loop. Pola ini sering menghindari dua loop bersarang, tetapi hanya sah jika sifat data mendukung gerakan pointer.

## Contoh A — Cari dua harga yang jumlahnya Rp100

Harga sudah terurut `[20,35,65,80]`. Taruh `left=0` dan `right=3`. `20+80=100`, jadi pasangan ditemukan. Jika jumlah terlalu kecil, gerakkan `left` ke kanan karena semua nilai di sebelah kiri sudah tidak dapat menaikkan jumlah. Jika terlalu besar, gerakkan `right` ke kiri. Tiap pointer bergerak maksimal `n` kali: `O(n)` waktu, `O(1)` memori tambahan.

```text
while left < right:
    sum = prices[left] + prices[right]
    if sum == target: return pair
    if sum < target: left += 1
    else: right -= 1
return none
```

## Contoh B — Kasus sama, harga tidak terurut

Harga `[65,20,80,35]`. Gerakan pointer di atas tidak lagi dapat dibenarkan: ketika jumlah kecil, nilai berikutnya belum tentu lebih besar. Pilihan 1: urutkan dulu `O(n log n)` lalu two pointers `O(n)`; simpan identitas produk jika harus mengembalikan produk asal. Pilihan 2: gunakan set/map komplemen dalam `O(n)` waktu rata-rata yang diharapkan dan `O(n)` ruang. Kebutuhan urutan output dan RAM menentukan pilihan.

**Perbedaan:** A punya invariant urutan; B tidak. Menyalin pola pointer tanpa memeriksa prasyarat menghasilkan jawaban salah walau kodenya pendek.

**Latihan:** telusuri `[10,20,35,60,75]` dengan target `95`: tulis pasangan dan gerakan tiap langkah. **Cek:** `10+75=85` (left naik), `20+75=95` (ketemu).
