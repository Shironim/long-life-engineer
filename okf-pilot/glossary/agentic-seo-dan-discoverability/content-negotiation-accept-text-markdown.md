---
type: Glossary Term
title: "Content Negotiation (Accept: text/markdown)"
description: "Mekanisme protokol HTTP di mana server/CDN membaca header permintaan Accept: text/markdown dari klien/agen AI dan langsung mengembalikan representasi Markdown bersih pada URL yang sama—sementara browser biasa tetap mener"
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

# Content Negotiation (`Accept: text/markdown`)

- **Inti Konsep:** Mekanisme protokol HTTP di mana server/CDN membaca header permintaan **`Accept: text/markdown`** dari klien/agen AI dan langsung mengembalikan representasi Markdown bersih pada URL yang sama—sementara browser biasa tetap menerima HTML lengkap (lengkapi dengan header `Vary: Accept` agar cache CDN tidak tercampur).
- **Konteks di Dunia Kerja:** *"Atur edge middleware agar request dengan `Accept: text/markdown` dilayani mirror Markdown, sedangkan pengunjung browser tetap mendapat HTML standar."*
