# 04. Frontend & UI/UX

Istilah-istilah ini menjembatani komunikasi antara **Software Engineer (Frontend/Fullstack)**, **UI/UX Designer**, dan **Product Manager**—mulai dari tahap sketsa desain hingga performa halaman di browser pengguna.

---

## Design System, Design Token, & Component Library

- **Inti Konsep:**
  - **Design System:** Kumpulan standar lengkap yang menyatukan prinsip desain, gaya visual, komponen UI, aturan aksesibilitas, dan panduan penulisan (*tone of voice*) suatu produk.
  - **Design Token:** Variabel terkecil penyimpan nilai visual (warna, ukuran font, jarak/spacing, radius sudut) yang dipakai bersama oleh Figma dan kode CSS/JS (misal `--color-bg-primary`, `--space-4`).
  - **Component Library:** Kumpulan komponen kode siap pakai (Button, Modal, Table, Input) yang mengimplementasikan *Design System*.
- **Konteks di Dunia Kerja:** *"Jangan hardcode hex `#3b82f6` di komponen, pakai design token `primary-600` supaya kalau nanti ada dark mode atau rebranding otomatis ikut berubah."*

---

## Wireframe, Mockup, & Prototype

- **Inti Konsep:** Tiga tingkat kematangan desain sebelum masuk ke tahap coding:
  - **Wireframe:** Sketsa kerangka kasar hitam-putih (*low-fidelity*) yang fokus pada tata letak informasi dan struktur halaman, tanpa warna atau gambar akhir.
  - **Mockup:** Desain visual statis (*high-fidelity*) yang sudah lengkap dengan warna, tipografi, ikon, dan jarak sesuai tampilan final.
  - **Prototype:** Simulasi interaktif yang bisa diklik untuk menguji alur perpindahan layar dan interaksi pengguna sebelum dibangun oleh engineer.
- **Konteks di Dunia Kerja:** *"Ini baru wireframe buat validasi flow dulu sama PM, mockup finalnya menyusul besok."*

---

## User Flow vs Information Architecture (IA)

- **Inti Konsep:**
  - **User Flow:** Urutan langkah yang dilalui pengguna dari titik masuk hingga mencapai tujuan tertentu (misal dari halaman produk -> keranjang -> bayar -> sukses).
  - **Information Architecture (IA):** Cara mengelompokkan, memberi label, dan menyusun hierarki informasi/menu di dalam aplikasi agar pengguna selalu tahu "saya di mana" dan "cari fitur X di mana".
- **Konteks di Dunia Kerja:** *"User sering bingung cari menu Riwayat Tagihan; sepertinya IA di sidebar kita perlu ditata ulang."*

---

## Affordance, Signifier, & Feedback

- **Inti Konsep:** Konsep inti interaksi UX (populer dari buku *The Design of Everyday Things*):
  - **Affordance:** Kemampuan aksi yang ditawarkan oleh suatu elemen (tombol bisa diklik, slider bisa digeser).
  - **Signifier:** Petunjuk visual yang memberi tahu pengguna cara berinteraksi (ikon panah dropdown, garis bawah pada link, kursor tangan saat hover).
  - **Feedback:** Respons langsung dari sistem setelah pengguna melakukan aksi (tombol berubah jadi *loading*, muncul *toast* "Tersimpan", atau getaran saat salah).
- **Konteks di Dunia Kerja:** *"Card ini bisa diklik tapi tidak ada signifier-nya sama sekali—tambahin hover state atau ikon panah."*

---

## Visual Hierarchy, Whitespace, & F/Z-Pattern

- **Inti Konsep:**
  - **Visual Hierarchy:** Pengaturan ukuran, ketebalan, warna, dan posisi agar mata pengguna langsung menangkap informasi paling penting lebih dulu.
  - **Whitespace (Negative Space):** Ruang kosong di sekitar elemen yang memberi "napas" agar antarmuka terasa rapi, mudah dipindai (*scannable*), dan tidak sesak.
  - **F-Pattern / Z-Pattern:** Pola alami pergerakan mata manusia saat memindai halaman web (F untuk halaman padat teks/artikel, Z untuk *landing page* visual).
- **Konteks di Dunia Kerja:** *"Visual hierarchy halaman ini datar—judul, subjudul, dan tombol utamanya sama-sama teriak minta perhatian."*

---

## Accessibility (a11y) & WCAG

- **Inti Konsep:** Praktik merancang dan membangun aplikasi agar dapat digunakan oleh semua orang, termasuk pengguna dengan keterbatasan penglihatan, pendengaran, atau motorik (yang memakai keyboard saja atau *screen reader*). **WCAG** adalah standar pedoman internasionalnya (level A, AA, AAA).
- **Istilah Turunan yang Sering Muncul:**
  - **Color Contrast:** Rasio perbedaan terang-gelap antara teks dan latar belakang agar tetap terbaca (standar WCAG AA umumnya minimal `4.5:1` untuk teks normal).
  - **Semantic HTML & ARIA:** Memakai tag HTML yang bermakna (`<button>`, `<nav>`, `<main>`) sebelum menambahkan atribut `aria-*` untuk membantu *screen reader*.
  - **Focus Management / Focus Trap:** Memastikan tombol `Tab` di keyboard berpindah secara logis, dan saat modal/dialog terbuka fokus tetap berada di dalam modal sampai ditutup.
- **Konteks di Dunia Kerja:** *"Jangan pakai `<div>` buat tombol klik, pakai `<button>` biar aksesibel lewat keyboard dan screen reader."*

---

## Responsive Design vs Adaptive Design

- **Inti Konsep:**
  - **Responsive Design:** Satu tata letak fleksibel (*fluid grid*, Flexbox/Grid, *media queries*) yang otomatis menyesuaikan ukuran layar secara mulus dari ponsel hingga monitor lebar.
  - **Adaptive Design:** Menyediakan beberapa tata letak tetap yang berbeda untuk ukuran layar tertentu (atau bahkan merender komponen yang berbeda antara mobile dan desktop).
- **Konteks di Dunia Kerja:** *"Tabel ini di desktop muat 8 kolom, tapi buat responsive-nya di mobile sebaiknya diubah jadi tampilan card."*

---

## Optimistic UI vs Pessimistic UI

- **Inti Konsep:**
  - **Optimistic UI:** Langsung memperbarui tampilan seolah-olah aksi berhasil (misal tombol "Like" langsung merah saat diklik) sebelum server membalas, lalu melakukan *rollback* jika ternyata request gagal.
  - **Pessimistic UI:** Menampilkan indikator *loading* dan menunggu konfirmasi sukses dari server terlebih dahulu baru mengubah tampilan (wajib untuk aksi krusial seperti transfer uang atau hapus akun).
- **Konteks di Dunia Kerja:** *"Untuk checklist todo dan tombol like, pakai optimistic UI saja biar terasa instan."*

---

## Skeleton Loader, Spinner, & Empty State

- **Inti Konsep:** Kondisi tampilan selain kondisi sukses biasa:
  - **Skeleton Loader:** Kerangka abu-abu beranimasi menyerupai bentuk konten asli saat data sedang dimuat (terasa lebih cepat secara psikologis daripada layar kosong/spinner).
  - **Spinner:** Indikator putar untuk proses singkat atau aksi pada tombol.
  - **Empty State:** Tampilan saat data memang kosong (misal keranjang belanja kosong atau hasil pencarian nihil), idealnya disertai penjelasan dan tombol ajakan bertindak (*Call to Action*).
- **Konteks di Dunia Kerja:** *"Jangan lupa desainin edge state-nya juga ya: loading skeleton, empty state, dan error state."*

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

## Microcopy & Progressive Disclosure

- **Inti Konsep:**
  - **Microcopy:** Teks kecil namun krusial di antarmuka—label tombol, pesan error, teks bantuan (*helper text*), *placeholder*, dan konfirmasi hapus—yang menentukan apakah pengguna paham atau bingung.
  - **Progressive Disclosure:** Menyajikan informasi atau opsi lanjutan secara bertahap hanya ketika pengguna membutuhkannya (misal menu *"Pengaturan Lanjutan"* yang terlipat) agar antarmuka awal tetap sederhana.
- **Konteks di Dunia Kerja:** *"Pesan error-nya jangan cuma 'Error 400'—perbaiki microcopy-nya supaya user tahu apa yang harus diperbaiki."*
