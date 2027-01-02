---
type: Learning Lesson
title: "01 — Monorepo, Task Graph & Remote Build Caching"
description: Memahami cara kerja task graph dan content-addressed remote caching pada tools modern seperti Turborepo, Nx, dan Bazel untuk memangkas waktu build dan test CI hingga 80%.
tags:
  - dx-monorepo-tooling
  - monorepo
  - caching
status: active
generated:
  by: process:expansion-v2
  at: 2027-01-02T10:25:00+07:00
---

# 01 — Monorepo, Task Graph & Remote Build Caching

Menaruh puluhan *package* dan aplikasi dalam satu repositori (*monorepo*) mempermudah *atomic PR* dan berbagi kode—tetapi tanpa *build tooling* yang cerdas, setiap PR kecil di 1 file akan memicu *rebuild* dan *test* seluruh repositori.

---

## 1. Task Graph & Affected Detection

- **Dependency DAG:** Tooling seperti Turborepo/Nx/Bazel memetakan grafik ketergantungan antar paket (`web-app` → `ui-kit` → `utils`).
- **Affected-Only Execution:** Jika PR hanya mengubah `docs/` atau `mobile-app/`, hanya paket yang terdampak langsung (*downstream dependents*) yang di-build dan di-test.

---

## 2. Content-Addressed Remote Build Caching

1. **Input Hashing:** Sebelum menjalankan `build` atau `test` suatu paket, *build runner* menghitung hash dari:
   - Seluruh file sumber paket tersebut + hash output dependensi *upstream*-nya.
   - Versi runtime/lockfile dan *environment variables* yang dideklarasikan eksplisit.
2. **Cache Hit (Lokal atau Remote S3/Cloud Cache):** Jika hash tersebut sudah pernah dibangun sukses oleh rekan tim atau CI sebelumnya, *runner* langsung mengunduh artefak hasil build dalam **< 1 detik** dan memutar ulang log-nya tanpa kompilasi ulang!
3. **Jebakan Cache Poisoning:** Memasukkan *environment variable* rahasia atau file yang tidak deterministik (seperti *timestamp* build di dalam kode) akan merusak *cache hit rate* atau membocorkan konfigurasi antar environment.
