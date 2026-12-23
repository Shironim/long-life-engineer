---
type: Playbook
title: "08. Use Case: Frontend Engineering"
description: Skenario penggunaan istilah Frontend Engineering dan UI/UX Design saat mengarahkan coding agent atau mengambil keputusan arsitektur kode browser, performa web, dan interaksi data asinkron.
tags:
  - glossary
status: active
generated:
  by: process:okf-bootstrap
  at: 2026-12-23T23:53:00+07:00
---

# 08. Use Case: Frontend Engineering

Skenario penggunaan istilah [Frontend Engineering](../11-frontend-engineering.md) dan [UI/UX Design](../12-ui-ux-design-dan-hukum-ux.md) saat mengarahkan coding agent atau mengambil keputusan arsitektur kode browser, performa web, dan interaksi data asinkron.

---

## 1. Memilih Strategi Rendering (SSR/CSR/SSG) & Mencegah Bug Hydration
- **Situasi:** Halaman landing & katalog publik lambat tampil di koneksi seluler dan sulit diindeks mesin pencari, sedangkan dashboard admin di balik login terasa berat jika di-render server terus-menerus.
- **Tanpa Istilah (Kabur):**
  *"Bikin halaman publik cepat dibuka dan bagus buat SEO, tapi dashboard adminnya tetap lancar."*
- **Dengan Istilah Presisi:**
  *"Pisahkan strategi rendering berdasarkan kebutuhan halaman: gunakan **SSG** untuk halaman dokumentasi/blog statis, **SSR** untuk katalog produk yang berubah dinamis dan butuh SEO, serta **CSR** untuk dashboard admin di balik autentikasi. Pastikan **hydration** tidak mengalami mismatch antara HTML server dan state awal client (hindari akses langsung `window`/`Date.now()` saat render pertama)."*
- **Istilah Kunci:** `SSG`, `SSR`, `CSR`, `Hydration` ([11. Frontend Engineering](../11-frontend-engineering.md)).

---

## 2. Mengoptimalkan Core Web Vitals (LCP, INP, CLS)
- **Situasi:** Halaman produk terasa melompat saat gambar baru selesai dimuat, gambar hero lambat tampil, dan tombol filter terasa telat merespons klik.
- **Tanpa Istilah (Kabur):**
  *"Halaman web kita terasa lambat dan layout-nya suka geser-geser pas dibuka."*
- **Dengan Istilah Presisi:**
  *"Audit **Core Web Vitals**: (1) tekan **LCP `< 2.5s`** dengan preload gambar utama tanpa lazy-load pada elemen *above the fold*; (2) tekan **CLS `< 0.1`** dengan menetapkan `width`/`height` atau `aspect-ratio` eksplisit pada gambar, banner, dan **skeleton loader**; (3) tekan **INP `< 200ms`** dengan memecah pekerjaan JavaScript berat agar main thread tidak terblokir saat user mengklik filter."*
- **Istilah Kunci:** `Core Web Vitals`, `LCP`, `INP`, `CLS`, `skeleton loader` ([11. Frontend Engineering](../11-frontend-engineering.md)).

---

## 3. Pencarian Real-Time Tanpa Spam Request & Race Condition
- **Situasi:** Setiap kali pengguna mengetik cepat di kotak pencarian, puluhan request dikirim ke server dan terkadang hasil query lama yang tiba lebih lambat malah menimpa hasil kata kunci terbaru.
- **Tanpa Istilah (Kabur):**
  *"Jangan kirim API tiap huruf diketik, dan pastikan hasil pencarian yang tampil selalu cocok sama tulisan terbaru."*
- **Dengan Istilah Presisi:**
  *"Terapkan **debounce** (misal 250–300ms) pada input pencarian dan **throttle** pada event `scroll`/`resize`. Gunakan **`AbortController`** untuk membatalkan request sebelumnya setiap kali query berubah agar terbebas dari **race condition / last-write-wins** di frontend. Pertahankan hasil sebelumnya selama fetching ulang agar layar tidak berkedip kosong."*
- **Istilah Kunci:** `Debounce`, `Throttle`, `AbortController`, `Race condition / last-write-wins` ([11. Frontend Engineering](../11-frontend-engineering.md)).

---

## 4. Perpindahan Tab Terasa Instan Tanpa Mengorbankan Akurasi Data
- **Situasi:** Setiap kali pengguna berpindah tab transaksi atau membuka detail item, layar selalu menampilkan spinner lama meski data tersebut baru saja dilihat beberapa detik lalu.
- **Tanpa Istilah (Kabur):**
  *"Bikin pindah halaman/tab terasa instan tanpa sering muter loading terus."*
- **Dengan Istilah Presisi:**
  *"Terapkan **stale-while-revalidate (SWR)** agar data cache tampil instan sambil diperbarui di latar belakang, dan tambahkan **prefetch on intent** saat user mengarahkan kursor/fokus ke tautan. Untuk aksi ringan seperti *bookmark/like* gunakan **optimistic UI** lengkap dengan rollback saat gagal; untuk aksi berisiko seperti transfer/hapus tetap gunakan **pessimistic UI**."*
- **Istilah Kunci:** `Stale-while-revalidate (SWR)`, `Prefetch on intent`, `Optimistic UI`, `Pessimistic UI`, `Perceived latency` ([11. Frontend Engineering](../11-frontend-engineering.md)).

---

## 5. Membangun Komponen Reusable & Responsive Lintas Kontainer
- **Situasi:** Kartu produk yang sama harus dipasang di grid utama (lebar 4 kolom) maupun sidebar sempit (1 kolom), dan tombol di berbagai halaman mulai punya style class ad-hoc yang tidak seragam.
- **Tanpa Istilah (Kabur):**
  *"Bikin komponen kartunya bisa menyesuaikan tempatnya dan rapihin variasi tombolnya."*
- **Dengan Istilah Presisi:**
  *"Susun **component library** dengan API **component variants** resmi (`primary`, `secondary`, `ghost`, `destructive`; ukuran `sm`/`md`/`lg`) berbasis **design token** alih-alih override CSS ad-hoc. Untuk tata letak kartu, pakai pendekatan **mobile-first** dan **container queries** (bukan hanya viewport **breakpoints**) plus **fluid type/spacing (`clamp()`)** agar kartu otomatis beradaptasi baik di grid utama maupun sidebar."*
- **Istilah Kunci:** `Component library`, `Component variants`, `Design token`, `Mobile-first`, `Container queries`, `Breakpoints`, `Fluid type/spacing` ([11. Frontend Engineering](../11-frontend-engineering.md), [12. UI/UX Design & Hukum UX](../12-ui-ux-design-dan-hukum-ux.md)).
