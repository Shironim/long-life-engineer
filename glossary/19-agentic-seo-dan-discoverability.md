---
type: Glossary Domain
title: 19. Agentic SEO & Web Discoverability
description: "Batas Domain: Istilah seputar keterlacakan situs publik oleh mesin pencari tradisional, mesin jawaban AI (answer/generative engines), dan agen AI otomatis (SEO, AEO, GEO, content negotiation, crawler governance, serta da"
tags:
  - glossary
status: active
generated:
  by: process:okf-bootstrap
  at: 2026-12-23T23:53:00+07:00
---

# 19. Agentic SEO & Web Discoverability

> **Batas Domain:** Istilah seputar keterlacakan situs publik oleh mesin pencari tradisional, mesin jawaban AI (*answer/generative engines*), dan agen AI otomatis (SEO, AEO, GEO, *content negotiation*, *crawler governance*, serta data terstruktur). *Performa rendering runtime dan Core Web Vitals (`LCP`/`INP`/`CLS`)* berada di [11. Frontend Engineering](11-frontend-engineering.md); *keamanan HTTP/UI* berada di [07. Security & Supply Chain](07-security-dan-supply-chain.md).

---

## SEO, AEO, GEO, & Agentic Discoverability

- **Inti Konsep:** Empat lapis keterlacakan situs publik modern:
  - **SEO (*Search Engine Optimization*):** Optimasi indeksasi dan peringkat halaman pada mesin pencari berbasis tautan (Google, Bing).
  - **AEO (*Answer Engine Optimization*):** Struktur jawaban ringkas dan jelas agar mudah dikutip langsung oleh fitur ringkasan instan dan asisten suara.
  - **GEO (*Generative Engine Optimization*):** Kejelasan entitas, fakta terverifikasi, dan sitasi primer agar konten direferensikan secara akurat oleh mesin pencari berbasis LLM.
  - **Agentic Discoverability:** Menyediakan jalur baca ramah-mesin (*machine-readable*) sehingga agen AI yang mengunjungi situs dapat memahami isi halaman tanpa memboroskan token untuk parsing DOM/JS berat.
- **Konteks di Dunia Kerja:** *"Untuk situs dokumentasi publik, kita perlu melampaui meta SEO dasar dan menyiapkan fondasi AEO/GEO serta Agentic Discoverability di hasil build `dist/`."*

---

## `llms.txt` & Markdown Mirrors

- **Inti Konsep:** Konvensi penyediaan peta ringkas situs dalam format Markdown di root domain (`/llms.txt`) yang mendaftar halaman-halaman kunci beserta deskripsinya, didampingi **Markdown Mirror** (versi `.md` bersih dari halaman HTML yang sama) agar agen AI dapat membaca substansi tanpa noise navigasi dan JavaScript.
- **Konteks di Dunia Kerja:** *"Buat `llms.txt` otomatis saat build statis dan pastikan setiap halaman dokumentasi punya mirror Markdown yang konsisten dengan isi HTML-nya."*

---

## Content Negotiation (`Accept: text/markdown`)

- **Inti Konsep:** Mekanisme protokol HTTP di mana server/CDN membaca header permintaan **`Accept: text/markdown`** dari klien/agen AI dan langsung mengembalikan representasi Markdown bersih pada URL yang sama—sementara browser biasa tetap menerima HTML lengkap (lengkapi dengan header `Vary: Accept` agar cache CDN tidak tercampur).
- **Konteks di Dunia Kerja:** *"Atur edge middleware agar request dengan `Accept: text/markdown` dilayani mirror Markdown, sedangkan pengunjung browser tetap mendapat HTML standar."*

---

## Crawler Governance (Search Bot vs Training Bot)

- **Inti Konsep:** Kebijakan terpilah di `robots.txt` (dan aturan edge/WAF) yang secara sadar membedakan **search/retrieval bot** (bot yang membantu situs ditemukan dan dikutip saat pencarian langsung) dari **training bot** (bot yang mengambil konten untuk melatih ulang model AI di luar sesi pencarian).
- **Konteks di Dunia Kerja:** *"Jangan blokir semua bot AI secara membabi buta—pisahkan kebijakan crawler governance untuk search bot vs training bot di `robots.txt`."*

---

## Schema.org `@graph` Entity Linking & JSON-LD

- **Inti Konsep:** Format data terstruktur berbasis **JSON-LD** yang menyatukan seluruh entitas penting pada satu halaman (`Organization`, `WebSite`, `WebPage`, `SoftwareApplication`, `Article`, `FAQPage`) ke dalam satu array **`@graph`** yang saling terhubung melalui ID unik (`@id`), alih-alih menyebar blok JSON-LD terpisah yang tidak saling mengenal.
- **Konteks di Dunia Kerja:** *"Gabungkan blok `Organization`, `BreadcrumbList`, dan `Article` ke dalam satu Schema.org `@graph` dengan `@id` konsisten agar mesin pencari mengenali relasi entitasnya."*

---

## Canonical URL, Sitemap, & Static `dist/` Verification

- **Inti Konsep:** Tiga pemeriksaan wajib pada artefak hasil build statis (misal folder `dist/`): tag **`canonical`** untuk mencegah duplikasi indeksasi akibat variasi URL/query param, **`sitemap.xml`** yang sinkron dengan seluruh rute publik yang boleh diindeks, serta verifikasi pasca-build untuk memastikan meta tag, `canonical`, `llms.txt`, dan sintaks JSON-LD benar-benar ada di output produksi (bukan hanya di template sumber).
- **Konteks di Dunia Kerja:** *"Jangan anggap konfigurasi SEO selesai sebelum skrip verifikasi memeriksa HTML aktual di folder `dist/`, `sitemap.xml`, dan integritas JSON-LD."*
