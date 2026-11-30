# 15 — Trie untuk pencarian prefix

Trie menyimpan string sebagai jalur karakter. Node dapat menandai akhir kata. Pencarian prefix sepanjang `L` karakter membutuhkan `O(L)` langkah mengikuti jalur, terlepas dari jumlah kata yang tersimpan; tetapi jumlah node dan pointer dapat membuat penggunaan memori besar.

## Contoh A — Autocomplete SKU

SKU `KOPI`, `KOPI250`, `KUE` berbagi prefix `K`. `KOPI` dan `KOPI250` berbagi jalur `K → O → P → I`. Node `I` bertanda akhir kata untuk `KOPI`, lalu punya anak `2 → 5 → 0` untuk `KOPI250`. Untuk prefix `KOP`, ikuti tiga edge, lalu telusuri subtree untuk mengeluarkan saran. **Mencari posisi prefix** `O(L)`; **menghasilkan semua hasil** juga memerlukan waktu sesuai jumlah node/hasil yang dikunjungi.

## Contoh B — Kasus sama, katalog hanya 20 SKU

Scan 20 SKU dengan `startsWith('KOP')` mungkin lebih sederhana dan cukup cepat. Trie menambah struktur, biaya update, dan RAM. Jika SKU sering berubah, setiap insert/delete harus menjaga node dan penanda akhir dengan benar. Jika pencarian perlu typo tolerance atau ranking popularitas, trie dasar belum menyelesaikannya; butuh logika tambahan atau search engine sesuai kebutuhan.

**Perbedaan:** A memanfaatkan prefix bersama dan banyak query; B tidak punya skala yang membayar kompleksitas struktur. Bandingkan total biaya, termasuk memori dan pemeliharaan.

**Latihan:** gambar trie untuk `TEH`, `TEKO`, `TAS`; tandai node akhir kata. **Cek:** semua berbagi `T`; `TEH` dan `TEKO` berbagi `T→E`, lalu bercabang `H` dan `K→O`.
