# 12. UI/UX Design, Visual Craft & Hukum UX

Istilah-istilah di domain ini adalah kosakata presisi untuk merancang antarmuka yang jelas, rapi, aksesibel, cepat dirasakan, dan bebas tampilan generik—mulai dari *design system*, proses desain, layout, tipografi, warna, kedalaman/permukaan, gerak (*motion*), hukum psikologi UX, *microcopy*, hingga *Design QA*.

> **Batas Domain:** Fokus pada desain visual, interaksi manusia, aksesibilitas, dan penilaian produk UI/UX. Mekanisme kode browser (`SSR/CSR/Hydration`, `Core Web Vitals`, `SWR`, `Debounce/Throttle`, `AbortController`, `Container Queries`) berada di [11. Frontend Engineering](11-frontend-engineering.md).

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
  - **Neutral Ramp & Tinted Neutrals:** Skala abu-abu bertingkat dari latar hingga teks, yang diberi sedikit semburat warna merek (*tinted neutrals*, misal abu-abu agak biru dingin) agar terasa harmonis.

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

### Perceived Latency & Response Time Limits
- **Inti Konsep:** Kecepatan yang *dirasakan* user sering lebih penting daripada kecepatan server mentah (`<100ms` terasa instan; `<1s` alur pikir tetap terjaga; `>10s` butuh progress bar). Gunakan pola **Animate the Result, Not the Wait** (menganimasikan konten saat tiba alih-alih memutar spinner lama).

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

### Responsive Ergonomics
- **Thumb Zone, Safe Areas / Notch, Adaptive Navigation, & Responsive Tables:** Menaruh aksi utama di area jangkauan ibu jari ponsel, menghindari area poni/garis navigasi sistem, serta menyesuaikan navigasi dan tabel lebar pada layar sempit.

### Accessibility (a11y) & WCAG
- **Inti Konsep:** Praktik merancang dan membangun aplikasi agar dapat digunakan oleh semua orang, termasuk pengguna dengan keterbatasan penglihatan, pendengaran, atau motorik (keyboard-only / *screen reader*). **WCAG** adalah standar pedoman internasionalnya (level A, AA, AAA).
- **Detail Wajib:** **Semantic HTML & ARIA** (pakai `<button>` sebelum atribut `aria-*`), **Focus Management / Focus Trap** (fokus tetap di dalam modal sampai ditutup), **Color Contrast** (`≥ 4.5:1`), **Skip Links**, **Alt Text**, **Dynamic Type / Text Scaling**, **High Contrast Mode**, **Colour Never the Only Signal** (status error/sukses wajib disertai ikon atau teks), **RTL / Localization**, serta **Text Expansion** (antisipasi teks terjemahan 30–40% lebih panjang).

### Polish & Design QA
- **Pixel Snapping, Image Aspect Ratios, Dark Mode Parity, Favicon / OG Image, Squint Test, Reference Matching, Heuristic Evaluation, Design QA, Visual Regression, & Usability Testing:**
  - *Squint Test:* Memicingkan mata melihat layar untuk mengecek apakah hierarki visual dan area utama masih langsung terbaca.
  - *Dark Mode Parity & Design QA:* Memastikan kualitas mode gelap setara mode terang dan memeriksa kesesuaian implementasi terhadap desain sebelum rilis.
  - *Kenapa Istilah Backend Terasa di UI:* Lonjakan **Tail Latency (p99)**, **Cold Start**, **Backpressure**, dan **Eventual Consistency** memengaruhi pengalaman pengguna; UI harus menyiasatinya dengan feedback yang jujur (indikator sinkronisasi atau *Optimistic UI*—lihat [06. Distributed Systems & System Design](06-distributed-systems-dan-system-design.md) dan [08. DevOps, Cloud, CI/CD & Observability](08-devops-cloud-dan-observability.md)).
