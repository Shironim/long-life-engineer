---
type: Glossary Domain
title: 18. Art Direction, Komposisi & Design Taste
description: Istilah-istilah di domain ini membahas seni visual, komposisi, teori warna, estetika tipografi, gaya desain antarmuka, dan bahasa kritik design taste—kosakata yang dipakai desainer senior untuk menjelaskan mengapa sebuah
tags:
  - glossary
status: active
generated:
  by: process:okf-bootstrap
  at: 2026-12-23T23:53:00+07:00
---

# 18. Art Direction, Komposisi & Design Taste

Istilah-istilah di domain ini membahas **seni visual, komposisi, teori warna, estetika tipografi, gaya desain antarmuka, dan bahasa kritik *design taste***—kosakata yang dipakai desainer senior untuk menjelaskan *mengapa* sebuah tampilan terasa rapi, berkarakter, dan disengaja alih-alih generik.

> **Batas Domain:** Fokus pada estetika, komposisi visual, gaya seni antarmuka, dan *art direction*. Sistem desain produk, pola interaksi, hukum psikologi UX, aksesibilitas (WCAG), riset UX, dan *anti-pattern* UI/UX berada di [12. UI/UX Design, Visual Craft & Hukum UX](12-ui-ux-design-dan-hukum-ux.md). Implementasi CSS dan mekanisme rendering browser berada di [11. Frontend Engineering](11-frontend-engineering.md).

---

## A. Komposisi & Keseimbangan Visual

### Macrostructure & Pola Komposisi Landing Page
- **Inti Konsep:**
  - **Macrostructure:** Kerangka besar layar (sidebar kiri + top bar tipis, centered stack, split 2 kolom, atau *bento grid*). Selalu tentukan dan perbaiki *macrostructure* lebih dulu sebelum memoles warna atau font.
  - **Split Layout:** Komposisi dua bagian berdampingan (*side by side*), umumnya membagi teks/aksi di satu sisi dan visual/pratinjau di sisi lain.
  - **Alternating Split (*Zigzag Layout*):** Urutan blok fitur 2 kolom yang posisi teks dan visualnya saling bertukar setiap baris (kiri–kanan → kanan–kiri) agar ritme pemindaian panjang tidak monoton.
  - **Before/After Comparison Panel:** Dua panel visual berdampingan yang mengontraskan kondisi lama yang kacau (*Before*, mis. *tonal tint* merah/pink lembut) dengan kondisi rapi memakai produk (*After*, mis. *tonal tint* mint lembut)—mempercepat pemahaman nilai tanpa paragraf panjang.
- **Konteks di Dunia Kerja:** *"Ubah dulu **macrostructure**-nya dari 3 kartu seragam menjadi **alternating split** dengan satu blok **before/after comparison panel**."*

### Symmetrical vs Asymmetrical Balance (*Dynamic Balance*)
- **Inti Konsep:**
  - **Symmetrical Balance:** Elemen diseimbangkan seperti cermin di kiri dan kanan sumbu tengah—terasa formal, stabil, dan tenang (cocok untuk sertifikat, landing page klasik, atau dialog fokus).
  - **Asymmetrical Balance (*Dynamic Balance*):** Menyeimbangkan satu elemen berat/kontras kecil dengan bidang kosong atau beberapa elemen ringan di sisi berlawanan—terasa lebih modern, hidup, dan editorial.
- **Konteks di Dunia Kerja:** *"Hero section ini terlalu kaku karena semua rata tengah simetris; coba asymmetrical balance—headline besar di kiri, pratinjau produk dan ruang napas di kanan."*

### Rule of Thirds, Golden Ratio, & Figure–Ground Relationship
- **Inti Konsep:**
  - **Rule of Thirds:** Membagi bidang visual menjadi grid `3×3` dan menempatkan titik fokus utama pada perpotongan garis agar komposisi terasa alami.
  - **Golden Ratio (`φ ≈ 1.618`):** Rasio proporsi klasik yang dapat dijadikan acuan tangga ukuran tipografi, perbandingan kolom (`62% / 38%`), atau dimensi kartu.
  - **Figure–Ground Relationship:** Seberapa tegas mata memisahkan objek utama (*figure*) dari latar belakangnya (*ground*). Latar netral lembut dengan konten tajam menghasilkan pemisahan yang tenang.

### Focal Point, Visual Weight, & Visual Tension
- **Inti Konsep:**
  - **Focal Point & Visual Weight:** Elemen yang paling cepat menarik perhatian mata berdasarkan ukuran, kontras, warna, atau kepadatan. Setiap layar idealnya punya **satu** titik fokus utama.
  - **Visual Tension (*Tension & Release*):** Ketegangan komposisi yang sengaja dibuat—misal elemen gambar sedikit menembus garis batas (*overlap/breakout*) atau kontras ekstrem antara area padat dan lapang—agar desain tidak terasa datar dan monoton.
- **Konteks Prompting / Dunia Kerja:** *"Buat satu **focal point** dominan per viewport dengan **figure–ground relationship** yang tegas; beri sedikit **visual tension** lewat *breakout* gambar agar tidak terasa datar, dan ikuti **rule of thirds** / **golden ratio** untuk proporsi kolom."*

### Baseline Grid, Macro vs Micro Whitespace, & Jenis Grid Editorial
- **Inti Konsep:**
  - **Baseline Grid:** Garis horizontal tak terlihat (kelipatan `4px` atau `8px`) tempat baris teks lintas kolom duduk sejajar—ciri khas majalah cetak dan antarmuka presisi tinggi.
  - **Macro vs Micro Whitespace:** **Macro whitespace** adalah ruang kosong besar antar-seksi (menciptakan kesan tenang, fokus, dan mewah); **micro whitespace** adalah jarak kecil antar-teks, ikon, dan baris (menjaga keterbacaan).
  - **Manuscript / Column / Modular Grid:** Tiga kerangka klasik—*manuscript* (satu kolom fokus bacaan panjang), *column* (beberapa kolom vertikal seperti web berita/SaaS), dan *modular* (matriks baris dan kolom seperti katalog atau poster).
- **Konteks Prompting / Dunia Kerja:** *"Pakai **manuscript grid** untuk artikel bacaan panjang, **column grid** untuk landing page, jaga **baseline grid** `4px/8px`, dan perbanyak **macro whitespace** antar-seksi tanpa memperlebar **micro whitespace** di dalam grup."*

---

## B. Teori Warna & Atmosfer

### Color Harmony (*Monochromatic, Analogous, Complementary, Triadic*)
- **Inti Konsep:** Empat rumus klasik memadukan warna:
  - **Monochromatic:** Satu rona warna (*hue*) dengan variasi terang–gelap dan saturasi—paling aman, tenang, dan terasa mahal.
  - **Analogous:** Warna bersebelahan di roda warna (misal biru–indigo–teal)—harmonis dan menyatu.
  - **Complementary:** Warna berseberangan (misal biru–oranye)—kontras tegas untuk penekanan tinggi (*call to action*).
  - **Triadic:** Tiga warna berjarak sama di roda warna—ekspresif dan berani, namun butuh disiplin saturasi agar tidak berisik.

### Value vs Hue, Color Temperature, Simultaneous Contrast, & Duotone
- **Inti Konsep:**
  - **Value vs Hue (*Luminance Hierarchy*):** Kekuatan hierarki visual lebih banyak ditentukan oleh perbedaan **terang–gelap (*value*)** daripada perbedaan jenis warna (*hue*)—alasan *Squint Test* atau mengubah desain ke *grayscale* langsung mengungkap kelemahan hierarki.
  - **Color Temperature (*Warm vs Cool Palette*):** Suhu warna membentuk suasana produk—dingin (slate, indigo, biru) terasa presisi dan teknis; hangat (krem, amber, terakota) terasa ramah, humanis, dan editorial.
  - **Simultaneous Contrast:** Warna yang sama bisa terlihat berbeda tergantung warna latar di sekitarnya (misal abu-abu netral di atas latar biru tampak sedikit kekuningan).
  - **Duotone / Cohesive Art Direction:** Mengolah foto atau ilustrasi dari beragam sumber ke dalam dua nada warna merek agar seluruh halaman terasa seragam.
- **Konteks Prompting / Dunia Kerja:** *"Gunakan **color harmony** *monochromatic* dengan **cool color temperature** (slate/indigo) dan **value-first luminance hierarchy**; cek **simultaneous contrast** saat memindah teks abu-abu ke atas permukaan berwarna, dan samakan foto dengan *treatment* **duotone**."*
- **Catatan Teknis:** Untuk ruang warna `OKLCH`, *semantic colour tokens*, dan kontras `WCAG AA`, lihat [12. UI/UX Design, Visual Craft & Hukum UX](12-ui-ux-design-dan-hukum-ux.md#d-colour-warna-depth-surface).

---

## C. Tipografi sebagai Seni (*Typographic Craft*)

### Display Font vs Text Font, Two-Tone Headline, & Typographic Voice
- **Inti Konsep:**
  - **Display Font vs Text (Body) Font:** *Display font* dirancang dengan karakter dan kontras tebal-tipis kuat agar memukau di ukuran besar (judul/hero), sedangkan *text font* dirancang netral, terbuka, dan nyaman dibaca pada paragraf panjang (`14–18px`).
  - **Two-Tone Headline:** Teknik tipografi Hero di mana klausa utama memakai *ink* gelap penuh dan sub-frasa pendukung memakai warna *slate/muted* agar pesan terpenting tertangkap lebih cepat tanpa memperbesar ukuran font.
  - **Typographic Voice / Personality:** Kesan emosional dari jenis huruf—*Geometric Sans* (modern, teknis), *Humanist Sans* (hangat, mudah dibaca), *Editorial Serif* (berwibawa, jurnalistik), dan *Monospace* (presisi, kode, data).

### X-Height, Ascender, & Descender
- **Inti Konsep:** **X-height** adalah tinggi huruf kecil tanpa tiang (seperti `x`, `a`, `e`); **ascender** adalah bagian atas huruf (`h`, `b`, `d`); **descender** adalah ekor bawah (`p`, `g`, `y`). Font dengan *x-height* tinggi tampak lebih besar dan jauh lebih terbaca pada ukuran kecil antarmuka.

### Text Rag, Rivers of White, Hanging Punctuation, Ligatures, & Gaya Angka
- **Inti Konsep:**
  - **Text Rag (*Ragged Edge*) & Rivers of White:** Pada teks rata kiri, bentuk tepi kanan paragraf (*rag*) yang rapi mengalir alami tanpa gelombang tajam. Pada teks rata kanan-kiri (`justify`), spasi antar-kata melebar dan membentuk celah putih vertikal (*rivers of white*) yang mengganggu mata—alasan teks web umumnya rata kiri.
  - **Hanging Punctuation & Optical Margin Alignment:** Tanda kutip pembuka atau bullet digeser sedikit keluar ke margin kiri agar garis tepi huruf pertama tampak sejajar sempurna.
  - **Ligatures:** Penyatuan karakter yang rentan bertabrakan (misal `fi`, `fl`) menjadi satu bentuk huruf harmonis.
  - **Oldstyle vs Lining Figures:** *Oldstyle figures* memiliki tinggi naik-turun mengikuti huruf kecil (enak dibaca di dalam paragraf sastra); *lining figures* sejajar tinggi huruf kapital (dipadukan dengan `tabular-nums` untuk tabel dan metrik).
- **Konteks Prompting / Dunia Kerja:** *"Padukan **display font** berkarakter untuk judul dengan **text font** ber-**x-height** tinggi untuk isi; pertahankan **text rag** rata kiri agar bebas **rivers of white**, aktifkan **ligatures** dan **hanging punctuation** pada kutipan, serta pakai **lining figures** di tabel dan **oldstyle figures** pada narasi editorial."*

---

## D. Gaya Visual & Paradigma Desain Web UI

### Minimalism, Flat Design, & Flat 2.0 (Semi-Flat)
- **Inti Konsep:**
  - **Minimalism:** Mengurangi dekorasi dan elemen non-esensial agar fokus pengguna sepenuhnya pada konten dan aksi utama (*less is more*).
  - **Flat Design:** Gaya antarmuka dua dimensi tanpa bayangan, tekstur, atau gradien realistis—mengandalkan bidang warna solid, tipografi, dan ikon sederhana.
  - **Flat 2.0 (*Almost Flat* / *Semi-Flat*):** Evolusi praktis dari *flat design* yang mengembalikan sedikit isyarat kedalaman (bayangan tipis, *hairline border*, lapisan permukaan) agar pengguna tetap mudah mengenali mana elemen yang bisa diklik (*signifier*).

### Skeuomorphism vs Neumorphism (Soft UI) vs Claymorphism
- **Inti Konsep:**
  - **Skeuomorphism:** Meniru wujud fisik dunia nyata pada antarmuka digital (misal tombol tampak seperti plastik mengilap, tekstur kulit/kertas, kenop putar audio realistis). Membantu pemula memahami fungsi, namun sering terasa padat/berat secara visual.
  - **Neumorphism (*Soft UI*):** Elemen tampak "menonjol" atau "cekung" dari latar berwarna identik memakai dua bayangan (terang di satu sisi, gelap di sisi berlawanan). **Peringatan a11y:** karena batas elemen mengandalkan bayangan ber-kontras rendah, Neumorphism sering gagal standar WCAG 1.4.11 (`3:1` kontras komponen) dan membuat *focus/active state* sulit dibaca.
  - **Claymorphism:** Elemen terasa seperti tanah liat 3D yang empuk/menggembung menggunakan `border-radius` besar ditambah kombinasi *outer shadow* lembut dan *inner shadow* di bagian dalam.

### Glassmorphism vs Liquid Glass
- **Inti Konsep:**
  - **Glassmorphism:** Permukaan semi-transparan dengan efek kaca buram (`backdrop-filter: blur(...)`), garis tepi tipis semi-transparan, dan warna latar hidup di baliknya untuk menunjukkan hierarki berlapis.
  - **Liquid Glass:** Evolusi modern gaya kaca (dipopulerkan Apple) yang menambahkan simulasi pembiasan cahaya (*refraction*), sorotan tepi spekular dinamis, serta responsivitas permukaan terhadap konten dan gerak di bawahnya.
- **Konteks di Dunia Kerja:** *"Jangan pakai glassmorphism di atas latar polos abu-abu—efek blur-nya nggak kelihatan dan malah bikin teks turun kontras."*

### Brutalism vs Neo-Brutalism
- **Inti Konsep:**
  - **Web Brutalism:** Gaya mentah anti-konvensi (teks default, grid keras, minim hiasan) yang menonjolkan struktur asli web dan karakter eksperimental.
  - **Neo-Brutalism:** Versi modern yang lebih terstruktur dan ramah dipakai: garis tepi hitam tebal (`2px–4px`), bayangan padat tanpa blur yang digeser diagonal (*hard offset shadow*), warna solid kontras tinggi, dan sudut tajam atau membulat tegas. Populer di produk kreator, SaaS modern, dan alat developer yang ingin tampil berkarakter.

### Swiss Style, Editorial Layout, & Scrollytelling
- **Inti Konsep:**
  - **Swiss / International Typographic Style:** Menekankan grid matematis ketat, tipografi sans-serif bersih, hierarki ukuran ekstrem, alignment tegas, dan ruang putih disiplin (dasar desain banyak *dashboard* & aplikasi produktivitas modern seperti Linear/Vercel).
  - **Editorial / Magazine Layout:** Pendekatan berbasis bacaan (*typographic-first*) yang meniru majalah cetak—mengandalkan kombinasi ukuran headline ekspresif, lebar kolom nyaman, gambar berbingkai asimetris, serta ritme vertikal lega.
  - **Scrollytelling:** Pola penceritaan visual di mana teks dan ilustrasi/grafik berevolusi mengikuti posisi scroll pembaca (sering dipakai di halaman peluncuran produk atau jurnalisme data interaktif).

### Platform Design Languages vs Gaya Estetika (Material, HIG, Fluent) & Spatial UI
- **Inti Konsep:**
  - **Material Design (Google), Human Interface Guidelines / HIG (Apple), & Fluent Design (Microsoft):** Ini adalah **bahasa & sistem desain platform lengkap** (mencakup interaksi, aksesibilitas, navigasi, pola komponen, hingga gerak)—bukan sekadar tren gaya visual.
  - **Spatial UI:** Antarmuka berlapis dalam ruang tiga dimensi (seperti perangkat XR/visionOS) yang memanfaatkan paralaks pandangan, kedalaman nyata (*Z-depth*), dan interaksi tatapan/gestur.
  - **Estetika Tematik (Aurora/Mesh Gradient, Y2K/Retro, Dark-Tech/Cyber):** Pilihan suasana visual musiman (*mood/art direction*) untuk *landing page* dan *branding*; pada aplikasi kerja sehari-hari biasanya dibatasi agar tidak menurunkan keterbacaan dan *contrast ratio*.

---

## E. Bahasa Kritik *Taste* & Eksekusi Seni

### Restraint (*Economy of Means*) & Signal-to-Noise Ratio
- **Inti Konsep:**
  - **Restraint (*Economy of Means*):** Disiplin menahan diri tidak menambahkan warna, bayangan, ikon, atau animasi jika tidak meningkatkan kejelasan atau emosi desain. Uji sederhananya: *"kalau satu elemen dekoratif dihapus dan pesan tetap jelas, hapus."*
  - **Signal-to-Noise Ratio (*Visual Noise*):** Proporsi informasi yang berguna dibanding dekorasi pengganggu (border ganda, lencana berlebihan, gradien ramai).

### Editorial Contrast (*Scale Drama*) & Rhythm / Pacing
- **Inti Konsep:**
  - **Editorial Contrast (*Scale Drama*):** Keberanian menciptakan kontras ukuran dan ketebalan ekstrem (misal judul `56px` tebal dipasangkan dengan label metadata `12px` tenang) alih-alih membuat seluruh teks berada di ukuran tanggung (`16/18/20px`).
  - **Rhythm & Pacing (*Visual Cadence*):** Variasi tempo saat pengguna menggulir halaman—seksi padat bergantian dengan seksi lapang, lebar bergantian sempit—agar pengalaman visual tidak terasa datar.

### Intentionality, Ornament vs Craft, & Visual Signature
- **Inti Konsep:**
  - **Intentionality & Visual Coherence:** Kesan bahwa seluruh keputusan visual (radius, ketebalan garis ikon, suhu warna, nada *microcopy*) berasal dari satu sistem rasa yang konsisten dan disengaja, bukan tempelan acak.
  - **Ornament vs Craft:** *Ornament* adalah hiasan permukaan yang ditempel untuk menutupi struktur lemah; *craft* adalah ketepatan detail fungsional yang sering tidak disadari secara eksplisit namun terasa nyaman (radius konsentris, *optical alignment*, transisi halus, *text rag* rapi).
  - **Visual Signature (*Brand Character*):** Satu atau dua ciri khas visual kuat yang membuat produk tetap langsung dikenali meskipun logonya ditutup.

### Generic Template Look (*Cookie-Cutter / AI Slop*), Visual Proof, & Tactile Polish
- **Inti Konsep:**
  - **Visual Proof:** Bukti nyata produk yang ditampilkan di *Hero* atau blok fitur (cuplikan antarmuka asli, dashboard KPI, tabel/grafik domain nyata, alur kerja interaktif) sebagai pengganti ilustrasi abstrak 3D atau foto stok generik.
  - **Generic Template Look (*Cookie-Cutter / AI Slop*):** Tampilan klise tanpa karakter merek—ciri umumnya gradien ungu–biru neon seragam, tiga kartu fitur simetris identik dengan ikon lingkaran di atasnya, bayangan berat merata, dan penggunaan emoji berlebihan pada UI kerja.
  - **Tactile Polish:** Sentuhan mikro yang memberi kesan fisik pada permukaan digital—seperti sorotan tepi terang `1px` di sisi atas tombol, *press depth* halus (`translateY(1px)` atau `scale(0.98)`), serta bayangan berlapis yang selaras dengan arah cahaya.
- **Konteks di Dunia Kerja:** *"Perkuat **scale drama** dan **macro whitespace**, turunkan **visual noise** dengan prinsip **restraint**, lalu beri **tactile polish** tipis supaya keluar dari kesan **generic template look**."*
- **Rujukan Playbook:** Lihat contoh prompt *sebelum vs sesudah* di [09. Art Direction & Design Taste Playbook](use-cases/09-art-direction-dan-design-taste-playbook.md).
