---
type: Playbook
title: "12. Studi Kasus: Website Company Profile Profesional"
description: Website company profile (korporat B2B, konsultan, agensi, atau tech studio) bertujuan membangun kredibilitas, kejelasan nilai jual, dan konversi lead—bukan kepadatan transaksi. Studi kasus ini membedah 10 komponen inti m
tags:
  - glossary
status: active
generated:
  by: process:okf-bootstrap
  at: 2026-12-23T23:53:00+07:00
---

# 12. Studi Kasus: Website Company Profile Profesional

Website *company profile* (korporat B2B, konsultan, agensi, atau *tech studio*) bertujuan membangun **kredibilitas, kejelasan nilai jual, dan konversi *lead***—bukan kepadatan transaksi. Studi kasus ini membedah **10 komponen inti** memakai *Ubiquitous Language* dari [11. Frontend Engineering](../11-frontend-engineering.md), [12. UI/UX Design & Hukum UX](../12-ui-ux-design-dan-hukum-ux.md), dan [18. Art Direction & Design Taste](../18-art-direction-dan-design-taste.md).

---

## 1. Header Korporat Minimalis
- **Situasi:** Navigasi penuh 10 menu bertingkat sehingga pengunjung baru bingung menentukan aksi utama.
- **Tanpa Istilah (Kabur):**
  *"Bikin menu atas company profile yang simpel dan berkelas."*
- **Dengan Istilah Presisi:**
  *"Ikuti **Jakob's Law** & **Miller's Law** (maksimal 4–6 tautan tingkat atas), terapkan **Restraint** dan **Button Hierarchy** (satu CTA primer **Action-Led**: `'Jadwalkan Konsultasi'`). Gunakan **Sticky Header** dengan `scroll-padding-top`, serta **Adaptive Navigation** (menu → **Sheet** + **`inert`** + **Focus Trap** di mobile)."*
- **Contoh Spesifikasi/Kode:**
  ```html
  <header class="sticky top-0 z-40 flex h-16 items-center justify-between border-b border-border bg-card/90 px-6 backdrop-blur">
    <a href="/" class="font-bold tracking-tight">Nusantara Systems</a>
    <nav class="hidden items-center gap-6 md:flex" aria-label="Navigasi utama">...</nav>
    <a href="#kontak" class="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground">Jadwalkan Konsultasi</a>
  </header>
  ```
- **Istilah Kunci:** `jakob's law`, `miller's law`, `restraint`, `button hierarchy`, `action-led`, `sticky header`, `scroll-padding-top`, `adaptive navigation`, `inert`.

---

## 2. Hero Section (*Brand Positioning & Scale Drama*)
- **Situasi:** Hero memakai foto kantor penuh sebagai latar sehingga teks putih sulit dibaca, atau terlihat klise karena gradien neon dan ukuran huruf tanggung.
- **Tanpa Istilah (Kabur):**
  *"Bikin bagian pembuka company profile yang langsung meyakinkan dan elegan."*
- **Dengan Istilah Presisi:**
  *"Bangun **Asymmetrical Balance** (*atau* foto penuh ber-**Scrim** agar bebas **Unscrimmed Text**). Tonjolkan **Editorial Contrast (Scale Drama)** dengan **Display Font** & **Typographic Voice** yang mencerminkan karakter merek, jaga **Macro Whitespace**, satu **Focal Point** dominan, **`text-wrap: balance`**, serta prioritaskan gambar hero sebagai **LCP** (tanpa *lazy-load*)."*
- **Contoh Spesifikasi/Kode:**
  ```html
  <img src="hero.webp" alt="Tim arsitektur perangkat lunak berdiskusi" fetchpriority="high" class="size-full object-cover" />
  <div class="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent" aria-hidden="true"></div>
  ```
- **Istilah Kunci:** `asymmetrical balance`, `scrim`, `unscrimmed text`, `scale drama`, `display font`, `typographic voice`, `macro whitespace`, `lcp`.

---

## 3. Trust Bar (Logo Klien, Sertifikasi & Statistik Utama)
- **Situasi:** Deretan logo klien dari warna berbeda-beda terlihat ramai dan bertabrakan; angka metrik proyek (`120+`, `99.9%`) bergerak patah-patah saat animasi.
- **Tanpa Istilah (Kabur):**
  *"Tampilkan logo klien dan pencapaian perusahaan supaya rapi dan terpercaya."*
- **Dengan Istilah Presisi:**
  *"Redam **Visual Noise** dengan perlakuan **Monochromatic / Duotone** pada logo klien dan **Optical Alignment** agar bobot visual antar-logo seimbang. Pada angka statistik gunakan **Tabular Numerals** (**Lining Figures**), dan jika memakai **Number Roll / Animated Counter**, hormati `prefers-reduced-motion`."*
- **Contoh Spesifikasi/Kode:**
  ```css
  .client-logo {
    height: 28px;
    width: auto;
    opacity: 0.65;
    filter: grayscale(100%);
  }
  ```
- **Istilah Kunci:** `visual noise`, `monochromatic`, `duotone`, `optical alignment`, `tabular numerals`, `number roll`, `prefers-reduced-motion`.

---

## 4. Tentang Kami, Visi-Misi & *Storytelling*
- **Situasi:** Teks profil perusahaan ditulis dalam dinding paragraf melebar sepanjang layar ultrawide sehingga tidak ada yang selesai membaca.
- **Tanpa Istilah (Kabur):**
  *"Susun halaman tentang kami supaya nggak membosankan dibaca."*
- **Dengan Istilah Presisi:**
  *"Gunakan **Editorial / Magazine Layout** dengan **Manuscript Grid** (`measure` `55–75ch`), **Baseline Grid**, rata kiri dengan **Text Rag** rapi (bebas **Rivers of White**), **Hanging Punctuation** pada *pull-quote*, serta **Rhythm & Pacing** (selang-seling narasi singkat, angka pencapaian, dan foto). Jika memakai **Scrollytelling**, batasi ke **Compositor-Only Properties** tanpa **Scroll-Jacking**."*
- **Contoh Spesifikasi/Kode:**
  ```css
  .story-prose { max-width: 62ch; line-height: 1.75; text-align: left; }
  ```
- **Istilah Kunci:** `editorial layout`, `manuscript grid`, `measure`, `baseline grid`, `text rag`, `rivers of white`, `hanging punctuation`, `rhythm & pacing`, `scrollytelling`, `scroll-jacking`.

---

## 5. Layanan & Portofolio Studi Kasus
- **Situasi:** Daftar layanan dan studi kasus tampak seperti 3 kartu template seragam tanpa penonjolan proyek unggulan.
- **Tanpa Istilah (Kabur):**
  *"Bikin bagian layanan dan portofolio yang lebih berkarakter."*
- **Dengan Istilah Presisi:**
  *"Ganti pola simetris klise (**Generic Template Look**) dengan **Modular / Bento Grid** (satu proyek unggulan berukuran ganda sebagai **Focal Point**). Beri **Visual Tension** halus, kunci **Aspect Ratio Lock** + **`object-fit: cover`**, pasang **Content Image Outlines** `1px` netral, terapkan **Ornament vs Craft**, dan uji alur lewat **First-Click Testing** & **Five-Second Test**."*
- **Contoh Spesifikasi/Kode:**
  ```html
  <div class="grid grid-cols-1 gap-6 md:grid-cols-3">
    <article class="md:col-span-2"> <!-- Proyek unggulan --> </article>
    <article> <!-- Proyek pendukung --> </article>
  </div>
  ```
- **Istilah Kunci:** `generic template look`, `modular grid`, `bento grid`, `focal point`, `visual tension`, `aspect ratio lock`, `content image outlines`, `ornament vs craft`, `first-click testing`, `five-second test`.

---

## 6. Tim & Budaya Perusahaan
- **Situasi:** Foto pimpinan terpotong di bagian kepala karena rasio berbeda, dan suasana warna foto tampak tidak seragam.
- **Tanpa Istilah (Kabur):**
  *"Rapihin grid foto tim supaya semua kelihatan profesional."*
- **Dengan Istilah Presisi:**
  *"Kunci dimensi kartu foto dengan **Aspect Ratio Lock** (`aspect-[4/5]`), gunakan **`object-cover object-top`** (focal point atas agar kepala tidak terpotong), selaraskan **Color Temperature** (*warm* untuk kesan ramah/kreatif atau *cool* untuk korporat teknis), dan lengkapi **Alt Text** bermakna."*
- **Contoh Spesifikasi/Kode:**
  ```html
  <img src="cto.webp" alt="Budi Santoso, CTO Nusantara Systems" class="aspect-[4/5] w-full rounded-xl object-cover object-top" />
  ```
- **Istilah Kunci:** `aspect ratio lock`, `object-fit / focal point`, `color temperature`, `alt text`.

---

## 7. Testimoni, Berita & Artikel Wawasan
- **Situasi:** Testimoni menumpuk dalam kotak di dalam kotak, dan pengunjung kesulitan menemukan artikel terkait di bawah halaman.
- **Tanpa Istilah (Kabur):**
  *"Tampilkan testimoni klien dan artikel berita dengan bersih."*
- **Dengan Istilah Presisi:**
  *"Hindari **Box Soup (Card-inside-Card)**—pakai **Macro Whitespace**, garis pemisah tunggal, atau kutipan editorial besar. Gunakan **Load More** (hindari **Footer Trap**), tampilkan **System Font Stack** / **FOUT** alih-alih **FOIT** agar teks langsung terbaca, dan jaga **Signal-to-Noise Ratio** tinggi."*
- **Contoh Spesifikasi/Kode:**
  - Kutipan klien: tanda kutip besar ringan + isi testimoni `max-w-[50ch]` + nama & jabatan (*tanpa border ganda*).
- **Istilah Kunci:** `box soup`, `macro whitespace`, `footer trap`, `fout vs foit`, `signal-to-noise ratio`.

---

## 8. Formulir Kontak (*Lead Generation*)
- **Situasi:** Calon klien batal mengirim pesan karena semua field diberi tanda bintang merah, error muncul terlalu dini saat mengetik, dan gagal submit menghapus seluruh deskripsi proyek.
- **Tanpa Istilah (Kabur):**
  *"Bikin form Hubungi Kami yang gampang diisi dan nggak bikin calon klien kabur."*
- **Dengan Istilah Presisi:**
  *"Gunakan **Label** permanen (bebas **Placeholder-as-Label**), tandai hanya field minoritas (*'(Opsional)'* — bebas **Unclear Required vs Optional**), hindari **Premature Validation**, terima nomor HP dengan **Forgiving Formats** (**Postel's Law**), cegah **Paste Blocking**, **iOS Auto-Zoom** (`16px`), **Form Data Wipe on Error**, dan **Double-Submit Prevention**. Tutup alur sesuai **Peak-End Rule** dengan layar konfirmasi jelas (estimasi balasan & referensi nomor)."*
- **Contoh Spesifikasi/Kode:**
  ```html
  <label for="phone">Nomor Telepon <span class="font-normal text-muted-foreground">(Opsional)</span></label>
  <input id="phone" type="tel" autocomplete="tel" placeholder="+62 812..." class="text-base md:text-sm" />
  ```
- **Istilah Kunci:** `placeholder-as-label`, `unclear required vs optional`, `premature validation`, `forgiving formats`, `postel's law`, `paste blocking`, `ios auto-zoom`, `form data wipe on error`, `double-submit prevention`, `peak-end rule`.

---

## 9. Footer Korporat, Multi-Bahasa (ID/EN/RTL) & *Print*
- **Situasi:** Saat diterjemahkan ke bahasa Inggris/Jerman/Arab, tombol melebar keluar kotak dan arah layout terbalik; saat profil perusahaan disimpan sebagai PDF (`Ctrl+P`), tabel layanan terpotong di tengah halaman.
- **Tanpa Istilah (Kabur):**
  *"Siapkan website buat multi-bahasa dan rapi kalau dicetak jadi PDF."*
- **Dengan Istilah Presisi:**
  *"Hindari **Fixed-Height Clipping**, **i18n String Concatenation**, dan **Manual Locale Formatting** (`Intl.DateTimeFormat`). Gunakan properti CSS logis (`ms-*`, `pe-*`, `text-start`) agar bebas **BiDi / RTL Mirroring Bug**, serta tambahkan stylesheet **`@media print`** (`break-inside: avoid`, sembunyikan navigasi) untuk mencegah **Print Layout Breakage**."*
- **Contoh Spesifikasi/Kode:**
  ```css
  @media print {
    header, nav, .cta-floating { display: none !important; }
    section, article { break-inside: avoid; }
  }
  ```
- **Istilah Kunci:** `fixed-height clipping`, `i18n string concatenation`, `manual locale formatting`, `bidi / rtl mirroring bug`, `print layout breakage`.

---

## 10. Motion, Performa, Warna, & *Taste Audit* Akhir
- **Situasi:** Website terasa lambat karena animasi berat dan tidak punya ciri khas visual yang mudah diingat.
- **Tanpa Istilah (Kabur):**
  *"Haluskan animasi dan pastikan kualitas desain keseluruhannya."*
- **Dengan Istilah Presisi:**
  *"Gunakan **Scroll-Driven Animation** tipis (properti **Compositor-Only**: `transform`, `opacity`) tanpa **Scroll-Jacking** dan hormati `prefers-reduced-motion`. Jaga **Color Harmony**, **Value vs Hue** (**Squint Test**), **Contrast Ratio (WCAG AA)**, **Visual Signature** khas merek, **Intentionality & Visual Coherence**, **Tactile Polish** ringan, serta **Core Web Vitals** (`LCP < 2.5s`, `INP < 200ms`, `CLS < 0.1`)."*
- **Contoh Spesifikasi/Kode:**
  ```css
  @media (prefers-reduced-motion: reduce) {
    .reveal { animation: none !important; transition: none !important; opacity: 1 !important; transform: none !important; }
  }
  ```
- **Istilah Kunci:** `scroll-driven animation`, `compositor-only`, `scroll-jacking`, `prefers-reduced-motion`, `color harmony`, `value vs hue`, `squint test`, `visual signature`, `intentionality`, `tactile polish`, `core web vitals`.
