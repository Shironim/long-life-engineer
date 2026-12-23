---
type: Glossary Term
title: Sweep Line
description: Mengubah daftar rentang [start, end) menjadi event titik terpisah (+1 saat mulai, -1 saat selesai), mengurutkannya, lalu menyapunya dari kiri ke kanan untuk menghitung tumpang-tindih atau konkurensi puncak dalam waktu O(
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

# Sweep Line

- **Inti Konsep:** Mengubah daftar rentang `[start, end)` menjadi event titik terpisah (`+1` saat mulai, `-1` saat selesai), mengurutkannya, lalu menyapunya dari kiri ke kanan untuk menghitung tumpang-tindih atau konkurensi puncak dalam waktu `O(n log n)`.
- **Konteks di Dunia Kerja:** *"Untuk menghitung jumlah maksimum room atau user aktif bersamaan dari log sesi, cukup pakai Sweep Line `O(n log n)`."*
