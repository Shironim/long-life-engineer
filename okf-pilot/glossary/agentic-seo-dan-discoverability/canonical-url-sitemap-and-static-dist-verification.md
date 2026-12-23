---
type: Glossary Term
title: Canonical URL, Sitemap, & Static dist/ Verification
description: "Tiga pemeriksaan wajib pada artefak hasil build statis (misal folder dist/): tag canonical untuk mencegah duplikasi indeksasi akibat variasi URL/query param, sitemap.xml yang sinkron dengan seluruh rute publik yang boleh"
tags:
  - agentic-seo-dan-discoverability
  - glossary
status: active
generated:
  by: process:split-glossary-okf
  at: 2026-12-23T23:53:00+07:00
x-glossary:
  domain: agentic-seo-dan-discoverability
  category: General
  source_file: glossary/19-agentic-seo-dan-discoverability.md
---

# Canonical URL, Sitemap, & Static `dist/` Verification

- **Inti Konsep:** Tiga pemeriksaan wajib pada artefak hasil build statis (misal folder `dist/`): tag **`canonical`** untuk mencegah duplikasi indeksasi akibat variasi URL/query param, **`sitemap.xml`** yang sinkron dengan seluruh rute publik yang boleh diindeks, serta verifikasi pasca-build untuk memastikan meta tag, `canonical`, `llms.txt`, dan sintaks JSON-LD benar-benar ada di output produksi (bukan hanya di template sumber).
- **Konteks di Dunia Kerja:** *"Jangan anggap konfigurasi SEO selesai sebelum skrip verifikasi memeriksa HTML aktual di folder `dist/`, `sitemap.xml`, dan integritas JSON-LD."*
