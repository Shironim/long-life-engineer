---
type: Section Index
title: Ruang Latihan Mandiri (practice/)
description: Folder ini adalah sandbox eksekusi untuk mempraktikkan pola algoritma dan struktur data tanpa mengandalkan catatan. Seluruh tes berjalan langsung menggunakan Node.js (v24+) dengan TypeScript bawaan dan node:test—tanpa pe
tags:
  - practice
status: active
generated:
  by: process:okf-bootstrap
  at: 2026-12-23T23:53:00+07:00
---

# Ruang Latihan Mandiri (`practice/`)

Folder ini adalah **sandbox eksekusi** untuk mempraktikkan pola algoritma dan struktur data tanpa mengandalkan catatan. Seluruh tes berjalan langsung menggunakan Node.js (`v24+`) dengan TypeScript bawaan dan `node:test`—tanpa perlu instalasi library tambahan.

## Cara Menjalankan

```bash
# Jalankan semua unit test di folder practice/
npm run test:practice

# Atau jalankan 1 file test tertentu
node --test practice/01-binary-search.test.ts
```

## Aturan Latihan yang Disarankan

1. **Pilih 1 bahasa utama** (di sini memakai TypeScript agar seragam dengan viewer web, atau kamu bisa buat subfolder Go/Python terpisah).
2. **Baca soal & batasan input ($n$)**, tentukan target Big-O terlebih dahulu sebelum menulis kode.
3. **Tulis solusi di file `.ts`** tanpa melihat `algorithm/`, lalu jalankan `node --test` untuk memverifikasi *happy path* maupun *edge case* (array kosong, 1 elemen, duplikat, angka negatif).
4. **Tambahkan file baru** mengikuti penomoran: `02-sliding-window.ts` + `02-sliding-window.test.ts`, dan seterusnya.
