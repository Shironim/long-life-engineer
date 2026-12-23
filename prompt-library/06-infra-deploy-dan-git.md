---
type: Prompt Guide
title: 06. Infra, Deploy & Git
description: "Prompt konkret untuk devsecops-standards, config-deploy-vps-3, dan atomic-commit. Rujukan istilah: 08. DevOps, Cloud & Observability dan 14. Kolaborasi, Git & Produk."
tags:
  - prompt-library
status: active
generated:
  by: process:okf-bootstrap
  at: 2026-12-23T23:53:00+07:00
---

# 06. Infra, Deploy & Git

Prompt konkret untuk `devsecops-standards`, `config-deploy-vps-3`, dan `atomic-commit`. Rujukan istilah: [08. DevOps, Cloud & Observability](../glossary/08-devops-cloud-dan-observability.md) dan [14. Kolaborasi, Git & Produk](../glossary/14-kolaborasi-git-dan-produk.md).

---

## 1. Hardening Container & Audit Konfigurasi Infra (`devsecops-standards`)

**Kapan dipakai:** Saat meninjau `Dockerfile`, `compose.yml`, konfigurasi Nginx/Traefik, dan workflow CI sebelum deploy ke server produksi.

```text
Gunakan devsecops-standards (mode: Audit config) pada `Dockerfile`, `compose.yml`, `nginx.conf`, `.dockerignore`, dan `.github/workflows/deploy.yml` repositori ini.
Periksa secara spesifik:
- Least-privilege container: user non-root (`USER`), pinned image tag/digest (bukan `:latest` atau `:alpine` tanpa versi), `read_only: true`, `cap_drop: [ALL]`, `no-new-privileges`, `pids_limit`, `HEALTHCHECK`, batas CPU/memori anti-OOM, `.dockerignore` bebas `.env`/`.git`, serta nol secret tertanam di build arg atau image layer.
- Ingress segmentation: pastikan PostgreSQL, Redis, dan endpoint metrik/admin tidak ter-expose ke `0.0.0.0`, header TLS/security lengkap (`HSTS`, `X-Content-Type-Options`, `frame-ancestors`), batas ukuran body/rate limit di reverse proxy, serta rotasi log `json-file` (`max-size`, `max-file`).
- Jika perlu melakukan verifikasi di server live, lakukan read-only live triage terlebih dahulu dan minta konfirmasi eksplisit sebelum perintah mutasi, restart container, atau migrasi.
Jalankan `node scripts/check-containers.mjs --root .` bila tersedia dan laporkan temuan terurut `[CRITICAL]` -> `[LOW]` dengan file:line.
```

---

## 2. Onboarding & Konfigurasi Deploy VPS-3 (`config-deploy-vps-3`)

**Kapan dipakai:** Saat menyiapkan seluruh ekosistem deployment (multi-stage Dockerfile, Compose produksi, Compose lokal, dan GitHub Actions GHCR + ZDD) untuk layanan Go API + Vue SPA pada arsitektur VPS-3.

```text
/config-deploy-vps-3 onboarding baru untuk proyek `bengkel-api` (backend Go 1.24 dengan PostgreSQL 17 + Redis 7, domain target `api-bengkel.example.com`, repositori `ghcr.io/org-name/bengkel-api`, direktori stack `/opt/stacks/apps/bengkel-api`).
Pastikan seluruh guardrail VPS-3 terpenuhi tanpa pengecualian:
- Off-host build di GitHub Actions ke `ghcr.io` dengan tag SHA 12 karakter (bukan `:latest`), BuildKit cache mount + `type=gha`, dan scan Trivy `CRITICAL`.
- Produksi `compose.yml`: nol `build:`, nol `ports:` publik (pakai `expose:` + label Traefik di jaringan `proxy`), nol `container_name:`, pinned base image tag, non-root `appuser`, `read_only: true`, `tmpfs`, `cap_drop: [ALL]`, `no-new-privileges`, serta batas anti-OOM (`cpus`, `mem_limit`, `GOMAXPROCS`, `GOMEMLIMIT` ~80%).
- Network alias unik (`bengkel-api`) di jaringan `proxy`/`data`/`obs`, `AUTO_MIGRATE=false` saat runtime (migrasi dijalankan sebagai satu langkah terpisah sebelum `docker rollout`), rotasi log `json-file`, graceful shutdown `SIGTERM`, dan endpoint `/healthz`.
- Hasilkan juga `compose.local.yml` dan `.env.example` (tanpa `.env` asli).
Validasi sintaks menggunakan `docker compose -f compose.yml config -q` dan laporkan setiap prasyarat aplikasi yang belum ada (misal handler `SIGTERM` atau `/healthz`).
```

---

## 3. Menyusun & Merapikan Commit Git Atomik (`atomic-commit`)

**Kapan dipakai:** Saat working tree berisi banyak perubahan lintas modul (skema, kode inti, UI, test, dokumentasi) dan perlu dipecah menjadi riwayat Git yang bersih dan aman di-bisect.

```text
Gunakan atomic-commit untuk meninjau seluruh perubahan yang belum di-commit pada working tree (`git status` dan `git diff`), lalu susun rencana pengelompokan menjadi commit atomik yang terurut berdasarkan dependensi:
1. Skema database, migrasi, dan kontrak tipe bersama.
2. Logika domain dan service backend.
3. Komponen UI/view frontend yang memakai kontrak tersebut.
4. Pengujian regresi/integrasi.
5. Dokumentasi dan konfigurasi pendukung (jika relevan).
Aturan wajib: setiap commit harus self-contained dan build-safe, gunakan path staging eksplisit (`git add path/to/file`, dilarang `git add -A`), dan tulis pesan Conventional Commits yang ringkas namun menjelaskan *apa* dan *mengapa*.
Tampilkan tabel rencana pengelompokan file beserta pesan commit terlebih dahulu sebelum mengeksekusi `git commit`.
```
