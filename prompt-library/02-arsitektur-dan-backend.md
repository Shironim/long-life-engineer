---
type: Prompt Guide
title: 02. Arsitektur & Backend
description: "Prompt konkret untuk backend-standards, sql-database-standards, dan go-standards, mencakup audit seluruh proyek maupun audit/refactor modul spesifik. Rujukan istilah: 01. Arsitektur & Desain Kode, 03. Backend & API Desig"
tags:
  - prompt-library
status: active
generated:
  by: process:okf-bootstrap
  at: 2026-12-23T23:53:00+07:00
---

# 02. Arsitektur & Backend

Prompt konkret untuk `backend-standards`, `sql-database-standards`, dan `go-standards`, mencakup audit **seluruh proyek** maupun audit/refactor modul spesifik. Rujukan istilah: [01. Arsitektur & Desain Kode](../glossary/01-arsitektur-dan-desain-kode.md), [03. Backend & API Design](../glossary/03-backend-dan-api-design.md), [04. Database Engineering](../glossary/04-database-engineering-dan-internals.md), dan [09. OS, Concurrency & Runtime](../glossary/09-os-concurrency-dan-runtime-systems.md).

---

## 1. Audit Seluruh Proyek: Circular Dependency & Pelanggaran ADP (`backend-standards`)

**Kapan dipakai:** Saat ingin memetakan kesehatan arsitektur seluruh codebase dalam satu kali audit read-only.

```text
Audit seluruh projek dan laporkan circular dependency lintas presentation layer, service layer, domain layer, dan data layer.
Laporkan setiap pelanggaran Acyclic Dependencies Principle (ADP) beserta rantai impor lengkapnya (misal file A -> file B -> file C -> file A) dengan referensi file:line.
Gunakan backend-standards (mode: Audit read-only) dan periksa:
- Inward boundaries (Transport/Presentation -> Service/Application -> Domain <- Data/Infrastructure): tandai setiap impor balik tempat domain layer atau service layer bergantung langsung ke HTTP framework, DTO serialisasi, atau driver/model ORM.
- Package/modul yang saling mengimpor (mutual import) dan file utility global yang berubah menjadi pusat coupling antar-fitur.
- Upaya perbaikan terkecil untuk memutus setiap siklus (inversion via consumer-defined interface, pemisahan DTO boundary, atau memindahkan tipe bersama ke kernel kecil).
Urutkan temuan dari siklus paling berbahaya (menyentuh auth, pembayaran, stok, atau core domain) dengan tabel: siklus | layer yang bocor | file:line | solusi pemutus minimal.
```

---

## 2. Audit Endpoint Pembayaran & Konkurensi (`backend-standards`)

**Kapan dipakai:** Sebelum merilis perubahan pada alur transaksi uang, pemotongan stok, atau webhook multi-tenant.

```text
Gunakan backend-standards (mode: Audit read-only) pada modul pembayaran dan checkout (POST /api/v1/orders/:id/pay dan POST /api/v1/webhooks/payment).
Periksa secara spesifik:
- Fail-fast boundary validation sebelum I/O database atau panggilan HTTP eksternal, serta pemetaan domain error terpusat ke RFC 9457 (tanpa membocorkan SQL error atau stack trace).
- Atomic transaction dan lock ordering deterministik (ORDER BY sku_id ASC sebelum SELECT ... FOR UPDATE) saat memotong stok beberapa item sekaligus.
- Idempotency-Key (`INSERT ... ON CONFLICT`) untuk replay request identik vs respons `409 Conflict` saat payload tidak cocok, serta verifikasi signature HMAC + jendela timestamp + deduplikasi event_id untuk webhook replay.
- Strict tenant isolation: pastikan seluruh query memuat `tenant_id` dari klaim auth server dan mengembalikan `404` untuk akses lintas tenant guna mencegah enumerasi ID.
- Upstream callers dan error-path call sites yang ikut terdampak jika kontrak error atau status transaksi berubah.
Jalankan skrip check-backend.mjs bila tersedia. Urutkan temuan [CRITICAL] -> [LOW] dengan referensi file:line dan saran source fix minimal.
```

---

## 3. Audit Skema, Query Lambat & Migrasi Zero-Downtime (`sql-database-standards`)

**Kapan dipakai:** Saat mereview migrasi SQL PostgreSQL produksi atau query laporan yang menyebabkan CPU database tinggi.

```text
Gunakan sql-database-standards pada seluruh berkas migrasi di folder migrations/ dan query pencarian faktur pada fungsi ListInvoicesByTenantAndDateRange.
Konteks database: PostgreSQL 17, volume tabel `invoices` saat ini 2,4 juta baris dan `invoice_items` 9,1 juta baris, berjalan dengan target zero-downtime deployment.
Periksa secara spesifik:
- Anti-corruption invariants di level skema: keberadaan NOT NULL, FOREIGN KEY tanpa orphan record, UNIQUE untuk mencegah duplikasi nomor faktur per tenant, CHECK (`paid_amount >= 0`, `paid_amount <= total_amount`), tipe integer/numeric untuk uang (nol float), dan `TIMESTAMPTZ` UTC.
- Analisis query plan menggunakan `EXPLAIN (ANALYZE, BUFFERS)` untuk menemukan sequential scan pada filter `tenant_id`, `status`, dan `created_at`, serta potensi N+1 query saat mengambil daftar item.
- Risiko DDL table lock pada seluruh migrasi: tandai `CREATE INDEX` tanpa `CONCURRENTLY`, penambahan kolom `NOT NULL` tanpa strategi aman, serta perubahan nama/tipe kolom yang melanggar pola expand-contract migration.
Jalankan skrip check-migrations.mjs jika relevan dan laporkan prosedur rollback serta kesiapan PITR apabila migrasi gagal di tengah jalan.
```

---

## 4. Audit Kualitas Paket & Konkurensi Go (`go-standards`)

**Kapan dipakai:** Saat melakukan review seluruh modul service Go sebelum merge atau sebelum beban produksi meningkat.

```text
Gunakan go-standards (mode: Audit read-only) pada seluruh paket di bawah direktori internal/.
Periksa secara spesifik:
- Consumer-defined interfaces: laporkan interface berukuran besar yang didefinisikan prematur di paket producer/repository, serta tempat yang mengembalikan tipe konkret padahal pemakai butuh kontrak minimal.
- Explicit error wrapping (`fmt.Errorf("...: %w", err)`, pemeriksaan `errors.Is`/`errors.As`), dan deteksi error yang ditelan diam-diam (`_ = ...`).
- Propagasi `context.Context` dari HTTP handler sampai query database dan outbound HTTP client (wajib menyertakan timeout eksplisit), serta goroutine lifecycle safety (nol goroutine leak tanpa pembatalan `ctx.Done()` atau mekanisme tunggu saat graceful shutdown).
- Go memory dan type gotchas: slice aliasing pada helper yang melakukan `append`, nil interface trap saat mengembalikan pointer error bertipe, unchecked type assertion tanpa pola `v, ok`, dan lupa `defer rows.Close()` / `defer resp.Body.Close()`.
Tutup laporan dengan hasil eksekusi aktual `go vet ./...`, linter Go yang terpasang, dan `go test -race ./...`.
```
