---
type: Prompt Guide
title: 03. Frontend, UI & Discoverability
description: "Prompt konkret untuk frontend-standards, vue-standards, shadcn-vue, ui-craft, writing-craft, dan agent-first-seo. Rujukan istilah: 11. Frontend Engineering, 12. UI/UX Design & Hukum UX, dan 19. Agentic SEO & Discoverabil"
tags:
  - prompt-library
status: active
generated:
  by: process:okf-bootstrap
  at: 2026-12-23T23:53:00+07:00
---

# 03. Frontend, UI & Discoverability

Prompt konkret untuk `frontend-standards`, `vue-standards`, `shadcn-vue`, `ui-craft`, `writing-craft`, dan `agent-first-seo`. Rujukan istilah: [11. Frontend Engineering](../glossary/11-frontend-engineering.md), [12. UI/UX Design & Hukum UX](../glossary/12-ui-ux-design-dan-hukum-ux.md), dan [19. Agentic SEO & Discoverability](../glossary/19-agentic-seo-dan-discoverability.md).

---

## 1. Audit Arsitektur Frontend & Race Condition Async (`frontend-standards`)

**Kapan dipakai:** Saat halaman daftar/pencarian atau form transaksi terasa lambat, berkedip, atau menampilkan data lama setelah filter cepat diubah.

```text
Gunakan frontend-standards (mode: Audit read-only) pada seluruh halaman manajemen transaksi dan kasir di src/views/ dan src/composables/.
Periksa secara spesifik:
- State ownership: tandai data dari server API yang diduplikasi ke global store atau state lokal alih-alih dipegang satu sumber kebenaran (URL query untuk filter/pagination/sort, server cache SWR untuk data remote, local UI untuk modal/drawer).
- Async race safety: pastikan setiap pencarian live, ganti tab, dan pagination membatalkan request usang dengan `AbortController` atau pengecekan nomor urut request agar tidak terjadi stale UI / last-write-wins bug.
- Kelengkapan non-happy route states: periksa tampilan skeleton/loading, empty state (belum ada data vs hasil filter kosong), `401`/`403`, `404`, inline `422`, dan `500`/`503` — tandai potensi zombie loading jika loading tidak di-reset di `finally`.
- Runtime payload narrowing pada respons JSON dan pemetaan error RFC 9457 terpusat tanpa memakai `as SomeType` mentah.
- Performa render & mobile ergonomics: cari nested `.find()` di dalam loop render (ganti ke `Map`/`Set`), listener/timer yang tidak dibersihkan saat unmount, risiko `CLS`/`LCP`/`INP`, serta pemakaian `100dvh` dan `inputmode="numeric"` untuk nominal harga di ponsel.
Jalankan check-frontend-guardrails.mjs bila tersedia dan urutkan temuan dari risiko tertinggi dengan file:line.
```

---

## 2. Audit Reaktivitas, Pinia & Hydration Vue 3 / Nuxt (`vue-standards`)

**Kapan dipakai:** Saat melakukan review komponen `<script setup lang="ts">`, composable, dan store Pinia pada aplikasi Vue 3 atau Nuxt.

```text
Gunakan vue-standards pada seluruh komponen di src/components/, src/views/, src/composables/, dan src/stores/.
Periksa secara spesifik:
- Reactivity loss akibat destructuring `props`, objek `reactive()`, atau state Pinia tanpa `toRefs()` / `storeToRefs()`, serta `computed` yang mengandung efek samping (mutasi state atau panggilan jaringan).
- Ketepatan kontrak `<script setup lang="ts">` yang ketat (`defineProps<...>()`, `defineEmits<...>()`, tanpa `any` atau `@ts-ignore`).
- Lifecycle cleanup pada composable, store Pinia, dan router guard: pastikan `watch`, `setInterval`, `ResizeObserver`, dan `addEventListener` selalu dilepas pada `onScopeDispose` atau `onUnmounted`.
- SSR/Nuxt hydration mismatch safety: tandai akses langsung ke `window`, `document`, atau `localStorage` di luar guard klien, serta pembuatan `new Date()` atau ID acak yang berbeda antara render server dan klien.
Jalankan check-vue-traps.mjs bila tersedia dan laporkan temuan beserta file:line dan perbaikan minimal.
```

---

## 3. Audit & Migrasi Komponen ke `shadcn-vue` (`shadcn-vue`)

**Kapan dipakai:** Saat merapikan komponen UI yang masih memakai CSS kustom manual ke sistem komponen `shadcn-vue` + Tailwind CSS v4.

```text
Gunakan shadcn-vue untuk merapikan komponen form transaksi, tabel filter, dan dialog konfirmasi di src/views/OrdersView.vue serta src/components/OrderDialog.vue.
Inspeksi `components.json`, token CSS tema di src/style.css, dan komponen yang sudah terpasang di src/components/ui/ terlebih dahulu.
Aturan implementasi:
- Gunakan semantic design tokens (`bg-background`, `text-foreground`, `bg-card`, `text-muted-foreground`, `border-border`, `bg-destructive`) — hapus warna hex/Tailwind mentah yang merusak kontras dark mode.
- Susun input form memakai komposisi `Field` yang lengkap (label terhubung `for`/`id`, deskripsi, dan pesan validasi error `aria-invalid` + `aria-describedby`).
- Pertahankan komposisi headless primitive dari Reka UI agar navigasi keyboard (`Escape`, `Tab`, focus trap) tetap utuh, dan tampilkan perbedaan sebelum menimpa kustomisasi lokal yang sudah ada di src/components/ui/.
Verifikasi dengan `npm run typecheck` dan `npm run build` setelah perubahan.
```

---

## 4. Audit UI, Aksesibilitas WCAG 2.2 AA & Interactive State Matrix (`ui-craft`)

**Kapan dipakai:** Sebelum merilis tampilan dashboard, tabel keuangan, atau halaman checkout ke pengguna nyata.

```text
Gunakan ui-craft (mode: Audit) pada seluruh layar alur pemesanan dan pembayaran (keranjang, ringkasan tagihan, metode pembayaran, dan halaman riwayat transaksi).
Periksa secara spesifik:
- Visual hierarchy, scannability angka nominal (`tabular-nums`), kepadatan informasi, dan konsistensi spacing rhythm berbasis skala 4pt/8pt.
- Kepatuhan WCAG 2.2 AA: rasio kontras teks dan ikon pada light mode maupun dark mode, kejelasan indikator `focus-visible`, urutan navigasi `Tab` (kecocokan DOM vs visual order), semantik tombol vs tautan (`<button>` vs `<a>`), `aria-live` untuk perubahan total/error asinkron, dan ukuran target sentuh minimal di mobile `375×812`.
- Interactive state matrix untuk tombol bayar, input kupon, dan baris tabel: default, hover, focus-visible, active, disabled, loading, empty, dan error.
Pisahkan secara tegas temuan HIGH/blocking (aksesibilitas gagal, teks tidak terbaca, focus loss) dari polish visual non-blocking, masing-masing disertai file:line.
```

---

## 5. Pengetatan Microcopy Error & Runbook Operasional (`writing-craft`)

**Kapan dipakai:** Saat pesan error aplikasi masih kaku/membocorkan istilah internal atau saat dokumentasi operasional terlalu bertele-tele.

```text
Gunakan writing-craft untuk meninjau dan menulis ulang seluruh pesan error, empty state, dan dialog konfirmasi aksi destruktif pada modul pembayaran dan inventori di src/views/ dan src/locales/id.json.
Audiens: kasir dan admin operasional toko non-teknis. Bahasa: Indonesia yang lugas, formal-ramah, tanpa filler dan tanpa jargon backend.
Aturan wajib:
- Terminology consistency: gunakan satu istilah baku untuk satu konsep di seluruh layar (pakai "Faktur" secara konsisten, jangan campur dengan "Invoice" atau "Nota").
- Untuk setiap pesan error: jelaskan (1) apa yang terjadi, (2) apakah transaksi/data sudah tersimpan atau belum, dan (3) langkah perbaikan konkret yang bisa dilakukan kasir saat itu juga — tanpa menampilkan SQL error, kode internal, atau stack trace.
- Untuk dialog konfirmasi penghapusan/pembatalan: sebutkan nama item/nomor faktur dan akibatnya secara eksplisit (misal stok dikembalikan atau pembayaran ditandai dibatalkan), bukan sekadar "Apakah Anda yakin?".
```

---

## 6. Audit SEO, AEO, GEO & Agentic Discoverability (`agent-first-seo`)

**Kapan dipakai:** Sebelum merilis dokumentasi publik, landing page SaaS, atau situs profil berbasis SSG/SSR.

```text
Gunakan agent-first-seo (mode: Audit read-only) pada situs publik repositori ini beserta hasil build statis di folder dist/.
Periksa secara spesifik:
- Kesiapan SEO + AEO + GEO + Agentic Discoverability: ketersediaan dan kesesuaian `/llms.txt` dengan daftar halaman aktual, keberadaan Markdown mirror untuk halaman dokumentasi/artikel utama, serta dukungan content negotiation (`Accept: text/markdown` disertai header `Vary: Accept`).
- Crawler governance pada `public/robots.txt`: pastikan ada pemisahan kebijakan yang disengaja antara search/retrieval bot dan training bot (bukan blokir menyeluruh tanpa dasar).
- Integritas data terstruktur: validasi Schema.org `@graph` entity linking (`Organization`, `WebSite`, `WebPage`, `Article`/`FAQPage`) dengan `@id` yang saling terhubung dan sintaks JSON-LD valid.
- Verifikasi artefak aktual di `dist/`: meta description unik, Open Graph, tag `canonical`, sinkronisasi `sitemap.xml` terhadap seluruh rute publik yang diindeks, dan nol link internal rusak.
Jalankan skrip verify-agent-seo.mjs bila tersedia dan laporkan temuan berdasarkan dampaknya pada indeksasi mesin pencari dan pembacaan oleh agen AI.
```
