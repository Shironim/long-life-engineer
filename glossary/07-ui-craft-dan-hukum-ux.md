# 07. UI Craft, Visual Polish & Hukum UX

Istilah-istilah di bagian ini adalah kosakata presisi untuk merancang antarmuka yang terasa rapi, cepat, manusiawi, dan bebas dari tampilan generik (*AI slop*)—mulai dari detail piksel, tipografi, warna, gerak (*motion*), hingga hukum psikologi UX dan penilaian produk.

---

## A. Layout & Spacing

### Grid Systems, 8pt Spacing Scale, & Gutters / Margins
- **Inti Konsep:**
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
  - **Above the Fold & F/Z-Pattern:** Area layar yang langsung terlihat sebelum user scroll, serta pola alami mata memindai teks (F) atau halaman visual (Z).
  - **Let the Layout Explain:** Menggunakan tata letak dan kedekatan posisi untuk menjelaskan hubungan antar-elemen tanpa perlu menulis teks instruksi tambahan.

---

## B. Typography (Tipografi)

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

## C. Colour (Warna)

### OKLCH, Semantic Colour Tokens, & Neutral Ramp
- **Inti Konsep:**
  - **OKLCH / Perceptual Uniformity:** Ruang warna modern di CSS di mana dua warna berbeda (misal biru dan kuning) dengan nilai kecerahan (`L`) yang sama benar-benar **terlihat sama terangnya** di mata manusia—jauh lebih konsisten daripada HSL/RGB.
  - **Semantic Colour Tokens:** Memberi nama warna berdasarkan fungsi (`--bg-surface`, `--text-danger`, `--border-subtle`), bukan nama warnanya (`--blue-500`).
  - **Neutral Ramp & Tinted Neutrals:** Skala abu-abu bertingkat dari latar hingga teks, yang diberi sedikit semburat warna merek (*tinted neutrals*, misal abu-abu agak biru dingin) agar terasa harmonis.

### 60-30-10 Rule, Contrast Ratio, Dark Mode Elevation, & Scrims
- **Inti Konsep:**
  - **Accent Colour / 60-30-10 Rule:** Komposisi warna seimbang: 60% warna netral/latar, 30% permukaan sekunder, 10% warna aksen untuk tombol aksi utama.
  - **Saturation Discipline & Colour-Blind Safe Palettes:** Menghindari warna neon berlebihan dan memilih palet grafik yang tetap dapat dibedakan oleh penyandang buta warna.
  - **Contrast Ratio (WCAG AA) & Dark Mode Elevation:** Rasio kontras minimal `4.5:1` untuk teks normal; pada *dark mode*, kedalaman tidak ditunjukkan dengan bayangan hitam, melainkan permukaan yang makin tinggi dibuat **sedikit lebih terang**.
  - **Gradients / Mesh Gradients & Overlays / Scrims:** *Scrim* adalah lapisan gradien tipis semi-transparan di atas foto agar teks putih di atasnya tetap terbaca jelas.

---

## D. Depth & Surface (Kedalaman & Permukaan)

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

## E. Components & Complete State Coverage

### Component Variants, Interaction States, & Complete State Coverage
- **Inti Konsep:**
  - **Component Variants:** Variasi resmi satu komponen (misal Button: `primary`, `secondary`, `ghost`, `destructive`; ukuran `sm`, `md`, `lg`).
  - **Interaction States:** Tampilan jelas untuk `default`, `hover`, `focus-visible`, `active` (ditekan), dan `disabled`.
  - **Complete State Coverage:** Setiap layar/komponen wajib menangani seluruh kondisi nyata: **Empty State**, **Loading State / Skeleton Screen**, **Error State**, **Success State**, dan **Overflow / Long-Content State** (jika nama user 80 karakter).

### Button Hierarchy, Touch Targets, & Focus Rings
- **Inti Konsep:**
  - **Button Hierarchy:** Maksimal satu tombol aksi utama (*primary*) per area agar pengguna tidak bingung memilih.
  - **Touch Targets (44pt):** Ukuran area sentuh minimal `44×44px` di perangkat sentuh agar jari tidak salah pencet.
  - **Focus Rings:** Garis luar yang jelas saat elemen dipilih via tombol `Tab`.

### Pola Komponen Interaktif Sehari-hari
- **Inline Validation & Input Masks:** Validasi error langsung di bawah field begitu user selesai mengetik (bukan setelah submit), serta *input mask* yang otomatis memformat nomor kartu/telepon.
- **Toasts / Snackbars:** Notifikasi singkat non-mengganggu di sudut layar untuk konfirmasi aksi (*"Tersimpan"*).
- **Modals / Sheets / Drawers / Popovers & Tooltips:**
  - *Modal:* Dialog tengah yang mengunci fokus untuk keputusan penting.
  - *Sheet / Drawer:* Panel geser dari samping atau bawah (umum di mobile).
  - *Popover:* Kotak mengambang kecil di dekat tombol pemicu yang berisi menu/form ringan.
  - *Tooltip:* Penjelasan teks singkat saat hover/focus (jangan taruh tombol penting di dalamnya).
- **Command Palette (`Cmd+K`), Segmented Controls / Tabs, & Combobox / Typeahead:** Pencarian cepat berbasis keyboard, pemilih opsi sejajar (*segmented control*), dan dropdown yang bisa diketik untuk menyaring ribuan opsi (*combobox*).
- **Stepper / Wizard, Chips / Badges / Tags, Data Tables, Pagination / Infinite Scroll, Avatars / Fallbacks, & Icon Grid / Stroke Weight:** Panduan langkah bertahap, label status/filter kecil, tabel data kaya aksi, fallback inisial bila foto profil gagal dimuat, serta keseragaman ketebalan garis (*stroke weight*) antar-ikon.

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

### Perceived Latency, Response Time Limits, Stale-While-Revalidate, & Prefetch on Intent
- **Inti Konsep:**
  - **Perceived Latency & Response Time Limits:** Kecepatan yang *dirasakan* user sering lebih penting daripada kecepatan server mentah (`<100ms` terasa instan; `<1s` alur pikir tetap terjaga; `>10s` butuh progress bar).
  - **Stale-While-Revalidate (SWR):** Menampilkan data cache lama secara instan terlebih dahulu sambil diam-diam mengambil data terbaru di latar belakang.
  - **Prefetch on Intent & Animate the Result, Not the Wait:** Mulai mengambil data saat user mengarahkan kursor (*hover/focus*) ke link sebelum diklik, dan menganimasikan konten saat tiba alih-alih memutar spinner lama.

---

## G. Hukum UX, Psikologi Produk, & Product Judgment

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

### Bias Psikologis & Product Judgment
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

## H. Navigation, Copy, Responsive, Accessibility & Polish/QA

### Navigation & Structure
- **Wayfinding, Master–Detail, Deep Linking, Back Behaviour, Search/Facets, & FTUE:**
  - *Wayfinding:* Semua penunjuk arah agar user tahu lokasi sekarang dan cara kembali.
  - *Master–Detail:* Daftar di panel kiri, detail item terpilih di panel kanan (seperti aplikasi email).
  - *Deep Linking & Back Behaviour:* Setiap state/tab/filter penting punya URL sendiri agar bisa dibagikan dan tombol *Back* browser bekerja sesuai harapan.
  - *Facets & Contextual Help:* Filter bertingkat beserta jumlah hasilnya, dan bantuan tepat di tempat masalah muncul.
  - *Onboarding (FTUE - First-Time User Experience):* Pengalaman pertama pengguna saat baru membuka produk.

### UI Copy & Microcopy
- **Voice & Tone, Action-Led / Verb-First Labels, One Verb per Action, Label vs Placeholder, Sentence Case, & Front-Loading:**
  - Gunakan kata kerja spesifik di tombol (*"Simpan Perubahan"* bukan *"OK"*), satu kata kerja untuk satu aksi, jangan jadikan *placeholder* sebagai pengganti *label* (karena hilang saat diketik), gunakan *Sentence case* agar terasa ramah, dan taruh kata paling penting di awal kalimat (**Front-Loading**).

### Responsive Craft
- **Mobile-First, Breakpoints vs Container Queries, Fluid Type/Spacing, Thumb Zone, Safe Areas / Notch, Adaptive Navigation, & Responsive Tables:**
  - *Container Queries:* Komponen menyesuaikan ukuran berdasarkan lebar wadahnya sendiri, bukan hanya lebar layar browser.
  - *Thumb Zone & Safe Areas:* Menaruh aksi utama di area jangkauan ibu jari dan menghindari area poni/garis navigasi sistem ponsel.

### Accessibility Detail
- **Skip Links, Alt Text, Dynamic Type / Text Scaling, High Contrast Mode, Colour Never the Only Signal, RTL / Localization, & Text Expansion:**
  - Jangan pernah membedakan status error/sukses hanya dengan warna merah/hijau (selalu sertai ikon atau teks), sediakan *skip link* untuk pengguna keyboard, dan antisipasi teks bahasa lain (misal Jerman/Indonesia) yang lebih panjang 30–40% (**Text Expansion**) atau arah kanan-ke-kiri (**RTL**).

### Polish, Design QA, & System Words That Leak Into UI
- **Pixel Snapping, Image Aspect Ratios, Dark Mode Parity, Favicon / OG Image, Squint Test, Reference Matching, Heuristic Evaluation, Design QA, Visual Regression, & Usability Testing:**
  - *Squint Test:* Memicingkan mata melihat layar untuk mengecek apakah hierarki visual dan area utama masih langsung terbaca.
  - *Dark Mode Parity & Design QA:* Memastikan kualitas mode gelap setara mode terang dan memeriksa kesesuaian implementasi terhadap desain sebelum rilis.
- **Istilah Sistem yang "Bocor" ke Pengalaman UI:**
  - **Race Condition / Last-Write-Wins:** Dua request berurutan tiba terbalik atau dua tab menimpa editan—butuh pembatalan request lama (`AbortController`) atau deteksi konflik.
  - **Debounce vs Throttle:** *Debounce* menunggu user berhenti mengetik X ms baru mengirim pencarian; *Throttle* membatasi fungsi maksimal berjalan 1 kali per X ms saat scroll/resize.
  - **Tail Latency (p99), Cold Start, Backpressure, & Eventual Consistency:** Mengapa 1% request paling lambat terasa macet, kenapa aksi pertama terasa lambat (*cold start*), kenapa UI harus memberi feedback saat server antre, dan kenapa angka baru kadang butuh 1–2 detik sebelum muncul setelah disimpan (*eventual consistency*—wajib disiasati dengan *Optimistic UI* atau indikator sinkronisasi).
