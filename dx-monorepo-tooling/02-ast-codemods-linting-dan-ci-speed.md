---
type: Learning Lesson
title: "02 — AST Codemods, Custom Linting & CI Speed"
description: Menggunakan AST codemods untuk migrasi kode otomatis skala besar, menulis aturan custom lint untuk menegakkan arsitektur, serta teknik sharding dan merge queue untuk menjaga CI tetap cepat.
tags:
  - dx-monorepo-tooling
  - codemods
  - ci
status: active
generated:
  by: process:expansion-v2
  at: 2027-01-02T10:25:00+07:00
---

# 02 — AST Codemods, Custom Linting & CI Speed

Mengubah nama fungsi atau pola *import* di 5 file mudah dilakukan manual; mengubahnya di 2.000 file lintas 15 tim dengan *Find & Replace* regex hampir pasti merusak kode.

- **AST Codemods (`jscodeshift`, `ts-morph`, `ast-grep`):** Memodifikasi kode berdasarkan struktur pohon sintaks (AST), bukan teks mentah—sehingga aman terhadap komentar, string literal, dan variasi format.
- **Architectural Linting:** Alih-alih menegur pola terlarang berulang kali saat *code review* manusia, ubah menjadi aturan *lint* atau *dependency-cruiser* (mis. melarang modul `ui/` mengimpor langsung `db/`).
- **CI Speed & Merge Queue:**
  - Pisahkan *fast checks* (< 2 menit: lint, typecheck, unit tests) dari *heavy E2E tests*.
  - Gunakan **Test Sharding** (membagi 400 file test ke 8 runner paralel berdasarkan histori durasi eksekusi).
  - Aktifkan **Merge Queue** di repositori sibuk agar PR yang lolos CI terhadap `main` lama tidak memecahkan `main` terbaru saat digabung bersamaan.
