---
type: Glossary Domain
title: 02. Static Analysis, Hygiene & Compiler Checks
description: Istilah-istilah di domain ini membahas pemeriksaan kode sumber tanpa menjalankannya (static gates) untuk menangkap bug sintaks, tipe, kebocoran resource, kompleksitas, duplikasi, dan pembungkaman peringatan (suppression)
tags:
  - glossary
status: active
generated:
  by: process:okf-bootstrap
  at: 2026-12-23T23:53:00+07:00
---

# 02. Static Analysis, Hygiene & Compiler Checks

Istilah-istilah di domain ini membahas **pemeriksaan kode sumber tanpa menjalankannya** (*static gates*) untuk menangkap bug sintaks, tipe, kebocoran resource, kompleksitas, duplikasi, dan pembungkaman peringatan (*suppression*) sedini mungkin.

> **Batas Domain:** Fokus pada analisis statis, kualitas penulisan kode, dan disiplin gate lokal. Batas arsitektur antar-modul (`Architecture Boundary DAG`, `Circular Dependency`) dibahas di [01. Arsitektur & Desain Kode](01-arsitektur-dan-desain-kode.md), pemindaian keamanan (SAST/SCA/Secret/IaC) di [07. Security & Supply Chain](07-security-dan-supply-chain.md), dan pengujian runtime/behavioral di [10. Testing & Verification Engineering](10-testing-dan-verification-engineering.md).

---

## Static Analysis

- **Inti Konsep:** Memeriksa kode sumber tanpa menjalankannya untuk menemukan error sintaks, tipe, pola bug, kebocoran resource, atau celah keamanan sejak dini.
- **Konteks di Dunia Kerja:** *"Jalankan static analysis sebelum PR supaya bug sepele tidak menghabiskan waktu review manusia."*
- **Bedanya dengan Istilah Mirip:** *Dynamic analysis* (unit/integration test, fuzzing, profiling) harus menjalankan program; *static analysis* hanya membaca AST, tipe, dan struktur kode.

---

## Formatter

- **Inti Konsep:** Alat yang merapikan gaya penulisan kode (spasi, indentasi, baris baru, urutan import) secara otomatis agar konsisten di seluruh tim tanpa perdebatan manual.
- **Contoh Nyata:** `prettier` / `biome` (JS/TS), `gofmt` / `goimports` (Go), `ruff format` (Python), `pint` (PHP), `shfmt` (Shell), `sqlfluff` (SQL).

---

## Linter

- **Inti Konsep:** Alat yang mendeteksi kesalahan sintaks, variabel tak terpakai, anti-pattern, bug umum, dan pelanggaran aturan kode di luar sekadar format visual.
- **Contoh Nyata:** `eslint` / `oxlint` (JS/TS), `golangci-lint` / `go vet` (Go), `ruff check` (Python), `phpstan-strict-rules` (PHP), `shellcheck` (Shell), `hadolint` (Dockerfile), `actionlint` (GitHub Actions), `yamllint` (YAML).

---

## Strict Typechecking

- **Inti Konsep:** Pemeriksaan tipe data ketat saat kompilasi (misal `strict`, `noUncheckedIndexedAccess`, `pyright strict`, PHPStan level tinggi) untuk memblokir `null`/`undefined`/tipe liar sebelum kode berjalan di produksi.
- **Konteks di Dunia Kerja:** *"Aktifkan `noUncheckedIndexedAccess` supaya akses `items[0]` memaksa pengecekan `undefined` sebelum dipakai."*

---

## Dead Code / Orphan File

- **Inti Konsep:** Kode, export, fungsi, dependency, atau file yang tidak pernah diimpor atau dipanggil lagi oleh bagian mana pun dari aplikasi.
- **Konteks di Dunia Kerja:** *"Setelah refactor checkout, jalankan `knip` atau `unused` untuk membersihkan orphan file dan dependency tak terpakai."*

---

## Cyclomatic Complexity

- **Inti Konsep:** Ukuran jumlah cabang logika independen (`if`, `else if`, `switch`/`case`, loop, operator logika) di dalam satu fungsi; makin tinggi nilainya, makin banyak skenario uji yang dibutuhkan dan makin sulit dirawat.
- **Konteks di Dunia Kerja:** *"Cyclomatic complexity fungsi `processOrder` sudah 22—pecah jadi beberapa fungsi kecil supaya gampang diuji."*

---

## Nesting Depth

- **Inti Konsep:** Kedalaman blok percabangan atau loop bersarang (misal `if` di dalam `for` di dalam `if` di dalam `switch`). Dibatasi (umumnya ≤ 3–4 level) dengan teknik *early return* agar alur tetap mudah dibaca.
- **Konteks di Dunia Kerja:** *"Balik kondisinya pakai guard clause supaya nesting depth turun dari 5 ke 2."*

---

## Code Duplication

- **Inti Konsep:** Potongan logika identik atau sangat mirip yang disalin berulang di beberapa file; berisiko menyebabkan perbaikan bug hanya diterapkan di satu salinan sementara salinan lainnya tertinggal.
- **Contoh Nyata:** Dideteksi otomatis dengan `jscpd` (multi-bahasa), `dupl` (Go), atau `pylint duplicate-code` (Python).

---

## LCOM4 (Lack of Cohesion of Methods v4)

- **Inti Konsep:** Metrik kohesi kelas (Hitz & Montazeri, 1995) yang menggunakan **graph analysis** untuk menghitung jumlah grup elemen (*connected subgraph*) yang saling terhubung melalui akses *instance variable* yang sama atau pemanggilan *method* di dalam sebuah kelas.
- **Istilah & Nilai Evaluasi:**
  - **Graph analysis:** Metode visualisasi/analisis keterhubungan *field* dan *method* untuk menentukan nilai LCOM4.
  - **Connected subgraph:** Sub-graf terhubung yang terbentuk ketika *method* mengakses *instance variable* yang sama atau saling memanggil satu sama lain.
  - **LCOM4 = 1:** Kondisi ideal; seluruh *method* dan *field* terhubung langsung maupun tidak langsung (kohesi tinggi).
  - **LCOM4 > 1:** Indikasi objektif pelanggaran *Single Responsibility Principle (SRP)*; kelas terpecah menjadi beberapa sub-graf independen.
  - **LCOM4 = 0:** Kelas tanpa *method* (contoh: *pure data container*), dievaluasi netral.
- **Konteks di Dunia Kerja:** *"Kelas `Order` punya LCOM4 = 2 karena `display()` dan `pay()` membentuk dua sub-graf terpisah; pecah jadi `OrderView` dan `OrderPayment`."* (Lihat studi kasus di [01. Arsitektur & Desain Kode](01-arsitektur-dan-desain-kode.md).)

---

## CBO (Coupling Between Objects)

- **Inti Konsep:** Salah satu metrik inti **Chidamber & Kemerer (CK)** yang menghitung jumlah kelas lain yang terhubung/bergantung dengan suatu kelas (melalui pemanggilan *method*, akses *field*, pewarisan, atau tipe parameter). Nilai CBO tinggi menandakan kelas terlalu banyak tahu tentang dunia luar dan berpotensi melanggar *Single Responsibility Principle (SRP)*.
- **Konteks di Dunia Kerja:** *"Pantau CBO bersamaan dengan LCOM4 supaya pemecahan kelas tidak sekadar menukar kohesi rendah dengan ledakan dependensi baru. Gunakan keduanya sebagai kompas desain, bukan aturan absolut."*
- **Bedanya dengan Istilah Mirip:** Berbeda dengan **Cost-Based Optimizer (CBO)** pada database engine di [04. Database Engineering & Internals](04-database-engineering-dan-internals.md).

---

## Exhaustiveness Checking

- **Inti Konsep:** Pengecekan kompilator atau linter yang memaksa **semua** kemungkinan nilai enum/union pada `switch`/`match` ditangani agar tidak ada cabang baru yang terlewat diam-diam.
- **Konteks di Dunia Kerja:** *"Kita tambah status `refunded` di union type; berkat exhaustiveness checking (`assertNever` / `exhaustive`), kompilator langsung menunjuk 4 `switch` yang belum diperbarui."*

---

## Unchecked Type Assertion / Type Escape

- **Inti Konsep:** Pemaksaan tipe tanpa validasi runtime (misal `{} as Foo`, `as any`, Go `x.(T)` tanpa pola *comma-ok*) yang membungkam type checker dan memindahkan potensi crash ke produksi.
- **Konteks di Dunia Kerja:** *"Jangan pakai `data as OrderResponse` untuk payload dari API eksternal—validasi dulu pakai schema parser."*

---

## Resource Leak Checking

- **Inti Konsep:** Deteksi otomatis terhadap resource sistem yang dibuka tetapi lupa ditutup (HTTP response body, file descriptor, cursor/rows SQL) atau error iterator yang tidak dicek (seperti `rows.Err()` di Go).
- **Contoh Nyata:** Linter `bodyclose`, `rowserrcheck`, dan `sqlclosecheck` pada `golangci-lint`.

---

## Context Propagation

- **Inti Konsep:** Kewajiban meneruskan objek pembatalan dan batas waktu (seperti `context.Context` di Go atau `AbortSignal` di JS/TS) dari handler masuk ke seluruh panggilan HTTP/DB hilir agar *timeout* dan pembatalan request bekerja menyeluruh.
- **Konteks di Dunia Kerja:** *"Jangan pakai `context.Background()` di dalam HTTP handler—teruskan `r.Context()` supaya query DB ikut berhenti kalau client menutup koneksi."*

---

## Variable Shadowing

- **Inti Konsep:** Mendeklarasikan variabel baru di scope dalam dengan nama yang sama seperti variabel di scope luar; rawan memicu bug halus karena nilai variabel luar tidak sengaja tersembunyi atau tidak terbarui.
- **Contoh Nyata:** `err := foo()` di dalam blok `if` menutupi variabel `err` milik fungsi luar.

---

## Parameter Reassignment

- **Inti Konsep:** Mengubah nilai parameter fungsi secara langsung di dalam tubuh fungsi; menyulitkan pelacakan asal data dan memicu efek samping tak terduga (terutama untuk objek/slice yang dikirim sebagai referensi).
- **Konteks di Dunia Kerja:** *"Jangan mutasi parameter `config` langsung di dalam fungsi—buat salinan lokal baru."*

---

## Blind Suppression

- **Inti Konsep:** Komentar pembungkam linter atau type checker tanpa alasan jelas atau terlalu luas cakupannya (misal `@ts-ignore`, `eslint-disable`, `# noqa`, `//nolint` polos tanpa nama aturan spesifik dan penjelasan).
- **Konteks di Dunia Kerja:** *"Dilarang pakai `//nolint` polos; sebutkan aturan spesifiknya dan alasan teknis kenapa aman diabaikan."*

---

## Unused / Stale Suppression

- **Inti Konsep:** Komentar pembungkam linter/type checker yang error aslinya sudah tidak ada lagi setelah kode di-refactor. Jika dibiarkan, komentar tersebut akan menelan error baru secara diam-diam di masa depan.
- **Contoh Nyata:** Dicegah dengan opsi `allow-unused: false` (`golangci-lint`), aturan `RUF100` (`ruff`), atau `reportUnusedDisableDirectives` (`eslint`).

---

## Boolean Trap

- **Inti Konsep:** Memanggil fungsi dengan argumen boolean posisional tanpa nama (misal `save(user, true, false)`) sehingga maksud tiap argumen tidak terbaca dari titik pemanggilan (*call site*).
- **Contoh Nyata:** Lebih jelas memakai objek/enum bernama seperti `save(user, { sendEmail: true, dryRun: false })`.

---

## Naive Datetime

- **Inti Konsep:** Objek tanggal/waktu tanpa informasi zona waktu (*timezone-unaware*, misal `datetime.now()` di Python) yang rawan bug selisih zona waktu dan *Daylight Saving Time (DST)* saat server dan pengguna berbeda lokasi.
- **Konteks di Dunia Kerja:** *"Selalu simpan waktu dalam UTC yang timezone-aware (`datetime.now(UTC)` atau `TIMESTAMPTZ` di Postgres)."*

---

## Strictness Calibration

- **Inti Konsep:** Menjaga aturan kebenaran (*correctness*) dan keamanan tetap nol toleransi, sambil menghindari aturan kosmetik bising (misal `no-magic-numbers` secara global) agar developer maupun coding agent tidak terdorong melewati gate.
- **Konteks di Dunia Kerja:** *"Aturan lint yang terlalu banyak false positive cuma bikin orang reflek mengetik `--no-verify`."*

---

## Legacy Retrofit / Baseline Quarantine

- **Inti Konsep:** Strategi mengisolasi utang pelanggaran lama pada codebase yang sudah besar (lewat file baseline, override per direktori, atau mode `--new-from-rev`) agar seluruh kode baru tetap 100% ketat tanpa menghentikan pengiriman fitur.
- **Konteks di Dunia Kerja:** *"Jangan matikan aturan strict untuk seluruh repo; karantina 120 temuan lama di baseline lalu kunci CI supaya tidak ada pelanggaran baru."*

---

## Static Ceiling

- **Inti Konsep:** Batas mendasar dari kemampuan *static analysis*: alat statis tidak mampu membuktikan kebenaran aturan bisnis, keamanan *race condition* pada transaksi database, ataupun kualitas *assertion* di dalam test suite.
- **Konteks di Dunia Kerja:** *"Lint, typecheck, dan SAST hijau itu syarat minimum—bukan bukti fitur sudah benar secara bisnis."* (Lanjutan di [10. Testing & Verification Engineering](10-testing-dan-verification-engineering.md).)

---

## Promotion Hierarchy (Hierarki Penegakan Aturan)

- **Inti Konsep:** Prinsip mendorong setiap aturan rekayasa setinggi mungkin ke mekanisme deterministik agar tidak bergantung pada kepatuhan manual atau teks instruksi AI: **1. Codebase** (tipe ketat, *Parse, Don't Validate*, DB `CHECK` constraint — [01](01-arsitektur-dan-desain-kode.md)) → **2. Static Analysis** (linter, typecheck, DAG, `diff-guard`) → **3. Verification** (integration/PBT/mutation — [10](10-testing-dan-verification-engineering.md)) → **4. Prose** (docs, `AGENTS.md`, skills) → **5. Human Review** (paling sempit: keputusan satu arah, kebijakan bisnis, perubahan test — [14](14-kolaborasi-git-dan-produk.md)).
- **Konteks di Dunia Kerja:** *"Jangan tambah satu paragraf lagi di `CLAUDE.md` untuk melarang import lintas layer—promosikan jadi rule linter atau CI gate."*

---

## Peta Cepat Tool Static Analysis & Hygiene per Bahasa

| Kategori | JS/TS/Vue | Go | Python | Laravel PHP | Infra / SQL |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Format** | `prettier`, `biome` | `gofmt`, `goimports` | `ruff format` | `pint` | `shfmt`, `sqlfluff` |
| **Lint & Bug-Class** | `eslint`, `oxlint`, `eslint-plugin-vue`, `eslint-comments` | `golangci-lint` (v2), `go vet` | `ruff check` | `pint`, `phpstan-strict-rules` | `shellcheck`, `hadolint`, `actionlint`, `yamllint` |
| **Type Check** | `tsc`, `vue-tsc` | Kompilator Go + `staticcheck` | `pyright` | Larastan / PHPStan | `vacuum` / `redocly` (OpenAPI) |
| **Dead Code** | `knip` | `unused`, `unparam`, `go mod tidy` | `deptry`, `ARG`, `ERA` | PHPStan | — |
| **Duplication** | `jscpd` | `dupl` | `pylint duplicate-code` / `jscpd` | `jscpd` | — |
| **Layer DAG** | `dependency-cruiser` | `depguard` | `import-linter` | Pest `arch()`, `deptrac` | — |
