---
type: Playbook
title: Use Cases & Playbook Pemanfaatan Istilah
description: Kumpulan skenario nyata cara menggunakan istilah teknis dari glosarium untuk mengarahkan coding agent, melakukan code/design review, dan berdiskusi arsitektur dengan presisi tinggi.
tags:
  - glossary
status: active
generated:
  by: process:okf-bootstrap
  at: 2026-12-23T23:53:00+07:00
---

# Use Cases & Playbook Pemanfaatan Istilah

Kumpulan skenario nyata cara menggunakan istilah teknis dari glosarium untuk **mengarahkan coding agent**, **melakukan code/design review**, dan **berdiskusi arsitektur** dengan presisi tinggi.

## Peta Skenario

| Urutan | Bidang | Fokus Skenario |
| :--- | :--- | :--- |
| 01 | [UI/UX Design & Product Prompting](01-ui-dan-product-prompting.md) | Checkout UI/UX, tabel keuangan, dark mode & a11y, onboarding (FTUE), form & Poka-Yoke, IA & navigasi, tipografi/hierarki, mobile thumb zone, UX aksi berisiko & latensi |
| 02 | [Backend & Arsitektur](02-backend-dan-arsitektur.md) | Webhook & pembayaran idempotent, refactor menuju Clean/Modular Monolith, N+1 & Cache Stampede |
| 03 | [AI & RAG Debugging](03-ai-dan-rag-debugging.md) | Mengatasi halusinasi & context rot, mengamankan agent dari Lethal Trifecta, membangun Evals |
| 04 | [Game Feel & Interaksi Real-Time](04-game-feel-dan-interaksi.md) | Kontrol responsif & game feel, menyembunyikan lag di multiplayer netcode |
| 05 | [Static Gates, Hygiene & Security Audit](05-static-gates-dan-security-audit.md) | Legacy retrofit/baseline quarantine, review blocker & *parse don't validate*, Fitness Functions/Boundary DAG/CDC/OpenAPI drift, audit SAST/SCA/supply-chain/IDOR, *risk-based merge gates* & *context-efficient backpressure* |
| 06 | [Testing, Verification & Anti-Ilusi AI](06-testing-dan-verification-playbook.md) | Contract-first oracle/BVA/corner/IDOR matrix, 3-pass/holdout/mutation testing vs test theater, reward hacking & `CODEOWNERS`, characterization/shadow traffic, concurrency barrier/`AbortController`/saga, DbC/metamorphic/model-based PBT/DST/formal proofs |
| 07 | [Database, Data Pipeline & Operasional Produksi](07-database-data-dan-observability.md) | Zero-downtime migration & DDL lock lint, MVCC/bloat/PgBouncer, CDC/Lakehouse/WAP, liveness vs readiness, SLO & blameless postmortem |
| 08 | [Frontend Engineering](08-frontend-engineering-playbook.md) | SSR/CSR/SSG & hydration, Core Web Vitals (LCP/INP/CLS), debounce/throttle & `AbortController`, SWR/prefetch/optimistic UI, container queries & component variants |
| 09 | [Art Direction & Design Taste](09-art-direction-dan-design-taste-playbook.md) | Mengangkat UI dari *generic template look*, harmoni warna & *value vs hue*, tipografi editorial (*text rag*, *rivers*, *ligatures*), *restraint*, *scale drama*, *ornament vs craft*, *tactile polish* |
| 10 | [Studi Kasus: Bedah Website Modern](10-studi-kasus-bedah-website-modern.md) | Bedah 10 komponen dalam 1 website (page shell, sticky header, hero, TOC, bento grid, tabel, form/`Cmd+K`, modal/toast/empty state, artikel/media, footer/dark mode/motion) lengkap dengan contoh kode |
| 11 | [Studi Kasus: Marketplace & SaaS Toko Online](11-studi-kasus-marketplace-dan-saas-toko-online.md) | Bedah Tokopedia/Shopify storefront & seller center (mega search, banner peek cue, product card subgrid, filter deep link, PDP sticky buy bar, checkout bebas dark pattern, flash sale timer, seller dashboard, keamanan UI) |
| 12 | [Studi Kasus: Website Company Profile](12-studi-kasus-company-profile.md) | Bedah company profile B2B/korporat (header minimalis, hero scrim & scale drama, trust bar, storytelling, portofolio bento, foto tim `object-top`, testimoni, form lead generation, multi-bahasa/print, motion & taste audit) |

---

## Template Menambah Use Case Baru

Saat menemukan situasi nyata baru di pekerjaan atau eksperimen, tambahkan ke file bidang yang sesuai dengan format berikut:

```markdown
## Judul Skenario

- **Situasi:** Masalah atau kebutuhan nyata yang sedang dihadapi.
- **Tanpa Istilah (Kabur):** Contoh kalimat umum yang sering menghasilkan output generik.
- **Dengan Istilah Presisi:** Kalimat/prompt terarah yang langsung mengunci standar desain.
- **Istilah Kunci yang Dipakai:** Daftar istilah yang dipakai beserta rujukannya.
```
