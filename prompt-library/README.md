---
type: Prompt Guide
title: Prompt Library — Contoh Konkret Siap Pakai (25 Skill Global)
description: "Kumpulan prompt konkret siap salin-tempel untuk mengarahkan AI coding agent menggunakan 25 skill global di mesin ini. Seluruh contoh merujuk langsung ke domain, lapisan arsitektur, nama file/endpoint nyata, angka batas, "
tags:
  - prompt-library
status: active
generated:
  by: process:okf-bootstrap
  at: 2026-12-23T23:53:00+07:00
---

# Prompt Library — Contoh Konkret Siap Pakai (25 Skill Global)

Kumpulan **prompt konkret siap salin-tempel** untuk mengarahkan AI coding agent menggunakan 25 skill global di mesin ini. Seluruh contoh merujuk langsung ke domain, lapisan arsitektur, nama file/endpoint nyata, angka batas, aturan bisnis, dan skrip verifikasi deterministik — **tanpa placeholder kosong** seperti `[nama modul]`, `...`, atau `(isi sendiri)`.

> **Mengapa bebas placeholder?** Template dengan bagian kosong seperti *"fokuskan (domain, modul yang diminta dikerjakan)"* memaksa pembaca menebak tingkat spesifisitas yang benar dan sering kembali menjadi prompt kabur. Sebaliknya, melihat prompt utuh yang langsung siap dijalankan — baik untuk **audit seluruh proyek** maupun **modul spesifik** — memberi patokan presisi yang nyata.

---

## Anti-Pattern vs Prompt Konkret

| Jenis | Contoh Prompt | Mengapa Bermasalah / Lebih Baik |
| :--- | :--- | :--- |
| **Anti-pattern (kabur)** | `"tolong cek arsitektur projek ini apakah sudah rapi"` | Output AI bersifat probabilistik; model akan mengembalikan daftar saran umum tanpa memeriksa batas dependensi nyata. |
| **Anti-pattern (template kosong)** | `"Gunakan backend-standards pada [modul/endpoint]. Fokuskan (domain, modul yang diminta dikerjakan). Aturan: [aturan bisnis]."` | Masih menyisakan ruang kosong untuk ditebak user; tidak menunjukkan bentuk aturan bisnis atau pertanyaan domain yang tajam. |
| **Konkret (cakupan seluruh proyek)** | `"Audit seluruh projek dan laporkan circular dependency lintas presentation layer, service layer, domain layer, dan data layer. Laporkan setiap pelanggaran Acyclic Dependencies Principle (ADP) beserta rantai impornya dari file:line ke file:line."` | Langsung mengeksekusi pemeriksaan nyata pada seluruh source code tanpa perlu mengisi template. |
| **Konkret (cakupan modul spesifik)** | `"Gunakan backend-standards (mode: Audit read-only) pada modul checkout dan pembayaran (POST /api/v1/orders/:id/pay). Periksa inward boundaries, idempotency key (`INSERT ... ON CONFLICT`, 409 payload mismatch), lock ordering saat memotong stok multi-SKU, dan isolasi tenant (404 lintas tenant)."` | Langsung mengunci kontrak HTTP, mekanisme konkurensi, dan kriteria gagal dengan istilah *Ubiquitous Language* dari [Glossary](../glossary/README.md). |

---

## Struktur Modul

| Urutan | File | Cakupan Skill |
| :--- | :--- | :--- |
| 01 | [Discovery, Riset & Strategi](01-discovery-riset-dan-strategi.md) | `first-principles`, `product-owner-thinking`, `deep-research`, `10x-ambition` |
| 02 | [Arsitektur & Backend](02-arsitektur-dan-backend.md) | `backend-standards`, `sql-database-standards`, `go-standards` |
| 03 | [Frontend, UI & Discoverability](03-frontend-ui-dan-discoverability.md) | `frontend-standards`, `vue-standards`, `shadcn-vue`, `ui-craft`, `writing-craft`, `agent-first-seo` |
| 04 | [Quality Gates, Security & Observability](04-quality-gates-security-dan-observability.md) | `day-one-gates`, `observability-standards`, `secure-by-default`, `security-audit` |
| 05 | [Review, Debugging & Verification](05-review-debugging-dan-verification.md) | `bug-trace`, `code-verifier`, `verification-standards` (5 skenario), `playwright-e2e`, `k6-perf` |
| 06 | [Infra, Deploy & Git](06-infra-deploy-dan-git.md) | `devsecops-standards`, `config-deploy-vps-3`, `atomic-commit` |
| 07 | [Resep Orkestrasi Multi-Skill](07-resep-orkestrasi-multi-skill.md) | 5 alur kerja *end-to-end* berurutan (setiap langkah berupa prompt konkret mandiri) |
| 08 | [Lab Eksperimen: 2–3 Skill + MCP + UL](08-eksperimen-skill-mcp-dan-ul.md) | 7 prompt eksperimen yang menggabungkan 2–3 skill aktif + MCP server (`septum`, `strata`, `openapi-mcp`, `context7`, `inspo`, `spector`, `verity`) + *Ubiquitous Language* |

---

## Peta Cepat 25 Skill Global

| Skill | Mode Pemicu | Domain Istilah di Glossary |
| :--- | :---: | :--- |
| `first-principles`, `deep-research` | **Manual** (`/nama-skill`) | [13. AI & Agent Engineering](../glossary/13-ai-dan-agent-engineering.md) |
| `product-owner-thinking` | **Manual** (`/nama-skill`) | [14. Kolaborasi, Git & Produk](../glossary/14-kolaborasi-git-dan-produk.md) |
| `10x-ambition` | **Manual** (`/nama-skill`) | [15. Algoritma & Struktur Data](../glossary/15-algoritma-dan-struktur-data.md) |
| `day-one-gates` | **Manual** (`/nama-skill`) | [02. Static Analysis & Hygiene](../glossary/02-static-analysis-dan-code-quality.md) |
| `config-deploy-vps-3` | **Manual** (`/nama-skill`) | [08. DevOps, Cloud & Observability](../glossary/08-devops-cloud-dan-observability.md) |
| `backend-standards` | Auto | [01. Arsitektur](../glossary/01-arsitektur-dan-desain-kode.md), [03. Backend & API](../glossary/03-backend-dan-api-design.md) |
| `sql-database-standards` | Auto | [04. Database Engineering](../glossary/04-database-engineering-dan-internals.md) |
| `go-standards` | Auto | [09. OS, Concurrency & Runtime](../glossary/09-os-concurrency-dan-runtime-systems.md) |
| `frontend-standards`, `vue-standards`, `shadcn-vue` | Auto | [11. Frontend Engineering](../glossary/11-frontend-engineering.md) |
| `ui-craft`, `writing-craft` | Auto | [12. UI/UX Design & Hukum UX](../glossary/12-ui-ux-design-dan-hukum-ux.md) |
| `agent-first-seo` | Auto | [19. Agentic SEO & Discoverability](../glossary/19-agentic-seo-dan-discoverability.md) |
| `observability-standards`, `devsecops-standards` | Auto | [08. DevOps, Cloud & Observability](../glossary/08-devops-cloud-dan-observability.md) |
| `secure-by-default`, `security-audit` | Auto | [07. Security & Supply Chain](../glossary/07-security-dan-supply-chain.md) |
| `bug-trace`, `code-verifier`, `verification-standards`, `playwright-e2e`, `k6-perf` | Auto | [10. Testing & Verification](../glossary/10-testing-dan-verification-engineering.md) |
| `atomic-commit` | Auto | [14. Kolaborasi, Git & Produk](../glossary/14-kolaborasi-git-dan-produk.md) |

> Skill bertanda **Manual** (`disable-model-invocation: true`) tidak otomatis dipicu oleh agen; panggil eksplisit menggunakan awalan `/nama-skill`.
>
> **Formula eksperimen 4 elemen (Skill + MCP):** Untuk tugas berisiko tinggi atau lintas modul, lihat [08. Lab Eksperimen: 2–3 Skill + MCP + UL](08-eksperimen-skill-mcp-dan-ul.md) yang memperluas formula prompt dengan MCP server sebagai sensor dan *oracle* deterministik langsung.
