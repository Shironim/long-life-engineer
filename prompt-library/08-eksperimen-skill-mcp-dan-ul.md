---
type: Prompt Guide
title: "08. Lab Eksperimen: 2–3 Skill + MCP Server + Ubiquitous Language"
description: "Eksperimen perancangan prompt tingkat lanjut yang memperluas formula 3 elemen di prompt-reference.md menjadi 4 elemen aktif, dengan batas disiplin maksimal 2–3 skill yang saling melengkapi dalam satu prompt:"
tags:
  - prompt-library
status: active
generated:
  by: process:okf-bootstrap
  at: 2026-12-23T23:53:00+07:00
---

# 08. Lab Eksperimen: 2–3 Skill + MCP Server + Ubiquitous Language

Eksperimen perancangan prompt tingkat lanjut yang memperluas formula 3 elemen di [prompt-reference.md](../prompt-reference.md) menjadi **4 elemen aktif**, dengan batas disiplin **maksimal 2–3 skill** yang saling melengkapi dalam satu prompt:

$$\text{2–3 Skill (Invarian + Workflow + Skrip Oracle)} + \text{MCP Server (Sensor/Oracle Langsung)} + \text{Ubiquitous Language} + \text{Kontrak Output \& Guardrail}$$

**Mengapa menambahkan MCP server mengubah kualitas output secara drastis?**
- **Tanpa MCP:** AI hanya menebak hubungan antar-file lewat `grep`/pembacaan manual parsial, rawan melewatkan *upstream caller*, halusinasi API library versi baru, atau mengklaim UI "sudah rapi" tanpa melihat layar yang dirender.
- **Dengan MCP:** Agen memperoleh **fakta deterministik** sebelum dan sesudah bertindak — graf AST/ADP (`septum`), dampak komponen & keputusan arsitektur (`strata`), kontrak OpenAPI (`openapi-mcp`), dokumentasi resmi terkini (`context7`), inspeksi Chrome CDP nyata (`spector`), referensi visual produksi (`inspo`), serta ledger bukti *fail-closed* (`verity`).

> **Aturan batas 2–3 skill:** Jangan menumpuk lebih dari 3 skill sekaligus dalam satu giliran agar konteks tidak bising dan peran tidak saling bertabrakan. Setiap skill harus memiliki peran ortogonal — satu untuk **standar domain/arsitektur**, satu untuk **bahasa/framework/UI atau keamanan**, dan satu lagi untuk **verifikasi/review independen**.

---

## Peta Peran MCP Server di Mesin Ini

| MCP Server | Peran dalam Prompt | Tool Kunci |
| :--- | :--- | :--- |
| `septum` | Analisis AST, graf impor, siklus/ADP, *layer policy*, & *impact* lintas bahasa (Go/TS/PHP/Python) | `septum_map`, `septum_symbol`, `septum_slice`, `septum_boundary` |
| `strata` | Peta workspace frontend/fullstack (Vue/Nuxt/React), dependensi state, rute terdampak, & memori keputusan | `get_wake_up`, `map_workspace`, `explain_component`, `get_change_impact`, `get_untested_components`, `remember_decision` |
| `openapi-mcp` | Indeks endpoint/skema lazy, diagnostik kontrak, & diff *breaking vs non-breaking* | `openapi_inspect`, `openapi_query`, `openapi_diagnostics`, `openapi_diff` |
| `context7` | Dokumentasi resmi & API versi terkini sebelum menulis kode library/framework | `resolve-library-id`, `query-docs` |
| `inspo` | Referensi komposisi situs produksi nyata (hanya saat belum ada *design system*) | `recommend`, `search_screens`, `get_screen`, `get_reference_jsx` |
| `spector` | Forensik browser Chrome nyata via CDP: overflow, WCAG 2.2, cascade CSS, interaksi, & screenshot Before/After | `spector_attach`, `spector_picker`, `spector_diagnose`, `spector_tabs`, `spector_interact`, `spector_capture_screenshot` |
| `verity` | Orkestrator verifikasi *diff-first* & ledger bukti *fail-closed* (`ALLOW`/`BLOCK`) | `verity_plan`, `verity_verify`, `verity_record_evidence`, `verity_dossier` |

---

## Eksperimen 1 — Audit Arsitektur & Drift Kontrak API Seluruh Proyek

- **Kombinasi Skill (3):** `backend-standards` + `go-standards` + `code-verifier`
- **MCP Server (2):** `septum` + `openapi-mcp`
- **Kapan paling efektif:** Sebelum refactor besar atau saat ingin memetakan seluruh *circular dependency*, pelanggaran ADP, dan ketidaksinkronan `openapi.yml` sekaligus berbasis AST aktual — bukan tebakan pencarian teks.

```text
Audit seluruh projek secara read-only menggunakan kombinasi backend-standards, go-standards, dan code-verifier.
Langkah MCP wajib (jangan menebak dari grep sebelum fakta AST & kontrak dibaca):
1. Jalankan `septum_map` dengan `action: "audit_architecture"` dan `include_risk_signals: true` (lengkapi dengan `action: "catalog"`, `dependency_granularity: "file"`, `include_analysis: true`) untuk memetakan domain topology, SCC cycles/circular dependency, hub coupling, dan pelanggaran Acyclic Dependencies Principle (ADP) lintas presentation layer, service layer, domain layer, dan data layer.
2. Jalankan `openapi_diagnostics` lalu `openapi_inspect` (`target: "endpoints"`) untuk memeriksa drift kontrak: endpoint tanpa skema respons `4xx`/`5xx`, skema auth yang hilang, dan ketidaksesuaian dengan error format RFC 9457.
3. Pada 3 siklus/hub dengan blast radius tertinggi, panggil `septum_symbol` (`action: "impact"`) untuk memverifikasi upstream callers dan error-path call sites yang terdampak.

Istilah domain & standar yang wajib diperiksa:
- Inward boundaries (Transport -> Service/Application -> Domain <- Data/Infrastructure) tanpa kebocoran ORM/HTTP DTO ke domain.
- Consumer-defined interface di Go (hindari interface besar prematur di producer) dan explicit error wrapping (`%w`).
- Context propagation, goroutine lifecycle safety, serta nil interface trap / slice aliasing pada jalur kritis.

Guardrail: Mode murni read-only — jangan ubah kode atau spesifikasi. Perlakukan hasil `unknown` dari MCP sebagai belum terverifikasi, bukan bersih.
Output: Short-circuit scorecard (Gate 0–2), tabel siklus ADP (`siklus | layer bocor | file:line | pemutus minimal`), daftar contract drift OpenAPI, dan roadmap refactor bertahap terurut dari risiko tertinggi.
```

---

## Eksperimen 2 — Implementasi Transaksi Uang & Stok Multi-Tenant Berisiko Tinggi

- **Kombinasi Skill (3):** `backend-standards` + `sql-database-standards` + `verification-standards`
- **MCP Server (3):** `verity` + `septum` + `openapi-mcp`
- **Kapan paling efektif:** Saat mengerjakan perubahan *one-way door* (skema pembayaran, cicilan DP, pemotongan stok) yang membutuhkan pengecekan pra-edit, pagar impor lintas layer, diff kontrak API, dan bukti verifikasi *fail-closed*.

```text
Implementasikan dukungan pembayaran DP parsial berulang pada endpoint `POST /api/v1/tickets/:id/payments` memakai kombinasi backend-standards, sql-database-standards, dan verification-standards.

Urutan MCP wajib:
1. Sebelum mengedit file apa pun, panggil `verity_plan` untuk memeriksa invariant yang cocok di `.verity/invariants.yml`, risiko duplikasi, dan blast-radius consumers; lalu panggil `septum_symbol` (`action: "impact"`) pada handler dan service tiket eksisting serta `septum_boundary` (`scope: "file"` dengan `proposed_imports`) sebelum menambah impor baru.
2. Setelah migrasi dan kontrak OpenAPI diperbarui, jalankan `openapi_diff` (`base_spec_path` vs `target_spec_path`) untuk membuktikan perubahan bersifat non-breaking dan seluruh status `404`/`409`/`422` terdokumentasi.
3. Setelah implementasi dan test selesai, jalankan `verity_verify` (`candidate: "working-tree"`) lalu ringkas hasilnya lewat `verity_dossier`.

Aturan [MUST-PRESERVE]:
1. Setiap query wajib terisolasi `tenant_id` dari klaim auth server; akses lintas tenant wajib mengembalikan `404`.
2. Pembayaran DP boleh berulang selama `total_bayar <= total_tagihan`; kelebihan bayar ditolak `422` dan dijaga DB constraint `CHECK (paid_amount <= total_amount)`.
3. Pengiriman ulang `Idempotency-Key` identik mengembalikan respons tersimpan tanpa double-charge; payload berbeda dengan key sama wajib `409 Conflict`.
4. Pemotongan stok multi-SKU menggunakan atomic transaction dan lock ordering (`ORDER BY sku_id ASC` sebelum `SELECT ... FOR UPDATE`).

Guardrail: Jangan ubah test eksisting untuk memaksa lulus. Jangan menganggap status `UNKNOWN` atau `UNVERIFIED` dari `verity_verify` sebagai `ALLOW`. Gunakan pola expand-contract untuk migrasi PostgreSQL (`TIMESTAMPTZ` UTC, integer rupiah, `CREATE INDEX CONCURRENTLY`).
Output: Bukti test dual-boundary (HTTP + baris PostgreSQL nyata + barrier concurrency test), hasil `openapi_diff`, status gate `verity_verify`, dan mental model 4 baris alur data serta titik rollback.
```

---

## Eksperimen 3 — Investigasi Bug Frontend Vue + Forensik UI Live

- **Kombinasi Skill (3):** `bug-trace` + `vue-standards` + `ui-craft`
- **MCP Server (2):** `strata` + `spector`
- **Kapan paling efektif:** Saat satu komponen bermasalah sekaligus secara **logika/reaktivitas** (stale UI, *zombie loading*, kebocoran watcher) **dan** secara **visual/aksesibilitas** (overflow mobile, kontras dark mode, *touch target* sempit).

```text
Selidiki dan perbaiki komponen `src/components/InvoiceFilterDrawer.vue` yang kadang menampilkan data faktur dari filter sebelumnya (stale UI), spinner tidak pernah berhenti saat API mengembalikan 500 (zombie loading), dan layout filter terpotong di layar mobile 375×812 pada dark mode. Gunakan kombinasi bug-trace, vue-standards, dan ui-craft.

Urutan MCP wajib:
1. Mulai dengan `strata` (`get_wake_up`) untuk memuat konteks workspace dan keputusan arsitektur aktif, lalu panggil `explain_component` pada `src/components/InvoiceFilterDrawer.vue` (dan `get_change_impact` + `get_untested_components` pada composable terkait) untuk memetakan kontrak props/emits, state deps, affected routes, dan test yang ada.
2. Sambungkan ke browser lokal melalui `spector_attach` (`cdp_url: "auto"` atau session aktif), navigasi ke rute daftar faktur dengan `spector_tabs`, jalankan `spector_diagnose` pada viewport desktop `1440×900` dan mobile `375×812` di light & dark mode (periksa overflow/clipping, rasio kontras WCAG 2.2 AA, tiered touch target `<24px` error / `24–43px` advisory, serta CSS cascade), dan ambil baseline via `spector_capture_screenshot`.
3. Setelah perbaikan minimal di akar masalah, jalankan ulang `spector_diagnose` dan `spector_capture_screenshot` untuk perbandingan Before vs After (bila ada elemen yang di-pin user via `Alt+P`, panggil `spector_picker` `get` di awal dan `verify` di akhir).

Fokus istilah domain:
- Backward dataflow tracing menuju upstream invariant violation (race condition async tanpa `AbortController`, reset loading di `finally`).
- Reactivity loss (`toRefs`/`storeToRefs`), cleanup watcher/listener di `onScopeDispose`, dan state ownership (filter berada di URL query, bukan salinan state lokal).
- Interactive state matrix (`default`, `hover`, `focus-visible`, `disabled`, `loading`, `empty`, `error`) dan semantic design tokens.

Guardrail: Jangan tambal gejala dengan `setTimeout` atau `overflow: hidden` paksa. Pertahankan perilaku komponen lain yang berbagi store yang sama.
Output: Rantai akar masalah (`file:line`), ringkasan diff temuan `spector_diagnose` Before vs After, hasil test regresi, dan status `[verified]` vs `[untested]`.
```

---

## Eksperimen 4 — Mendesain Halaman Publik Baru (Referensi Nyata → Implementasi → SEO Agen AI)

- **Kombinasi Skill (3):** `ui-craft` + `frontend-standards` + `agent-first-seo`
- **MCP Server (3):** `inspo` + `context7` + `spector`
- **Kapan paling efektif:** Saat membangun halaman publik *greenfield* yang belum memiliki design system, membutuhkan komposisi visual berkelas tanpa terlihat seperti template generik, memakai API framework terbaru, dan harus siap diindeks mesin pencari serta agen AI.

```text
Rancang dan bangun halaman landing publik produk SaaS bengkel `bengkelos.id` (belum memiliki design system) dengan kombinasi ui-craft, frontend-standards, dan agent-first-seo.

Urutan MCP wajib (patuhi budget referensi agar konteks tetap tajam):
1. Panggil `inspo` secara terukur: 1x `recommend` (arah visual: editorial B2B presisi tinggi, light & dark mode kontras kuat, tanpa gaya template SaaS ungu generik), maksimal 2x `search_screens`, lalu `get_screen` pada 3 referensi terpilih untuk mengekstrak struktur komposisi, proporsi whitespace, dan ritme tipografi (ambil komposisinya, tetap patuhi WCAG 2.2 AA).
2. Sebelum menulis kode integrasi framework, Tailwind CSS v4, atau generator JSON-LD/sitemap, panggil `context7` (`resolve-library-id` -> `query-docs`) untuk memverifikasi API dan opsi konfigurasi versi terbaru yang dipakai proyek ini.
3. Setelah build dan serve lokal, jalankan `spector_attach` -> `spector_diagnose` dan `spector_capture_screenshot` di `1440×900` dan `375×812` (light & dark mode) untuk membuktikan nol overflow, kontras WCAG 2.2 AA, fokus keyboard `focus-visible`, dan kestabilan `CLS`.

Standar domain wajib:
- Visual hierarchy, spacing rhythm 4pt/8pt, tabular numerals pada blok harga/metrik, dan complete state coverage pada form demo/kontak (loading, inline `422`, sukses, `500`).
- Non-blocking loading untuk Core Web Vitals (`LCP`, `INP`, `CLS`), viewport `100dvh`, dan zero FOUC dark mode.
- Agentic Discoverability di hasil build `dist/`: `/llms.txt`, Markdown mirror halaman utama, dokumentasi header `Accept: text/markdown` + `Vary: Accept`, crawler governance di `robots.txt` (membedakan search bot vs training bot), Schema.org `@graph` terhubung via `@id`, tag `canonical`, dan `sitemap.xml`.

Guardrail: Jangan panggil `inspo` lagi setelah 3 referensi terkunci. Jangan klaim SEO atau visual lulus sebelum artefak aktual di `dist/` (via `verify-agent-seo.mjs`) dan screenshot `spector` diperiksa.
Output: 3 referensi komposisi yang diadopsi beserta alasannya, daftar file implementasi, temuan `spector_diagnose`, dan laporan verifikasi `dist/` SEO/AEO/GEO.
```

---

## Eksperimen 5 — Migrasi Library Frontend Tanpa Halusinasi API

- **Kombinasi Skill (3):** `vue-standards` + `frontend-standards` + `verification-standards`
- **MCP Server (3):** `context7` + `strata` + `verity`
- **Kapan paling efektif:** Saat memigrasikan pustaka validasi form, router, atau state di aplikasi Vue 3 / Nuxt ketika API lama sudah *deprecated* dan memori pelatihan model rawan mencampur sintaks versi lama vs baru.

```text
Migrasikan seluruh form validasi transaksi di `src/views/` dari API versi lama ke versi terbaru library validasi yang tercatat di `package.json`, memakai kombinasi vue-standards, frontend-standards, dan verification-standards.

Urutan MCP wajib:
1. Panggil `strata` (`get_wake_up` lalu `map_workspace` `view: "files"` dan `get_untested_components`) untuk menginventarisasi seluruh file form yang terdampak beserta tingkat cakupan test saat ini.
2. Sebelum mengubah satu baris kode pun, panggil `context7` (`resolve-library-id` -> `query-docs`) untuk mengonfirmasi sintaks resmi, breaking changes, serta pola integrasi TypeScript terbaru dari library validasi tersebut. Catat versi eksak dan halaman doc yang dirujuk.
3. Panggil `verity_plan` sebelum edit untuk mengunci daftar invariant dan blast radius, lalu setelah migrasi selesai jalankan `verity_verify` (`candidate: "working-tree"`) dan `check-vue-traps.mjs` bila tersedia.

Standar domain wajib:
- Runtime payload narrowing yang ketat di batas form dan pemetaan error RFC 9457 inline per field (`aria-invalid` + `aria-describedby`).
- Nol reactivity loss (`toRefs`), nol `as any` / `@ts-ignore`, dan lifecycle cleanup watcher saat unmount.
- Characterization test sebelum migrasi pada aturan batas nominal (`0`, negatif, desimal, melebihi sisa tagihan) agar perilaku bisnis tidak diam-diam bergeser.

Guardrail: Jangan menebak opsi API yang tidak dikonfirmasi `context7`. Bila `context7` tidak mengembalikan dokumentasi library tertentu, laporkan eksplisit sebagai belum terverifikasi alih-alih mengarang sintaks.
Output: Tabel file termigrasi + status test (`[verified]` vs `[untested]`), daftar breaking change resmi dari `context7`, dan status gate `verity_verify`.
```

---

## Eksperimen 6 — Audit Pra-Rilis Keamanan, Observabilitas & Bukti Terikat Diff

- **Kombinasi Skill (3):** `secure-by-default` + `observability-standards` + `playwright-e2e`
- **MCP Server (3):** `openapi-mcp` + `spector` + `verity`
- **Kapan paling efektif:** Sebagai gerbang akhir sebelum merilis modul sensitif (auth, pembayaran, multi-tenant) — menyatukan audit kontrak, bukti runtime browser, dan *evidence ledger* `verity` dalam satu `diff_fingerprint`.

```text
Jalankan audit pra-rilis terfokus pada seluruh perubahan branch saat ini untuk alur autentikasi, pembayaran, dan manajemen pengguna memakai kombinasi secure-by-default, observability-standards, dan playwright-e2e.

Urutan MCP wajib:
1. Panggil `openapi_query` untuk memetakan seluruh operasi mutasi (`POST`/`PUT`/`PATCH`/`DELETE`) yang tidak memiliki `security` scheme atau belum mendefinisikan respons `401`/`403`/`404`/`429`.
2. Jalankan `verity_verify` (`candidate: "working-tree"`, `verbosity: "summary"`). Untuk setiap rute di `ui_plan` yang dikembalikan `verity_verify`, navigasi dan periksa langsung memakai `spector_tabs`, `spector_interact` (uji klik aksi utama dan error state), serta `spector_diagnose` untuk memastikan tidak ada kebocoran error internal di UI maupun console.
3. Catat hasil pemeriksaan UI (atau waiver eksplisit dengan alasan teknis bila rute tidak dapat diuji) melalui `verity_record_evidence` yang terikat pada `diff_fingerprint` saat ini, lalu hasilkan ringkasan 60 detik dengan `verity_dossier`.

Standar domain wajib:
- Trust boundary, deny-by-default, isolasi tenant `404` (anti-IDOR), serta perlindungan business-logic abuse dan webhook replay.
- Single telemetry facade, propagasi W3C `traceparent` dari browser ke backend, state-transition lineage pada mutasi kritis, low-cardinality RED/USE metrics, dan zero-trust PII/secret redaction di log maupun URL.
- Post-reload persistence (`page.reload()`), nol `waitForTimeout`, dan klasifikasi tegas `confirmed` vs `needs_validation` untuk setiap celah keamanan.

Guardrail: Jangan mengeluarkan status siap rilis bila `verity_verify` masih menyisakan `gate.unwaived_blocking` atau `verification="UNKNOWN"`. Jangan melemahkan assertion test agar pipeline hijau.
Output: `verity_dossier` lengkap, tabel endpoint dari `openapi_query`, matriks 4-boundary observabilitas, temuan `confirmed` vs `needs_validation` dengan `file:line`, dan daftar blocker rilis (jika ada).
```

---

## Eksperimen 7 — Memecah Komponen Monolit Frontend Tanpa Regresi

- **Kombinasi Skill (3):** `frontend-standards` + `shadcn-vue` + `code-verifier`
- **MCP Server (3):** `strata` + `septum` + `spector`
- **Kapan paling efektif:** Saat halaman checkout/dashboard sudah membengkak di atas 1.000 baris dan perlu dipecah menjadi sub-komponen `shadcn-vue` dengan bukti terukur bahwa kesehatan arsitektur meningkat dan tampilan tidak berubah rusak.

```text
Pecah komponen monolit `src/views/OrderCheckoutView.vue` menjadi sub-komponen terfokus berbasis `shadcn-vue` dan Tailwind CSS v4 tanpa mengubah perilaku bisnis, memakai kombinasi frontend-standards, shadcn-vue, dan code-verifier.

Urutan MCP wajib:
1. Panggil `strata` (`map_workspace` dengan `view: "health"`, `snapshot: "save"`) dan `explain_component` pada `OrderCheckoutView.vue` untuk menyimpan baseline sinyal kesehatan arsitektur serta memetakan seluruh state deps dan test yang ada.
2. Sebelum memindahkan blok kode lintas file, baca potongan kode sumber terverifikasi hash memakai `septum_symbol` (`action: "read_slice"` agar aman dari `STALE_SOURCE`) dan periksa Screenshot baseline via `spector_capture_screenshot` (`1440×900` dan `375×812`, light & dark mode).
3. Setelah pemecahan selesai, jalankan `strata` (`map_workspace` dengan `view: "health"`, `snapshot: "diff"`) untuk membuktikan metrik kompleksitas/monolit membaik, simpan rationale pemisahan komponen lewat `remember_decision`, lalu ambil ulang `spector_capture_screenshot` untuk perbandingan visual Before vs After.

Standar domain wajib:
- State ownership tunggal (server cache vs URL vs local UI vs store) — hindari prop drilling berlapis atau duplikasi state hasil salinan props.
- Semantic design tokens dari `components.json` dan `src/style.css`, komposisi `Field` lengkap untuk input checkout, serta headless primitive Reka UI agar fokus keyboard `Dialog`/`Sheet` tetap utuh.
- Short-circuit funnel `code-verifier`: nol logika bisnis terduplikasi, nol regression pada error state `422`/`500`, dan nol perubahan assertion test eksisting tanpa alasan eksplisit.

Guardrail: Jangan menimpa kustomisasi lokal di `src/components/ui/` tanpa menampilkannya lebih dulu.
Output: Diff metrik `strata` (`snapshot: "diff"`), daftar komponen baru beserta tanggung jawab tunggalnya, perbandingan visual `spector`, dan verdict `code-verifier` (`APPROVED` | `CHANGES REQUIRED`).
```

---

## Panduan Memilih Kombinasi: 1 Skill vs 2–3 Skill + MCP

| Jenis Pekerjaan | Rekomendasi Konfigurasi | Alasan |
| :--- | :--- | :--- |
| Tugas lokal kecil (ganti teks, 1 fungsi helper, 1 bug deterministik jelas) | **1 skill** saja (tanpa MCP berat) | Hemat token dan latensi; pembacaan file langsung sudah cukup. |
| Audit arsitektur, kontrak API, atau refactor lintas modul | **2–3 skill + `septum` (+ `openapi-mcp`)** | Graf AST dan diff kontrak menghilangkan tebakan *upstream caller* dan *ADP*. |
| Perubahan uang, stok, multi-tenant, atau *one-way door* | **2–3 skill + `verity` + `septum`/`openapi-mcp`** | Gate *fail-closed* mengikat perubahan dengan bukti fisik dan *diff fingerprint*. |
| Bug/refactor UI Vue/Nuxt atau halaman baru | **2–3 skill + `strata` + `spector` (+ `inspo`/`context7`)** | Memadukan peta state statis dengan verifikasi render/WCAG 2.2 Chrome nyata. |
| Migrasi versi library atau integrasi API baru | **2–3 skill + `context7` + `strata`/`verity`** | Mencegah halusinasi sintaks versi lama sebelum menyentuh kode. |

> **Hindari anti-pattern:** Jangan menjalankan *implementasi* dan *audit final independen* di giliran yang sama bila risikonya tinggi. Jalankan implementasi dengan `2–3 skill + MCP orientasi`, lalu mulai sesi terpisah untuk verifikasi independen (`verification-standards` / `code-verifier` + `verity_verify`).
