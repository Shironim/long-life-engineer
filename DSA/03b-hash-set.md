# Hash set — keanggotaan tanpa nilai tambahan

Hash set menjawab “apakah kunci ini pernah terlihat?” dengan lookup rata-rata yang diharapkan `O(1)` pada implementasi umum. Set tidak menyimpan angka frekuensi atau objek produk sebagai nilai. Untuk `u` kunci unik, memori tambahan `O(u)`. Collision tetap ditangani dengan membandingkan kunci; dua kunci berbeda tidak boleh dianggap sama hanya karena hash-nya sama.

## Contoh A — Tolak SKU duplikat dalam satu berkas impor

Input `['A','B','A']`. Mula-mula `seen={}`. Setelah A: `{A}`; setelah B: `{A,B}`; saat A berikutnya diperiksa, set sudah berisi A, jadi impor ditolak. Setiap item diperiksa sekali: `O(n)` waktu yang diharapkan dan `O(u)` ruang.

```text
seen = empty set
for sku in importedSkus:
    if sku in seen: return "duplikat"
    add sku to seen
return "unik dalam berkas ini"
```

## Contoh B — Kasus sama, dua berkas impor datang bersamaan

Berkas 1 berisi A dan berkas 2 juga berisi A. Masing-masing set lokal menyatakan “unik dalam berkas ini”, tetapi database bisa menerima A dua kali jika tidak ada pengaman lain. Set membantu validasi lokal, sementara constraint unik database menjaga keunikan global saat proses bersamaan. Jika kebutuhan berubah menjadi “berapa kali setiap SKU muncul”, gunakan [hash map](03-hash-map.md) dengan angka sebagai nilai.

**Perbedaan:** A punya satu cakupan data; B punya dua proses. Kebenaran set dibatasi oleh data yang pernah dimasukkan ke set itu.

**Latihan:** telusuri `['K','T','K','K']`; kapan fungsi berhenti? **Cek:** pada item ketiga. Jika ingin melaporkan **semua** SKU yang duplikat, teruskan loop dan simpan duplikat pada set kedua.
