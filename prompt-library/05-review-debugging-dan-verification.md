---
type: Prompt Guide
title: 05. Review, Debugging & Verification
description: "Prompt konkret untuk bug-trace, code-verifier, verification-standards (5 skenario berbeda), playwright-e2e, dan k6-perf. Rujukan istilah: 10. Testing & Verification Engineering."
tags:
  - prompt-library
status: active
generated:
  by: process:okf-bootstrap
  at: 2026-12-23T23:53:00+07:00
---

# 05. Review, Debugging & Verification

Prompt konkret untuk `bug-trace`, `code-verifier`, `verification-standards` (5 skenario berbeda), `playwright-e2e`, dan `k6-perf`. Rujukan istilah: [10. Testing & Verification Engineering](../glossary/10-testing-dan-verification-engineering.md).

---

## 1. Melacak Akar Masalah Bug Produksi (`bug-trace`)

**Kapan dipakai:** Saat menemukan gejala anomali data atau error runtime yang penyebabnya belum jelas agar tidak sekadar menambal gejala di hilir.

```text
Gunakan bug-trace untuk menyelidiki bug: setelah kasir mengubah kuantitas sparepart dari 2 menjadi 1 pada tiket servis yang sudah berstatus `menunggu_pembayaran` dan memiliki DP Rp 100.000, kolom `sisa_bayar` pada halaman faktur berubah menjadi nilai lama (tidak berkurang), dan stok sparepart tidak bertambah kembali sebanyak 1 unit.
Lakukan:
- Backward dataflow dan serialization tracing mulai dari response API `GET /api/v1/tickets/:id` mundur ke query SQL, handler `PATCH /api/v1/tickets/:id/items/:itemId`, service perhitungan ulang tagihan, hingga sumber upstream invariant violation pertama.
- Analisis blast radius: periksa seluruh modul/caller lain yang membaca `sisa_bayar` dan tabel `stock_movements` (laporan harian, webhook notifikasi, ekspor PDF, dan pembatalan tiket) serta apakah ada data produksi lama yang sudah korup akibat bug ini.
- Usulkan minimal source fix tepat di akar masalah disertai regression test yang terbukti gagal sebelum perbaikan dan lulus sesudah perbaikan (red-then-green).
```

---

## 2. White-Box Review Diff / Pull Request (`code-verifier`)

**Kapan dipakai:** Sebelum merge PR atau setelah AI agent menyelesaikan perubahan besar pada codebase.

```text
Gunakan code-verifier pada seluruh perubahan `git diff origin/main...HEAD`.
Jalankan short-circuit funnel secara berurutan (Gate 0 mekanis: typecheck/lint/diff-guard -> Gate 1 kepatuhan terhadap kontrak API & skema -> Gate 2 audit white-box 6 pilar).
Periksa secara spesifik:
1. Upstream callers dan error-path call sites yang berpotensi pecah akibat perubahan signature fungsi atau format error.
2. Batas arsitektur dan single source of truth (nol duplikasi validator, mapper, atau kalkulasi total di dua tempat).
3. Transaksi atomik, rollback, dan pembersihan resource (rows, response body, timer, listener).
4. Tipe data, presisi uang, zona waktu UTC, serialization drift, dan konkurensi.
5. Kompleksitas algoritma (cari nested loop O(n²) atau N+1 tersembunyi di dalam loop) serta keamanan (authz/tenant isolation).
6. Integritas test: tolak test yang dilonggarkan, ditambah `.skip`/`.only`, atau over-mocked sehingga menutupi bug kontrak nyata.
Jalankan `verify-diff-hygiene.mjs` bila tersedia. Keluarkan verdict (`APPROVED` | `CHANGES REQUIRED` | `BLOCKED`), daftar temuan `[CRITICAL]` -> `[LOW]` dengan file:line, dan remediation blueprint jika belum approved.
```

---

## 3. Verifikasi State Machine & Mid-State Re-Entry (`verification-standards`)

**Kapan dipakai:** Untuk mengunci seluruh aturan transisi status pada modul berisiko finansial tinggi.

```text
Gunakan verification-standards pada modul tiket servis dan pembayaran (`internal/ticket`, `internal/payment`, dan tabel `tickets`, `payments`, `stock_movements`).
Aturan [MUST-PRESERVE]:
1. Status `lunas` hanya sah jika `sisa_bayar == 0` dan `total_bayar == total_tagihan`.
2. Pembayaran DP boleh dilakukan berkali-kali selama akumulasi `total_bayar <= total_tagihan`; kelebihan bayar wajib ditolak `422`.
3. Pembatalan tiket setelah status `sparepart_dipotong` wajib mengembalikan seluruh stok dalam satu transaksi atomik.
4. Status terminal (`selesai`, `dibatalkan`) menolak seluruh mutasi item maupun pembayaran tambahan dengan `409 Conflict`.
Fokus pengujian:
- Susun state-machine transition matrix lengkap: valid states, terminal states, valid transitions, forbidden transitions (`409`/`422`), serta mid-state re-entry (menambah atau mengurangi sparepart setelah DP pertama masuk).
- Terapkan dual-boundary assertion: cek respons HTTP/UI sekaligus baris aktual di PostgreSQL nyata serta bukti zero partial writes saat gagal di tengah jalan.
- Rancang property-based testing (urutan acak tambah item/bayar DP/batal + nilai batas BVA `0`, `-1`, `sisa-1`, `sisa`, `sisa+1`) dan target mutation testing pada percabangan kondisi status dan nominal.
Urutkan skenario dari risiko finansial dan integritas data tertinggi, lalu tulis 3 test pertama paling bernilai.
```

---

## 4. Verifikasi Idempotency, Retry & Konkurensi (`verification-standards`)

**Kapan dipakai:** Saat memastikan endpoint pembayaran, pemotongan stok, atau penerimaan barang aman dari klik ganda dan balapan request paralel.

```text
Gunakan verification-standards untuk mengaudit dan menguji ketahanan konkurensi serta idempotency pada `POST /api/v1/orders/:id/pay` dan `POST /api/v1/inventory/stock-in`.
Skenario wajib:
- Pengiriman ganda `Idempotency-Key` yang sama dengan payload identik (harus mengembalikan respons tersimpan tanpa double-charge/double-stock) vs `Idempotency-Key` yang sama dengan payload nominal berbeda (wajib `409 Conflict`).
- Barrier test: dua request pembayaran paralel menyentuh sisa tagihan Rp 100.000 dengan nominal Rp 100.000 masing-masing, dan dua request checkout paralel memperebutkan stok tersisa 1 unit (maksimal tepat 1 sukses, 1 ditolak bersih tanpa stok negatif).
- Equivalence partitioning, boundary value analysis (`0`, `-5000`, `1`, `sisa-1`, `sisa`, `sisa+1`), dan corner case (dua kondisi ekstrem bertabrakan: kupon habis + stok pas-pasan + request replay bersamaan).
- Eksekusi terhadap PostgreSQL dan router HTTP nyata (tanpa mock repository) disertai target mutation testing pada kode locking, pengecekan duplikasi, dan filter `tenant_id`.
```

---

## 5. Refactor Aman: Characterization + Differential Testing (`verification-standards`)

**Kapan dipakai:** Saat merapikan fungsi perhitungan harga, diskon bertingkat, pembulatan pajak, atau komisi legacy yang rumit tanpa boleh mengubah hasil bisnisnya.

```text
Gunakan verification-standards untuk mengamankan refactor fungsi legacy `CalculateInvoiceTotals` di `internal/billing/legacy_calc.go` agar terpecah bersih menjadi sub-fungsi yang mudah dibaca tanpa menggeser satu rupiah pun hasil bisnis.
Langkah wajib:
1. Tulis characterization test (golden master) sebelum menyentuh kode implementasi: rekam output fungsi lama untuk kasus diskon persen, diskon nominal tetap, pajak PPN 11%, pembulatan setengah ke atas, item gratis, dan batas maksimum diskon.
2. Setelah refactor, jalankan differential test yang membandingkan output implementasi lama vs baru pada ratusan kombinasi input nominal dan boundary values (0, 1, 999, 1.000.000, pecahan ganjil), serta rekonsiliasi saldo tersimpan terhadap penjumlahan ulang baris `invoice_items`.
3. Identifikasi survivor mutation testing yang paling berbahaya (operator `<` vs `<=`, urutan diskon sebelum vs sesudah pajak, pembulatan) dan tambahkan assertion penutup.
Jangan ubah ekspektasi test lama kecuali jika ditemukan bug kontrak yang disetujui secara eksplisit.
```

---

## 6. Audit Saga / Compensation, DLQ & Efek Domino (`verification-standards`)

**Kapan dipakai:** Pada alur bisnis multi-langkah yang melintasi database lokal, panggilan API pihak ketiga, dan antrean asinkron.

```text
Gunakan verification-standards pada alur multi-langkah penyelesaian order: S1 catat perubahan status order -> S2 potong stok sparepart -> S3 buat tagihan di gateway pembayaran -> S4 kirim notifikasi WhatsApp via antrean asinkron.
Fokus audit & verifikasi:
- Simulasikan kegagalan parsial pada setiap langkah S1 sampai S4 (timeout gateway di S3, crash worker setelah S2): buktikan rollback atomik atau compensating action idempoten berjalan bersih tanpa orphan state atau stok nyangkut.
- Verifikasi retry policy, exponential backoff dengan jitter, serta jalur Dead Letter Queue (DLQ) saat webhook atau pengiriman pesan gagal melebihi batas percobaan.
- Lakukan cross-module domino audit pada seluruh modul yang membaca entitas `orders` dan `inventory_items` (dashboard omzet, laporan pajak, retur barang).
- Jika tersedia JUnit XML hasil test, rekonsiliasi klaim `[verified]` memakai `node scripts/check-junit-scorecard.mjs` dan tutup dengan ringkasan mental model 3–6 baris mengenai alur data dan titik kompensasinya.
```

---

## 7. Audit Anti-Test-Theater & Validasi Evidence (`verification-standards`)

**Kapan dipakai:** Saat test suite tampak hijau semua namun bug produksi tetap lolos, atau setelah AI agent menyentuh file test eksisting.

```text
Gunakan verification-standards untuk mengaudit seluruh suite test di folder `tests/` dan perubahan file test pada 5 commit terakhir (`git log -n 5 -p -- tests/ '*_test.go' '*.test.ts'`).
Cari secara eksplisit:
- Circular verification, tautological assertion (test menyalin rumus implementasi sehingga ikut mengunci bug), loop assertion atas dataset kosong (vacuously true), dan mock berlebihan yang menyembunyikan bug kontrak HTTP/SQL.
- Gejala test theater dan oracle weakening: `.skip`, `.only`, `.fixme`, pelonggaran assertion dari nilai eksak ke `toBeDefined()`/`toBeTruthy()`, serta blind sleep (`setTimeout`/`waitForTimeout`).
Klasifikasikan setiap kegagalan atau perubahan test secara tegas sebagai: (a) app bug, (b) fixture flake, atau (c) perubahan aturan bisnis yang disengaja.
Rekonsiliasi seluruh klaim `[verified]` terhadap laporan JUnit XML menggunakan `node scripts/check-junit-scorecard.mjs` bila berkas laporan tersedia.
```

---

## 8. Real-Browser E2E & Trace Correlation (`playwright-e2e`)

**Kapan dipakai:** Saat menguji alur kritis pengguna langsung di browser nyata melawan stack production-parity (bukan API mock).

```text
Gunakan playwright-e2e (mode: Audit dan Tulis Test) untuk user journey "Kasir membuat tiket servis, menambah 2 sparepart, menerima pembayaran DP, memuat ulang halaman, lalu melunasi sisa tagihan" pada stack Docker Compose lokal production-parity (`http://localhost:8080`).
Persyaratan wajib:
- Verifikasi post-reload persistence (`await page.reload()`) untuk memastikan seluruh nominal, status, dan sisa stok benar-benar tersimpan di PostgreSQL.
- Uji skenario error dan batas: submit ganda tombol bayar (double submit), nominal melebihi sisa tagihan (`422` inline error), akses URL tiket milik tenant lain (`404`), dan respons `500` tanpa membocorkan PII atau stack trace ke UI/URL/console.
- Nol blind wait (`waitForTimeout` dilarang); gunakan assertion kondisi UI atau penantian respons jaringan deterministik.
- Korelasikan error console browser, payload jaringan, dan header `X-Request-Id`/`traceparent` ke log backend/DB (`agent-telemetry-dump.txt`).
Jalankan `node audit-playwright-specs.mjs` bila tersedia. Jangan ubah assertion test lama demi membuat suite hijau sebelum membuktikan akar masalah ada di aplikasi atau di test.
```

---

## 9. Uji Beban, Spike & Soak dengan k6 (`k6-perf`)

**Kapan dipakai:** Sebelum promo besar atau rilis produksi untuk mengetahui kapasitas nyata endpoint di staging/local parity.

```text
Gunakan k6-perf (mode: Author dan Audit) untuk endpoint `GET /api/v1/products`, `POST /api/v1/orders`, dan `POST /api/v1/orders/:id/pay` pada lingkungan staging/local parity (`http://localhost:8080` — dilarang menembak produksi).
Profil uji: smoke (10 detik, 2 RPS), load (5 menit, 80 RPS konstan), spike (lonjakan 30 detik ke 250 RPS), dan soak (15 menit, 50 RPS untuk memeriksa memory/goroutine leak).
Persyaratan wajib:
- Gunakan open-arrival rate model (`constant-arrival-rate` / `ramping-arrival-rate`) agar terbebas dari bias coordinated omission.
- Pasang SLO thresholds eksplisit (`http_req_duration` `p(95)<250`, `p(99)<600`, `http_req_failed` `<0.005`) dan safety guard otomatis (abort bila error rate >5%).
- Sertakan panduan server-side resource correlation (CPU, RAM, PostgreSQL connection pool wait, goroutine count, dan log error) untuk setiap lonjakan latensi.
Audit skrip memakai `audit-k6-scripts.mjs` bila tersedia dan tutup dengan format Performance Scorecard (`Pass`/`Fail` beserta angka aktual dan bottleneck penyebabnya).
```
