---
type: Glossary Domain
title: 15. Algoritma & Struktur Data (DSA)
description: Istilah-istilah di domain ini merangkum pola algoritma klasik yang sering muncul pada optimasi performa waktu/memori dan technical interview.
tags:
  - glossary
status: active
generated:
  by: process:okf-bootstrap
  at: 2026-12-23T23:53:00+07:00
---

# 15. Algoritma & Struktur Data (DSA)

Istilah-istilah di domain ini merangkum **pola algoritma klasik** yang sering muncul pada optimasi performa waktu/memori dan *technical interview*.

> **Batas Domain:** Fokus pada pola algoritma & struktur data abstrak. Materi lengkap dan implementasinya ada di folder [algorithm/](../algorithm/README.md) dan [data-structure/](../data-structure/README.md).

---

## Monotonic Stack / Queue

- **Inti Konsep:** Struktur data *stack* atau *deque* yang selalu dijaga dalam urutan menaik atau menurun (*monotonic*) untuk mencari elemen lebih besar/kecil berikutnya (*next greater/smaller element*) atau nilai maksimum/minimum di dalam *sliding window* dalam waktu `O(n)`.
- **Konteks di Dunia Kerja:** *"Hitung durasi hingga lonjakan harga berikutnya untuk tiap titik data dalam satu kali jalan `O(n)` pakai monotonic stack."*

---

## Knapsack (0/1 & Unbounded)

- **Inti Konsep:** Pola *Dynamic Programming* untuk memilih kombinasi item bernilai maksimum di bawah batas kapasitas `W` (setiap item hanya boleh diambil maksimal sekali pada **0/1 Knapsack**, atau tanpa batas pada **Unbounded Knapsack**).
- **Konteks di Dunia Kerja:** *"Masalah optimasi alokasi kuota budget atau packing paket dengan kapasitas tetap itu variasi 0/1 Knapsack."*

---

## Sweep Line

- **Inti Konsep:** Mengubah daftar rentang `[start, end)` menjadi event titik terpisah (`+1` saat mulai, `-1` saat selesai), mengurutkannya, lalu menyapunya dari kiri ke kanan untuk menghitung tumpang-tindih atau konkurensi puncak dalam waktu `O(n log n)`.
- **Konteks di Dunia Kerja:** *"Untuk menghitung jumlah maksimum room atau user aktif bersamaan dari log sesi, cukup pakai Sweep Line `O(n log n)`."*

---

## Kadane's Algorithm

- **Inti Konsep:** Algoritma linier untuk mencari jumlah *subarray* berurutan terbesar (*maximum subarray sum*) dalam `O(n)` waktu dan `O(1)` memori meskipun array mengandung bilangan negatif.
- **Konteks di Dunia Kerja:** *"Untuk mencari jendela periode beruntun dengan profit kumulatif tertinggi dari daftar untung-rugi harian, pakai Kadane."*

---

## Big-O Complexity, Empirical Benchmark, & Lower Bound `Ω(·)`

- **Inti Konsep:** Tiga pilar evaluasi performa pada skala nyata ($10^4\text{–}10^6$ item):
  - **Big-O Complexity:** Laju pertumbuhan waktu dan memori terhadap ukuran input $n$ pada kasus terburuk (misal `O(n²)` yang melambat tajam saat data melonjak).
  - **Empirical Benchmark:** Pengukuran nyata yang dapat direproduksi (*baseline vs after*) menggunakan dataset dan beban realistis—bukan tebakan intuisi.
  - **Lower Bound `Ω(·)`:** Batas bawah matematis atau I/O yang secara fundamental tidak dapat ditembus oleh algoritma mana pun (misal membaca seluruh $n$ baris tanpa indeks tidak mungkin lebih cepat dari `Ω(n)`), sehingga optimasi berhenti jujur ketika mencapai batas ini.
- **Konteks di Dunia Kerja:** *"Setelah mengubah nested loop `O(n²)` menjadi hash map `O(n)`, benchmark baseline vs after pada 100.000 baris turun dari 14 detik ke 38 ms dan sudah menyentuh lower bound I/O `Ω(n)`."*
