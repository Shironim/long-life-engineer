# String — urutan teks dan aturan kesetaraan

String mewakili teks, tetapi “satu karakter” dapat berarti byte, code unit, atau Unicode code point tergantung bahasa. Jangan menganggap indeks string selalu sama dengan posisi karakter yang terlihat oleh pengguna. Untuk SKU yang dibatasi ASCII, aturannya lebih sederhana; untuk nama produk multibahasa, aturan pemotongan dan perbandingan perlu lebih hati-hati.

## Contoh A — Cari SKU tepat

Katalog memiliki `KOPI-250`. Input pelanggan `KOPI-250` cocok melalui perbandingan string biasa. Membandingkan dua string panjang `L` dapat memerlukan sampai `O(L)` waktu karena karakter perlu diperiksa; jika karakter awal berbeda, proses dapat berhenti lebih cepat. Ini berbeda dari klaim bahwa mengambil elemen array lewat indeks `O(1)`.

## Contoh B — Kasus sama, input `kopi-250`

Apakah ini produk yang sama? Bila bisnis memutuskan SKU tidak peka huruf besar/kecil, normalisasi kedua sisi dengan aturan yang sama sebelum menyimpan dan mencari, misalnya uppercase untuk alfabet SKU yang diizinkan. Jika tidak, `kopi-250` adalah kunci berbeda. Jangan menormalisasi hanya saat pencarian: data lama yang disimpan tanpa aturan itu dapat memberi hasil tidak konsisten atau benturan kunci.

```text
normalizeSku(raw):
    validate raw uses permitted SKU characters
    return uppercase(raw)
```

**Perbedaan:** data dan operasi pencariannya sama, tetapi definisi **kesetaraan** berubah. Struktur data tidak bisa menentukan aturan bisnis itu. Untuk nama produk, normalisasi Unicode dan pencarian bahasa alami jauh lebih kompleks daripada SKU; tentukan kebutuhan sebelum memilih algoritma.

**Use case:** validasi kode produk, pencarian prefix, parsing input. Penggabungan string berulang dapat menyalin data pada bahasa dengan string immutable; gunakan builder bila pengukuran menunjukkan biaya itu penting.

**Latihan:** tentukan apakah `Kopi-250`, `KOPI-250`, dan `KOPI_250` harus menjadi kunci sama. **Cek:** jawaban bergantung kontrak; tulis aturan karakter dan normalisasinya, lalu uji tiga input tersebut.
