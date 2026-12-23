---
type: Prompt Guide
title: 07. Resep Orkestrasi Multi-Skill (End-to-End Konkret)
description: Contoh alur kerja berurutan untuk skenario besar di mana user bertindak sebagai orchestrator. Jalankan satu tahap per giliran atau sesi terpisah — terutama pisahkan tahap implementasi dari tahap audit/verifikasi agar tid
tags:
  - prompt-library
status: active
generated:
  by: process:okf-bootstrap
  at: 2026-12-23T23:53:00+07:00
---

# 07. Resep Orkestrasi Multi-Skill (End-to-End Konkret)

Contoh alur kerja berurutan untuk skenario besar di mana **user bertindak sebagai orchestrator**. Jalankan **satu tahap per giliran atau sesi terpisah** — terutama pisahkan tahap implementasi dari tahap audit/verifikasi agar tidak terjadi *circular verification*.

---

## Resep 1: Membangun Fitur Multi-Tenant Berisiko Tinggi (Uang & Stok)

**Skenario:** Menambah fitur pembayaran cicilan DP berulang & pemotongan stok otomatis pada tiket servis multi-tenant.

1. **Tahap 1 — Pangkas Scope (`product-owner-thinking`, sesi read-only):**
   ```text
   /product-owner-thinking (strictly read-only, jangan ubah kode). Stress-test fitur pembayaran cicilan DP berulang pada tiket servis multi-tenant: bedakan MVP bernilai tinggi (DP parsial berulang, cetak kwitansi, batal + retur stok) dari over-engineering (jadwal cicilan bunga otomatis, pengingat denda), dan tetapkan guardrail metric sengketa tagihan. Berhenti pada Pause Gate Stage 1.
   ```
2. **Tahap 2 — Kontrak & Skema (`sql-database-standards` + `backend-standards`):**
   ```text
   Gunakan sql-database-standards dan backend-standards untuk merancang migrasi PostgreSQL 17 (tabel `ticket_payments` dengan `tenant_id`, `idempotency_key` unik, `CHECK (amount > 0)`, `CHECK (paid_amount <= total_amount)`, `TIMESTAMPTZ` UTC) dan kontrak endpoint `POST /api/v1/tickets/:id/payments` (RFC 9457, atomic transaction, lock ordering). Jangan ubah kode dulu — tampilkan rancangan DDL dan daftar caller terdampak.
   ```
3. **Tahap 3 — Baseline Keamanan & Observabilitas (`secure-by-default` + `observability-standards`):**
   ```text
   Setelah implementasi selesai, tinjau `git diff` dengan secure-by-default (isolasi tenant `404`, otorisasi role kasir/owner, abuse nominal negatif/replay) dan tambahkan state-transition lineage (`entity.type=ticket`, `operation.step=record_payment`, `state.previous -> state.current`, `transaction.rollback`) lewat telemetry facade tunggal dengan zero-trust PII redaction.
   ```
4. **Tahap 4 — Verifikasi Independen (`verification-standards`, sesi terpisah):**
   ```text
   Gunakan verification-standards pada `POST /api/v1/tickets/:id/payments` di sesi bersih ini. Uji state-machine transition matrix, mid-state re-entry (tambah sparepart setelah DP pertama), barrier concurrency test dua pembayaran paralel terhadap sisa tagihan sama, `Idempotency-Key` replay vs `409` payload mismatch, dan dual-boundary assertion terhadap PostgreSQL nyata.
   ```
5. **Tahap 5 — Review Akhir & Commit (`code-verifier` → `atomic-commit`):**
   ```text
   Gunakan code-verifier pada `git diff origin/main...HEAD` dengan short-circuit funnel Gate 0–2. Jika verdict APPROVED, lanjutkan dengan atomic-commit menggunakan path eksplisit dan urutan dependensi (migrasi -> domain/service -> handler -> tests).
   ```

---

## Resep 2: Investigasi & Perbaikan Bug Selisih Saldo di Produksi

**Skenario:** Laporan akhir hari menunjukkan selisih Rp 75.000 antara total kas masuk dan penjumlahan `payments` pada satu cabang.

1. **Tahap 1 — Baca Lineage & Trace (`observability-standards`):**
   ```text
   Gunakan observability-standards (mode: Audit read-only) untuk menelusuri log terstruktur dan `trace_id` untuk tiket `TKT-202612-0042` pada rentang waktu 2026-12-23T06:00Z sampai 2026-12-23T12:00Z. Identifikasi setiap perubahan `state.previous -> state.current` dan indikasi `transaction.rollback` atau retry yang gagal.
   ```
2. **Tahap 2 — Akar Masalah & Blast Radius (`bug-trace`):**
   ```text
   Gunakan bug-trace untuk melakukan backward dataflow tracing dari selisih Rp 75.000 pada laporan penutupan kasir menuju sumber upstream invariant violation pertama. Hitung blast radius pada cabang lain dan tabel turunan, lalu usulkan minimal source fix.
   ```
3. **Tahap 3 — Kunci dengan Regression Test (`verification-standards`):**
   ```text
   Gunakan verification-standards untuk menulis regression test yang gagal sebelum perbaikan dan lulus sesudah perbaikan (red-then-green) pada kasus pembulatan/pembatalan tersebut, ditambah cross-module domino audit pada laporan pajak dan ekspor CSV harian.
   ```
4. **Tahap 4 — Gate & Commit (`code-verifier` → `atomic-commit`):**
   ```text
   Jalankan code-verifier pada `git diff` perbaikan bug dan pastikan tidak ada test eksisting yang diubah tanpa klasifikasi. Setelah APPROVED, buat satu atomic commit dengan pesan `fix(billing): prevent stale remaining balance after partial cancellation` menggunakan atomic-commit.
   ```

---

## Resep 3: Refactor Modul Kalkulasi Legacy Tanpa Mengubah Perilaku Bisnis

**Skenario:** Membersihkan `internal/billing/legacy_calc.go` sepanjang 600 baris tanpa menggeser satu rupiah pun hasil transaksi lama.

1. **Tahap 1 — Rekam Golden Master (`verification-standards`):**
   ```text
   Gunakan verification-standards untuk menulis characterization test (golden master) terhadap `internal/billing/legacy_calc.go` sebelum kode apa pun diubah. Rekam minimal 40 skenario nominal, diskon bertingkat, pajak PPN, pembulatan, dan batas nol.
   ```
2. **Tahap 2 — Refactor Terstruktur (`go-standards`):**
   ```text
   Gunakan go-standards untuk memecah `internal/billing/legacy_calc.go` menjadi fungsi murni kecil tanpa mengubah signature publik maupun perilaku kalkulasi. Pastikan `go vet ./...` dan `go test -race ./...` lulus.
   ```
3. **Tahap 3 — Differential & Mutation Test (`verification-standards`):**
   ```text
   Gunakan verification-standards untuk menjalankan differential test antara snapshot golden master lama dan implementasi baru pada 500 kombinasi input BVA, lalu triase survivor mutation testing pada operator pembulatan dan batas diskon.
   ```
4. **Tahap 4 — Audit Diff (`code-verifier`):**
   ```text
   Gunakan code-verifier pada `git diff` untuk memverifikasi nol duplikasi baru, nol test lama yang dilonggarkan, dan peningkatan net code health.
   ```

---

## Resep 4: Inisiasi Proyek Baru (Go + PostgreSQL + Vue) sampai Deploy VPS-3

**Skenario:** Menyiapkan repositori baru `inventory-app` dari nol hingga siap produksi tanpa downtime.

1. **Tahap 1 — Pasang Quality Gate (`day-one-gates`):**
   ```text
   /day-one-gates greenfield setup untuk repositori `inventory-app` (backend Go 1.24 + frontend Vue 3 TypeScript + PostgreSQL 17). Pasang `lefthook`, `gitleaks`, strict typecheck, `check-diff-guard.sh`, dan CI parity pada `pre-push`.
   ```
2. **Tahap 2 — Bangun Fondasi Data & UI (`sql-database-standards`, `backend-standards`, `frontend-standards`):**
   ```text
   Rancang migrasi awal PostgreSQL 17 dengan anti-corruption invariants (`NOT NULL`, `FOREIGN KEY`, `CHECK`, `TIMESTAMPTZ` UTC), API CRUD stok berbasis inward boundaries dan RFC 9457, serta layar daftar stok Vue 3 yang memiliki state ownership bersih, `AbortController`, dan non-happy route states lengkap.
   ```
3. **Tahap 3 — Kemas untuk VPS-3 (`config-deploy-vps-3`):**
   ```text
   /config-deploy-vps-3 onboarding baru untuk `inventory-app` (domain `inv.example.com`, GHCR `ghcr.io/org-name/inventory-app`). Terapkan off-host build, nol `ports:`/`container_name:`, non-root `read_only`, `AUTO_MIGRATE=false`, anti-OOM limits, `/healthz`, dan validasi `docker compose -f compose.yml config -q`.
   ```
4. **Tahap 4 — Verifikasi End-to-End & Beban (`playwright-e2e` → `k6-perf`):**
   ```text
   Jalankan playwright-e2e pada stack `compose.local.yml` untuk alur tambah/kurangi stok lintas reload browser, lalu susun dan jalankan k6-perf profil load 50 RPS pada endpoint `GET /api/v1/items` dengan threshold `p(95)<200ms` dan korelasi resource server.
   ```

---

## Resep 5: Rilis Publik Website Dokumentasi / SaaS

**Skenario:** Memeriksa kesiapan akhir sebelum domain publik `docs.example.com` dibuka untuk pengguna umum dan crawler AI.

1. **Tahap 1 — Audit UI & Aksesibilitas (`ui-craft`):**
   ```text
   Gunakan ui-craft (mode: Audit) pada landing page, halaman harga, dan halaman dokumentasi desktop `1440×900` maupun mobile `375×812`. Pastikan kontras WCAG 2.2 AA, focus-visible, ukuran target sentuh, dan interactive state matrix lengkap.
   ```
2. **Tahap 2 — Poles Copy Publik & Error (`writing-craft`):**
   ```text
   Gunakan writing-craft untuk mengetatkan headline landing page, deskripsi fitur, FAQ, dan pesan error form kontak dalam Bahasa Indonesia yang lugas, konsisten secara terminologi, dan bebas filler.
   ```
3. **Tahap 3 — Discoverability Mesin Pencari & Agen AI (`agent-first-seo`):**
   ```text
   Gunakan agent-first-seo (mode: Audit) pada hasil build `dist/`: verifikasi `/llms.txt`, Markdown mirrors, content negotiation `Accept: text/markdown`, crawler governance di `robots.txt`, Schema.org `@graph`, `canonical`, dan `sitemap.xml`.
   ```
4. **Tahap 4 — Review Keamanan Terfokus (`security-audit`):**
   ```text
   Gunakan security-audit (mode: focused review) pada form kontak publik, header HTTP CSP/HSTS di konfigurasi Nginx/edge, dan tautan eksternal (`rel="noopener noreferrer"`). Klasifikasikan setiap temuan sebagai `confirmed` atau `needs_validation`.
   ```
5. **Tahap 5 — Uji E2E & Beban Ringan (`playwright-e2e` → `k6-perf`):**
   ```text
   Verifikasi navigasi halaman utama, pencarian dokumentasi, perpindahan dark mode tanpa FOUC, dan pengiriman form kontak lewat playwright-e2e, lalu jalankan k6-perf profil smoke dan load 100 RPS terhadap staging sebelum switch DNS produksi.
   ```
