---
type: Prompt Guide
title: 04. Quality Gates, Security & Observability
description: "Prompt konkret untuk day-one-gates, observability-standards, secure-by-default, dan security-audit. Rujukan istilah: 02. Static Analysis & Hygiene, 07. Security & Supply Chain, dan 08. DevOps, Cloud & Observability."
tags:
  - prompt-library
status: active
generated:
  by: process:okf-bootstrap
  at: 2026-12-23T23:53:00+07:00
---

# 04. Quality Gates, Security & Observability

Prompt konkret untuk `day-one-gates`, `observability-standards`, `secure-by-default`, dan `security-audit`. Rujukan istilah: [02. Static Analysis & Hygiene](../glossary/02-static-analysis-dan-code-quality.md), [07. Security & Supply Chain](../glossary/07-security-dan-supply-chain.md), dan [08. DevOps, Cloud & Observability](../glossary/08-devops-cloud-dan-observability.md).

---

## 1. Retrofit Quality Gate Lokal pada Repo Eksisting (`day-one-gates`)

**Kapan dipakai:** Saat proyek sudah berjalan beberapa bulan tanpa Git hooks ketat dan tim ingin mengunci kualitas pada kode baru tanpa memblokir seluruh *legacy debt* sekaligus.

```text
/day-one-gates legacy retrofit untuk repositori ini.
Preflight: deteksi stack bahasa, package manager, skrip CI eksisting, serta ketersediaan binary lokal (`lefthook`, `gitleaks >= v8.19`, `node`, dan linter stack) sebelum menulis atau mengubah file konfigurasi.
Target penerapan:
- Hook `pre-commit` cepat (<3 detik, staged-only: formatter, linter relevan, dan `gitleaks git --pre-commit --staged`), `commit-msg` (Conventional Commits), serta `pre-push` dengan paritas penuh terhadap perintah `check` di CI (CI parity).
- Salin `check-diff-guard.sh` dan `check-observability.mjs` ke `scripts/` dengan mode baseline quarantine agar pelanggaran lama terkarantina tetapi 100% kode baru atau yang diubah wajib lolos ketat (Promotion Hierarchy).
- Jangan melemahkan aturan typecheck/linter, jangan menambah suppression baru, dan jangan gunakan `--no-verify`.
Buktikan hasil akhir dengan menjalankan perintah full `check` dan tampilkan output lulus/gagal aktualnya.
```

---

## 2. Audit Observabilitas, Lineage & PII Redaction (`observability-standards`)

**Kapan dipakai:** Saat tim sering kesulitan melacak kenapa transaksi nyangkut di produksi atau khawatir ada token/PII bocor ke log.

```text
Gunakan observability-standards (mode: Audit read-only) pada seluruh alur autentikasi, checkout, pembayaran, dan worker pengiriman webhook di layanan backend serta error handler frontend.
Periksa secara spesifik:
- Single telemetry facade: laporkan setiap `console.log`, `fmt.Println`, `print`, `dd()`, atau inisialisasi logger terpecah di luar facade terpusat, serta pastikan tujuan ekspor telemetri eksplisit dan source map frontend diunggah privat (bukan publik di `dist/`).
- Propagasi W3C `traceparent` dari browser -> API gateway -> backend -> worker, pemakaian atribut OpenTelemetry terkini (`service.version`, `deployment.environment.name`, `code.function.name` — tandai atribut deprecated), dan aturan log-once di error boundary.
- State-transition lineage pada mutasi bisnis kritis (apakah log memuat `entity.type`, `entity.id`, `operation.step`, `state.previous -> state.current`, dan `transaction.rollback`).
- Low-cardinality RED/USE metric labels (tolak `user_id`, `order_id`, atau raw URL di label metrik), zero-trust PII/secret redaction di logger, kelengkapan definisi operational alerting (condition, threshold, owner, runbook, fire test), serta kebijakan retention, sampling, dan access control log.
Jalankan `node scripts/check-observability.mjs --root . --strict` dan tutup dengan matriks 4-boundary serta status kesiapan produksi.
```

---

## 3. Baseline Keamanan Harian untuk Perubahan Fitur Berisiko (`secure-by-default`)

**Kapan dipakai:** Saat meninjau perubahan yang menyentuh otorisasi pengguna, uang, kuota, upload file, atau webhook eksternal.

```text
Gunakan secure-by-default pada seluruh perubahan git diff branch saat ini terhadap `origin/main` yang menyentuh endpoint upload bukti transfer, persetujuan pembayaran, dan reset password.
Klasifikasikan level risiko data (Low/Medium/High), petakan trust boundary beserta aktornya, lalu audit keempat lapis pertahanan (prevent, limit, detect, recover):
- Server-side object dan action authorization (deny-by-default, anti-IDOR lintas tenant/user), parameterized query, output encoding, validasi MIME/ukuran/ekstensi upload file, serta secret handling (nol secret di kode, URL query, atau `.env` yang ter-commit).
- Business-logic abuse: manipulasi nominal negatif, race condition klaim voucher/saldo ganda, webhook replay tanpa verifikasi signature HMAC, dan token reset password yang tidak kedaluwarsa atau bisa dipakai ulang.
- Security event logging untuk kegagalan login, eskalasi hak akses, dan penolakan rate limit tanpa membocorkan password, OTP, atau PII mentah.
Sertakan bukti verifikasi nyata (`file:line` dan hasil eksekusi test bila ada) dan nyatakan celah yang belum diuji; jangan klaim aman tanpa bukti.
```

---

## 4. Audit Kerentanan Mendalam Seluruh Codebase (`security-audit`)

**Kapan dipakai:** Sebelum peluncuran produksi besar atau setelah integrasi fitur multi-tenant, pembayaran, SSRF, atau LLM agent.

```text
Gunakan security-audit (mode: full audit) pada seluruh source code repositori ini (API server, background worker, skema database, frontend SPA, dan konfigurasi container/CI).
Petakan seluruh trust boundary dan klasifikasikan setiap temuan secara ketat sebagai `confirmed` (terbukti lewat jalur kode atau eksekusi nyata) atau `needs_validation` (bergantung pada konfigurasi reverse proxy/cloud eksternal) — jangan menebak eksploit tanpa bukti file:line.
Fokus audit mencakup:
- Auth/session handling (cookie flag `HttpOnly`/`Secure`/`SameSite`, rotasi sesi, JWT algorithm/expiry validation) dan isolasi data multi-tenant (IDOR horizontal & vertikal).
- Injection (SQLi, command injection, template injection, XSS), SSRF pada fitur fetch URL/ekspor PDF eksternal, dan path traversal pada upload/download file.
- Supply chain (lockfile tidak frozen, action GitHub tidak di-pin, image container unpinned), serta potensi DoS / resource exhaustion (query tanpa batas pagination, upload tanpa batas ukuran, regex ReDoS).
- Bila repositori memakai integrasi LLM/agent: periksa direct/indirect prompt injection dan data exfiltration (Lethal Trifecta).
Berikan minimal source fix untuk setiap temuan `confirmed` dan sertakan coverage ledger berisi modul/endpoint yang belum sempat diaudit.
```
