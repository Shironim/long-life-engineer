---
type: Glossary Domain
title: 11. Frontend Engineering
description: "Istilah-istilah di domain ini membahas mekanisme teknis browser dan web runtime: strategi rendering, hidrasi, performa Core Web Vitals, alur data asinkron di client, penanganan konkurensi UI, serta teknik CSS responsif m"
tags:
  - glossary
status: active
generated:
  by: process:okf-bootstrap
  at: 2026-12-23T23:53:00+07:00
---

# 11. Frontend Engineering

Istilah-istilah di domain ini membahas **mekanisme teknis browser dan web runtime**: strategi rendering, hidrasi, performa *Core Web Vitals*, alur data asinkron di client, penanganan konkurensi UI, serta teknik CSS responsif modern.

> **Batas Domain:** Fokus pada implementasi kode frontend dan mekanisme browser. Sistem desain visual, tipografi, warna, gerak (*motion*), hukum UX, *microcopy*, aksesibilitas desain, dan Design QA berada di [12. UI/UX Design, Visual Craft & Hukum UX](12-ui-ux-design-dan-hukum-ux.md).

---

## SSR, CSR, SSG, & Hydration

- **Inti Konsep:** Empat cara browser menerima dan menjalankan halaman web modern:
  - **CSR (*Client-Side Rendering*):** Server mengirim HTML nyaris kosong + file JavaScript; browser yang merakit seluruh tampilan. Bagus untuk aplikasi interaktif di balik login, kurang ideal untuk muat awal & SEO lama.
  - **SSR (*Server-Side Rendering*):** Server merender HTML lengkap untuk setiap request, lalu mengirimkannya ke browser sehingga konten langsung tampil cepat dan ramah SEO.
  - **SSG (*Static Site Generation*):** HTML sudah dirender saat proses *build* sebelum dideploy (super cepat, cocok untuk blog/dokumentasi).
  - **Hydration:** Proses di browser ketika JavaScript "menghidupkan" HTML statis hasil SSR/SSG dengan memasang *event listener* dan *state* reaktif.
- **Konteks di Dunia Kerja:** *"Halaman artikel publik kita pakai SSR/SSG buat SEO, sedangkan dashboard admin cukup CSR."*

---

## Core Web Vitals (LCP, INP, CLS)

- **Inti Konsep:** Tiga metrik utama Google untuk mengukur kualitas pengalaman pengguna di web secara nyata:
  - **LCP (*Largest Contentful Paint*):** Seberapa cepat elemen utama terbesar di layar selesai tampil (target ideal `< 2.5 detik`).
  - **INP (*Interaction to Next Paint*):** Seberapa responsif halaman bereaksi saat pengguna mengklik atau mengetik (target ideal `< 200 ms`).
  - **CLS (*Cumulative Layout Shift*):** Seberapa stabil tata letak halaman—apakah teks/tombol mendadak melompat turun karena gambar atau iklan baru selesai dimuat (target ideal `< 0.1`).
- **Konteks di Dunia Kerja:** *"Gambar banner-nya kasih atribut `width` dan `height` eksplisit supaya CLS tidak tinggi."*

---

## Optimistic UI vs Pessimistic UI

- **Inti Konsep:**
  - **Optimistic UI:** Langsung memperbarui tampilan seolah-olah aksi berhasil (misal tombol "Like" langsung merah saat diklik) sebelum server membalas, lalu melakukan *rollback* jika ternyata request gagal.
  - **Pessimistic UI:** Menampilkan indikator *loading* dan menunggu konfirmasi sukses dari server terlebih dahulu baru mengubah tampilan (wajib untuk aksi krusial seperti transfer uang atau hapus akun).
- **Konteks di Dunia Kerja:** *"Untuk checklist todo dan tombol like, pakai optimistic UI saja biar terasa instan."*

---

## Stale-While-Revalidate (SWR) & Prefetch on Intent

- **Inti Konsep:**
  - **Stale-While-Revalidate (SWR):** Strategi caching client yang menampilkan data cache lama secara instan terlebih dahulu sambil diam-diam mengambil data terbaru di latar belakang untuk memperbarui tampilan.
  - **Prefetch on Intent:** Mulai mengambil data/bundle halaman tujuan saat pengguna mengarahkan kursor (*hover/focus*) ke link sebelum klik benar-benar terjadi.
- **Konteks di Dunia Kerja:** *"Pakai SWR di daftar transaksi supaya pindah tab terasa instan tanpa spinner berulang."*

---

## Debounce vs Throttle

- **Inti Konsep:** Dua teknik membatasi frekuensi eksekusi fungsi pada event berulang di browser:
  - **Debounce:** Menunggu pengguna berhenti memicu event selama `X ms` baru menjalankan fungsi sekali (ideal untuk input pencarian/autocomplete).
  - **Throttle:** Membatasi fungsi maksimal berjalan 1 kali per `X ms` selama event terus terjadi (ideal untuk listener `scroll` atau `resize`).

---

## Race Condition / Last-Write-Wins (Frontend)

- **Inti Konsep:** Masalah ketika dua request asinkron berurutan tiba dengan urutan terbalik (hasil ketikan pertama tiba lebih lambat dan menimpa hasil ketikan kedua), atau dua tab browser saling menimpa hasil editan (**Last-Write-Wins**).
- **Konteks di Dunia Kerja:** *"Pasang `AbortController` di composable search supaya respons query lama yang telat datang tidak menimpa hasil terbaru."*

---

## Responsive Design vs Adaptive Design

- **Inti Konsep:**
  - **Responsive Design:** Satu tata letak fleksibel (*fluid grid*, Flexbox/Grid, *media queries*) yang otomatis menyesuaikan ukuran layar secara mulus dari ponsel hingga monitor lebar.
  - **Adaptive Design:** Menyediakan beberapa tata letak tetap yang berbeda untuk ukuran layar tertentu (atau bahkan merender komponen yang berbeda antara mobile dan desktop).
- **Konteks di Dunia Kerja:** *"Tabel ini di desktop muat 8 kolom, tapi buat responsive-nya di mobile sebaiknya diubah jadi tampilan card."*

---

## Mobile-First, Breakpoints vs Container Queries, & Fluid Type/Spacing

- **Inti Konsep:**
  - **Mobile-First:** Menulis gaya dasar CSS untuk layar kecil terlebih dahulu, lalu memperluasnya dengan media query untuk layar lebih lebar.
  - **Breakpoints vs Container Queries:** *Breakpoint* menyesuaikan layout terhadap lebar viewport browser; *Container Queries* menyesuaikan gaya komponen berdasarkan lebar **wadahnya sendiri** sehingga komponen benar-benar reusable di sidebar maupun area utama.
  - **Fluid Type/Spacing (`clamp()`):** Mengatur ukuran font dan jarak agar membesar/mengecil secara halus proporsional dengan lebar layar tanpa lompatan kasar di breakpoint.

---

## Component Library & Component Variants

- **Inti Konsep:**
  - **Component Library:** Kumpulan komponen UI kode siap pakai (`Button`, `Modal`, `Table`, `Input`) yang mengimplementasikan *Design System* (lihat [12. UI/UX Design, Visual Craft & Hukum UX](12-ui-ux-design-dan-hukum-ux.md)).
  - **Component Variants:** API variasi resmi satu komponen (misal `variant="primary" | "secondary" | "ghost" | "destructive"`, `size="sm" | "md" | "lg"`) alih-alih menimpa class CSS ad-hoc di tiap pemakaian.

---

## Viewport Units (`vh`, `svh`, `lvh`, `dvh`) & Visual Viewport

- **Inti Konsep:**
  - **`100vh` (Legacy):** Sering mengabaikan tinggi bilah alamat (*address bar*) browser mobile yang bisa menyusut/muncul, sehingga tombol CTA di bagian bawah terpotong atau memicu scroll tak perlu.
  - **`svh` (*Small Viewport Height*):** Tinggi layar saat *address bar* sedang **tampil penuh** (batas aman minimum).
  - **`lvh` (*Large Viewport Height*):** Tinggi layar saat *address bar* sedang **tersembunyi**.
  - **`dvh` (*Dynamic Viewport Height*):** Otomatis berubah mengikuti kondisi bilah browser secara langsung—ideal untuk `min-h-dvh` pada layout penuh dan tinggi modal/sheet di mobile.
  - **Visual Viewport API (`window.visualViewport`):** Mengukur area layar yang benar-benar terlihat saat pengguna memperbesar (*pinch-zoom*) atau saat **virtual keyboard** ponsel muncul.
- **Konteks di Dunia Kerja:** *"Ganti `min-h-screen` (`100vh`) jadi `min-h-dvh` supaya tombol Simpan di mobile Safari tidak ketutup toolbar bawah."*

---

## Sticky Hover (`hover`/`pointer`), Overscroll Behavior, Scroll Snap & Scrollbar Gutter

- **Inti Konsep:**
  - **Sticky Hover (`@media (hover: hover)` & `pointer: coarse/fine`):** Pada layar sentuh, efek `:hover` sering "nyangkut" setelah tombol diketuk. Bungkus efek hover murni dengan `@media (hover: hover)` agar hanya aktif pada perangkat mouse/trackpad (`pointer: fine`).
  - **Overscroll Behavior (`overscroll-behavior: contain`) & *Scroll Chaining*:** Mencegah *scroll* di dalam modal, dropdown, atau *drawer* "bocor" terus menggerakkan halaman utama di belakangnya saat mencapai ujung.
  - **Scroll Snap (`scroll-snap-type` & `scroll-snap-align`):** Mengunci posisi berhenti *carousel* atau slide horizontal/vertikal secara presisi tanpa library JS berat.
  - **Scrollbar Gutter (`scrollbar-gutter: stable`):** Mencadangkan ruang scrollbar sejak awal sehingga halaman tidak "bergeser sedikit ke kiri" ketika scrollbar muncul/hilang (misal saat membuka modal).
  - **`scroll-padding-top` & `scroll-margin-top`:** Memberi jarak aman otomatis saat browser menggulir ke target anchor (`#section`) atau elemen fokus keyboard agar tidak tertutup **sticky header** / *fixed header* (WCAG 2.4.11).

---

## CSS Subgrid, Aspect Ratio Lock, & `object-fit` / Focal Point

- **Inti Konsep:**
  - **CSS Subgrid (`grid-template-rows: subgrid`):** Mengizinkan elemen anak di dalam kartu grid ikut menempel ke jalur grid induk, sehingga judul, deskripsi, dan tombol footer antar-kartu berdampingan selalu sejajar vertikal.
  - **Aspect Ratio Lock (`aspect-ratio`):** Mengunci rasio dimensi gambar/video (misal `16/9`, `1/1`, `4/3`) sejak sebelum aset selesai dimuat agar menekan **CLS**.
  - **`object-fit` & Focal Point (`object-position`):** Mengatur cara gambar mengisi bingkai (`cover` memotong agar penuh, `contain` menampilkan seluruh gambar) sekaligus menentukan titik fokus (misal `object-top` agar wajah pada foto potret tidak terpotong).

---

## Webfont Loading (System Font Stack, FOUT vs FOIT) & Theme Flash (FOUC Dark Mode)

- **Inti Konsep:**
  - **System Font Stack:** Memakai font bawaan OS (`ui-sans-serif, system-ui, -apple-system, ...`) sehingga waktu muat teks instan (`0ms` download) tanpa pergeseran layout.
  - **FOUT (*Flash of Unstyled Text*) vs FOIT (*Flash of Invisible Text*):** Saat *custom webfont* masih diunduh, **FOUT** menampilkan font cadangan terlebih dahulu lalu berganti (lebih ramah keterbacaan), sedangkan **FOIT** menyembunyikan teks sementara hingga font selesai (bisa meninggalkan layar kosong).
  - **Theme Flash (*FOUC Dark Mode*):** Kedipan layar terang sesaat pada mode gelap saat halaman baru dimuat karena script pembaca tema berjalan terlambat setelah CSS dirender. Diatasi dengan script *inline* kecil di `<head>` yang memasang class/atribut tema sebelum *paint* pertama.

---

## Image Placeholder Strategies (LQIP, BlurHash, Dominant Color)

- **Inti Konsep:** Tiga teknik menjaga persepsi kecepatan (*perceived speed*) saat gambar beresolusi besar masih diunduh:
  - **LQIP (*Low-Quality Image Placeholder*):** Menampilkan versi thumbnail super kecil (sering *inline base64*) yang di-blur sampai gambar asli siap.
  - **BlurHash:** Mengubah gambar menjadi string pendek (~20–30 karakter) yang bisa dirender di client menjadi gradasi warna buram tanpa request jaringan tambahan.
  - **Dominant Color:** Mengisi ruang bingkai dengan satu warna dominan foto sampai aset selesai dimuat (dipadukan dengan `aspect-ratio` agar bebas CLS).

---

## Anti-Pattern & Edge-Case CSS / Layout / Rendering

- **Flex/Grid Blowout (*Min-Width Zero Trap*):** Item `flex` atau track `1fr` CSS Grid secara bawaan memiliki `min-width: auto`, sehingga menolak menyusut di bawah lebar kontennya dan mendorong halaman melebar. *Solusi:* pasang `min-w-0` pada flex child atau `minmax(0, 1fr)` pada grid track.
- **`100vw` Scrollbar Overflow:** Menggunakan `100vw` pada desktop yang memiliki scrollbar vertikal menghasilkan scroll horizontal tipis karena `100vw` ikut menghitung lebar scrollbar. *Solusi:* gunakan `w-full` (`100%`).
- **Unbreakable Token Overflow:** Satu string panjang tanpa spasi (URL, UUID, hash commit, API key) menjebol batas kartu/kolom. *Solusi:* `overflow-wrap: anywhere` dipadukan dengan `min-w-0`.
- **Stacking Context Trap:** `z-index: 9999` tetap kalah tertumpuk karena elemen induknya membentuk *stacking context* baru (akibat `transform`, `opacity < 1`, `filter`, atau `isolation: isolate`). *Solusi:* render overlay melalui *portal* ke root atau tata skala `z-index` pada *context* yang sama.
- **`overflow: hidden` Clipping Bug:** Memasang `overflow: hidden` pada kontainer induk diam-diam mematikan `position: sticky` serta memotong *tooltip*, *dropdown*, dan *focus ring*. *Solusi:* gunakan `overflow-x: clip` bila hanya ingin memotong sumbu horizontal tanpa merusak `sticky`.
- **Fixed-Height Clipping & Reflow Breakage (WCAG 1.4.10):** Menggunakan `height` kaku (`h-10`) alih-alih `min-h-10` menyebabkan teks terpotong saat browser di-zoom `200%`, font sistem diperbesar, teks terjemahan lebih panjang 30–40%, atau viewport menyempit ke `320px`.
- **Nested Scrollbars / Double Scroll:** Dua area scroll bertumpuk pada ruang yang sama sehingga pengguna sering salah menggulir kontainer.
- **iOS Auto-Zoom on Focus:** Elemen `<input>`, `<select>`, atau `<textarea>` dengan ukuran font `< 16px` membuat Safari iOS memperbesar halaman secara otomatis saat diketuk. *Solusi:* gunakan `text-base md:text-sm` (`16px` di mobile).
- **Layout Shift on Hover (*Bold-on-Hover Jitter*):** Mengubah `font-weight` (misal `400 → 700`) atau ketebalan `border` saat `:hover` sehingga ukuran elemen melebar dan menggeser elemen di sebelahnya.
- **Skeleton-to-Content Mismatch:** Dimensi *skeleton loader* tidak sesuai ukuran komponen asli, memicu lonjakan layout (*CLS*) tepat saat data selesai dimuat.
- **Spinner Flash (*Loading Flicker*):** Indikator *loading* berkedip sangat singkat (`< 100ms`) pada respon cepat sehingga justru membuat UI terasa lambat/patah.
- **Subpixel Blurring / Half-Pixel Shimmer:** Garis `1px` atau ikon terlihat kabur/bergetar akibat posisi atau skala jatuh pada koordinat pecahan piksel.
- **Color Banding:** Gradasi warna halus (sering pada *dark mode*) tampak bergaris patah-patah karena kurangnya *dithering/grain* ringan.
- **Hydration Mismatch Flash:** Tampilan awal SSR berkedip atau berubah mendadak begitu JavaScript client mengambil alih karena perbedaan data, tema, atau format tanggal antara server dan browser.
- **Hydration Clock / Locale Skew:** Perbedaan zona waktu atau *locale* antara mesin server (SSR) dan browser pengguna memicu *hydration mismatch* pada tanggal, waktu relatif, maupun angka.
- **SVG Intrinsic Blowout:** Ikon `<svg>` tanpa dimensi/container eksplisit membesar memenuhi seluruh layar ketika stylesheet terlambat atau gagal dimuat.

---

## Anti-Pattern Mobile Touch, Scroll & Input Runtime

- **Click-Through (*Ghost Click*):** Setelah menutup modal/dropdown lewat gestur sentuh, event klik sintetis yang menyusul beberapa milidetik kemudian ikut menekan elemen di belakangnya.
- **Backdrop Scroll Leak:** Halaman di belakang modal/sheet tetap bisa digulir pada iOS Safari meskipun `overflow: hidden` sudah dipasang pada `body`.
- **Pull-to-Refresh Hijack:** Menarik daftar atau area *drag* ke bawah pada aplikasi web mobile malah memicu *reload* halaman oleh browser jika `overscroll-behavior-y` tidak diatur.
- **Scrollbar Jump (*Layout Shift on Overlay Open*):** Saat modal terbuka dan menyembunyikan scrollbar, seluruh konten halaman di belakang bergeser `~15px` ke samping (*solusi:* `scrollbar-gutter: stable`).
- **Scroll-Anchor Drift:** Pada daftar yang menyisipkan item baru di bagian atas (misal *chat* atau *log*), posisi bacaan pengguna melompat turun bila *scroll anchoring* (`overflow-anchor`) tidak terjaga.
- **Caret Jump (*Controlled Input Masking Bug*):** Memformat isi input secara langsung (nomor telepon/mata uang) tanpa menyimpan dan memulihkan posisi kursor (`selectionStart`) membuat kursor selalu meloncat ke ujung kanan saat mengedit di tengah.
- **300ms Tap Delay / `touch-action` Overkill:** Jeda ketuk pada web mobile lama, atau sebaliknya memasang `touch-action: none` terlalu luas hingga mematikan *scroll* vertikal.

---

## Anti-Pattern & Edge-Case State Runtime (Frontend)

- **Silent Failure (*Swallowed Error*):** Request gagal atau validasi ditolak, tetapi blok `catch` menelannya tanpa menampilkan pesan error maupun tombol *retry* di UI.
- **Zombie Loading (*Infinite Spinner*):** Indikator *loading* berputar selamanya karena jalur error atau *timeout* lupa mereset state loading (selalu reset di blok `finally`).
- **Zero vs Null Confusion:** Nilai numerik valid `0` diperlakukan sebagai kosong (*falsy* seperti `value || '—'`) sehingga salah tampil sebagai `"—"` atau *empty state* (*solusi:* gunakan *nullish coalescing* `??`).
- **Stale UI / Ghost State:** Modal, drawer, atau tab sempat menampilkan data milik item sebelumnya saat dibuka ulang sebelum request baru selesai (reset atau gunakan *request sequence/AbortController*).
- **Optimistic Rollback Drift:** *Optimistic UI* langsung menampilkan status berhasil, tetapi lupa mengembalikan (*rollback*) tampilan ketika server mengembalikan error.
- **Partial / Torn UI State:** Sebagian tampilan sudah diperbarui sementara komponen kembarnya masih menampilkan angka lama (misal daftar item sudah berkurang, tetapi *badge counter* di header belum ikut turun).
- **Memory Leak on Unmount:** `addEventListener`, `setInterval`, `ResizeObserver`, atau `URL.createObjectURL` tidak dibersihkan saat komponen ditutup (`onUnmounted` / *cleanup*), sehingga aplikasi SPA makin lambat dan boros memori.

---

## Edge-Case i18n & Localization (Teknis)

- **i18n String Concatenation & Pluralization Bug:** Merangkai kalimat langsung di kode (`"Ada " + n + " item baru"`) merusak tata bahasa saat diterjemahkan dan memunculkan bentuk jamak keliru (*"1 items"*). *Solusi:* gunakan template pesan terlokalisasi + `Intl.PluralRules`.
- **BiDi / RTL Mirroring Bug:** Memakai properti arah fisik (`left`/`right`, `pl-*`/`pr-*`) alih-alih properti logis (`start`/`end`, `ps-*`/`pe-*`) membuat layout pecah saat `dir="rtl"`.
- **Manual Locale Formatting:** Merakit format angka, tanggal, atau mata uang secara manual (`"Rp " + value`) alih-alih memakai `Intl.NumberFormat` dan `Intl.DateTimeFormat`.
- *Anti-pattern interaksi, aksesibilitas, dan alur UX* berada di [12. UI/UX Design, Visual Craft & Hukum UX](12-ui-ux-design-dan-hukum-ux.md#i-anti-pattern-failure-mode-uiux-a11y); *keamanan UI* (`Clickjacking`, `Reverse Tabnabbing`, `Sensitive Data in URL`) berada di [07. Security & Supply Chain](07-security-dan-supply-chain.md#keamanan-antarmuka-web-ui-security).

---

## State Ownership (URL vs Server Cache vs Local UI vs Global Store)

- **Inti Konsep:** Disiplin menetapkan **satu pemilik sah** untuk setiap potongan state frontend agar tidak terjadi duplikasi sumber kebenaran: state yang perlu dibagikan/bookmark di **URL**, data dari API di **Server Cache (SWR/Query)**, interaksi komponen tunggal di **Local UI state**, dan state lintas fitur sejati (misal sesi auth) di **Global Store** (seperti Pinia).
- **Konteks di Dunia Kerja:** *"Jangan salin daftar invoice dari hasil fetch ke store Pinia lalu filter manual di state lokal; taruh filter di URL query dan biarkan server cache jadi sumber kebenaran."*

---

## Non-Happy Route States & Runtime Payload Narrowing

- **Inti Konsep:**
  - **Non-Happy Route States:** Seluruh kondisi layar di luar jalur sukses yang wajib dirancang eksplisit pada setiap halaman: *skeleton/loading*, *empty state*, `401`/`403` (akses ditolak), `404` (tidak ditemukan), validasi `422` inline, serta `500`/`503` (gangguan server/jaringan).
  - **Runtime Payload Narrowing:** Memvalidasi dan mempersempit tipe data respons API JSON saat runtime di batas klien (misal dengan decoder skema/type guard) alih-alih percaya penuh pada `as MyType` TypeScript yang hilang saat kompilasi.
- **Konteks di Dunia Kerja:** *"Tambahkan runtime payload narrowing untuk respons RFC 9457 dari API agar klien tidak crash saat field `errors` bernilai null atau berubah bentuk."*

---

## Vue 3 Reactivity & Lifecycle Safety

- **Inti Konsep:** Pola pencegahan bug spesifik ekosistem Vue 3 & Nuxt:
  - **Reactivity Loss (`toRefs`):** Kehilangan ikatan reaktif akibat melakukan destructuring langsung pada `props` atau objek `reactive()` tanpa `toRefs()` / `storeToRefs()`.
  - **Composable Lifecycle & Pinia/Router Teardown:** Setiap composable, store Pinia, atau router guard yang mendaftarkan `watcher`, `setInterval`, atau `event listener` wajib membersihkannya pada teardown (`onScopeDispose` / `onUnmounted`) agar tidak bocor saat perpindahan rute.
  - **SSR/Nuxt Hydration Mismatch:** Perbedaan DOM antara render server dan klien akibat akses langsung ke `window`/`localStorage`, zona waktu berbeda, atau ID acak nondeterministik.

---

## `shadcn-vue`: `components.json`, Registry Preset, & Headless Primitive Composition

- **Inti Konsep:** Konvensi arsitektur komponen UI berbasis kode sumber yang disalin ke repositori proyek:
  - **`components.json`:** Berkas manifest konfigurasi lokal yang mengatur path alias, lokasi Tailwind CSS, base color, dan pustaka ikon.
  - **Registry Preset:** Paket konfigurasi tema, token semantik, dan gaya komponen yang konsisten saat inisialisasi atau migrasi tampilan.
  - **Headless Primitive Composition:** Memisahkan perilaku interaktif dan aksesibilitas (fokus, keyboard trap, ARIA dari Reka UI/Radix) dari gaya visual Tailwind agar kustomisasi tampilan tidak merusak semantik aksesibilitas.

---

## Soft Wrap / Line Wrapping (Word Wrap)

- **Inti Konsep:** Perilaku tata letak CSS yang membungkus baris teks panjang secara otomatis agar mengikuti lebar kontainer tanpa memicu *horizontal scroll* atau memotong isi asli. Pada blok pra-format (`<pre><code>`), pola utamanya adalah memadukan:
  - **`white-space: pre-wrap`:** Mempertahankan spasi dan baris baru (*newline*) asli, tetapi tetap membungkus baris panjang mengikuti lebar kontainer.
  - **`overflow-wrap: break-word`:** Hanya memotong kata di tengah jika satu token utuh tanpa spasi (misal URL atau path panjang) melebihi lebar kontainer (lihat juga *Unbreakable Token Overflow* di atas).
  - **`word-break: normal`:** Menjaga pemotongan kata tetap alami di batas spasi.
- **Konteks di Dunia Kerja:** *"Aktifkan soft wrap (`white-space: pre-wrap; overflow-wrap: break-word;`) untuk blok prompt dan log teks panjang supaya tidak memicu horizontal scroll, tapi tetap biarkan `white-space: pre` untuk blok kode pemrograman."*
- **Bedanya dengan Istilah Mirip:** Kebalikannya adalah **`white-space: pre` (*no-wrap* + *horizontal scroll*)** yang cocok untuk kode sumber agar indentasi dan perataan kolom tetap utuh; **soft wrap** bersifat murni visual sehingga tombol salin (`textContent`) tidak menyisipkan karakter *newline* palsu.
