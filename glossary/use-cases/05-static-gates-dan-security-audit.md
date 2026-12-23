---
type: Playbook
title: "05. Use Case: Static Gates, Hygiene & Security Audit"
description: Skenario penggunaan istilah Static Analysis, Hygiene & Compiler Checks, Security & Supply Chain, DevOps & CI/CD, serta Kolaborasi & Git saat menyiapkan quality gate, meninjau PR, atau mengeraskan pipeline CI.
tags:
  - glossary
status: active
generated:
  by: process:okf-bootstrap
  at: 2026-12-23T23:53:00+07:00
---

# 05. Use Case: Static Gates, Hygiene & Security Audit

Skenario penggunaan istilah [Static Analysis, Hygiene & Compiler Checks](../02-static-analysis-dan-code-quality.md), [Security & Supply Chain](../07-security-dan-supply-chain.md), [DevOps & CI/CD](../08-devops-cloud-dan-observability.md), serta [Kolaborasi & Git](../14-kolaborasi-git-dan-produk.md) saat menyiapkan *quality gate*, meninjau PR, atau mengeraskan pipeline CI.

---

## 1. Memasang Static Gate pada Proyek Legacy Tanpa Memblokir Rilis
- **Situasi:** Tim ingin mengaktifkan *linter* dan *strict typechecking* di repositori lama yang sudah memiliki ratusan peringatan tanpa menghentikan pengiriman fitur baru.
- **Tanpa Istilah (Kabur):**
  *"Tolong nyalain linter yang ketat di repo ini, tapi jangan bikin semua PR jadi gagal gara-gara kode lama."*
- **Dengan Istilah Presisi:**
  *"Terapkan **legacy retrofit / baseline quarantine** (`--new-from-rev` atau baseline file) supaya seluruh kode baru wajib lolos **strict typechecking**, **exhaustiveness checking**, dan nol **blind suppression**, sementara temuan lama dikarantina. Lakukan **strictness calibration**—tahan nol toleransi untuk aturan correctness dan **resource leak checking**, hindari aturan kosmetik bising agar tim tidak terdorong bypass. Pastikan **unused suppression** langsung digagalkan."*
- **Istilah Kunci:** `Legacy retrofit / baseline quarantine`, `Strict typechecking`, `Exhaustiveness checking`, `Blind suppression`, `Unused suppression`, `Strictness calibration`, `Resource leak checking` ([02. Static Analysis](../02-static-analysis-dan-code-quality.md)).

---

## 2. Menghentikan Bug Diam-Diam & Kebocoran di Review PR
- **Situasi:** PR baru memaksa tipe `any` untuk payload eksternal, mengabaikan penutupan response HTTP, dan menaruh komentar `//nolint` tanpa alasan.
- **Tanpa Istilah (Kabur):**
  *"Kode PR ini kelihatan agak berisiko dan ada beberapa peringatan yang dimatikan, tolong diperbaiki dulu ya."*
- **Dengan Istilah Presisi:**
  *"Ada tiga **blocker** di PR ini: pertama, ganti **unchecked type assertion / type escape** (`data as Order`) dengan pendekatan **parse, don't validate** di batas masuk agar tipe tidak valid mustahil masuk ke domain. Kedua, tutup HTTP body dan cek `rows.Err()` (**resource leak checking**) serta teruskan `r.Context()` (**context propagation**). Ketiga, hapus **blind suppression** `//nolint` polos—jika benar-benar diperlukan, sebutkan aturan spesifik dan alasan teknisnya. Cek juga apakah ada **boolean trap** atau **naive datetime** tanpa timezone."*
- **Istilah Kunci:** `Blocker`, `Unchecked type assertion / type escape`, `Parse, don't validate`, `Resource leak checking`, `Context propagation`, `Blind suppression`, `Boolean trap`, `Naive datetime` ([01. Arsitektur](../01-arsitektur-dan-desain-kode.md), [02. Static Analysis](../02-static-analysis-dan-code-quality.md), [14. Kolaborasi & Git](../14-kolaborasi-git-dan-produk.md)).

---

## 3. Menutup Celah Arsitektur & Kontrak OpenAPI di CI
- **Situasi:** Kode `domain/` mulai mengimpor library HTTP/ORM secara langsung, dan client hasil generate tidak lagi sinkron dengan `openapi.yml`.
- **Tanpa Istilah (Kabur):**
  *"Jangan biarkan kode bisnis langsung import library database, dan pastikan spesifikasi API-nya selalu sinkron dengan kode."*
- **Dengan Istilah Presisi:**
  *"Tambahkan **architecture fitness functions** dengan aturan **architecture boundary DAG** di CI (`dependency-cruiser` / `depguard` / `import-linter`) untuk melarang `domain` mengimpor `http`/`sql`/`ui` serta memblokir **circular dependency**. Untuk API, jalankan **OpenAPI static linting**, **breaking-change gate** (`oasdiff`) terhadap branch utama, **consumer-driven contract testing (CDC / `Pact`)** agar *consumer* lain tidak ikut patah, dan cek **codegen drift** dengan `generate && git diff --exit-code`."*
- **Istilah Kunci:** `Architecture fitness functions`, `Architecture boundary DAG`, `Circular dependency`, `OpenAPI static linting`, `Breaking-change gate`, `Consumer-driven contract testing (CDC)`, `Codegen drift` ([01. Arsitektur](../01-arsitektur-dan-desain-kode.md), [03. Backend & API](../03-backend-dan-api-design.md)).

---

## 4. Audit Keamanan Aplikasi & Rantai Pasok (Supply Chain) di Pipeline CI
- **Situasi:** Tim merilis API multi-tenant baru dan mengunduh beberapa dependency pihak ketiga serta tool biner di workflow GitHub Actions.
- **Tanpa Istilah (Kabur):**
  *"Tolong pastikan pipeline CI dan kode API kita aman sebelum rilis ke produksi."*
- **Dengan Istilah Presisi:**
  *"Lengkapi gate **SAST** (`semgrep`/`gosec`), **SCA** (`audit`/`govulncheck`/`trivy`), **secret scanning** (`gitleaks`), dan **IaC / misconfiguration scan** (`hadolint`/`trivy config`). Kunci instalasi dengan **frozen lockfile**, wajibkan **checksum verification** SHA-256 untuk biner unduhan, dan samakan perintah lokal (`pre-push`) dengan server lewat **CI parity** yang **offline-deterministic**. Di sisi endpoint, audit **AuthN vs AuthZ** dan pastikan setiap query memakai filter tenant agar kebal **IDOR**."*
- **Istilah Kunci:** `SAST`, `SCA`, `Secret scanning`, `IaC / misconfiguration scan`, `Frozen lockfile`, `Checksum verification`, `CI parity`, `Offline-deterministic check`, `AuthN vs AuthZ`, `IDOR` ([07. Security & Supply Chain](../07-security-dan-supply-chain.md), [08. DevOps & CI/CD](../08-devops-cloud-dan-observability.md)).

---

## 5. Menyaring PR Coding Agent dengan Risk-Based Merge Gates & Harness Hemat Konteks
- **Situasi:** Coding agent menghasilkan banyak PR setiap hari; reviewer manusia kewalahan membaca semua diff, sementara log CI yang panjang memenuhi *context window* agent saat memperbaiki error.
- **Tanpa Istilah (Kabur):**
  *"Bikin aturan supaya aku nggak perlu review PR kecil hasil AI, tapi perubahan penting dan bypass aturan tetap harus aku cek."*
- **Dengan Istilah Presisi:**
  *"Terapkan **promotion hierarchy**: dorong aturan dari teks `AGENTS.md` (**feedforward guides**) ke tipe ketat, linter, dan **feedback sensors** CI. Pasang job **`diff-guard`** untuk memblokir bypass baru (`.skip`, `.only`, `//nolint`, `# noqa`, `# type: ignore`, `@phpstan-ignore`, `as any`) serta menandai file test/snapshot yang diubah, dihapus, atau di-*rename*. Terapkan **risk-based merge gates** lewat **`CODEOWNERS` & branch protection** agar perubahan `auth`, `billing`, `/db/migrations/`, `openapi.yml`, dan file test wajib *human review*. Atur reporter CI ringkas (**context-efficient backpressure**) supaya agent hanya menerima diff kegagalan, dan ubah tiap bug berulang menjadi rule permanen (**compound engineering loop**)."*
- **Istilah Kunci:** `Promotion hierarchy`, `Feedforward guides vs feedback sensors`, `Diff-level anti-bypass guard`, `Risk-based merge gates`, `CODEOWNERS & branch protection`, `Context-efficient backpressure`, `Compound engineering loop` ([02. Static Analysis](../02-static-analysis-dan-code-quality.md), [10. Testing & Verification](../10-testing-dan-verification-engineering.md), [13. AI & Agent](../13-ai-dan-agent-engineering.md), [14. Kolaborasi & Git](../14-kolaborasi-git-dan-produk.md)).
