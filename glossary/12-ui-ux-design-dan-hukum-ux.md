---
type: Glossary Domain
title: 12. UI/UX Design, Visual Craft & Hukum UX
description: "Istilah-istilah di domain ini adalah kosakata presisi untuk merancang antarmuka yang jelas, rapi, aksesibel, cepat dirasakan, dan bebas tampilan generik—mulai dari design system, proses desain, layout, tipografi, warna, "
tags:
  - glossary
status: active
generated:
  by: process:okf-bootstrap
  at: 2026-12-23T23:53:00+07:00
---

# 12. UI/UX Design, Visual Craft & Hukum UX

Istilah-istilah di domain ini adalah kosakata presisi untuk merancang antarmuka yang jelas, rapi, aksesibel, cepat dirasakan, dan bebas tampilan generik—mulai dari *design system*, proses desain, layout, tipografi, warna, kedalaman/permukaan, gerak (*motion*), hukum psikologi UX, *microcopy*, hingga *Design QA*.

> **Batas Domain:** Fokus pada desain produk UI/UX, pola interaksi, hukum psikologi UX, riset UX, *microcopy*, dan *anti-pattern* alur/visual. Mekanisme kode browser (`SSR/CSR/Hydration`, `Core Web Vitals`, `SWR`, `Debounce/Throttle`, `AbortController`, `Container Queries`, CSS *overflow/layout bugs*) berada di [11. Frontend Engineering](11-frontend-engineering.md); komposisi seni, teori warna, estetika tipografi, gaya visual web, dan bahasa kritik *design taste* berada di [18. Art Direction, Komposisi & Design Taste](18-art-direction-dan-design-taste.md); ergonomi sentuh & pola native mobile berada di [20. Mobile Design, Touch Ergonomics & Pola Native](20-mobile-design-dan-ergonomics.md); standar inklusivitas, fokus keyboard, *screen reader*, & WCAG berada di [21. Accessibility (a11y) & WCAG](21-accessibility-dan-wcag.md); fisika gerak, kurva *easing*, dan pola animasi web UI berada di [22. Motion, Animation Patterns & Interaction Physics](22-motion-dan-interaction-physics.md).

---

## A. Fondasi Desain Produk & Proses

### Design System & Design Token
- **Inti Konsep:**
  - **Design System:** Kumpulan standar lengkap yang menyatukan prinsip desain, gaya visual, komponen UI, aturan aksesibilitas, dan panduan penulisan (*tone of voice*) suatu produk.
  - **Design Token:** Variabel terkecil penyimpan nilai visual (warna, ukuran font, jarak/spacing, radius sudut) yang dipakai bersama oleh Figma dan kode CSS/JS (misal `--color-bg-primary`, `--space-4`).
- **Konteks di Dunia Kerja:** *"Jangan hardcode hex `#3b82f6` di komponen, pakai design token `primary-600` supaya kalau nanti ada dark mode atau rebranding otomatis ikut berubah."*

### Wireframe, Mockup, & Prototype
- **Inti Konsep:** Tiga tingkat kematangan desain sebelum masuk ke tahap coding:
  - **Wireframe:** Sketsa kerangka kasar hitam-putih (*low-fidelity*) yang fokus pada tata letak informasi dan struktur halaman, tanpa warna atau gambar akhir.
  - **Mockup:** Desain visual statis (*high-fidelity*) yang sudah lengkap dengan warna, tipografi, ikon, dan jarak sesuai tampilan final.
  - **Prototype:** Simulasi interaktif yang bisa diklik untuk menguji alur perpindahan layar dan interaksi pengguna sebelum dibangun oleh engineer.
- **Konteks di Dunia Kerja:** *"Ini baru wireframe buat validasi flow dulu sama PM, mockup finalnya menyusul besok."*

### User Flow vs Information Architecture (IA)
- **Inti Konsep:**
  - **User Flow:** Urutan langkah yang dilalui pengguna dari titik masuk hingga mencapai tujuan tertentu (misal dari halaman produk → keranjang → bayar → sukses).
  - **Information Architecture (IA):** Cara mengelompokkan, memberi label, dan menyusun hierarki informasi/menu di dalam aplikasi agar pengguna selalu tahu "saya di mana" dan "cari fitur X di mana".
- **Konteks di Dunia Kerja:** *"User sering bingung cari menu Riwayat Tagihan; sepertinya IA di sidebar kita perlu ditata ulang."*

### Affordance, Signifier, & Feedback
- **Inti Konsep:** Konsep inti interaksi UX (*The Design of Everyday Things*):
  - **Affordance:** Kemampuan aksi yang ditawarkan oleh suatu elemen (tombol bisa diklik, slider bisa digeser).
  - **Signifier:** Petunjuk visual yang memberi tahu pengguna cara berinteraksi (ikon panah dropdown, garis bawah pada link, kursor tangan saat hover).
  - **Feedback:** Respons langsung dari sistem setelah pengguna melakukan aksi (tombol berubah jadi *loading*, muncul *toast* "Tersimpan", atau getaran saat salah).
- **Konteks di Dunia Kerja:** *"Card ini bisa diklik tapi tidak ada signifier-nya sama sekali—tambahin hover state atau ikon panah."*

---

## B. Layout, Hierarki Visual & Spacing

### Visual Hierarchy, Grid Systems, 8pt Spacing Scale, & Gutters / Margins
- **Inti Konsep:**
  - **Visual Hierarchy:** Pengaturan ukuran, ketebalan, warna, dan posisi agar mata pengguna langsung menangkap informasi paling penting lebih dulu.
  - **Grid Systems:** Kerangka kolom tak terlihat (misal 12 kolom di desktop, 4 kolom di mobile) untuk menyelaraskan elemen agar tata letak terasa terstruktur.
  - **8pt Spacing Scale:** Sistem kelipatan jarak `4px / 8px / 16px / 24px / 32px / 48px` untuk seluruh padding, margin, dan gap agar ritme visual konsisten.
  - **Gutters & Margins:** *Gutter* adalah celah antar-kolom; *Margin* adalah ruang aman di tepi luar kontainer.

### Whitespace, Proximity Rhythm (`2×` Rule), Alignment, & Optical Alignment
- **Inti Konsep:**
  - **Whitespace (Negative Space) & Spacing Rhythm:** Ruang kosong dan pola jarak vertikal/horizontal berulang berbasis skala desain (`4pt`/`8pt`) agar halaman mudah dipindai (*scannable*).
  - **Proximity Rhythm (`2×` Rule):** Elemen yang berkaitan diletakkan berdekatan; jarak antar-kelompok berbeda harus minimal **`2×`** lebih lebar daripada jarak antar-elemen di dalam satu kelompok.
  - **Alignment, Two-Edge Alignment, & Optical Alignment:** *Alignment* sejajar matematis; **Two-Edge Alignment** memastikan setiap kontrol menempel pada minimal dua garis bantu tepi (misal rata kiri kontainer dan rata baseline judul), bukan melayang di ruang kosong; *Optical Alignment* menggeser elemen 1–2px secara manual agar **terlihat** sejajar di mata manusia (misal ikon segitiga "Play" di dalam lingkaran digeser sedikit ke kanan).
  - **Dissolving Nested Cards:** Teknik positif pengganti *Box Soup*—menghapus kartu di dalam kartu (*border* di atas *border*) dan menggantinya dengan ruang kosong (`2×` proximity) atau garis pemisah `1px` (*hairline divider*).

### Density, Container, Bento Grid, Masonry, Sticky Header, & Floating Nav
- **Inti Konsep:**
  - **Density / Information Density:** Seberapa padat data dalam satu layar (dashboard analitik butuh *high density*; landing page butuh *low density*).
  - **Container (*Content Max-Width*):** Pembungkus yang membatasi lebar maksimum konten agar teks tidak melebar tak terkendali di monitor ultrawide.
  - **Bento Grid:** Tata letak kotak-kotak dengan ukuran kartu bervariasi dan asimetris rapi (terinspirasi kotak bento Jepang) untuk menampilkan beberapa sorotan fitur.
  - **Masonry Layout:** Tata letak multi-kolom dengan lebar kartu sama tetapi tinggi bebas mengikuti isi alaminya (seperti Pinterest), sehingga celah vertikal antar-kartu rapat tanpa ruang kosong canggung.
  - **Sticky Header & Sticky Elements:** Header atau elemen yang menempel di tepi layar saat pengguna menggulir (`position: sticky`, misal header tabel, toolbar, atau tombol simpan; untuk *shrinking header* di mobile lihat [20. Mobile Design](20-mobile-design-dan-ergonomics.md)).
  - **Floating Nav (*Detached Pill Menu*):** Bilah navigasi berbentuk kapsul yang melayang terlepas dari tepi atas atau bawah viewport (dengan margin luar dan bayangan/*backdrop blur*), populer pada *landing page* dan aplikasi modern.
  - **Layering / Z-Index Scale:** Skala `z-index` terstandar agar dropdown, modal, dan toast tidak saling menimpa sembarangan.
  - **Above the Fold & F/Z-Pattern:** Area layar yang langsung terlihat sebelum user scroll, serta pola alami mata memindai teks padat (F) atau halaman visual (Z).
  - **Let the Layout Explain:** Menggunakan tata letak dan kedekatan posisi untuk menjelaskan hubungan antar-elemen tanpa perlu menulis teks instruksi tambahan.
- **Rujukan Komposisi:** Untuk **Split Layout** (*two halves side by side*) dan **Zigzag Layout** (*alternating split*), lihat [18. Art Direction, Komposisi & Design Taste](18-art-direction-dan-design-taste.md#macrostructure--pola-komposisi-landing-page).

### Full-Bleed vs Contained Layout, Breakout, & Peek Cue
- **Inti Konsep:**
  - **Full-Bleed (*Edge-to-Edge*):** Konten, gambar, atau permukaan latar menempel penuh ke tepi layar tanpa margin, border samping, maupun sudut membulat. Pada desain mobile adaptif, teknik ini memaksimalkan lebar baca yang sempit (`375px`) dengan menghilangkan *gutter* luar.
  - **Contained / Framed Layout:** Kebalikan dari *full-bleed*—konten berada di dalam kotak berbatas (`max-width`, margin, border, atau `border-radius`) yang dikelilingi latar kanvas agar mudah difokuskan di layar desktop/tablet.
  - **Breakout Layout:** Bagian tertentu (misal tabel lebar, gambar hero, atau blok kode) sengaja menembus batas lebar kolom paragraf (`max-width`) agar mendapat ruang ekstra sementara teks tetap berada di lebar baca ideal.
  - **Peek Cue (Scroll Bleed):** Pada daftar horizontal di mobile (*carousel*), ujung kartu berikutnya sengaja dibiarkan sedikit mengintip (`16–32px`) di tepi kanan layar sebagai penanda alami bahwa area tersebut bisa digeser.
- **Konteks di Dunia Kerja:** *"Di desktop pakai contained card supaya kanvas di belakangnya kelihatan, tapi di mobile `< 640px` ubah jadi full-bleed supaya area baca nggak sempit kepotong margin ganda."*
- **Bedanya dengan Istilah Mirip:** **Full-Bleed** mengatur permukaan menempel ke tepi viewport (atau tepi wadah); **Full-Width (`w-full`)** berarti selebar wadah induknya (masih bisa punya margin luar dari parent). Pastikan tetap memakai `w-full`, bukan `100vw`, agar tidak memicu scroll horizontal akibat lebar scrollbar.

---

## C. Typography (Tipografi)

### Type Scale, Measure, Line Height, Tracking, & Kerning
- **Inti Konsep:**
  - **Type Scale:** Tangga ukuran font yang harmonis (misal `12 / 14 / 16 / 20 / 24 / 32px`) untuk membedakan hierarki judul, subjudul, dan isi.
  - **Measure / Line Length:** Panjang baris teks ideal agar nyaman dibaca (umumnya **55–75 karakter** per baris).
  - **Line Height (Leading) & Vertical Rhythm:** Jarak antar-baris (lebih renggang untuk paragraf ~`1.5`, lebih rapat untuk judul besar ~`1.15`) agar selaras dengan grid vertikal.
  - **Tracking (Letter-Spacing) vs Kerning:** *Tracking* mengatur jarak antar-huruf secara merata pada seluruh teks; *Kerning* adalah penyesuaian jarak khusus antar-pasangan huruf tertentu (misal `AV` atau `To`).

### Font Pairing, Weight Contrast, Optical Sizing, & Variable Fonts
- **Inti Konsep:**
  - **Font Pairing & Weight Contrast:** Memadukan dua jenis font (misal *sans-serif* + *monospace* untuk angka/kode) dan membedakan ketebalan (`400` vs `600`/`700`) alih-alih hanya mengandalkan ukuran.
  - **Optical Sizing & Variable Fonts:** Satu file font modern yang ketebalan dan proporsinya bisa berubah halus secara dinamis sesuai ukuran tampilan.

### Tabular Numerals, Balanced Text, Eyebrow, Subhead, & Line Clamp
- **Inti Konsep:**
  - **Tabular Numerals (`tabular-nums`):** Memaksa setiap angka `0–9` memiliki lebar yang sama persis—wajib pada tabel harga, timer, dan angka metrik agar kolom sejajar vertikal dan tidak bergetar saat berubah.
  - **Balanced Text (`text-wrap: balance` / `pretty`):** Atribut CSS agar judul beberapa baris terpotong seimbang (panjang baris merata) dan tidak menyisakan satu kata sendirian di baris terakhir (**Widows / Orphans**).
  - **Eyebrow (*Overline Label*):** Baris teks kecil (sering *uppercase* atau berwarna aksen) tepat **di atas** *headline* utama untuk memberi konteks kategori atau topik.
  - **Subhead:** Baris teks pendukung tepat **di bawah** *headline* utama yang menjelaskan nilai atau detail singkat sebelum aksi utama (*CTA*).
  - **Line Clamp / Truncation:** Memotong teks panjang dengan elipsis (`...`) setelah sejumlah baris tertentu (`line-clamp`) agar tinggi kartu atau baris tabel tetap konsisten.

---

## D. Colour (Warna), Depth & Surface

### OKLCH, Semantic Colour Tokens, & Neutral Ramp
- **Inti Konsep:**
  - **OKLCH / Perceptual Uniformity:** Ruang warna modern di CSS di mana dua warna berbeda (misal biru dan kuning) dengan nilai kecerahan (`L`) yang sama benar-benar **terlihat sama terangnya** di mata manusia—jauh lebih konsisten daripada HSL/RGB.
  - **Semantic Colour Tokens:** Memberi nama warna berdasarkan fungsi (`--bg-surface`, `--text-danger`, `--border-subtle`), bukan nama warnanya (`--blue-500`).
  - **Neutral Ramp & Tinted / Chromatic Neutrals:** Skala abu-abu bertingkat dari latar hingga teks, yang diberi sedikit semburat warna merek (*tinted / chromatic neutrals*, misal abu-abu dingin agak kebiruan atau hangat kekrem-an) agar terasa harmonis alih-alih abu-abu mati.

### 60-30-10 Rule, 90/8/2 Ratio, Contrast Ratio, Dark Mode Elevation, & Scrims
- **Inti Konsep:**
  - **60-30-10 Rule vs 90/8/2 Ratio:** **60-30-10** (60% netral/latar, 30% permukaan sekunder, 10% aksen) umum dipakai di materi visual/marketing kaya; untuk SaaS modern dan aplikasi kerja tenang, **90/8/2 Color Ratio** lebih disiplin (90% kanvas/permukaan netral, 8% kontras struktural berupa teks & border tipis, 2% warna aksen fungsional untuk CTA utama & indikator aktif).
  - **Tonal Tint (*Semantic Surface Tint*):** Latar berwarna super lembut bernuansa semantik (misal pink pudar untuk kondisi *Before*/masalah, mint lembut untuk *After*/terorganisasi) untuk membedakan blok tanpa menambah border berat.
  - **Saturation Discipline & Colour-Blind Safe Palettes:** Menghindari warna neon berlebihan dan memilih palet grafik yang tetap dapat dibedakan oleh penyandang buta warna.
  - **Contrast Ratio (WCAG AA) & Dark Mode Elevation:** Rasio kontras minimal `4.5:1` untuk teks normal (lihat [21. Accessibility (a11y) & WCAG](21-accessibility-dan-wcag.md)); pada *dark mode*, kedalaman tidak ditunjukkan dengan bayangan hitam, melainkan permukaan yang makin tinggi dibuat **sedikit lebih terang (`+4%–6%`)**.
  - **Gradients / Mesh Gradients & Overlays / Scrims:** *Scrim* adalah lapisan gradien tipis semi-transparan di atas foto agar teks putih di atasnya tetap terbaca jelas.

### Elevation Scale, Layered Shadows, & Border vs Shadow
- **Inti Konsep:**
  - **Elevation Scale & Layered Shadows:** Tingkatan ketinggian elemen (kartu, dropdown, modal) menggunakan beberapa lapis bayangan halus yang terlihat realistis alih-alih satu bayangan tebal kaku.
  - **Inset Highlights & Hairline Borders:** Garis tepi super tipis (`1px` atau `0.5px` semi-transparan) serta sorotan cahaya tipis di sisi atas komponen untuk memberi kesan kedalaman di mode gelap maupun terang.
  - **Border vs Shadow Separation & Dividers vs Spacing:** Memilih kapan memisahkan area cukup dengan jarak (*spacing*), garis tipis (*divider*), atau perbedaan warna permukaan (*surface*).

### Concentric Radii, Corner Smoothing (Squircles), Glass, Grain, Dot Grid, & Edge Fade
- **Inti Konsep:**
  - **Corner Radius Scale & Concentric Radii:** Jika sebuah kartu luar punya `border-radius: 16px` dan padding `8px`, maka elemen di dalamnya harus memakai `16 - 8 = 8px` (**Concentric Radii**) agar lengkungannya sejajar sempurna.
  - **Corner Smoothing / Squircles:** Lengkungan sudut yang transisinya halus seperti ikon iOS/macOS, bukan seperempat lingkaran kaku.
  - **Backdrop Blur (*Frosted Glass*) & Noise / Grain:** Efek kaca buram (`backdrop-filter: blur`) untuk permukaan melayang/berlapis serta tekstur *grain* halus agar gradien tidak tampak patah (*banding*).
  - **Dot Grid:** Pola titik-titik kecil berulang pada latar kanvas atau seksi (biasanya kontras sangat rendah) untuk memberi kesan presisi struktural dan ruang kerja tanpa mengganggu konten.
  - **Edge Fade:** Efek memudar transparan secara bertahap di tepi kontainer (`mask-image` / gradien senada latar) untuk menandakan area *scroll* horizontal, *carousel*, atau *marquee* agar potongan konten tidak tampak kaku.

---

## E. Complete State Coverage & Pola Komponen Interaktif

### Interaction States & Complete State Coverage
- **Inti Konsep:**
  - **Interaction States:** Tampilan jelas untuk `default`, `hover`, `focus-visible`, `active` (ditekan), dan `disabled`.
  - **Complete State Coverage:** Setiap layar/komponen wajib menangani seluruh kondisi nyata: **Empty State** (data kosong disertai penjelasan & *Call to Action*), **Loading State** (**Skeleton Loader** menyerupai bentuk konten atau **Spinner** untuk proses singkat), **Error State**, **Success State**, dan **Overflow / Long-Content State** (jika nama user 80 karakter).

### Button Hierarchy, Inline Lead Capture, Touch Targets, & Focus Rings
- **Inti Konsep:**
  - **Button Hierarchy & Primary CTA Competition:** Maksimal satu tombol aksi utama (*solid primary*) per zona viewport agar fokus mata tidak terbelah—misal bila Hero memiliki tombol solid `Try for free`, tombol `Request demo` di navbar harus diturunkan menjadi *secondary/muted* atau tautan teks.
  - **Inline Lead Capture (*Frictionless Hero Form*):** Menggabungkan kolom input email langsung sebaris dengan tombol CTA primer di Hero untuk memangkas friksi konversi produk *self-serve*. Pastikan ukuran input `>= 16px` di mobile (`< 640px`) untuk mencegah *auto-zoom* iOS.
  - **Touch Targets & Hit Slop:** Lihat standar ukuran `44×44pt` / `48×48dp` dan *hit slop* di [20. Mobile Design, Touch Ergonomics & Pola Native](20-mobile-design-dan-ergonomics.md).
  - **Focus-Visible Ring:** Garis fokus kontras jelas (`>= 3:1`) yang muncul saat navigasi keyboard (`Tab`), tanpa mengganggu klik mouse biasa (detail lengkap di [21. Accessibility (a11y) & WCAG](21-accessibility-dan-wcag.md)).

### Notification Hierarchy, Two-Tier Empty States, & Destructive Action Tiers
- **Inti Konsep:**
  - **Notification Hierarchy Matrix:** Memilih pola pesan berdasarkan urgensi dan apakah memblokir alur kerja:
    - *Inline Callout / Field Error:* konteks lokal tepat di sebelah form/elemen terkait.
    - *Banner / Alert:* status tingkat halaman atau bagian (non-blocking, tetap terlihat sampai diselesaikan).
    - *Toast / Snackbar:* konfirmasi singkat transient (*"Tersimpan"*) — jangan taruh pesan error kritis yang butuh dibaca/disalin di toast yang otomatis hilang.
    - *Modal / AlertDialog:* keputusan destruktif atau blokir yang wajib mendapat jawaban eksplisit pengguna.
  - **Two-Tier Empty States:** Membedakan **First-Time / Onboarding Empty State** (belum ada data sama sekali → orientasi singkat + CTA pembuatan pertama) vs **Filtered / Search Zero-Results Empty State** (data ada tapi tidak cocok filter → sebutkan query tanpa basa-basi + tombol *Reset filter*).
  - **Destructive Action Tiers:** Menyesuaikan proteksi aksi hapus berdasarkan tingkat kerusakan: *Soft Delete + Undo* (risiko rendah), *Two-Step Confirm / AlertDialog* (risiko menengah), hingga *Type-to-Confirm* (mengetik nama repo/proyek untuk penghapusan permanen berisiko tinggi).

### Pola Interaksi Aplikasi Sehari-hari
- **Inline Editing (*Click-to-Edit*):** Mengubah judul, catatan, atau sel tabel langsung di tempat tanpa berpindah halaman atau membuka modal terpisah (seperti Notion/Linear).
- **Bulk Selection & Contextual Action Bar:** Memilih banyak baris/kartu lewat checkbox lalu memunculkan bilah aksi massal (*arsip, hapus, beri label*) agar pengguna tidak mengulang aksi satu per satu.
- **Infinite Scroll "Footer Trap" vs Load More:** *Infinite scroll* bagus untuk *feed* eksplorasi, tetapi bisa menjebak pengguna yang mencoba mencapai *footer* atau mengingat posisi bacaan—pada daftar kerja/dokumen, tombol **"Muat lebih banyak"** atau paginasi eksplisit sering lebih ramah UX.
- **Drag-and-Drop File Zone & Upload Progress:** Area seret-lepas file dengan validasi ukuran/tipe *inline*, progres unggah per file, dan tombol ulangi (*retry*) jika satu file gagal.
- **Passkey / Biometric & OTP Auto-Fill UX:** Pengalaman login modern yang mengurangi friksi ketik manual (`inputmode="numeric"`, `autocomplete="one-time-code"` untuk OTP, serta fallback kode manual bila biometrik gagal).
- **Double-Submit Prevention:** Menonaktifkan tombol atau mengunci request saat form sedang diproses (dilengkapi indikator *pending* yang menjaga lebar tombol agar tidak bergeser) supaya klik berulang tidak mengirim aksi ganda.
- **Inline Validation & Input Masks:** Validasi error langsung di bawah field begitu user selesai mengetik (bukan setelah submit), serta *input mask* yang otomatis memformat nomor kartu/telepon.
- **Modals / Drawer / Bottom Sheet / Popover / Tooltip / Toast / Banner:**
  - *Modal:* Dialog tengah yang mengunci fokus untuk keputusan penting.
  - *Drawer:* Panel overlay yang meluncur masuk dari samping kiri/kanan layar untuk navigasi, filter, atau detail tambahan.
  - *Bottom Sheet:* Panel yang meluncur naik dari bawah layar pada ponsel (di dalam *thumb zone*; detail *snap points* ada di [20. Mobile Design, Touch Ergonomics & Pola Native](20-mobile-design-dan-ergonomics.md)).
  - *Popover:* Panel mengambang kecil yang terbuka saat klik di dekat tombol pemicu (berisi menu, pemilih tanggal, atau form ringan).
  - *Tooltip:* Label teks singkat yang muncul saat *hover* atau *focus* untuk menjelaskan elemen (jangan taruh tombol penting di dalamnya).
  - *Toast / Snackbar:* Notifikasi singkat non-memblokir yang muncul sementara lalu menghilang otomatis.
  - *Banner:* Pesan status tingkat halaman atau seksi yang tetap bertahan di layar sampai masalah selesai atau ditutup pengguna.
- **Breadcrumbs:** Jalur navigasi hierarkis (*Beranda > Produk > Sepatu*) yang menunjukkan posisi pengguna saat ini dan memungkinkan lompat cepat ke level induk.
- **Command Palette (`Cmd+K`) & Combobox / Typeahead:** Pencarian dan eksekusi perintah cepat berbasis keyboard (*command palette*), serta *dropdown* yang bisa diketik untuk menyaring banyak opsi (*combobox*).
- **Tabs vs Segmented Control:**
  - *Tabs:* Berpindah antar-seksi atau kategori konten berbeda di dalam satu halaman.
  - *Segmented Control:* Mengganti mode atau tampilan (*view*) pada dataset yang sama (misal *Daftar / Grid* atau *Bulanan / Tahunan*).
- **Chip vs Badge:**
  - *Chip:* Elemen kecil interaktif yang dapat diklik, dipilih, atau dihapus (misal filter aktif atau tag kategori).
  - *Badge:* Label status kecil yang umumnya statis untuk penanda singkat (misal *"Baru"*, *"Aktif"*, atau jumlah notifikasi).
- **Kebab Menu & Split Button:**
  - *Kebab Menu (`⋮`):* Tombol ikon tiga titik vertikal yang menampung daftar aksi tambahan/sekunder agar baris tabel atau kartu tetap bersih.
  - *Split Button:* Tombol gabungan yang memisahkan **satu aksi utama** (langsung dieksekusi saat diklik) dengan tombol panah kecil untuk **menu opsi turunan** (misal *Simpan* | `▾` *Simpan sebagai draf*).
- **Stepper / Wizard, Data Tables, Pagination / Infinite Scroll, Avatars / Fallbacks, & Icon Grid / Stroke Weight:** Indikator urutan langkah pada proses bertahap (*stepper*), tabel data kaya aksi, fallback inisial bila foto profil gagal dimuat, serta keseragaman ketebalan garis (*stroke weight*) antar-ikon.

### Interactive State Matrix
- **Inti Konsep:** Daftar periksa sistematis yang memastikan setiap komponen interaktif memiliki visual dan perilaku jelas untuk seluruh kondisi: `default`, `hover`, `focus-visible`, `active`, `disabled`, `loading`, `empty`, dan `error`—bukan hanya tampilan statis *happy path*.
- **Konteks di Dunia Kerja:** *"Sebelum handoff komponen tombol bayar dan tabel filter, lengkapi interactive state matrix-nya supaya fokus keyboard (`focus-visible`) dan state error tidak terlewat."*

---

## F. Interaction, Motion & Perceived Speed

Pembahasan lengkap fisika gerak (*easing*, *spring*, *duration scale*, *choreography*), *interruptible transition*, *micro- vs macro-animation*, pola animasi web UI (*FLIP*, *View Transitions API*, *scroll-driven animation*, *number roll*), *perceived latency*, serta aturan *compositor-only* telah dipisahkan ke **[22. Motion, Animation Patterns & Interaction Physics](22-motion-dan-interaction-physics.md)**.

---

## G. Hukum UX, Psikologi Produk & Product Judgment

### Hukum Klasik UX (Cognitive & Ergonomic Laws)
- **Fitts's Law:** Semakin besar dan dekat suatu target klik/sentuh, semakin cepat dan mudah dijangkau (alasan tombol utama dibuat besar dan aksi destruktif dijauhkan).
- **Hick's Law:** Semakin banyak pilihan yang disajikan sekaligus, semakin lama pengguna mengambil keputusan (kurangi pilihan awal lewat kategori atau default cerdas).
- **Jakob's Law:** Pengguna menghabiskan sebagian besar waktunya di aplikasi lain—jadi ikuti konvensi pola UI yang sudah akrab (keranjang di kanan atas, logo di kiri atas) kecuali ada alasan kuat melanggarnya.
- **Miller's Law:** Kapasitas memori kerja manusia terbatas (~`7 ± 2` item)—kelompokkan informasi panjang menjadi potongan (*chunk*) kecil.
- **Tesler's Law (Conservation of Complexity):** Setiap sistem punya kerumitan dasar yang tidak bisa dihilangkan; pilihannya hanya siapa yang menanggungnya—engineer di balik layar atau pengguna di UI.
- **Doherty Threshold:** Produktivitas dan rasa "mengalir" terjadi ketika sistem dan pengguna saling merespons dalam waktu **di bawah 400 milidetik**.
- **Gestalt Principles:** Cara otak mengelompokkan elemen visual berdasarkan kedekatan (*proximity*), kemiripan (*similarity*), dan wadah tertutup (*common region*).

### Mental Models, Recognition over Recall, Information Scent, & Cognitive Load
- **Inti Konsep:**
  - **Mental Models:** Gambaran di kepala pengguna tentang cara kerja sistem; UI yang baik menyesuaikan diri dengan model mental pengguna, bukan memaksa pengguna memahami struktur database.
  - **Recognition over Recall:** Lebih mudah mengenali opsi yang terlihat (menu, ikon berlabel, riwayat terbaru) daripada harus mengingat perintah atau nama dari nol.
  - **Information Scent:** Petunjuk jelas pada link/tombol yang membuat pengguna yakin ke mana arah klik tersebut sebelum mengkliknya.
  - **Cognitive Load:** Beban mental yang harus dikeluarkan pengguna untuk memahami layar.

### Error Prevention, Poka-Yoke, Undo over Confirm, & Local-First
- **Inti Konsep:**
  - **Poka-Yoke & Error Prevention:** Merancang antarmuka agar kesalahan mustahil terjadi sejak awal (misal menonaktifkan tanggal lampau di pemilih tanggal, atau **Forgiving Formats** yang menerima nomor HP dengan spasi maupun tanda hubung).
  - **Sensible Defaults:** Nilai bawaan yang langsung cocok untuk 80% pengguna tanpa harus mengonfigurasi apa-apa.
  - **Undo over Confirm:** Lebih baik langsung mengeksekusi aksi dan menyediakan tombol **"Batalkan (Undo)"** selama beberapa detik daripada terus-menerus memunculkan popup *"Apakah Anda yakin?"* yang akhirnya di-klik otomatis tanpa dibaca.
  - **Autosave / No Lost Work & Local-First:** Menyimpan draf otomatis di perangkat lokal secara instan sehingga pekerjaan tidak pernah hilang meski internet putus (*local-first* menyinkronkan ke server di latar belakang).

### Bias Psikologis, Hukum Tambahan & Etika Desain (Dark Patterns)
- **Hukum UX Tambahan:**
  - **Serial Position Effect (*Primacy & Recency*):** Item paling **awal** dan paling **akhir** dalam daftar/navigasi paling mudah diingat—alasan menu utama dan tombol CTA penting sering ditempatkan di ujung bar navigasi.
  - **Postel's Law (*Robustness Principle*):** *"Toleran dalam menerima input, ketat dalam menghasilkan output"*—terima nomor HP dengan spasi/`+62`/`08` dari pengguna, lalu normalkan formatnya secara rapi di sistem.
  - **Occam's Razor & Pareto Principle (80/20):** Pilih solusi UI paling sederhana yang menjawab masalah, dan prioritaskan 20% fitur yang dipakai 80% waktu pengguna agar layar utama tetap bersih.
  - **Banner Blindness:** Kecenderungan pengguna mengabaikan area atau kotak yang tampilannya menyerupai iklan (jangan membungkus info penting sistem dengan tampilan menyerupai banner promo).
- **Dark Patterns (*Deceptive Design*):** Pola desain manipulatif yang menguntungkan bisnis dengan menipu atau mempersulit pengguna (wajib dihindari):
  - *Confirmshaming:* Tombol tolak bernada merendahkan (*"Tidak terima kasih, saya suka membayar lebih mahal"*).
  - *Roach Motel:* Mudah masuk/berlangganan, tetapi sangat sulit keluar/berhenti.
  - *Forced Continuity:* Masa uji coba gratis otomatis berubah menjadi tagihan berbayar tanpa pengingat jelas.
  - *Hidden Costs:* Biaya tambahan baru muncul di langkah terakhir *checkout*.
  - *Sneak into Basket:* Item atau asuransi tambahan diam-diam dicentang otomatis di keranjang.
- **Peak-End Rule, Aesthetic-Usability Effect, Von Restorff, Goal Gradient, & Zeigarnik:**
  - *Peak-End Rule:* Pengguna menilai pengalaman berdasarkan titik puncak emosinya dan bagaimana alur berakhir.
  - *Aesthetic-Usability Effect:* Antarmuka yang terlihat rapi dan indah secara tidak sadar dianggap lebih mudah dipakai oleh pengguna.
  - *Von Restorff Effect:* Satu elemen yang tampil berbeda di antara yang seragam akan paling diingat.
  - *Goal Gradient & Zeigarnik Effect:* Pengguna lebih termotivasi menyelesaikan proses jika melihat progres yang sudah dekat selesai (*progress bar* mulai di 20%) atau melihat tugas yang masih menggantung.
- **Kano Model (Delighter), Jobs to be Done (JTBD), Time to Value / Aha Moment:** Memahami "pekerjaan" apa yang ingin diselesaikan pengguna dengan produk kita, seberapa cepat mereka merasakan manfaat pertama (**Aha Moment**), dan sentuhan kecil tak terduga (**Delighter**).
- **Pit of Success, Escape Hatch, Low Floor High Ceiling, Paper Cuts, Friction Log, & Dogfooding:**
  - *Pit of Success:* Merancang sistem sehingga cara termudah adalah cara yang benar.
  - *Low Floor, High Ceiling & Escape Hatch:* Mudah dipelajari pemula (*low floor*), sangat bertenaga bagi pengguna mahir (*high ceiling*), dan punya jalan keluar manual (*escape hatch*) saat otomatisasi tidak sesuai.
  - *Paper Cuts, Friction Log, & Dogfooding:* Kumpulan gangguan kecil yang menyebalkan (*paper cuts*) yang dicatat saat tim memakai produknya sendiri sehari-hari (*dogfooding*).

---

## H. Navigation, Microcopy, Accessibility (a11y/WCAG) & Design QA

### Navigation, Structure, & Progressive Disclosure
- **Wayfinding, Master–Detail, Deep Linking, Back Behaviour, Search/Facets, FTUE, & Progressive Disclosure:**
  - *Wayfinding:* Semua penunjuk arah agar user tahu lokasi sekarang dan cara kembali.
  - *Master–Detail:* Daftar di panel kiri, detail item terpilih di panel kanan (seperti aplikasi email).
  - *Deep Linking & Back Behaviour:* Setiap state/tab/filter penting punya URL sendiri agar bisa dibagikan dan tombol *Back* browser bekerja sesuai harapan.
  - *Facets & Contextual Help:* Filter bertingkat beserta jumlah hasilnya, dan bantuan tepat di tempat masalah muncul.
  - *Onboarding (FTUE - First-Time User Experience):* Pengalaman pertama pengguna saat baru membuka produk.
  - *Progressive Disclosure:* Menyajikan informasi atau opsi lanjutan secara bertahap hanya ketika dibutuhkan (misal menu *"Pengaturan Lanjutan"* yang terlipat) agar antarmuka awal tetap sederhana.

### UI Copy & Microcopy
- **Microcopy:** Teks kecil namun krusial di antarmuka—label tombol, pesan error, teks bantuan (*helper text*), *placeholder*, dan konfirmasi hapus—yang menentukan apakah pengguna paham atau bingung.
- **Voice & Tone, Action-Led / Verb-First Labels, One Verb per Action, Label vs Placeholder, Sentence Case, & Front-Loading:** Gunakan kata kerja spesifik di tombol (*"Simpan Perubahan"* bukan *"OK"*), satu kata kerja untuk satu aksi, jangan jadikan *placeholder* sebagai pengganti *label* (karena hilang saat diketik), gunakan *Sentence case*, dan taruh kata paling penting di awal kalimat (**Front-Loading**).

### Responsive Ergonomics, Pola Mobile Native, & Accessibility (a11y/WCAG)
- Pembahasan lengkap ergonomi satu tangan, *Thumb Zone*, *Safe Areas*, *Hit Slop*, *Bottom Navigation / Rail / FAB*, *Bottom Sheet Snap Points*, gestur mobile, *Virtual Keyboard Avoidance*, dan *Permission Priming* telah dipisahkan ke **[20. Mobile Design, Touch Ergonomics & Pola Native](20-mobile-design-dan-ergonomics.md)**.
- Pembahasan lengkap standar *WCAG*, kontras warna, `:focus-visible`, *Focus Trap*, *Live Regions (`aria-live`)*, *Roving Tabindex*, `inert`, *Forced Colors Mode*, serta *anti-pattern* aksesibilitas telah dipisahkan ke **[21. Accessibility (a11y) & WCAG](21-accessibility-dan-wcag.md)**.
- *Catatan runtime CSS/browser pendukung:* Mekanisme `svh/lvh/dvh`, `hover/pointer` media query (`sticky hover`), `overscroll-behavior`, `scroll-snap`, `scrollbar-gutter`, `subgrid`, `FOUT/FOIT`, dan `FOUC Dark Mode` berada di [11. Frontend Engineering](11-frontend-engineering.md).

### Riset UX, Validasi, & Design Ops
- **Double Diamond:** Kerangka proses desain terstruktur dalam 4 tahap: **Discover** (eksplorasi masalah) → **Define** (merumuskan masalah utama) → **Develop** (eksplorasi solusi) → **Deliver** (uji & rilis solusi).
- **Card Sorting & Tree Testing:** Dua metode validasi *Information Architecture (IA)*—*Card Sorting* meminta pengguna mengelompokkan topik ke kategori yang masuk akal bagi mereka; *Tree Testing* menguji apakah pengguna bisa menemukan item di struktur menu teks murni tanpa bantuan desain visual.
- **First-Click Testing & Five-Second Test:** *First-Click* mengukur apakah klik pertama pengguna sudah benar (indikator kuat keberhasilan alur); *Five-Second Test* menguji pesan utama apa yang tertangkap dalam 5 detik pertama melihat halaman.
- **SUS (*System Usability Scale*), Task Completion Rate, & Time-on-Task:** Tiga metrik kuantitatif standar evaluasi kegunaan—skor kuesioner persepsi kemudahan (`0–100`), persentase pengguna yang berhasil menyelesaikan tugas, dan durasi penyelesaiannya.
- **Design Handoff & Design Debt:** *Design Handoff* adalah penyerahan spesifikasi desain (jarak, token, *edge cases*, status *loading/empty/error*) ke tim engineering. *Design Debt* adalah penumpukan inkonsistensi visual, komponen duplikat, dan alur usang akibat kompromi jangka pendek.

### Polish & Design QA
- **Content Image Outlines:** Garis tepi netral `1px` di dalam batas foto (`outline: 1px solid` transparan netral) agar foto berlatar putih tidak menyatu hilang dengan kanvas terang (dan tangkapan layar gelap tidak tenggelam di mode gelap).
- **Pixel Snapping, Image Aspect Ratios, Dark Mode Parity, Favicon / OG Image, Squint Test, Reference Matching, Heuristic Evaluation, Design QA, Visual Regression, & Usability Testing:**
  - *Squint Test:* Memicingkan mata melihat layar untuk mengecek apakah hierarki visual dan area utama masih langsung terbaca.
  - *Dark Mode Parity & Design QA:* Memastikan kualitas mode gelap setara mode terang dan memeriksa kesesuaian implementasi terhadap desain sebelum rilis.
  - *Kenapa Istilah Backend Terasa di UI:* Lonjakan **Tail Latency (p99)**, **Cold Start**, **Backpressure**, dan **Eventual Consistency** memengaruhi pengalaman pengguna; UI harus menyiasatinya dengan feedback yang jujur (indikator sinkronisasi atau *Optimistic UI*—lihat [06. Distributed Systems & System Design](06-distributed-systems-dan-system-design.md) dan [08. DevOps, Cloud, CI/CD & Observability](08-devops-cloud-dan-observability.md)).

### Terminology Consistency
- **Inti Konsep:** Disiplin memakai **satu istilah baku untuk satu konsep** di seluruh microcopy UI, dokumentasi, dan pesan error (misal jangan mencampur *"Invoice"*, *"Tagihan"*, dan *"Faktur"* untuk entitas yang sama). *(Untuk `Spacing Rhythm` & `Proximity Rhythm 2×`, lihat bagian [B. Layout, Hierarki Visual & Spacing](#b-layout-hierarki-visual--spacing).)*

---

> **Gaya Visual, Komposisi Seni, & *Design Taste*:** Pembahasan *Minimalism / Flat 2.0*, *Skeuomorphism / Neumorphism / Claymorphism*, *Glassmorphism / Liquid Glass*, *Neo-Brutalism*, *Swiss / Editorial Style*, *Scrollytelling*, *Platform Design Languages*, *Scale Drama*, dan bahasa kritik *taste* telah dipisahkan ke [18. Art Direction, Komposisi & Design Taste](18-art-direction-dan-design-taste.md) agar domain ini tetap fokus pada UX, interaksi, dan aksesibilitas.

---

## I. Anti-Pattern & Failure Mode UI/UX & a11y

Daftar *anti-pattern* dan *edge case* bernama baku yang sering muncul pada antarmuka web maupun mobile—berguna untuk mempercepat *design review* maupun memberi konteks presisi ke *coding agent*.

### Anti-Pattern Visual & Layout
- **Box Soup (*Card-inside-Card*):** Membungkus kartu di dalam kartu dengan border berlapis dan padding ganda sehingga ruang terasa sesak dan hierarki kabur. *Solusi:* terapkan **Dissolving Nested Cards** (lihat bagian B)—pisahkan konten internal lewat jarak (`2×` proximity), garis tipis tunggal (*hairline divider*), atau latar lembut.
- **False Bottom:** Ruang kosong terlalu lebar di tengah halaman yang membuat pengguna mengira halaman sudah berakhir padahal masih ada konten di bawah.
- **Unscrimmed Text (*Low Contrast over Media*):** Menempatkan teks langsung di atas foto atau gradien terang tanpa lapisan penutup (*scrim*) sehingga rasio kontras gagal terbaca.
- **Dark-Mode Halation & OLED Smearing:** Memakai teks putih murni (`#FFFFFF`) di atas latar hitam murni (`#000000`) menyebabkan efek silau (*halation*) serta jejak ungu saat digulir pada layar OLED. *Solusi:* gunakan permukaan slate/charcoal gelap dan teks *off-white*.
- **Mystery Meat Navigation:** Menaruh navigasi atau tombol hanya berupa ikon abstrak tanpa label teks sehingga pengguna harus menebak fungsinya.

### Anti-Pattern Interaksi, Form, & Fokus Keyboard
- **Dead Click & Rage Click:** Klik pada elemen yang tampak interaktif tetapi tidak merespons (*dead click*), lalu pengguna mengklik berkali-kali karena frustrasi (*rage click*).
- **Disabled Button Dead-End:** Menonaktifkan tombol (`disabled`) tanpa menjelaskan syarat mana yang belum terpenuhi; warna pucatnya juga sulit dibaca dan tidak bisa difokus untuk melihat penjelasan.
- **Premature Validation:** Memunculkan error merah segera saat pengguna baru mengetik karakter pertama, bukan setelah keluar dari kolom (*blur*) atau saat *submit*.
- **Stacked Modals (*Modal-on-Modal*):** Membuka modal baru di atas modal lain sehingga urutan fokus, layar redup (*scrim*), dan perilaku tombol `Esc` menjadi kacau.
- **Destructive Default Focus:** Menaruh fokus awal atau gaya tombol utama (*primary*) pada aksi berbahaya (*"Hapus Permanen"*) di dalam dialog konfirmasi.
- **Unreachable Truncation:** Memotong informasi penting (email, ID transaksi, nama file) dengan `...` tanpa menyediakan cara melihat isi penuh di keyboard/mobile (jangan hanya mengandalkan atribut `title` yang khusus mouse).
- **Ambiguous Icon Reuse:** Satu ikon yang sama (misal `×`) dipakai untuk arti berbeda di satu layar (*Tutup modal*, *Hapus item*, dan *Reset filter*).
- **Unclear Required vs Optional Fields:** Memberi tanda `*` merah pada hampir semua kolom (atau tidak menandai sama sekali) alih-alih hanya menandai kelompok minoritas (misal *"(Opsional)"*).
- **Primary CTA Competition:** Menaruh 2+ tombol *solid primary* berkontras tinggi dalam satu zona viewport (misal navbar `Start For Free` gelap bersebelahan dengan Hero `Get Started` ungu) sehingga fokus aksi pengguna terbelah.
- *Anti-pattern fokus keyboard, ARIA/semantik, `Paste Blocking`, & `Unpausable Auto-Advance`* telah dipindahkan ke [21. Accessibility (a11y) & WCAG](21-accessibility-dan-wcag.md); *anti-pattern touch/autofocus mobile* berada di [20. Mobile Design, Touch Ergonomics & Pola Native](20-mobile-design-dan-ergonomics.md).

### Anti-Pattern Alur, Error Copy, & Notifikasi UX
- **Toast Flood / Notification Fatigue:** Menumpuk banyak *toast* sekaligus untuk setiap klik kecil, atau meletakkan pesan error penting yang perlu ditindaklanjuti di dalam *toast* yang hilang otomatis sebelum selesai dibaca.
- **Confirmation Fatigue (*Alert Blindness*):** Terlalu sering memunculkan dialog *"Apakah Anda yakin?"* untuk aksi ringan sehingga pengguna akhirnya selalu mengeklik konfirmasi tanpa membaca (*solusi:* gunakan *Undo*).
- **Scroll-Jacking:** Mengambil alih kecepatan atau arah *scroll* asli pengguna demi efek pamer visual sehingga navigasi terasa tidak natural dan melelahkan.
- **Form Data Wipe on Error:** Saat pengiriman form gagal karena validasi atau jaringan, seluruh isian panjang pengguna ikut terhapus kembali kosong.
- **Lost Filter / Scroll-Restoration Breakage:** Pengguna memfilter daftar dan menggulir ke bawah → membuka halaman detail → menekan tombol **Back** browser → filter ter-reset dan posisi scroll kembali ke atas.
- **Session Timeout Surprise (WCAG 2.2.1):** Sesi berakhir tanpa peringatan atau opsi perpanjangan sehingga pekerjaan pengguna yang belum disimpan hilang.
- **Generic Error Copy:** Pesan *"Terjadi kesalahan"* tanpa menyebut penyebab, apakah data sudah tersimpan, dan langkah pemulihan yang jelas.
- **Print Layout Breakage (`@media print`):** Tabel atau laporan terpotong di tengah halaman, menampilkan sidebar/tombol navigasi, atau kehilangan warna status saat dicetak/disimpan sebagai PDF.
- *Anti-pattern CSS, layout overflow, rendering, mobile runtime, state, dan i18n* berada di [11. Frontend Engineering](11-frontend-engineering.md#anti-pattern-edge-case-css-layout-rendering); *keamanan UI* (`Clickjacking`, `Reverse Tabnabbing`, `Sensitive Data in URL`) berada di [07. Security & Supply Chain](07-security-dan-supply-chain.md#keamanan-antarmuka-web-ui-security).
