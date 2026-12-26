---
type: Glossary Domain
title: 20. Mobile Design, Touch Ergonomics & Pola Native
description: Istilah-istilah khusus perancangan antarmuka mobile dan tablet—ergonomi satu tangan, area aman layar, navigasi native, gestur sentuh, dan pola sheet/keyboard yang berbeda dari desktop.
tags:
  - glossary
  - mobile
  - ergonomics
status: active
generated:
  by: process:split-from-12
  at: 2026-12-27T01:23:00+07:00
---

# 20. Mobile Design, Touch Ergonomics & Pola Native

Istilah-istilah di domain ini fokus pada **perancangan antarmuka mobile dan tablet**, termasuk ergonomi sentuh satu tangan, area aman layar (*safe areas*), pola navigasi native iOS/Android, gestur, *bottom sheet*, dan penanganan *virtual keyboard*.

> **Batas Domain:** Fokus pada keputusan desain/ergonomi mobile & konvensi native. Sistem desain lintas platform, hukum psikologi UX, *microcopy*, dan *Design QA* berada di [12. UI/UX Design, Visual Craft & Hukum UX](12-ui-ux-design-dan-hukum-ux.md); standar aksesibilitas WCAG (termasuk padanan tombol non-gestur) berada di [21. Accessibility (a11y) & WCAG](21-accessibility-dan-wcag.md); mekanisme runtime CSS/browser mobile (`svh/lvh/dvh`, `sticky hover`, `overscroll-behavior`, *iOS auto-zoom* input `< 16px`) berada di [11. Frontend Engineering](11-frontend-engineering.md).

---

## A. Ergonomi Layar Sentuh & Area Aman

### Thumb Zone, One-Handed Reachability, & Safe Areas
- **Inti Konsep:**
  - **Thumb Zone:** Area sekitar 40% bagian bawah layar ponsel yang paling mudah dijangkau ibu jari saat perangkat dipegang satu tangan—tempat ideal untuk aksi utama dan navigasi tab bawah.
  - **One-Handed Reachability:** Disiplin menaruh tombol utama, filter penting, dan pencarian di area bawah agar pengguna tidak harus meregangkan jari ke sudut kiri atas pada layar besar.
  - **Safe Areas (*Notch*, *Dynamic Island*, & *Home Indicator*):** Area tepi layar ponsel yang tertutup elemen fisik atau gestur sistem OS (poni/Dynamic Island di atas, garis gestur home di bawah). Pastikan konten dan CTA menempel di dalam batas aman (`env(safe-area-inset-*)` bersama `viewport-fit=cover`).
- **Konteks di Dunia Kerja:** *"Jangan taruh tombol Simpan di pojok kanan atas pada layar 375px; pindahkan ke bar bawah di dalam **thumb zone** dan beri padding `env(safe-area-inset-bottom)` supaya nggak nabrak **home indicator**."*

### Hit Target vs Hit Slop (*Touch Target Padding*)
- **Inti Konsep:**
  - **Touch / Hit Target:** Ukuran minimum area interaktif yang wajib mudah ditekan jari—minimal **`44×44pt`** (iOS HIG) atau **`48×48dp`** (Material Design Android).
  - **Hit Slop (*Invisible Padding*):** Perluasan area sentuh tak terlihat di sekitar ikon visual kecil (misal ikon `20×20px` tetap diberi area klik/tap `44×44px`) sehingga tampilan tetap ringkas namun mudah disentuh tanpa *fat-finger error*.
- **Bedanya dengan Istilah Mirip:** **Hit Target** adalah total ukuran area tekan; **Hit Slop** adalah selisih area tak terlihat yang ditambahkan di luar ukuran visual elemen. Tetap jaga jarak antar-*hit slop* agar tidak tumpang tindih (*Touch-Target Collision*, lihat [21. Accessibility (a11y) & WCAG](21-accessibility-dan-wcag.md)).

---

## B. Navigasi Native & Struktur Mobile

### Bottom Navigation Bar vs Navigation Rail vs FAB
- **Inti Konsep:**
  - **Bottom Navigation Bar:** 3–5 tujuan utama di bagian bawah layar ponsel (mudah dijangkau ibu jari). Hindari menaruh lebih dari 5 item karena label terpotong dan *hit target* menyempit.
  - **Navigation Rail:** Jalur ikon vertikal tipis di sisi kiri layar tablet/layar sedang sebagai jembatan antara *Bottom Navigation Bar* (mobile) dan sidebar penuh (desktop).
  - **FAB (*Floating Action Button*):** Satu tombol aksi primer mengambang (misal tombol *Compose* / *Tambah*)—gunakan hemat agar tidak menutupi konten penting di sudut bawah.
- **Adaptive Navigation:** Menyesuaikan pola navigasi secara alami sesuai ukuran layar (misal sidebar desktop → *Bottom Navigation Bar* atau *Sheet* di mobile), bukan memaksakan menu horizontal panjang ke layar sempit.

### Native Sheet (*Bottom Sheet*) vs Modal Dialog
- **Inti Konsep:**
  - **Bottom Sheet:** Panel yang muncul dari bawah layar (area *thumb zone*) untuk opsi sekunder, filter, atau formulir cepat. Mudah ditutup dengan gestur geser ke bawah (*swipe-to-dismiss*).
  - **Bottom Sheet Snap Points (*Detent*):** Titik berhenti tetap saat panel bawah digeser (*peek* mengintip, *half* setengah layar, dan *full* layar penuh).
  - **Modal / AlertDialog (Mobile):** Dialog terpusat di tengah layar yang memblokir konteks—cadangkan hanya untuk keputusan kritis/destruktif permanen yang tidak boleh tertutup secara tak sengaja oleh gestur geser.
- **Konteks di Dunia Kerja:** *"Untuk form tambah catatan singkat di mobile, pakai **bottom sheet** dengan snap point `half`/`full`, bukan **modal dialog** di tengah layar."*

### Platform Conventions (iOS vs Android) & Responsive Tables
- **Inti Konsep:**
  - **Platform Conventions (iOS vs Android):** Menghormati kebiasaan ekosistem masing-masing—penempatan navigasi *Back*, pola *action sheet/dialog*, serta tipografi sistem (*SF Pro* di iOS vs *Roboto* di Android) agar terasa akrab alih-alih asing.
  - **Responsive Tables:** Mengubah tabel lebar multi-kolom menjadi tumpukan kartu ringkas (*card stack*) atau area scroll horizontal terkendali dengan kolom kunci *sticky* di layar sempit.

---

## C. Gestur, Header, Keyboard, & Izin OS

### Pull-to-Refresh, Swipe-to-Action, Swipe-to-Dismiss, & Edge-Swipe Back
- **Inti Konsep:**
  - **Pull-to-Refresh:** Tarik daftar ke bawah untuk menyegarkan data secara manual.
  - **Swipe-to-Action / Swipe-to-Dismiss:** Menggeser baris item untuk mengarsipkan/menghapus atau menggeser kartu/sheet untuk menutup. **Kewajiban a11y (WCAG 2.5.1):** setiap aksi berbasis gestur *swipe* wajib punya padanan tombol satu ketuk agar tetap dapat diakses pengguna keyboard atau keterbatasan motorik (lihat [21. Accessibility (a11y) & WCAG](21-accessibility-dan-wcag.md)).
  - **Edge-Swipe Back Gesture:** Gestur sistem dari tepi kiri/kanan layar untuk kembali ke halaman sebelumnya—hindari menaruh *carousel* atau *drawer* yang membajak area tepi tanpa mempertimbangkan konflik gestur OS.

### Virtual Keyboard Avoidance & Shrinking Header
- **Inti Konsep:**
  - **Virtual Keyboard Avoidance:** Menyesuaikan posisi tombol CTA atau melakukan *scroll-into-view* pada input aktif ketika keyboard layar ponsel terbuka agar pengguna tetap melihat apa yang diketik dan tombol simpan.
  - **Shrinking / Hide-on-Scroll Header (*Sticky Header*):** Header atas menempel (*sticky/fixed*) yang menyusut atau bersembunyi saat pengguna menggulir ke bawah dan muncul kembali saat menggulir ke atas untuk memaksimalkan ruang baca pada layar kecil. Pasangkan dengan `scroll-padding-top` ([11. Frontend Engineering](11-frontend-engineering.md)) agar anchor/fokus tidak tertutup header.

### Permission Priming (*Pre-Prompt*)
- **Inti Konsep:** Layar atau dialog penjelasan ringan *sebelum* memunculkan popup izin resmi OS (notifikasi, kamera, lokasi) agar pengguna paham alasannya dan tidak langsung menekan "Tolak" (*permanently denied*).

---

## D. Anti-Pattern Mobile Spesifik

- **Desktop Dipaksa ke Layar Mobile:** Mempertahankan tabel 8 kolom, tooltip khusus `:hover`, dan aksi utama di sudut kiri atas pada layar ponsel `375px`.
- **Over-Eager Autofocus (Mobile):** Memasang `autofocus` saat halaman/modal terbuka di ponsel langsung memunculkan *virtual keyboard* yang menutupi separuh layar sebelum pengguna sempat membaca konteks.
- **Touch-Target Collision (*Fat-Finger Error*):** Dua tombol berdekatan (terutama **Hapus** di sebelah **Simpan**) berjarak terlalu rapat atau memiliki *hit slop* yang saling tumpang tindih.
- **Viewport Clipping (`100vh`) & Input Auto-Zoom (`< 16px`):** Lihat detail teknis mitigasinya (`min-h-dvh`, `text-base sm:text-sm`) di [11. Frontend Engineering](11-frontend-engineering.md).
