---
type: Glossary Domain
title: 07. Security & Supply Chain
description: Istilah-istilah di domain ini membahas kontrol akses aplikasi, perlindungan kredensial, pemindaian kerentanan kode/dependensi/infrastruktur, serta integritas rantai pasok perangkat lunak (supply-chain integrity).
tags:
  - glossary
status: active
generated:
  by: process:okf-bootstrap
  at: 2026-12-23T23:53:00+07:00
---

# 07. Security & Supply Chain

Istilah-istilah di domain ini membahas **kontrol akses aplikasi**, **perlindungan kredensial**, **pemindaian kerentanan kode/dependensi/infrastruktur**, serta **integritas rantai pasok perangkat lunak (*supply-chain integrity*)**.

> **Batas Domain:** Fokus pada keamanan aplikasi dan rantai pasok software. Keamanan khusus LLM/Agent (*Prompt Injection*, *Jailbreaks*, *Lethal Trifecta*, *Data Exfiltration*) dibahas di [13. AI & Agent Engineering](13-ai-dan-agent-engineering.md).

---

## AuthN vs AuthZ

- **Inti Konsep:**
  - **Authentication (AuthN):** Memverifikasi **siapa** pengguna atau layanan tersebut (jika gagal → `401 Unauthorized`).
  - **Authorization (AuthZ):** Memverifikasi **apa** yang boleh diakses atau diubah oleh identitas tersebut (jika gagal → `403 Forbidden`, atau `404 Not Found` untuk menyembunyikan keberadaan resource milik tenant lain).
- **Konteks di Dunia Kerja:** *"Endpoint ini sudah ada middleware AuthN, tapi lupa cek AuthZ apakah user itu pemilik invoice-nya."*

---

## IDOR (*Insecure Direct Object Reference*)

- **Inti Konsep:** Celah keamanan ketika pengguna A dapat membaca atau mengubah resource milik pengguna/tenant B hanya dengan menebak atau mengganti ID pada URL atau payload request (karena server gagal memeriksa kepemilikan di query/AuthZ).
- **Konteks di Dunia Kerja:** *"Ubah `WHERE id = ?` jadi `WHERE id = ? AND tenant_id = ?` supaya endpoint detail pesanan kebal IDOR."*

---

## Least Privilege

- **Inti Konsep:** Prinsip memberikan hak akses paling minimum yang benar-benar dibutuhkan oleh pengguna, service account, atau container untuk menjalankan tugasnya—tidak lebih.
- **Konteks di Dunia Kerja:** *"Worker pembaca laporan hanya butuh user PostgreSQL `SELECT`-only, bukan superuser."*

---

## SSL/TLS, JWT, & OAuth

- **Inti Konsep:**
  - **SSL/TLS:** Protokol enkripsi lalu lintas jaringan (HTTPS) agar data tidak dapat disadap atau dimodifikasi di tengah jalan (*man-in-the-middle*).
  - **JWT (*JSON Web Token*):** Token bertanda tangan (*signed*) yang membawa klaim identitas/role sehingga dapat diverifikasi secara *stateless*.
  - **OAuth:** Standar delegasi otorisasi agar aplikasi pihak ketiga bisa mengakses resource atas nama pengguna tanpa meminta password pengguna tersebut.

---

## Secrets Management & Secret Scanning

- **Inti Konsep:**
  - **Secrets Management:** Praktik menyimpan API key, password DB, dan private key di luar kode sumber (environment terenkripsi atau secret manager/vault), bukan di-hardcode di repo.
  - **Secret Scanning:** Pendeteksian otomatis (misal memakai `gitleaks`) terhadap token, API key, password, atau kredensial yang tidak sengaja masuk ke commit atau riwayat Git.
- **Konteks di Dunia Kerja:** *"Kalau satu token terlanjur ter-push ke Git, anggap sudah bocor—wajib di-revoke/rotate meskipun commit-nya sudah dihapus."*

---

## SAST (*Static Application Security Testing*)

- **Inti Konsep:** Pemindaian kode sumber untuk menemukan pola kerentanan keamanan (SQL injection, XSS, auth lemah, kriptografi tidak aman) tanpa menjalankan aplikasi.
- **Contoh Nyata:** `semgrep` (multi-bahasa), `gosec` (Go), `ruff` rule `S` / Bandit (Python).

---

## SCA (*Software Composition Analysis*)

- **Inti Konsep:** Pemindaian dependency/library pihak ketiga dan image container untuk mencari **CVE** (kerentanan keamanan yang sudah dipublikasikan).
- **Contoh Nyata:** `npm`/`bun`/`pnpm audit` (JS/TS), `govulncheck` (Go), `pip-audit` (Python), `composer audit` (PHP), dan `trivy` (container/filesystem).

---

## IaC / Misconfiguration Scan

- **Inti Konsep:** Pemeriksaan file `Dockerfile`, `compose.yml`, manifest Kubernetes, atau konfigurasi cloud terhadap setelan tidak aman (berjalan sebagai `root`, port sensitif terbuka ke publik, memakai tag image `latest` yang tidak deterministik).
- **Contoh Nyata:** `trivy config` dan `hadolint` dijalankan pada pipeline CI.

---

## Frozen Lockfile / Lockfile Integrity

- **Inti Konsep:** Memastikan proses instalasi dependency di CI memakai versi paket dan hash persis seperti yang tercatat di lockfile (`npm ci`, `pnpm install --frozen-lockfile`, `uv sync --frozen`) tanpa mengubahnya diam-diam.
- **Konteks di Dunia Kerja:** *"CI tidak boleh pakai `npm install` biasa karena bisa menarik versi minor berbahaya yang berbeda dari laptop developer."*

---

## Checksum Verification

- **Inti Konsep:** Memverifikasi hash kriptografis (umumnya SHA-256) atas biner atau skrip yang diunduh di CI/build agar terjamin tidak dimanipulasi di tengah jalan (*supply-chain integrity*).
- **Konteks di Dunia Kerja:** *"Hindari `curl | sh` tanpa verifikasi checksum SHA-256 atau versi yang di-pin."*

---

## NSA CNSA Suite 2.0 (*Post-Quantum Cryptography*)

- **Inti Konsep:** Standar algoritma kriptografi modern (termasuk persiapan *post-quantum cryptography*) untuk melindungi data sensitif jangka panjang terhadap ancaman komputer kuantum di masa depan.

---

## Keamanan Antarmuka Web (UI Security)

- **Clickjacking (*UI Redressing*):** Teknik serangan di mana halaman target disematkan di dalam `<iframe>` transparan di atas halaman jebakan agar pengguna tanpa sadar mengeklik tombol sensitif. *Mitigasi:* kirim header HTTP `Content-Security-Policy: frame-ancestors 'none'` (atau `'self'`) dan `X-Frame-Options: DENY`.
- **Reverse Tabnabbing (`window.opener`):** Celah pada tautan eksternal `target="_blank"` di browser/konteks lama ketika tab baru bisa mengubah alamat tab asal melalui `window.opener`. *Mitigasi:* selalu sertakan `rel="noopener noreferrer"` pada tautan eksternal tab baru.
- **Sensitive Data in URL & Salah Atribut `autocomplete`:** Menaruh token, OTP, password, atau PII di query string URL membuatnya tersimpan di riwayat browser, log proxy, dan header `Referer`. Pada form sensitif, gunakan `autocomplete` yang tepat (`current-password`, `new-password`, `one-time-code`) dan kirim data rahasia lewat body `POST`, bukan URL.

---

## Deny-by-Default & Trust Boundary

- **Inti Konsep:**
  - **Deny-by-Default:** Kebijakan otorisasi yang menolak seluruh akses secara bawaan kecuali terdapat izin eksplisit yang lolos pemeriksaan di sisi server.
  - **Trust Boundary:** Batas tegas tempat data berpindah dari zona tidak tepercaya (input browser, query param, webhook eksternal, output LLM) menuju zona tepercaya (state inti, database, internal RPC); seluruh input wajib divalidasi, di-parse, dan diotorisasi tepat saat melintasi batas ini.
- **Konteks di Dunia Kerja:** *"Role baru jangan otomatis mewarisi akses endpoint admin—terapkan deny-by-default dan verifikasi ulang hak akses di trust boundary server."*

---

## Risk-Tiered Security Baseline (Prevent, Limit, Detect, Recover)

- **Inti Konsep:** Pengelompokan tingkat kontrol keamanan berdasarkan risiko data (**Low / Medium / High**) lalu meninjau pertahanan dalam empat lapis: **Prevent** (mencegah eksploit lewat authz, parameterized query, validasi), **Limit** (membatasi dampak lewat rate limit, least privilege, quota), **Detect** (mencatat event keamanan tanpa membocorkan PII/secret), dan **Recover** (rollback, rotasi kunci, PITR).
- **Konteks di Dunia Kerja:** *"Untuk fitur perubahan rekening bank (High risk), kita tidak cukup di lapis Prevent—pastikan ada limit harian, audit event di Detect, dan prosedur pembekuan akun di Recover."*

---

## Business-Logic Abuse

- **Inti Konsep:** Eksploitasi alur bisnis yang sah secara sintaksis dan lolos filter keamanan teknis biasa (misal tidak ada SQLi/XSS), seperti memakai kupon berkali-kali lewat *race condition*, mengirim kuantitas negatif, melewati tahap pembayaran, atau menyalahgunakan fitur *password reset*.
- **Konteks di Dunia Kerja:** *"Endpoint checkout lolos SAST, tapi masih rentan business-logic abuse karena tidak membatasi klaim voucher per user dalam transaksi terkunci."*

---

## Parameterized Query & Output Encoding

- **Inti Konsep:** Dua pertahanan dasar terhadap serangan injeksi: **Parameterized Query** memisahkan struktur perintah SQL dari nilai input pengguna (mencegah SQL Injection), sedangkan **Output Encoding** mengonversi karakter spesial sebelum dirender ke konteks HTML/JS/atribut (mencegah XSS).
- **Konteks di Dunia Kerja:** *"Jangan merakit SQL dengan string interpolation atau menyuntikkan input user ke `v-html` tanpa sanitasi; pakai parameterized query dan output encoding."*

---

## SSRF (Server-Side Request Forgery)

- **Inti Konsep:** Kerentanan ketika server melakukan permintaan HTTP keluar ke URL yang dikendalikan pengguna tanpa pembatasan *allowlist*, IP privat, maupun endpoint metadata cloud (`169.254.169.254`), sehingga penyerang dapat memindai jaringan internal atau mencuri kredensial instance.
- **Konteks di Dunia Kerja:** *"Fitur import gambar dari URL wajib memblokir loopback, range IP privat RFC 1918, dan link-local setelah resolusi DNS untuk menutup SSRF."*

---

## Vulnerability Triage: `confirmed` vs `needs_validation`, Minimal Source Fix, & Coverage Ledger

- **Inti Konsep:** Disiplin pelaporan audit keamanan agar bebas tebakan dan *false positive*:
  - **Vulnerability Class & `confirmed` vs `needs_validation`:** Mengelompokkan temuan berdasarkan kelas kerentanan dan menandai `confirmed` hanya bila jalur eksploit terbukti di kode/runtime, atau `needs_validation` bila masih memerlukan konfirmasi konfigurasi/lingkungan eksternal.
  - **Minimal Source Fix:** Perbaikan terkecil di akar sumber kerentanan tanpa merombak arsitektur yang tidak relevan.
  - **Coverage Ledger:** Daftar eksplisit modul, endpoint, dan area yang **sudah diaudit** maupun **belum tercakup** selama sesi audit agar tidak ada titik buta yang tersembunyi.
- **Konteks di Dunia Kerja:** *"Jangan laporkan temuan spekulatif sebagai critical; tandai sebagai `needs_validation` dan cantumkan di coverage ledger area webhook yang belum sempat diperiksa."*
