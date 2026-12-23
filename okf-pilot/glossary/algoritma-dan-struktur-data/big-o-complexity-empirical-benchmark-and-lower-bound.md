---
type: Glossary Term
title: Big-O Complexity, Empirical Benchmark, & Lower Bound Ω(·)
description: "Tiga pilar evaluasi performa pada skala nyata ($10^4\\text{–}10^6$ item):"
tags:
  - algoritma-dan-struktur-data
  - glossary
status: active
generated:
  by: process:split-glossary-okf
  at: 2026-12-23T23:53:00+07:00
x-glossary:
  domain: algoritma-dan-struktur-data
  category: General
  source_file: glossary/15-algoritma-dan-struktur-data.md
---

# Big-O Complexity, Empirical Benchmark, & Lower Bound `Ω(·)`

- **Inti Konsep:** Tiga pilar evaluasi performa pada skala nyata ($10^4\text{–}10^6$ item):
  - **Big-O Complexity:** Laju pertumbuhan waktu dan memori terhadap ukuran input $n$ pada kasus terburuk (misal `O(n²)` yang melambat tajam saat data melonjak).
  - **Empirical Benchmark:** Pengukuran nyata yang dapat direproduksi (*baseline vs after*) menggunakan dataset dan beban realistis—bukan tebakan intuisi.
  - **Lower Bound `Ω(·)`:** Batas bawah matematis atau I/O yang secara fundamental tidak dapat ditembus oleh algoritma mana pun (misal membaca seluruh $n$ baris tanpa indeks tidak mungkin lebih cepat dari `Ω(n)`), sehingga optimasi berhenti jujur ketika mencapai batas ini.
- **Konteks di Dunia Kerja:** *"Setelah mengubah nested loop `O(n²)` menjadi hash map `O(n)`, benchmark baseline vs after pada 100.000 baris turun dari 14 detik ke 38 ms dan sudah menyentuh lower bound I/O `Ω(n)`."*
