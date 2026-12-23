---
type: Playbook
title: "10. Studi Kasus: Bedah Lengkap Komponen Website Modern Profesional"
description: Satu halaman website profesional (misal SaaS, dashboard, atau dokumentasi teknis bergaya Linear / Vercel / Stripe) tersusun dari banyak komponen. Dokumen ini membedah 10 komponen inti secara urut dari kerangka luar hingg
tags:
  - glossary
status: active
generated:
  by: process:okf-bootstrap
  at: 2026-12-23T23:53:00+07:00
---

# 10. Studi Kasus: Bedah Lengkap Komponen Website Modern Profesional

Satu halaman website profesional (misal SaaS, dashboard, atau dokumentasi teknis bergaya Linear / Vercel / Stripe) tersusun dari banyak komponen. Dokumen ini membedah **10 komponen inti** secara urut dari kerangka luar hingga sentuhan akhir—lengkap dengan prompt *sebelum vs sesudah* dan **contoh spesifikasi/kode ringkas** menggunakan *Ubiquitous Language* dari [11. Frontend Engineering](../11-frontend-engineering.md), [12. UI/UX Design & Hukum UX](../12-ui-ux-design-dan-hukum-ux.md), dan [18. Art Direction & Design Taste](../18-art-direction-dan-design-taste.md).

---

## 1. Page Shell & Outer Canvas
- **Situasi:** Di desktop, konten terasa mengambang lebar di monitor ultrawide; di ponsel `375px`, margin ganda membuat area baca menyempit dan tombol bawah terpotong toolbar browser.
- **Tanpa Istilah (Kabur):**
  *"Buat pembungkus halaman yang rapi di laptop dan lega di HP."*
- **Dengan Istilah Presisi:**
  *"Gunakan **Contained / Framed Layout** di desktop (`bg-card` di atas kanvas `bg-background`) yang berubah menjadi **Full-Bleed** pada `< 640px`. Pakai `min-h-dvh`, `viewport-fit=cover` + **safe area inset**, `w-full` (bebas **`100vw` Scrollbar Overflow**), dan `min-w-0` agar bebas **Flex/Grid Blowout**."*
- **Contoh Spesifikasi/Kode:**
  ```html
  <div class="flex min-h-dvh flex-col bg-background pt-16">
    <main class="flex min-w-0 flex-1 flex-col sm:px-4 sm:py-5 lg:px-6 lg:py-6">
      <div class="mx-auto w-full min-w-0 max-w-[1230px] flex-1 bg-card px-4 pt-6 pb-[calc(1.5rem+env(safe-area-inset-bottom))] sm:rounded-2xl sm:border sm:border-border sm:px-8 sm:shadow-xs">
        <!-- RouterView -->
      </div>
    </main>
  </div>
  ```
- **Istilah Kunci:** `contained layout`, `full-bleed`, `min-h-dvh`, `safe area inset`, `100vw scrollbar overflow`, `flex/grid blowout`.

---

## 2. Top Navigation Bar (*Sticky Header*) & Mobile Drawer
- **Situasi:** Navigasi atas terlalu penuh, saat anchor diklik judul tertutup header, dan menu mobile mengizinkan halaman belakang ikut ter-scroll.
- **Tanpa Istilah (Kabur):**
  *"Bikin navbar yang tetap di atas, nggak kepenuhan, dan menu HP-nya enak dipakai."*
- **Dengan Istilah Presisi:**
  *"Terapkan **Sticky Header** (opsional **Hide-on-Scroll** di mobile) dengan `scroll-padding-top` agar fokus/anchor tidak tertutup. Jaga **Button Hierarchy** (maksimal satu CTA *primary*), gunakan **Adaptive Navigation** (menu desktop → **Sheet / Drawer** di mobile), aktifkan **Focus Trap** + **`inert`**, cegah **Backdrop Scroll Leak** (`overscroll-behavior: contain`), dan bungkus efek hover dengan `@media (hover: hover)` agar bebas **Sticky Hover**."*
- **Contoh Spesifikasi/Kode:**
  ```css
  html {
    scroll-padding-top: 5rem; /* > tinggi sticky header 4rem (h-16) */
  }
  .mobile-drawer {
    overscroll-behavior: contain;
  }
  ```
- **Istilah Kunci:** `sticky header`, `scroll-padding-top`, `button hierarchy`, `adaptive navigation`, `focus trap`, `inert`, `backdrop scroll leak`, `sticky hover`.

---

## 3. Hero Section (*Above the Fold*)
- **Situasi:** Hero terlihat seperti template AI klise: teks rata tengah simetris, ukuran judul dan isi hampir sama, dan tangkapan layar produk berlatar putih menyatu hilang ke latar halaman.
- **Tanpa Istilah (Kabur):**
  *"Bikin hero section yang lebih profesional dan kelihatan beda dari template."*
- **Dengan Istilah Presisi:**
  *"Bangun **Asymmetrical Balance** mendekati **Golden Ratio** (`62% / 38%`), satu **Focal Point** dominan, dan **Figure–Ground Relationship** tegas. Terapkan **Editorial Contrast (Scale Drama)** antara **Display Font** judul dan **Overline Label** kecil, aktifkan **`text-wrap: balance`** (bebas **Widows/Orphans**), batasi **Measure** subjudul `50–65ch`, gunakan CTA **Action-Led**, beri sedikit **Visual Tension** (*breakout* halus), dan pasang **Content Image Outlines** `1px` netral pada mockup."*
- **Contoh Spesifikasi/Kode:**
  ```html
  <section class="grid items-center gap-10 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
    <div class="flex flex-col gap-4">
      <span class="text-xs font-bold tracking-[0.15em] uppercase text-accent-foreground">Rilis v2.0</span>
      <h1 class="text-balance text-4xl font-extrabold tracking-tight lg:text-6xl">Bangun sistem cepat tanpa utang desain.</h1>
      <p class="max-w-[58ch] text-base leading-relaxed text-muted-foreground">...</p>
    </div>
    <img src="preview.png" alt="Pratinjau dashboard" class="aspect-video w-full rounded-xl object-cover outline-1 -outline-offset-1 outline-black/10 dark:outline-white/10" />
  </section>
  ```
- **Istilah Kunci:** `asymmetrical balance`, `golden ratio`, `scale drama`, `overline label`, `text-wrap balance`, `measure`, `action-led`, `visual tension`, `content image outlines`.

---

## 4. Sidebar & Table of Contents (TOC / *Scrollspy*)
- **Situasi:** TOC di sebelah kanan artikel berhenti menempel saat halaman di-scroll, dan judul panjang menjebol lebar sidebar.
- **Tanpa Istilah (Kabur):**
  *"Kenapa daftar isi kanannya nggak mau ikut turun waktu scroll?"*
- **Dengan Istilah Presisi:**
  *"Periksa **`overflow: hidden` Clipping Bug** pada semua ancestor TOC (`sticky top-24`); ganti ke `overflow-x: clip` bila perlu. Beri `min-w-0` dan **Truncation** pada teks panjang (dengan akses judul lengkap lewat navigasi/fokus, bukan **Unreachable Truncation**), tambahkan `scroll-margin-top` pada heading target, serta jaga `aria-current` untuk **Wayfinding**."*
- **Contoh Spesifikasi/Kode:**
  ```css
  /* JANGAN overflow: hidden pada ancestor elemen sticky */
  .article-layout { overflow-x: clip; }
  .article h2, .article h3 { scroll-margin-top: 6rem; }
  ```
- **Istilah Kunci:** `overflow: hidden clipping bug`, `sticky elements`, `scroll-margin-top`, `unreachable truncation`, `wayfinding`.

---

## 5. Bento Grid & Kartu Fitur
- **Situasi:** Kartu di dalam kartu terasa sesak, tombol melompat saat di-hover, dan footer antar-kartu sejajar tidak rata.
- **Tanpa Istilah (Kabur):**
  *"Rapihin grid fitur ini biar modern dan sejajar."*
- **Dengan Istilah Presisi:**
  *"Gunakan gaya **Flat 2.0 / Swiss Style** dalam **Bento Grid** tanpa **Box Soup (Card-inside-Card)**. Terapkan **Concentric Radii** (`R_inner = max(0, R_outer - padding - border)`), **Hairline Borders**, dan **Layered Shadows**. Sejajarkan header/footer antar-kartu dengan **CSS Subgrid**, hindari **Layout Shift on Hover (Bold-on-Hover Jitter)**, dan sisihkan **Generic Template Look** (jangan 3 kartu simetris identik dengan ikon lingkaran seragam)."*
- **Contoh Spesifikasi/Kode:**
  ```css
  .card {
    border-radius: 16px;
    padding: 8px;
    border: 1px solid var(--border);
  }
  .card-media {
    border-radius: 8px; /* Concentric: 16 - 8 = 8px */
  }
  ```
- **Istilah Kunci:** `flat 2.0`, `swiss style`, `bento grid`, `box soup`, `concentric radii`, `hairline borders`, `layered shadows`, `css subgrid`, `bold-on-hover jitter`.

---

## 6. Tabel Data, Pricing, & Angka Metrik
- **Situasi:** Nominal harga bergetar saat diperbarui, nilai `0` tampil sebagai `"—"`. Di mobile, tabel lebar memaksa halaman scroll ke samping.
- **Tanpa Istilah (Kabur):**
  *"Perbaiki tampilan tabel harga/transaksi supaya rapi di laptop dan HP."*
- **Dengan Istilah Presisi:**
  *"Aktifkan **Tabular Numerals** (**Lining Figures**) pada semua angka, pasang **Sticky Table Header**, jaga **Information Density** nyaman, tangani **Zero vs Null Confusion** (`value ?? '—'`, bukan `||`), dan cegah horizontal overflow di mobile lewat **Responsive Table** (scroll horizontal *internal* atau tumpukan kartu)."*
- **Contoh Spesifikasi/Kode:**
  ```ts
  // Benar: angka 0 tetap tampil sebagai "0"
  const display = count ?? '—'
  const formatted = new Intl.NumberFormat('id-ID').format(amount)
  ```
- **Istilah Kunci:** `tabular numerals`, `lining figures`, `information density`, `zero vs null confusion`, `manual locale formatting`, `responsive tables`.

---

## 7. Form, Search, & Command Palette (`Cmd+K`)
- **Situasi:** Mengetik `"a"` di kolom email langsung memunculkan error merah, hasil pencarian lama menimpa hasil terbaru, dan iOS Safari ikut nge-zoom saat input diketuk.
- **Tanpa Istilah (Kabur):**
  *"Bikin form dan fitur search-nya responsif dan nggak bikin kesel."*
- **Dengan Istilah Presisi:**
  *"Pasang `<label>` permanen (hindari **Placeholder-as-Label**), tandai hanya field **Optional**, cegah **Premature Validation** (validasi saat *blur*/submit), dilarang **Paste Blocking** (**WCAG 3.3.8**), cegah **Form Data Wipe on Error**, dan gunakan `text-base md:text-sm` agar bebas **iOS Auto-Zoom on Focus**. Pada search/`Cmd+K`, gunakan **Debounce** + **`AbortController`** (bebas **Race Condition**), **`aria-live="polite"`**, dan **Roving Tabindex**."*
- **Contoh Spesifikasi/Kode:**
  ```ts
  let activeController: AbortController | null = null
  async function search(q: string) {
    activeController?.abort()
    activeController = new AbortController()
    const res = await fetch(`/api/search?q=${encodeURIComponent(q)}`, { signal: activeController.signal })
    return res.json()
  }
  ```
- **Istilah Kunci:** `premature validation`, `paste blocking`, `form data wipe on error`, `ios auto-zoom on focus`, `debounce`, `AbortController`, `aria-live`, `roving tabindex`.

---

## 8. Modal, Dialog Konfirmasi, Toast, & Empty State
- **Situasi:** Modal hapus menaruh fokus default pada tombol `"Hapus Permanen"`, halaman bergeser ke kanan saat modal terbuka, dan layar pencarian kosong hanya menampilkan tabel putih.
- **Tanpa Istilah (Kabur):**
  *"Rapihin popup, notifikasi, dan tampilan kalau datanya kosong."*
- **Dengan Istilah Presisi:**
  *"Terapkan **Notification Hierarchy Matrix** (hindari **Toast Flood** untuk error kritis), **Destructive Action Tiers** (**Undo over Confirm** untuk aksi ringan; *two-step*/*type-to-confirm* untuk permanen), larang **Destructive Default Focus** dan **Stacked Modals**, gunakan `scrollbar-gutter: stable` (bebas **Scrollbar Jump**), pulihkan fokus saat tutup (bebas **Focus Loss**), dan terapkan **Two-Tier Empty States** (onboarding vs filter tanpa hasil)."*
- **Contoh Pola Keputusan:**
  - *Arsipkan catatan:* langsung eksekusi + `Toast` *"Diarsipkan — **Urungkan**"* (`Undo over Confirm`).
  - *Hapus akun permanen:* `AlertDialog` fokus awal di tombol **Batal**, user mengetik nama akun (`Type-to-Confirm`).
- **Istilah Kunci:** `notification hierarchy matrix`, `toast flood`, `destructive action tiers`, `undo over confirm`, `destructive default focus`, `stacked modals`, `scrollbar jump`, `focus loss`, `two-tier empty states`.

---

## 9. Halaman Artikel / Dokumentasi, Blok Kode, & Media
- **Situasi:** Paragraf melebar terlalu jauh, teks *justify* penuh celah putih, URL panjang menjebol kartu, dan gambar besar membuat konten melompat saat selesai dimuat.
- **Tanpa Istilah (Kabur):**
  *"Bikin halaman artikel dan gambarnya nyaman dibaca."*
- **Dengan Istilah Presisi:**
  *"Pakai **Manuscript Grid** dengan **Measure** `55–75ch`, rata kiri dengan **Text Rag** rapi (bebas **Rivers of White**), aktifkan **Ligatures**, **Hanging Punctuation** pada kutipan, dan `overflow-wrap: anywhere` (bebas **Unbreakable Token Overflow**). Untuk gambar, kunci **Aspect Ratio Lock**, pakai **`object-fit: cover`** + focal point, placeholder **LQIP / BlurHash**, serta seragamkan nuansa ilustrasi dengan **Duotone**."*
- **Contoh Spesifikasi/Kode:**
  ```css
  .prose {
    max-width: 65ch;
    text-align: left;
    overflow-wrap: anywhere;
    font-variant-ligatures: common-ligatures;
  }
  .prose blockquote {
    hanging-punctuation: first allow-end;
  }
  ```
- **Istilah Kunci:** `manuscript grid`, `measure`, `text rag`, `rivers of white`, `ligatures`, `hanging punctuation`, `unbreakable token overflow`, `aspect ratio lock`, `lqip`, `blurhash`, `duotone`.

---

## 10. Footer, Dark Mode, Motion, & *Taste Audit* Akhir
- **Situasi:** *Infinite scroll* membuat pengguna tidak pernah mencapai footer, mode gelap berkedip putih saat halaman dimuat dan terlalu menyilaukan, serta animasi terasa berat di ponsel.
- **Tanpa Istilah (Kabur):**
  *"Pastikan footer, dark mode, dan animasinya mulus serta terasa berkualitas."*
- **Dengan Istilah Presisi:**
  *"Hindari **Infinite Scroll Footer Trap** (gunakan **Load More** atau paginasi bila footer penting). Bangun tema gelap memakai **Semantic Colour Tokens (OKLCH)** dengan **Chromatic / Tinted Neutrals**, **Dark Mode Elevation**, cegah **Dark-Mode Halation** (bukan `#000` + `#FFF` murni) dan **Theme Flash (FOUC Dark Mode)**. Batasi gerak pada **Compositor-Only Properties** (`transform`, `opacity`, `clip-path`), **Duration Scale** `100–300ms`, **Interruptible**, hormati `prefers-reduced-motion`, jaga **Core Web Vitals** (`LCP/INP/CLS`), lalu lakukan **Squint Test**, **Restraint**, dan **Tactile Polish**."*
- **Contoh Spesifikasi/Kode:**
  ```html
  <!-- Mencegah Theme Flash (FOUC Dark Mode) sebelum paint pertama -->
  <script>
    if (localStorage.getItem('theme') === 'dark') {
      document.documentElement.classList.add('dark')
    }
  </script>
  ```
- **Istilah Kunci:** `footer trap`, `oklch`, `chromatic neutrals`, `dark mode elevation`, `dark-mode halation`, `fouc dark mode`, `compositor-only`, `prefers-reduced-motion`, `squint test`, `restraint`, `tactile polish`.
