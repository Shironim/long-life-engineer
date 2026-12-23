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

> **Batas Domain:** Fokus pada desain produk UI/UX, pola interaksi, hukum psikologi UX, aksesibilitas (WCAG), riset UX, dan *anti-pattern* interaksi. Mekanisme kode browser (`SSR/CSR/Hydration`, `Core Web Vitals`, `SWR`, `Debounce/Throttle`, `AbortController`, `Container Queries`, CSS *overflow/layout bugs*) berada di [11. Frontend Engineering](11-frontend-engineering.md); komposisi seni, teori warna, estetika tipografi, gaya visual web, dan bahasa kritik *design taste* berada di [18. Art Direction, Komposisi & Design Taste](18-art-direction-dan-design-taste.md).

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

### Whitespace, Proximity, Alignment, & Optical Alignment
- **Inti Konsep:**
  - **Whitespace (Negative Space) & Visual Rhythm:** Ruang kosong yang memberi "napas" dan pola jarak berulang agar halaman mudah dipindai (*scannable*).
  - **Proximity / Grouping:** Elemen yang berkaitan diletakkan berdekatan; elemen berbeda dipisahkan jarak lebih lebar.
  - **Alignment vs Optical Alignment:** *Alignment* sejajar secara matematis; *Optical Alignment* menggeser elemen 1–2px secara manual agar **terlihat** sejajar di mata manusia (misal ikon segitiga "Play" di dalam lingkaran harus digeser sedikit ke kanan agar tampak di tengah).

### Density, Content Max-Width, Bento Grid, Sticky Elements, & Z-Index Scale
- **Inti Konsep:**
  - **Density / Information Density:** Seberapa padat data dalam satu layar (dashboard analitik butuh *high density*; landing page butuh *low density*).
  - **Content Max-Width:** Batas lebar maksimum kontainer agar teks tidak melebar tak terkendali di monitor ultrawide.
  - **Bento Grid:** Tata letak kotak-kotak asimetris rapi (terinspirasi kotak bento Jepang) untuk menampilkan beberapa sorotan fitur.
  - **Sticky Elements & Layering / Z-Index Scale:** Elemen yang menempel saat scroll (`position: sticky`, misal header tabel atau tombol simpan) serta skala `z-index` terstandar agar dropdown, modal, dan toast tidak saling menimpa sembarangan.
  - **Above the Fold & F/Z-Pattern:** Area layar yang langsung terlihat sebelum user scroll, serta pola alami mata memindai teks padat (F) atau halaman visual (Z).
  - **Let the Layout Explain:** Menggunakan tata letak dan kedekatan posisi untuk menjelaskan hubungan antar-elemen tanpa perlu menulis teks instruksi tambahan.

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

### Tabular Numerals, Text Wrap Balance, Widows/Orphans, & Truncation
- **Inti Konsep:**
  - **Tabular Numerals (`tabular-nums`):** Memaksa setiap angka `0–9` memiliki lebar yang sama persis—wajib pada tabel harga, timer, dan angka metrik agar kolom sejajar vertikal dan tidak bergetar saat berubah.
  - **Text Wrap Balance / Pretty:** Atribut CSS (`text-wrap: balance` / `pretty`) agar judul dua baris terpotong seimbang dan tidak menyisakan satu kata sendirian di baris terakhir (**Widows / Orphans**).
  - **Truncation / Line Clamp & Overline Labels:** Memotong teks panjang dengan elipsis (`...`) setelah N baris (`line-clamp`), serta memakai label kecil huruf kapital di atas judul (**Overline Labels / Small Caps**).

---

## D. Colour (Warna), Depth & Surface

### OKLCH, Semantic Colour Tokens, & Neutral Ramp
- **Inti Konsep:**
  - **OKLCH / Perceptual Uniformity:** Ruang warna modern di CSS di mana dua warna berbeda (misal biru dan kuning) dengan nilai kecerahan (`L`) yang sama benar-benar **terlihat sama terangnya** di mata manusia—jauh lebih konsisten daripada HSL/RGB.
  - **Semantic Colour Tokens:** Memberi nama warna berdasarkan fungsi (`--bg-surface`, `--text-danger`, `--border-subtle`), bukan nama warnanya (`--blue-500`).
  - **Neutral Ramp & Tinted / Chromatic Neutrals:** Skala abu-abu bertingkat dari latar hingga teks, yang diberi sedikit semburat warna merek (*tinted / chromatic neutrals*, misal abu-abu dingin agak kebiruan atau hangat kekrem-an) agar terasa harmonis alih-alih abu-abu mati.

### 60-30-10 Rule, Contrast Ratio, Dark Mode Elevation, & Scrims
- **Inti Konsep:**
  - **Accent Colour / 60-30-10 Rule:** Komposisi warna seimbang: 60% warna netral/latar, 30% permukaan sekunder, 10% warna aksen untuk tombol aksi utama.
  - **Saturation Discipline & Colour-Blind Safe Palettes:** Menghindari warna neon berlebihan dan memilih palet grafik yang tetap dapat dibedakan oleh penyandang buta warna.
  - **Contrast Ratio (WCAG AA) & Dark Mode Elevation:** Rasio kontras minimal `4.5:1` untuk teks normal; pada *dark mode*, kedalaman tidak ditunjukkan dengan bayangan hitam, melainkan permukaan yang makin tinggi dibuat **sedikit lebih terang**.
  - **Gradients / Mesh Gradients & Overlays / Scrims:** *Scrim* adalah lapisan gradien tipis semi-transparan di atas foto agar teks putih di atasnya tetap terbaca jelas.

### Elevation Scale, Layered Shadows, & Border vs Shadow
- **Inti Konsep:**
  - **Elevation Scale & Layered Shadows:** Tingkatan ketinggian elemen (kartu, dropdown, modal) menggunakan beberapa lapis bayangan halus yang terlihat realistis alih-alih satu bayangan tebal kaku.
  - **Inset Highlights & Hairline Borders:** Garis tepi super tipis (`1px` atau `0.5px` semi-transparan) serta sorotan cahaya tipis di sisi atas komponen untuk memberi kesan kedalaman di mode gelap maupun terang.
  - **Border vs Shadow Separation & Dividers vs Spacing:** Memilih kapan memisahkan area cukup dengan jarak (*spacing*), garis tipis (*divider*), atau perbedaan warna permukaan (*surface*).

### Concentric Radii, Corner Smoothing (Squircles), Glass, & Grain
- **Inti Konsep:**
  - **Corner Radius Scale & Concentric Radii:** Jika sebuah kartu luar punya `border-radius: 16px` dan padding `8px`, maka elemen di dalamnya harus memakai `16 - 8 = 8px` (**Concentric Radii**) agar lengkungannya sejajar sempurna.
  - **Corner Smoothing / Squircles:** Lengkungan sudut yang transisinya halus seperti ikon iOS/macOS, bukan seperempat lingkaran kaku.
  - **Background Blur / Glass & Noise / Grain:** Efek kaca buram (`backdrop-filter: blur`) untuk konteks berlapis serta tekstur *grain* halus agar gradien tidak tampak patah (*banding*).

---

## E. Complete State Coverage & Pola Komponen Interaktif

### Interaction States & Complete State Coverage
- **Inti Konsep:**
  - **Interaction States:** Tampilan jelas untuk `default`, `hover`, `focus-visible`, `active` (ditekan), dan `disabled`.
  - **Complete State Coverage:** Setiap layar/komponen wajib menangani seluruh kondisi nyata: **Empty State** (data kosong disertai penjelasan & *Call to Action*), **Loading State** (**Skeleton Loader** menyerupai bentuk konten atau **Spinner** untuk proses singkat), **Error State**, **Success State**, dan **Overflow / Long-Content State** (jika nama user 80 karakter).

### Button Hierarchy, Touch Targets, & Focus Rings
- **Inti Konsep:**
  - **Button Hierarchy:** Maksimal satu tombol aksi utama (*primary*) per area agar pengguna tidak bingung memilih.
  - **Touch Targets (44pt):** Ukuran area sentuh minimal `44×44px` di perangkat sentuh agar jari tidak salah pencet.
  - **Focus Rings:** Garis luar yang jelas saat elemen dipilih via tombol `Tab`.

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
- **Toasts / Snackbars:** Notifikasi singkat non-mengganggu di sudut layar untuk konfirmasi aksi (*"Tersimpan"*).
- **Modals / Sheets / Drawers / Popovers & Tooltips:**
  - *Modal:* Dialog tengah yang mengunci fokus untuk keputusan penting.
  - *Sheet / Drawer:* Panel geser dari samping atau bawah (umum di mobile).
  - *Popover:* Kotak mengambang kecil di dekat tombol pemicu yang berisi menu/form ringan.
  - *Tooltip:* Penjelasan teks singkat saat hover/focus (jangan taruh tombol penting di dalamnya).
- **Command Palette (`Cmd+K`), Segmented Controls / Tabs, & Combobox / Typeahead:** Pencarian cepat berbasis keyboard, pemilih opsi sejajar (*segmented control*), dan dropdown yang bisa diketik untuk menyaring ribuan opsi (*combobox*).
- **Stepper / Wizard, Chips / Badges / Tags, Data Tables, Pagination / Infinite Scroll, Avatars / Fallbacks, & Icon Grid / Stroke Weight:** Panduan langkah bertahap, label status/filter kecil, tabel data kaya aksi, fallback inisial bila foto profil gagal dimuat, serta keseragaman ketebalan garis (*stroke weight*) antar-ikon.

### Interactive State Matrix
- **Inti Konsep:** Daftar periksa sistematis yang memastikan setiap komponen interaktif memiliki visual dan perilaku jelas untuk seluruh kondisi: `default`, `hover`, `focus-visible`, `active`, `disabled`, `loading`, `empty`, dan `error`—bukan hanya tampilan statis *happy path*.
- **Konteks di Dunia Kerja:** *"Sebelum handoff komponen tombol bayar dan tabel filter, lengkapi interactive state matrix-nya supaya fokus keyboard (`focus-visible`) dan state error tidak terlewat."*

---

## F. Interaction, Motion & Perceived Speed

### Easing Curves, Spring Physics, Duration Scale, & Choreography
- **Inti Konsep:**
  - **Easing Curves (Ease-Out vs Ease-In):** Elemen yang masuk layar sebaiknya memakai *ease-out* (cepat di awal, melambat halus di akhir—terasa responsif); elemen yang keluar memakai *ease-in*.
  - **Spring Physics & Duration Scale:** Animasi berbasis fisika pegas (*mass/stiffness/damping*) yang terasa alami dengan skala durasi konsisten (misal `100ms` mikro, `200ms` transisi UI, `300ms` modal).
  - **Stagger & Enter/Exit Choreography:** Munculnya item daftar secara berurutan dengan jeda sangat singkat (*stagger*), dan pengaturan urutan elemen masuk/keluar agar mata tidak bingung.

### Shared Element Transitions, Layout Animation, Interruptible, & Frequency-Gated Motion
- **Inti Konsep:**
  - **Shared Element Transitions & Spatial Continuity (`transform-origin`):** Elemen yang sama (misal thumbnail foto) membesar mulus menjadi halaman detail dari posisi asalnya.
  - **Interruptible Animation:** Animasi yang langsung berbalik arah dengan mulus jika user mengklik/membatalkan di tengah jalan tanpa menunggu animasi selesai.
  - **Frequency-Gated Motion & Reduced Motion:** Aksi yang dilakukan puluhan kali sehari (seperti buka menu cepat) tidak boleh punya animasi lambat yang membuang waktu; serta wajib menghormati pengaturan `prefers-reduced-motion` bagi pengguna yang sensitif terhadap gerak.

### Direct Manipulation, Gestures, Rubber-Banding, Haptics, & Hover Intent
- **Inti Konsep:**
  - **Direct Manipulation & Drag and Drop Affordances:** Menggeser/mengubah elemen langsung dengan jari/kursor disertai petunjuk (*grip handle*, *drop zone*).
  - **Press Feedback / Scale on Tap, Rubber-Banding, & Haptics:** Efek mengecil sedikit saat ditekan, efek memantul elastis saat mentok batas scroll (*rubber-banding*), dan getaran halus di ponsel.
  - **Hover Intent:** Menunggu beberapa puluh milidetik sebelum membuka menu hover agar tidak terbuka tidak sengaja saat kursor hanya melintas cepat.

### Perceived Latency & Response Time Limits
- **Inti Konsep:** Kecepatan yang *dirasakan* user sering lebih penting daripada kecepatan server mentah (`<100ms` terasa instan; `<1s` alur pikir tetap terjaga; `>10s` butuh progress bar). Gunakan pola **Animate the Result, Not the Wait** (menganimasikan konten saat tiba alih-alih memutar spinner lama).

### Micro-Interaction vs Micro-Animation vs Macro-Animation
- **Inti Konsep:**
  - **Micro-Interaction:** Interaksi kecil berfokus pada **satu tugas spesifik** untuk memberi umpan balik fungsional. Menurut anatomi Dan Saffer, micro-interaction punya 4 bagian: **Trigger** (pemicu: klik, hover, sistem), **Rules** (logika perubahan), **Feedback** (respons visual/suara/haptik), dan **Loops & Modes** (apa yang terjadi saat diulang atau status berubah). Contoh: tombol *Like* berdenyut dan angkanya naik, ikon gembok berputar saat tervalidasi, *toggle switch* bergeser dengan perubahan warna.
  - **Micro-Animation:** Lapisan gerak kecilnya sendiri (durasi singkat `100–300ms`) yang bisa bersifat fungsional maupun dekoratif halus—misal garis bawah link yang memanjang saat di-hover, rotasi ikon panah accordion, atau efek *ripple* saat tombol ditekan.
  - **Macro-Animation (Page / Context Transition):** Animasi berskala besar yang mengarahkan fokus saat perpindahan konteks utama, seperti transisi antar-halaman, pembukaan *drawer/modal* penuh, atau perpindahan *onboarding*.
- **Konteks di Dunia Kerja:** *"Simpan berhasil jangan cuma ganti teks; tambahkan micro-interaction singkat—ikon cek muncul dengan micro-animation `180ms` *ease-out* sebelum balik ke label awal."*
- **Bedanya dengan Istilah Mirip:** **Micro-Interaction** mencakup alur logika pemicu hingga umpan balik pengguna; **Micro-Animation** hanya merujuk pada gerakan visual kecil yang menyertainya.

### Jenis-Jenis Animasi pada Web UI (Animation Patterns & Techniques)
- **Inti Konsep:**
  - **State Transition (`transition`):** Animasi sederhana dari kondisi A ke kondisi B akibat perubahan state (`hover`, `focus`, `active`, `open`). Ideal untuk warna, opasitas, skala tombol, dan bayangan.
  - **Keyframe Animation (`@keyframes`):** Animasi multi-tahap atau berulang tanpa bergantung pada satu perubahan state sederhana—misal *shimmer skeleton*, *pulse* indikator live, *shake* saat form invalid, atau animasi *loading* berputar.
  - **FLIP Animation (*First, Last, Invert, Play*):** Teknik animasi perpindahan posisi/ukuran elemen layout (misal mengurutkan ulang kartu atau pindah item dari list ke modal) dengan menghitung posisi awal & akhir lalu menganimasikannya memakai `transform` GPU agar tetap mulus `60fps`.
  - **View Transitions API:** API bawaan browser modern untuk menganimasikan transisi antar-tampilan SPA maupun antar-halaman MPA secara native, termasuk efek *shared element morph* tanpa library berat.
  - **Scroll-Driven Animation (`scroll()` / `view()`):** Animasi yang progresnya terikat langsung ke posisi scroll (*scroll-linked*, seperti *reading progress bar* di atas artikel), atau dipicu saat elemen masuk viewport (*scroll-triggered reveal*, seperti *fade-up* kartu). Berbeda dari **Parallax** yang menggerakkan latar belakang lebih lambat daripada latar depan untuk ilusi kedalaman—hati-hati karena penggunaan berlebihan bisa memicu pusing (*motion sickness*).
  - **SVG Path / Stroke Drawing & Icon Morphing:** Menganimasikan garis vektor (`stroke-dasharray` / `stroke-dashoffset`) sehingga ikon terlihat "tergambar", atau mengubah satu ikon menjadi ikon lain (misal tombol menu hamburger berubah mulus menjadi silang `×`).
  - **Accordion / Height Reveal Animation:** Membuka/menutup panel bertinggi dinamis dengan halus (umumnya menggunakan teknik CSS Grid `grid-template-rows: 0fr → 1fr` atau `interpolate-size: allow-keywords` agar tidak memakai trik `max-height` tebak-tebakan).
  - **Shimmer / Skeleton Pulse & Progress Indicator:** Gerakan kilau menyapu pada *skeleton loader* serta pembedaan **Determinate** (progres pasti, misal `60%`) vs **Indeterminate** (durasi belum diketahui).
  - **Number Roll / Animated Counter:** Perubahan angka metrik/saldo yang berhitung naik/turun secara mulus (wajib dipasangkan dengan `tabular-nums` agar lebarnya tidak bergeser!).
  - **Ripple, Magnetic, & Spotlight Hover:** Efek riak air dari titik klik (dipopulerkan Material Design), tombol yang sedikit tertarik mengikuti kursor (*magnetic*), atau sorotan cahaya radial mengikuti posisi pointer di atas kartu (*spotlight*).
  - **Anticipation, Overshoot, & Follow-Through:** Prinsip klasik animasi (Disney) dalam UI: tarikan kecil berlawanan arah sebelum melesat (*anticipation*), sedikit melewati titik akhir lalu kembali (*overshoot*), dan elemen pendukung yang berhenti sedikit belakangan (*follow-through*).
- **Catatan Teknis (Compositor-Only vs Layout Thrashing):** Untuk menjaga `60fps` tanpa *jank*, utamakan properti yang ditangani compositor GPU (**`transform`**, **`opacity`**, dan **`clip-path`**). Hindari menganimasikan properti pemicu hitung ulang layout (**`width`**, **`height`**, **`top`**, **`left`**, **`margin`**, **`padding`**). Lihat metrik dampaknya di [11. Frontend Engineering](11-frontend-engineering.md) (*Core Web Vitals / INP*).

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

### Responsive Ergonomics & Pola Mobile Native
- **Thumb Zone, Safe Areas / Notch, & One-Handed Reachability:** Menaruh aksi utama di area jangkauan ibu jari ponsel, menghindari area poni/garis navigasi sistem (`env(safe-area-inset-*)` bersama `viewport-fit=cover`), dan mendukung kenyamanan penggunaan satu tangan pada layar besar.
- **Bottom Navigation Bar vs Navigation Rail vs FAB (*Floating Action Button*):**
  - *Bottom Navigation Bar:* 3–5 tujuan utama di bagian bawah layar ponsel (mudah dijangkau ibu jari).
  - *Navigation Rail:* Jalur ikon vertikal tipis di sisi kiri layar tablet/layar sedang.
  - *FAB:* Satu tombol aksi primer mengambang (misal tombol *Compose* / *Tambah*) — gunakan hemat agar tidak menutupi konten bawah.
- **Bottom Sheet Snap Points (*Detent*):** Titik berhenti tetap saat panel bawah di mobile digeser (*peek* mengintip, *half* setengah layar, dan *full* layar penuh).
- **Pull-to-Refresh, Swipe-to-Action, & Swipe-to-Dismiss:** Gestur native mobile untuk menyegarkan daftar atau menggeser item ke arsip/hapus. **Kewajiban a11y (WCAG 2.5.1):** setiap aksi berbasis gestur *swipe* wajib punya padanan tombol satu ketuk agar tetap bisa dipakai pengguna keyboard atau keterbatasan motorik.
- **Edge-Swipe Back Gesture:** Gestur geser dari tepi kiri/kanan layar untuk kembali ke halaman sebelumnya—hindari menaruh *carousel* atau *drawer* yang membajak area tepi tanpa mempertimbangkan konflik gestur sistem.
- **Virtual Keyboard Avoidance:** Menyesuaikan posisi tombol CTA atau melakukan *scroll-into-view* pada input aktif ketika keyboard layar ponsel terbuka agar pengguna tetap bisa melihat apa yang diketik dan tombol simpan.
- **Shrinking / Hide-on-Scroll Header (*Sticky Header*):** Header atas menempel (*sticky/fixed*) yang menyusut atau bersembunyi saat pengguna menggulir ke bawah dan muncul kembali saat menggulir ke atas untuk memaksimalkan ruang baca pada layar kecil. Pasangkan dengan `scroll-padding-top` ([11. Frontend Engineering](11-frontend-engineering.md)) agar anchor/fokus tidak tertutup header.
- **Permission Priming (*Pre-Prompt*):** Layar atau dialog penjelasan ringan *sebelum* memunculkan popup izin resmi OS (notifikasi, kamera, lokasi) agar pengguna paham alasannya dan tidak langsung menekan "Tolak".
- **Platform Conventions (iOS vs Android):** Menghormati kebiasaan ekosistem masing-masing—penempatan navigasi *Back*, pola *action sheet/dialog*, serta tipografi sistem (*SF Pro* di iOS vs *Roboto* di Android) agar terasa akrab alih-alih asing.
- **Adaptive Navigation & Responsive Tables:** Menyesuaikan pola navigasi (misal sidebar → mobile *Sheet*) serta mengubah tabel lebar menjadi tumpukan kartu atau scroll horizontal terkendali di layar sempit.

### Accessibility (a11y) & WCAG
- **Inti Konsep:** Praktik merancang dan membangun aplikasi agar dapat digunakan oleh semua orang, termasuk pengguna dengan keterbatasan penglihatan, pendengaran, atau motorik (keyboard-only / *screen reader*). **WCAG** adalah standar pedoman internasionalnya (level A, AA, AAA).
- **Detail Wajib:** **Semantic HTML & ARIA** (pakai `<button>` sebelum atribut `aria-*`), **Focus Management / Focus Trap** (fokus tetap di dalam modal sampai ditutup), **Color Contrast** (`≥ 4.5:1` teks normal, `≥ 3:1` teks besar & batas komponen UI), **Skip Links**, **Alt Text**, **Dynamic Type / Text Scaling**, **Colour Never the Only Signal** (status error/sukses wajib disertai ikon atau teks), **RTL / Localization**, serta **Text Expansion** (antisipasi teks terjemahan 30–40% lebih panjang).
- **Teknis Interaksi Lanjutan (a11y):**
  - **Live Regions (`aria-live`: `polite` vs `assertive`):** Memberi tahu *screen reader* saat konten berubah dinamis (misal jumlah hasil filter, *toast*, atau error validasi) tanpa memindahkan fokus pengguna. Gunakan `polite` untuk info rutin dan `assertive` hanya untuk error/peringatan mendesak.
  - **Roving Tabindex:** Pola navigasi tombol panah di dalam *tabs*, *toolbar*, atau *radio group* sehingga pengguna keyboard cukup satu kali `Tab` untuk masuk/keluar grup tersebut (bukan menekan `Tab` puluhan kali).
  - **`inert` Attribute:** Atribut HTML native untuk menonaktifkan klik, seleksi, fokus, dan keterbacaan *screen reader* pada seluruh halaman di belakang modal/drawer yang sedang terbuka.
  - **Forced Colors Mode (`forced-colors: active` / Windows High Contrast):** Mode sistem yang mengganti warna dan menghapus `box-shadow`—itulah sebabnya kartu *shadow-only* tetap harus diberi `border: 1px solid transparent` agar tepinya masih tampak.
  - **Photosensitivity / Flashing Limit (WCAG 2.3.1):** Hindari animasi yang berkedip lebih dari **3 kali per detik** karena dapat memicu gangguan fotosensitif.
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

### Terminology Consistency & Spacing Rhythm
- **Inti Konsep:**
  - **Terminology Consistency:** Disiplin memakai **satu istilah baku untuk satu konsep** di seluruh microcopy UI, dokumentasi, dan pesan error (misal jangan mencampur *"Invoice"*, *"Tagihan"*, dan *"Faktur"* untuk entitas yang sama).
  - **Spacing Rhythm:** Pola jarak vertikal dan horizontal yang berulang dan terukur berbasis skala desain (seperti kelipatan 4pt/8pt) untuk menciptakan keterbacaan (*scannability*) serta membedakan jarak antar-elemen dalam satu grup dari jarak antar-seksi.

---

> **Gaya Visual, Komposisi Seni, & *Design Taste*:** Pembahasan *Minimalism / Flat 2.0*, *Skeuomorphism / Neumorphism / Claymorphism*, *Glassmorphism / Liquid Glass*, *Neo-Brutalism*, *Swiss / Editorial Style*, *Scrollytelling*, *Platform Design Languages*, *Scale Drama*, dan bahasa kritik *taste* telah dipisahkan ke [18. Art Direction, Komposisi & Design Taste](18-art-direction-dan-design-taste.md) agar domain ini tetap fokus pada UX, interaksi, dan aksesibilitas.

---

## I. Anti-Pattern & Failure Mode UI/UX & a11y

Daftar *anti-pattern* dan *edge case* bernama baku yang sering muncul pada antarmuka web maupun mobile—berguna untuk mempercepat *design review* maupun memberi konteks presisi ke *coding agent*.

### Anti-Pattern Visual & Layout
- **Box Soup (*Card-inside-Card*):** Membungkus kartu di dalam kartu dengan border berlapis dan padding ganda sehingga ruang terasa sesak dan hierarki kabur. *Solusi:* pisahkan konten internal lewat jarak (*spacing*), garis tipis tunggal (*divider*), atau latar lembut.
- **False Bottom:** Ruang kosong terlalu lebar di tengah halaman yang membuat pengguna mengira halaman sudah berakhir padahal masih ada konten di bawah.
- **Unscrimmed Text (*Low Contrast over Media*):** Menempatkan teks langsung di atas foto atau gradien terang tanpa lapisan penutup (*scrim*) sehingga rasio kontras gagal terbaca.
- **Dark-Mode Halation & OLED Smearing:** Memakai teks putih murni (`#FFFFFF`) di atas latar hitam murni (`#000000`) menyebabkan efek silau (*halation*) serta jejak ungu saat digulir pada layar OLED. *Solusi:* gunakan permukaan slate/charcoal gelap dan teks *off-white*.
- **Mystery Meat Navigation:** Menaruh navigasi atau tombol hanya berupa ikon abstrak tanpa label teks sehingga pengguna harus menebak fungsinya.

### Anti-Pattern Interaksi, Form, & Fokus Keyboard
- **Dead Click & Rage Click:** Klik pada elemen yang tampak interaktif tetapi tidak merespons (*dead click*), lalu pengguna mengklik berkali-kali karena frustrasi (*rage click*).
- **Disabled Button Dead-End:** Menonaktifkan tombol (`disabled`) tanpa menjelaskan syarat mana yang belum terpenuhi; warna pucatnya juga sulit dibaca dan tidak bisa difokus untuk melihat penjelasan.
- **Premature Validation:** Memunculkan error merah segera saat pengguna baru mengetik karakter pertama, bukan setelah keluar dari kolom (*blur*) atau saat *submit*.
- **Focus Loss & Focus Stealing:** Fokus keyboard jatuh kembali ke `<body>` setelah dialog ditutup atau item dihapus (*focus loss*), atau berpindah paksa secara mengejutkan karena *auto-focus* agresif (*focus stealing*).
- **Keyboard Trap (WCAG 2.1.2):** Pengguna keyboard bisa masuk ke widget/modal dengan `Tab`, tetapi tidak memiliki jalan keluar.
- **Hover-Only Action Discovery:** Tombol edit/hapus baru tampil saat `:hover`, sehingga tidak pernah terlihat di layar sentuh maupun navigasi keyboard.
- **Unreachable Truncation:** Memotong informasi penting (email, ID transaksi, nama file) dengan `...` tanpa menyediakan cara melihat isi penuh di keyboard/mobile (jangan hanya mengandalkan atribut `title` yang khusus mouse).
- **Unlabelled Icon-Only Control:** Tombol yang hanya memuat ikon tanpa `aria-label` sehingga *screen reader* hanya membacakan *"button"*.
- **Stacked Modals (*Modal-on-Modal*):** Membuka modal baru di atas modal lain sehingga urutan fokus, layar redup (*scrim*), dan perilaku tombol `Esc` menjadi kacau.
- **Destructive Default Focus:** Menaruh fokus awal atau gaya tombol utama (*primary*) pada aksi berbahaya (*"Hapus Permanen"*) di dalam dialog konfirmasi.
- **Link-vs-Button Semantic Misuse:** Memakai `<div @click>` atau `<a href="#">` untuk aksi state (merusak fokus `Tab`, aktivasi `Enter`/`Space`, dan *screen reader*), atau memakai `<button>` untuk navigasi halaman (mematikan fitur klik tengah *buka di tab baru*).
- **DOM vs Visual Order Mismatch (WCAG 2.4.3):** Memakai `flex-row-reverse` atau CSS `order` untuk mengubah tampilan tanpa menyelaraskan urutan DOM sehingga navigasi `Tab` melompat berlawanan arah mata.
- **Over-Eager Autofocus (Mobile):** Memasang `autofocus` saat halaman/modal terbuka di ponsel langsung memunculkan *virtual keyboard* yang menutupi separuh layar sebelum pengguna sempat membaca konteks.
- **Paste Blocking (WCAG 3.3.8):** Memblokir `paste` pada input password, OTP, atau email sehingga memutus alur *password manager* dan menyulitkan aksesibilitas.
- **Touch-Target Collision (*Fat-Finger Error*):** Dua tombol berdekatan (terutama **Hapus** di sebelah **Simpan**) berjarak terlalu rapat atau memiliki area sentuh diperluas yang saling tumpang tindih.
- **Unpausable Auto-Advance / Auto-Rotation (WCAG 2.2.2):** *Carousel* atau pengumuman bergerak otomatis tanpa tombol jeda sehingga pengguna tidak sempat membaca.
- **Ambiguous Icon Reuse:** Satu ikon yang sama (misal `×`) dipakai untuk arti berbeda di satu layar (*Tutup modal*, *Hapus item*, dan *Reset filter*).
- **Unclear Required vs Optional Fields:** Memberi tanda `*` merah pada hampir semua kolom (atau tidak menandai sama sekali) alih-alih hanya menandai kelompok minoritas (misal *"(Opsional)"*).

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
