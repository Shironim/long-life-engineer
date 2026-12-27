---
type: Glossary Domain
title: 22. Motion, Animation Patterns & Interaction Physics
description: Istilah fisika gerak, kurva easing, durasi, koreografi transisi, pola animasi web UI, dan prinsip performa compositor-only untuk interaksi yang responsif dan aksesibel.
tags:
  - glossary
  - motion
  - animation
status: active
generated:
  by: process:split-from-12
  at: 2026-12-27T01:25:00+07:00
---

# 22. Motion, Animation Patterns & Interaction Physics

Domain ini membahas **fisika gerak, kurva easing, skala durasi, koreografi transisi, pola animasi web UI, serta kecepatan yang dirasakan (*perceived speed*)**—lengkap dengan batasan teknis *compositor-only* agar animasi tetap mulus `60fps`.

> **Batas Domain:** Fokus pada desain gerak, fisika interaksi, dan pola animasi UI. Pola komponen/state, hukum psikologi UX, *microcopy*, dan *Design QA* berada di [12. UI/UX Design, Visual Craft & Hukum UX](12-ui-ux-design-dan-hukum-ux.md); standar `prefers-reduced-motion` dan batas kedip WCAG 2.3.1 berada di [21. Accessibility (a11y) & WCAG](21-accessibility-dan-wcag.md); dampak performa runtime (`INP`, `CLS`, *jank*) berada di [11. Frontend Engineering](11-frontend-engineering.md).

---

## A. Fisika Gerak, Kurva, & Koreografi

### Easing Curves, Spring Physics, Duration Scale, & Choreography
- **Inti Konsep:**
  - **Easing Curves (Ease-Out vs Ease-In):** Elemen yang masuk layar sebaiknya memakai *ease-out* (cepat di awal, melambat halus di akhir—terasa responsif); elemen yang keluar memakai *ease-in*.
  - **Spring Physics & Duration Scale:** Animasi berbasis fisika pegas (*mass/stiffness/damping*) yang terasa alami dengan skala durasi konsisten (misal `100ms` mikro, `200ms` transisi UI, `300ms` modal).
  - **Stagger & Enter/Exit Choreography:** Munculnya item daftar secara berurutan dengan jeda sangat singkat (*stagger*), dan pengaturan urutan elemen masuk/keluar agar mata tidak bingung.

### Shared Element Transitions, Interruptible, & Frequency-Gated Motion
- **Inti Konsep:**
  - **Shared Element Transitions & Spatial Continuity (`transform-origin`):** Elemen yang sama (misal thumbnail foto) membesar mulus menjadi halaman detail dari posisi asalnya.
  - **Interruptible Transition:** Animasi CSS `transition` eksplisit yang langsung berbalik arah dengan mulus jika user mengklik/membatalkan di tengah jalan tanpa menunggu animasi selesai (hindari `transition-all` atau `@keyframes` kaku untuk interaksi toggle).
  - **Frequency-Gated Motion & Reduced Motion:** Aksi yang dilakukan puluhan kali sehari (seperti buka menu cepat) tidak boleh punya animasi lambat yang membuang waktu; serta wajib menghormati pengaturan `prefers-reduced-motion` bagi pengguna yang sensitif terhadap gerak.

### Direct Manipulation, Rubber-Banding, Haptics, & Hover Intent
- **Inti Konsep:**
  - **Direct Manipulation & Drag and Drop Affordances:** Menggeser/mengubah elemen langsung dengan jari/kursor disertai petunjuk (*grip handle*, *drop zone*).
  - **Press Feedback / Scale on Tap, Rubber-Banding, & Haptics:** Efek mengecil halus saat ditekan (`scale: 0.96–0.98` hanya saat `:not(:disabled)`), efek memantul elastis saat mentok batas scroll (*rubber-banding*), dan getaran halus di ponsel.
  - **Hover Intent:** Menunggu beberapa puluh milidetik sebelum membuka menu hover agar tidak terbuka tidak sengaja saat kursor hanya melintas cepat.

### Perceived Latency & Response Time Limits
- **Inti Konsep:** Kecepatan yang *dirasakan* user sering lebih penting daripada kecepatan server mentah (`<100ms` terasa instan; `<1s` alur pikir tetap terjaga; `>10s` butuh progress bar). Gunakan pola **Animate the Result, Not the Wait** (menganimasikan konten saat tiba alih-alih memutar spinner lama).

---

## B. Skala & Anatomi Interaksi

### Micro-Interaction vs Micro-Animation vs Macro-Animation
- **Inti Konsep:**
  - **Micro-Interaction:** Interaksi kecil berfokus pada **satu tugas spesifik** untuk memberi umpan balik fungsional. Menurut anatomi Dan Saffer, micro-interaction punya 4 bagian: **Trigger** (pemicu: klik, hover, sistem), **Rules** (logika perubahan), **Feedback** (respons visual/suara/haptik), dan **Loops & Modes** (apa yang terjadi saat diulang atau status berubah). Contoh: tombol *Like* berdenyut dan angkanya naik, ikon gembok berputar saat tervalidasi, *toggle switch* bergeser dengan perubahan warna.
  - **Micro-Animation:** Lapisan gerak kecilnya sendiri (durasi singkat `100–300ms`) yang bisa bersifat fungsional maupun dekoratif halus—misal garis bawah link yang memanjang saat di-hover, rotasi ikon panah accordion, atau efek *ripple* saat tombol ditekan.
  - **Macro-Animation (Page / Context Transition):** Animasi berskala besar yang mengarahkan fokus saat perpindahan konteks utama, seperti transisi antar-halaman, pembukaan *drawer/modal* penuh, atau perpindahan *onboarding*.
- **Konteks di Dunia Kerja:** *"Simpan berhasil jangan cuma ganti teks; tambahkan micro-interaction singkat—ikon cek muncul dengan micro-animation `180ms` *ease-out* sebelum balik ke label awal."*
- **Bedanya dengan Istilah Mirip:** **Micro-Interaction** mencakup alur logika pemicu hingga umpan balik pengguna; **Micro-Animation** hanya merujuk pada gerakan visual kecil yang menyertainya.

---

## C. Pola Animasi Web UI (*Animation Patterns & Techniques*)

- **State Transition (`transition`):** Animasi sederhana dari kondisi A ke kondisi B akibat perubahan state (`hover`, `focus`, `active`, `open`). Ideal untuk warna, opasitas, skala tombol, dan bayangan—sebutkan properti eksplisit (`transform, opacity, background-color`), bukan `transition-all`.
- **Keyframe Animation (`@keyframes`):** Animasi multi-tahap atau berulang tanpa bergantung pada satu perubahan state sederhana—misal *shimmer skeleton*, *pulse* indikator live, *shake* saat form invalid, atau animasi *loading* berputar.
- **FLIP Animation (*First, Last, Invert, Play*):** Teknik animasi perpindahan posisi/ukuran elemen layout (misal mengurutkan ulang kartu atau pindah item dari list ke modal) dengan menghitung posisi awal & akhir lalu menganimasikannya memakai `transform` GPU agar tetap mulus `60fps`.
- **View Transitions API:** API bawaan browser modern untuk menganimasikan transisi antar-tampilan SPA maupun antar-halaman MPA secara native, termasuk efek *shared element morph* tanpa library berat.
- **Scroll-Driven Animation (`scroll()` / `view()`) & Scroll Reveal:** Animasi yang progresnya terikat langsung ke posisi scroll (*scroll-linked*, seperti *reading progress bar* di atas artikel), atau **Scroll Reveal** yang memunculkan elemen saat masuk ke viewport (*scroll-triggered*, seperti *fade-up* kartu). Berbeda dari **Parallax** yang menggerakkan lapisan latar belakang dan latar depan dengan kecepatan berbeda untuk ilusi kedalaman—hati-hati karena penggunaan berlebihan bisa memicu pusing (*motion sickness*).
- **Marquee:** Baris elemen (logo mitra, testimoni, atau teks pengumuman) yang terus bergerak horizontal tanpa henti (*infinite loop*). Wajib menghormati `prefers-reduced-motion` dan menyediakan cara jeda (misal berhenti saat *hover/focus* atau tombol *pause*, sesuai WCAG 2.2.2).
- **Crossfade:** Transisi perpindahan di mana elemen lama memudar keluar (`opacity: 1 → 0`) bersamaan dengan elemen baru memudar masuk (`opacity: 0 → 1`) tanpa lompatan posisi.
- **SVG Path / Stroke Drawing & Icon Morphing:** Menganimasikan garis vektor (`stroke-dasharray` / `stroke-dashoffset`) sehingga ikon terlihat "tergambar", atau mengubah satu ikon menjadi ikon lain (misal tombol menu hamburger berubah mulus menjadi silang `×`).
- **Accordion / Height Reveal Animation:** Membuka/menutup panel bertinggi dinamis dengan halus (umumnya menggunakan teknik CSS Grid `grid-template-rows: 0fr → 1fr` atau `interpolate-size: allow-keywords` agar tidak memakai trik `max-height` tebak-tebakan).
- **Shimmer / Skeleton Pulse & Progress Indicator:** Gerakan kilau menyapu pada *skeleton loader* serta pembedaan **Determinate** (progres pasti, misal `60%`) vs **Indeterminate** (durasi belum diketahui).
- **Number Roll / Animated Counter:** Perubahan angka metrik/saldo yang berhitung naik/turun secara mulus (wajib dipasangkan dengan `tabular-nums` agar lebarnya tidak bergeser).
- **Ripple, Magnetic, & Spotlight Hover:** Efek riak air dari titik klik (Material Design), tombol yang sedikit tertarik mengikuti kursor (*magnetic*), atau sorotan cahaya radial mengikuti posisi pointer di atas kartu (*spotlight*).
- **Anticipation, Overshoot, & Follow-Through:** Prinsip klasik animasi (Disney) dalam UI: tarikan kecil berlawanan arah sebelum melesat (*anticipation*), sedikit melewati titik akhir lalu kembali (*overshoot*), dan elemen pendukung yang berhenti sedikit belakangan (*follow-through*).

### Disiplin Performa (*Compositor-Only vs Layout Thrashing*)
- **Inti Konsep:** Untuk menjaga `60fps` tanpa *jank*, utamakan properti yang ditangani compositor GPU (**`transform`**, **`opacity`**, dan **`clip-path`**). Hindari menganimasikan properti pemicu hitung ulang layout (**`width`**, **`height`**, **`top`**, **`left`**, **`margin`**, **`padding`**). Lihat metrik dampaknya di [11. Frontend Engineering](11-frontend-engineering.md) (*Core Web Vitals / INP*).
