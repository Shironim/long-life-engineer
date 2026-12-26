---
type: Glossary Domain
title: 21. Accessibility (a11y) & WCAG
description: Standar inklusivitas, kontras warna, navigasi keyboard, fokus, screen reader, serta anti-pattern aksesibilitas web dan mobile berbasis WCAG 2.2.
tags:
  - glossary
  - accessibility
  - wcag
status: active
generated:
  by: process:split-from-12
  at: 2026-12-27T01:23:00+07:00
---

# 21. Accessibility (a11y) & WCAG

Domain ini mencakup **praktik, standar WCAG, mekanisme keyboard/*screen reader*, dan *anti-pattern* aksesibilitas** agar antarmuka web dan mobile dapat digunakan oleh semua orang—termasuk pengguna dengan keterbatasan penglihatan, pendengaran, kognitif, atau motorik.

> **Batas Domain:** Fokus pada standar a11y/WCAG, fokus keyboard, semantik HTML/ARIA, dan kegagalan aksesibilitas. Pola interaksi umum, *microcopy*, dan hukum psikologi UX berada di [12. UI/UX Design, Visual Craft & Hukum UX](12-ui-ux-design-dan-hukum-ux.md); ergonomi sentuh dan gestur native mobile berada di [20. Mobile Design, Touch Ergonomics & Pola Native](20-mobile-design-dan-ergonomics.md).

---

## A. Fondasi WCAG & Prinsip Inklusif

### Accessibility (a11y) & Level Kepatuhan WCAG
- **Inti Konsep:** Praktik merancang dan membangun aplikasi agar dapat diakses oleh pengguna *keyboard-only*, *screen reader*, *low vision*, atau pengguna dengan keterbatasan motorik. **WCAG** adalah pedoman standar internasional dengan tingkat kepatuhan **A** (minimum), **AA** (target industri/regulasi umum), dan **AAA** (maksimum).
- **Detail Wajib Baseline AA:**
  - **Semantic HTML & ARIA:** Pakai elemen native (`<button>`, `<a>`, `<label>`, `<main>`) terlebih dahulu sebelum menambahkan atribut `aria-*`.
  - **Color Contrast:** Minimal **`≥ 4.5:1`** untuk teks normal, dan **`≥ 3:1`** untuk teks besar serta batas komponen UI/indikator fokus (WCAG 1.4.3 & 1.4.11).
  - **Colour Never the Only Signal:** Status error, peringatan, atau sukses wajib disertai ikon atau teks—tidak boleh hanya membedakan warna merah vs hijau.
  - **Alt Text, Dynamic Type, & Text Scaling:** Deskripsi gambar bermakna (kosongkan `alt=""` untuk gambar dekoratif), serta antarmuka tetap terbaca saat ukuran font dinaikkan hingga 200%.
  - **Skip Links, RTL, & Text Expansion:** Sediakan tautan *Skip to main content* untuk pengguna keyboard, dan antisipasi teks terjemahan 30–40% lebih panjang (**Text Expansion**).

---

## B. Fokus Keyboard, Semantik, & *Screen Reader*

### Focus-Visible Ring (`:focus-visible`) vs `:focus`
- **Inti Konsep:**
  - **Focus-Visible Ring (`:focus-visible`):** Garis fokus kontras jelas (`≥ 3:1`) yang muncul **hanya** saat navigasi keyboard (`Tab`) atau input assistive, tanpa mengganggu klik mouse biasa.
  - **Focus Management & Focus Trap:** Saat modal/drawer terbuka, fokus keyboard pindah ke dalamnya dan tetap terkurung di dalam dialog sampai ditutup (**Focus Trap**); saat ditutup, fokus dikembalikan ke tombol pemicu awal.
- **Bedanya dengan Istilah Mirip:** Jangan menulis `outline: none` tanpa pengganti `:focus-visible`—itu menghapus petunjuk lokasi bagi pengguna keyboard.

### Live Regions (`aria-live`), Roving Tabindex, & `inert`
- **Inti Konsep:**
  - **Live Regions (`aria-live`: `polite` vs `assertive`):** Memberi tahu *screen reader* saat konten berubah dinamis (jumlah hasil filter, *toast*, atau error validasi) tanpa memindahkan fokus. Gunakan `polite` untuk info rutin dan `assertive` hanya untuk error/peringatan mendesak.
  - **Roving Tabindex:** Pola navigasi tombol panah di dalam *tabs*, *toolbar*, atau *radio group* sehingga pengguna keyboard cukup satu kali `Tab` untuk masuk/keluar grup tersebut (bukan menekan `Tab` puluhan kali).
  - **`inert` Attribute:** Atribut HTML native untuk menonaktifkan klik, seleksi, fokus, dan keterbacaan *screen reader* pada seluruh halaman di belakang modal/drawer yang sedang terbuka.

### Forced Colors Mode & Photosensitivity Limit
- **Inti Konsep:**
  - **Forced Colors Mode (`forced-colors: active` / Windows High Contrast):** Mode sistem yang mengganti warna dan menghapus `box-shadow`—itulah sebabnya kartu *shadow-only* tetap harus diberi `border: 1px solid transparent` agar tepinya masih tampak.
  - **Photosensitivity / Flashing Limit (WCAG 2.3.1):** Hindari animasi yang berkedip lebih dari **3 kali per detik** karena dapat memicu gangguan fotosensitif.

---

## C. Anti-Pattern Aksesibilitas (*a11y Failure Modes*)

- **Keyboard Trap (WCAG 2.1.2):** Pengguna keyboard bisa masuk ke widget/modal dengan `Tab`, tetapi tidak memiliki jalan keluar.
- **Focus Loss & Focus Stealing:** Fokus keyboard jatuh kembali ke `<body>` setelah dialog ditutup atau item dihapus (*focus loss*), atau berpindah paksa karena *auto-focus* agresif (*focus stealing*).
- **Link-vs-Button Semantic Misuse:** Memakai `<div @click>` atau `<a href="#">` untuk aksi state (merusak fokus `Tab`, aktivasi `Enter`/`Space`, dan *screen reader*), atau memakai `<button>` untuk navigasi halaman (mematikan fitur klik tengah *buka di tab baru*).
- **DOM vs Visual Order Mismatch (WCAG 2.4.3):** Memakai `flex-row-reverse` atau CSS `order` untuk mengubah tampilan tanpa menyelaraskan urutan DOM sehingga navigasi `Tab` melompat berlawanan arah mata.
- **Unlabelled Icon-Only Control:** Tombol yang hanya memuat ikon tanpa `aria-label` sehingga *screen reader* hanya membacakan *"button"*.
- **Hover-Only Action Discovery:** Tombol edit/hapus baru tampil saat `:hover`, sehingga tidak pernah terlihat di layar sentuh maupun navigasi keyboard.
- **Paste Blocking (WCAG 3.3.8):** Memblokir `paste` pada input password, OTP, atau email sehingga memutus alur *password manager* dan menyulitkan aksesibilitas.
- **Unpausable Auto-Advance / Auto-Rotation (WCAG 2.2.2):** *Carousel* atau pengumuman bergerak otomatis tanpa tombol jeda sehingga pengguna tidak sempat membaca.
- **Session Timeout Surprise (WCAG 2.2.1):** Sesi berakhir tanpa peringatan atau opsi perpanjangan sehingga pekerjaan pengguna yang belum disimpan hilang.
- **Gesture-Only Actions (WCAG 2.5.1):** Aksi berbasis gestur (*swipe-to-delete*, *drag-and-drop*) tanpa alternatif tombol/kontrol satu ketuk.
