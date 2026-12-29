---
type: Section Index
title: Frontend Engineering & Browser Internals
description: "Frontend Engineering di tingkat Software Engineer bukan sekadar menyusun komponen UI, melainkan memahami bagaimana browser mem-parsing HTML/CSS, menjadwalkan JavaScript di Event Loop, mengelola state asinkron tanpa race "
tags:
  - frontend-engineering
status: active
generated:
  by: process:okf-bootstrap
  at: 2026-12-23T23:53:00+07:00
---

# Frontend Engineering & Browser Internals

Frontend Engineering di tingkat *Software Engineer* bukan sekadar menyusun komponen UI, melainkan memahami **bagaimana browser mem-parsing HTML/CSS, menjadwalkan JavaScript di Event Loop, mengelola state asinkron tanpa *race condition*, serta menjaga *Core Web Vitals* tetap kencang**.

## Peta Topik

| Urutan | Topik | Fokus Utama | Studi Kasus Nyata |
| :--- | :--- | :--- | :--- |
| 01 | [Browser Rendering Pipeline](01-browser-rendering-pipeline.md) | *DOM/CSSOM*, *Layout (Reflow)*, *Paint*, *Composite*, *GPU layer* | Menghilangkan animasi patah-patah (*jank 60 FPS*) |
| 02 | [Browser Event Loop & Web Workers](02-browser-event-loop-web-workers.md) | *Call Stack*, *Microtask vs Macrotask*, `rAF`, *Web Workers* | Memindahkan kalkulasi berat agar UI tidak membeku |
| 03 | [State Management & Async Data Flow](03-state-management-async-flow.md) | *Server vs Client State*, *AbortController*, *Optimistic UI* | Mencegah *stale response race condition* di kolom pencarian |
| 04 | [Web Performance & Core Web Vitals](04-web-performance-core-web-vitals.md) | *LCP*, *INP*, *CLS*, *Code Splitting*, *Virtualization* | Merender tabel 50.000 baris tanpa membekukan tab browser |
| 05 | [Browser Storage & Frontend Security](05-browser-storage-frontend-security.md) | *Cookie vs LocalStorage vs IndexedDB*, *XSS*, *CSP*, *CSRF* | Menyimpan sesi & token secara aman dari serangan XSS |
| 06 | [SSR, RSC, Hydration & Edge Rendering](06-ssr-rsc-hydration-dan-edge-rendering.md) | *CSR/SSR/SSG/ISR*, *Streaming SSR*, *RSC*, *Hydration Mismatch*, *Islands*, *Edge Caching* | Memangkas *client JS bundle* & mencegah kebocoran HTML personal di CDN Edge |
| 07 | [Design Systems, Accessibility & i18n](07-design-systems-accessibility-dan-i18n.md) | *Design Tokens*, *Headless Primitives*, *WCAG 2.2 AA*, *Focus Trap*, *RTL & Intl* | Membangun UI konsisten, ramah keyboard/*screen reader*, dan siap bahasa RTL |
| 08 | [Frontend Architecture, Micro-Frontends & Testing](08-frontend-architecture-microfrontends-dan-testing.md) | *Feature-Sliced*, *Monorepo Boundaries*, *Micro-Frontends*, *Testing Trophy*, *Playwright* | Menjaga skalabilitas kode lintas tim & mencegah regresi visual/E2E di CI |
