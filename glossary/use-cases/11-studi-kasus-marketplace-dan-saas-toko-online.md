---
type: Playbook
title: "11. Studi Kasus: Marketplace & SaaS Toko Online (Gaya Tokopedia / Shopify)"
description: Studi kasus ini membedah 10 komponen inti pada platform marketplace dan SaaS toko online (sisi pembeli / storefront maupun penjual / seller center)—memadukan Ubiquitous Language dari 07. Security, 11. Frontend Engineerin
tags:
  - glossary
status: active
generated:
  by: process:okf-bootstrap
  at: 2026-12-23T23:53:00+07:00
---

# 11. Studi Kasus: Marketplace & SaaS Toko Online (Gaya Tokopedia / Shopify)

Studi kasus ini membedah **10 komponen inti** pada platform *marketplace* dan SaaS toko online (sisi **pembeli / storefront** maupun **penjual / seller center**)—memadukan *Ubiquitous Language* dari [07. Security](../07-security-dan-supply-chain.md), [11. Frontend Engineering](../11-frontend-engineering.md), [12. UI/UX Design & Hukum UX](../12-ui-ux-design-dan-hukum-ux.md), dan [18. Art Direction & Design Taste](../18-art-direction-dan-design-taste.md).

---

## 1. Discovery Header, Mega Search & Pemilih Lokasi
- **Situasi:** Pengguna sering mencari produk spesifik sambil mengetik cepat; hasil saran lama kadang menimpa ketikan terbaru, dan di mobile efek hover menu kategori nyangkut setelah diketuk.
- **Tanpa Istilah (Kabur):**
  *"Bikin search bar kayak Tokopedia yang cepat, ada saran pencarian, dan nggak error di HP."*
- **Dengan Istilah Presisi:**
  *"Terapkan **Sticky Header** dengan **Recognition over Recall** (riwayat pencarian & saran kategori di **Combobox / Typeahead**). Gunakan **Debounce** + **`AbortController`** (bebas **Race Condition**), **`aria-live="polite"`** untuk mengumumkan jumlah saran, **Roving Tabindex** untuk navigasi panah, dan `@media (hover: hover)` agar bebas **Sticky Hover** di mobile."*
- **Contoh Spesifikasi/Kode:**
  ```html
  <input
    type="search"
    role="combobox"
    aria-autocomplete="list"
    aria-expanded="true"
    placeholder="Cari produk atau toko..."
    class="text-base md:text-sm"
  />
  ```
- **Istilah Kunci:** `sticky header`, `recognition over recall`, `combobox / typeahead`, `debounce`, `AbortController`, `aria-live`, `roving tabindex`, `sticky hover`.

---

## 2. Homepage Feed, Banner Promo & Kategori Horizontal
- **Situasi:** Slider promo berpindah otomatis tanpa bisa dijeda, kartu kategori di tepi kanan mobile terlihat terpotong seolah tidak bisa digeser, dan gambar promo membuat layout melompat.
- **Tanpa Istilah (Kabur):**
  *"Bikin banner promo dan ikon kategori yang bisa digeser rapi di HP."*
- **Dengan Istilah Presisi:**
  *"Matikan **Unpausable Auto-Advance** (wajib tombol jeda/kontrol manual, **WCAG 2.2.2**). Pada strip kategori horizontal di mobile, gunakan **Scroll Snap** dengan **Peek Cue (*Scroll Bleed*)** `16–32px` di tepi kanan sebagai *signifier* geser. Kunci **Aspect Ratio Lock**, tampilkan **LQIP / BlurHash**, hindari **Banner Blindness** untuk info pengiriman penting, dan jaga **Edge-Swipe Back Gesture** agar tidak bentrok."*
- **Contoh Spesifikasi/Kode:**
  ```html
  <div class="flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 scroll-px-4">
    <a class="w-[calc(100%-24px)] shrink-0 snap-start aspect-[16/7] overflow-hidden rounded-xl">
      <img src="banner.webp" alt="Promo ongkir minggu ini" class="size-full object-cover" />
    </a>
  </div>
  ```
- **Istilah Kunci:** `unpausable auto-advance`, `scroll snap`, `peek cue`, `aspect ratio lock`, `lqip`, `blurhash`, `banner blindness`, `edge-swipe back gesture`.

---

## 3. Product Card & Katalog Grid
- **Situasi:** Judul produk 1 baris dan 3 baris membuat posisi harga/tombol antar-kartu naik turun tidak sejajar; foto produk berlatar putih menyatu hilang ke latar halaman; stok `0` salah tampil menjadi `"—"`.
- **Tanpa Istilah (Kabur):**
  *"Rapihin kartu produk supaya tinggi dan posisi harganya sejajar semua."*
- **Dengan Istilah Presisi:**
  *"Terapkan **Two-Edge Alignment**, **Truncation / Line Clamp** (`line-clamp-2`) pada judul, **CSS Subgrid** untuk menyejajarkan baris harga/rating/toko antar-kartu, **Tabular Numerals** (`lining figures`) pada harga dan diskon, **Content Image Outlines** `1px` netral pada foto produk berlatar putih, **Zero vs Null Confusion** (`stock ?? '—'` agar `0` tetap tampil `'Habis'`), dan hindari **Box Soup**."*
- **Contoh Spesifikasi/Kode:**
  ```css
  .product-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(170px, 1fr));
    gap: 16px;
  }
  .product-card {
    display: grid;
    grid-row: span 4;
    grid-template-rows: subgrid;
  }
  ```
- **Istilah Kunci:** `two-edge alignment`, `line clamp`, `css subgrid`, `tabular numerals`, `content image outlines`, `zero vs null confusion`, `box soup`.

---

## 4. Filter, Facets, & Paginasi Katalog
- **Situasi:** Pengguna menyaring `"Sepatu > Ukuran 42"`, menggulir jauh ke bawah, membuka produk, lalu menekan **Back**—seluruh filter hilang dan halaman kembali ke paling atas. *Infinite scroll* juga menjebak pengguna dari *footer*.
- **Tanpa Istilah (Kabur):**
  *"Bikin filter produk yang nggak hilang waktu tombol back ditekan."*
- **Dengan Istilah Presisi:**
  *"Tampilkan **Facets** (beserta jumlah item per opsi) dengan **Deep Linking** di query string URL agar bebas **Lost Filter / Scroll-Restoration Breakage**. Ganti *infinite scroll* tanpa batas dengan **Load More** atau paginasi untuk menghindari **Footer Trap**. Sediakan **Filtered / Search Zero-Results Empty State** (**Two-Tier Empty States**) lengkap dengan tombol `Reset filter`."*
- **Contoh Spesifikasi/Kode:**
  ```text
  /cari?q=sepatu&size=42&sort=termurah&page=2
  ```
- **Istilah Kunci:** `facets`, `deep linking`, `scroll-restoration breakage`, `footer trap`, `two-tier empty states`.

---

## 5. Product Detail Page (PDP): Varian, Galeri & Sticky Buy Bar
- **Situasi:** Tombol `"Beli Sekarang"` mati (*disabled*) tanpa penjelasan karena pengguna belum memilih warna/ukuran; di ponsel, tombol beli jauh di atas sehingga harus scroll ulang.
- **Tanpa Istilah (Kabur):**
  *"Perbaiki halaman detail produk supaya mudah pilih varian dan checkout dari HP."*
- **Dengan Istilah Presisi:**
  *"Hindari **Disabled Button Dead-End**—jika varian belum dipilih, arahkan fokus/tampilkan pesan inline atau tetap tampilkan label syaratnya. Gunakan **Shared Element Transition** saat memperbesar galeri foto, **Shrinking Header** agar ruang layar mobile lega, dan letakkan CTA **Action-Led** di **Sticky Bottom Bar** dalam **Thumb Zone** lengkap dengan `env(safe-area-inset-bottom)` serta **Touch Target ≥ 44px**."*
- **Contoh Spesifikasi/Kode:**
  ```html
  <div class="fixed inset-x-0 bottom-0 flex gap-2 border-t border-border bg-card px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] lg:static lg:p-0">
    <button class="min-h-11 flex-1 rounded-lg bg-primary px-4 font-semibold text-primary-foreground">Tambah ke Keranjang</button>
  </div>
  ```
- **Istilah Kunci:** `disabled button dead-end`, `shared element transitions`, `shrinking header`, `thumb zone`, `safe area inset`, `touch targets`.

---

## 6. Keranjang, Voucher, & Alur Checkout
- **Situasi:** Klik dua kali tombol `"Bayar"` berisiko membuat transaksi ganda; biaya admin baru muncul di layar paling akhir; saat voucher gagal dipakai, seluruh alamat yang sudah diketik hilang.
- **Tanpa Istilah (Kabur):**
  *"Buat halaman checkout yang aman, jujur, dan nggak bikin user kesel waktu gagal."*
- **Dengan Istilah Presisi:**
  *"Gunakan **Optimistic UI** dengan *rollback* aman (**Optimistic Rollback Drift** dicegah) saat mengubah jumlah item di keranjang, tetapi wajib **Pessimistic UI** + **Double-Submit Prevention** (**Idempotency-Key** di backend) pada pembayaran. Terapkan **Poka-Yoke** & **Forgiving Formats** pada nomor telepon/kode pos, cegah **Form Data Wipe on Error**, dan bebas **Dark Patterns** (**Hidden Costs** & **Sneak into Basket**)."*
- **Contoh Spesifikasi/Kode:**
  - Tampilkan rincian *harga barang + ongkir + biaya layanan* secara terbuka sejak keranjang, bukan baru di langkah terakhir.
  - Gunakan `Undo over Confirm` (`Toast`: *"Produk dihapus — **Urungkan**"*) untuk hapus item dari keranjang.
- **Istilah Kunci:** `optimistic ui`, `optimistic rollback drift`, `pessimistic ui`, `double-submit prevention`, `poka-yoke`, `forgiving formats`, `form data wipe on error`, `dark patterns (hidden costs, sneak into basket)`, `undo over confirm`.

---

## 7. Social Proof, Ulasan Pembeli, & Trust Signals
- **Situasi:** Status badge toko resmi hanya dibedakan warna hijau tanpa ikon/label, dan foto ulasan dari pembeli sering terpotong atau terlihat terlalu besar di mobile.
- **Tanpa Istilah (Kabur):**
  *"Rapihin bagian rating dan ulasan pembeli biar meyakinkan."*
- **Dengan Istilah Presisi:**
  *"Pastikan **Colour Never the Only Signal** pada badge toko resmi/status ulasan (sertai ikon + teks). Gunakan **Progressive Disclosure** untuk filter ulasan (bintang/dengan foto), kunci rasio galeri ulasan dengan **Aspect Ratio Lock** + **`object-cover`**, dan hindari **Generic Error Copy** bila unggah foto ulasan gagal (sebutkan batas ukuran/format dan tombol ulangi per file)."*
- **Contoh Spesifikasi/Kode:**
  ```html
  <span class="inline-flex items-center gap-1 rounded-full bg-success-soft px-2 py-0.5 text-xs font-semibold text-success">
    <BadgeCheck class="size-3.5" aria-hidden="true" /> Official Store
  </span>
  ```
- **Istilah Kunci:** `colour never the only signal`, `progressive disclosure`, `aspect ratio lock`, `object-fit`, `generic error copy`, `drag-and-drop upload zone`.

---

## 8. Flash Sale Countdown, Promo, & Notifikasi
- **Situasi:** Angka hitung mundur bergetar ke kiri-kanan tiap detik, badge `"HABIS!"` berkedip cepat, dan notifikasi pesanan menumpuk memenuhi layar.
- **Tanpa Istilah (Kabur):**
  *"Bikin timer flash sale stabil dan notifikasinya nggak mengganggu."*
- **Dengan Istilah Presisi:**
  *"Pasang **Tabular Numerals** (`tabular-nums`) pada *countdown* flash sale agar lebar angka stabil setiap detik. Patuhi **Photosensitivity / Flashing Limit (WCAG 2.3.1)** (dilarang berkedip `> 3×/detik`), gunakan **Restraint** pada warna aksen (**60-30-10**), serta terapkan **Notification Hierarchy Matrix** agar bebas **Toast Flood**."*
- **Contoh Spesifikasi/Kode:**
  ```html
  <time class="font-mono text-sm font-bold tabular-nums">01:24:09</time>
  ```
- **Istilah Kunci:** `tabular numerals`, `wcag 2.3.1`, `restraint`, `60-30-10`, `notification hierarchy matrix`, `toast flood`.

---

## 9. Seller Center / SaaS Merchant Dashboard
- **Situasi:** Penjual mengelola ratusan SKU sekaligus: mereka ingin mengubah stok langsung di tabel, memproses 20 pesanan bersamaan, dan melihat ringkasan penjualan tanpa spinner berkedip.
- **Tanpa Istilah (Kabur):**
  *"Bikin dashboard penjual yang cepat buat kelola banyak produk dan pesanan."*
- **Dengan Istilah Presisi:**
  *"Gunakan **High Information Density** dengan **Master–Detail** untuk rincian pesanan, **Inline Editing (*Click-to-Edit*)** pada kolom harga/stok, serta **Bulk Selection & Contextual Action Bar** untuk cetak resi/arsip massal. Cegah **Skeleton-to-Content Mismatch**, **Spinner Flash**, **Zombie Loading**, dan **Partial / Torn UI State** (sinkronkan *badge counter* pesanan baru di sidebar saat status berubah)."*
- **Contoh Spesifikasi/Kode:**
  - *Inline edit* stok menyimpan saat `Enter`/`blur`, menandai *pending* tanpa menggeser lebar kolom (`min-w-20 tabular-nums`), dan mengembalikan nilai awal jika API gagal (*rollback*).
- **Istilah Kunci:** `information density`, `master–detail`, `inline editing`, `bulk selection`, `skeleton-to-content mismatch`, `spinner flash`, `zombie loading`, `partial / torn ui state`.

---

## 10. Keamanan UI, Mobile Runtime, & Mode Gelap
- **Situasi:** Tautan invoice memuat token rahasia di URL, dialog konfirmasi di mobile memicu klik tembus ke tombol di belakangnya, dan halaman checkout berisiko dibingkai situs phishing.
- **Tanpa Istilah (Kabur):**
  *"Pastikan keamanan halaman pembayaran dan kenyamanan mobile-nya."*
- **Dengan Istilah Presisi:**
  *"Lindungi dari **Clickjacking** (`frame-ancestors 'none'`), **IDOR** pada endpoint detail pesanan/invoice, **Reverse Tabnabbing**, dan **Sensitive Data in URL** (token/OTP lewat `POST` & header, bukan query string). Di mobile, cegah **Click-Through (*Ghost Click*)**, **Backdrop Scroll Leak**, **iOS Auto-Zoom** (`16px` input), serta jaga **OKLCH** + **Dark Mode Parity** bebas **FOUC Dark Mode**."*
- **Contoh Spesifikasi/Kode:**
  ```http
  Content-Security-Policy: frame-ancestors 'none';
  ```
- **Istilah Kunci:** `clickjacking`, `idor`, `reverse tabnabbing`, `sensitive data in url`, `click-through`, `backdrop scroll leak`, `ios auto-zoom`, `fouc dark mode`, `dark mode parity`.
