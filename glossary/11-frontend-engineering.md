# 11. Frontend Engineering

Istilah-istilah di domain ini membahas **mekanisme teknis browser dan web runtime**: strategi rendering, hidrasi, performa *Core Web Vitals*, alur data asinkron di client, penanganan konkurensi UI, serta teknik CSS responsif modern.

> **Batas Domain:** Fokus pada implementasi kode frontend dan mekanisme browser. Sistem desain visual, tipografi, warna, gerak (*motion*), hukum UX, *microcopy*, aksesibilitas desain, dan Design QA berada di [12. UI/UX Design, Visual Craft & Hukum UX](12-ui-ux-design-dan-hukum-ux.md).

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

## Optimistic UI vs Pessimistic UI

- **Inti Konsep:**
  - **Optimistic UI:** Langsung memperbarui tampilan seolah-olah aksi berhasil (misal tombol "Like" langsung merah saat diklik) sebelum server membalas, lalu melakukan *rollback* jika ternyata request gagal.
  - **Pessimistic UI:** Menampilkan indikator *loading* dan menunggu konfirmasi sukses dari server terlebih dahulu baru mengubah tampilan (wajib untuk aksi krusial seperti transfer uang atau hapus akun).
- **Konteks di Dunia Kerja:** *"Untuk checklist todo dan tombol like, pakai optimistic UI saja biar terasa instan."*

---

## Stale-While-Revalidate (SWR) & Prefetch on Intent

- **Inti Konsep:**
  - **Stale-While-Revalidate (SWR):** Strategi caching client yang menampilkan data cache lama secara instan terlebih dahulu sambil diam-diam mengambil data terbaru di latar belakang untuk memperbarui tampilan.
  - **Prefetch on Intent:** Mulai mengambil data/bundle halaman tujuan saat pengguna mengarahkan kursor (*hover/focus*) ke link sebelum klik benar-benar terjadi.
- **Konteks di Dunia Kerja:** *"Pakai SWR di daftar transaksi supaya pindah tab terasa instan tanpa spinner berulang."*

---

## Debounce vs Throttle

- **Inti Konsep:** Dua teknik membatasi frekuensi eksekusi fungsi pada event berulang di browser:
  - **Debounce:** Menunggu pengguna berhenti memicu event selama `X ms` baru menjalankan fungsi sekali (ideal untuk input pencarian/autocomplete).
  - **Throttle:** Membatasi fungsi maksimal berjalan 1 kali per `X ms` selama event terus terjadi (ideal untuk listener `scroll` atau `resize`).

---

## Race Condition / Last-Write-Wins (Frontend)

- **Inti Konsep:** Masalah ketika dua request asinkron berurutan tiba dengan urutan terbalik (hasil ketikan pertama tiba lebih lambat dan menimpa hasil ketikan kedua), atau dua tab browser saling menimpa hasil editan (**Last-Write-Wins**).
- **Konteks di Dunia Kerja:** *"Pasang `AbortController` di composable search supaya respons query lama yang telat datang tidak menimpa hasil terbaru."*

---

## Responsive Design vs Adaptive Design

- **Inti Konsep:**
  - **Responsive Design:** Satu tata letak fleksibel (*fluid grid*, Flexbox/Grid, *media queries*) yang otomatis menyesuaikan ukuran layar secara mulus dari ponsel hingga monitor lebar.
  - **Adaptive Design:** Menyediakan beberapa tata letak tetap yang berbeda untuk ukuran layar tertentu (atau bahkan merender komponen yang berbeda antara mobile dan desktop).
- **Konteks di Dunia Kerja:** *"Tabel ini di desktop muat 8 kolom, tapi buat responsive-nya di mobile sebaiknya diubah jadi tampilan card."*

---

## Mobile-First, Breakpoints vs Container Queries, & Fluid Type/Spacing

- **Inti Konsep:**
  - **Mobile-First:** Menulis gaya dasar CSS untuk layar kecil terlebih dahulu, lalu memperluasnya dengan media query untuk layar lebih lebar.
  - **Breakpoints vs Container Queries:** *Breakpoint* menyesuaikan layout terhadap lebar viewport browser; *Container Queries* menyesuaikan gaya komponen berdasarkan lebar **wadahnya sendiri** sehingga komponen benar-benar reusable di sidebar maupun area utama.
  - **Fluid Type/Spacing (`clamp()`):** Mengatur ukuran font dan jarak agar membesar/mengecil secara halus proporsional dengan lebar layar tanpa lompatan kasar di breakpoint.

---

## Component Library & Component Variants

- **Inti Konsep:**
  - **Component Library:** Kumpulan komponen UI kode siap pakai (`Button`, `Modal`, `Table`, `Input`) yang mengimplementasikan *Design System* (lihat [12. UI/UX Design, Visual Craft & Hukum UX](12-ui-ux-design-dan-hukum-ux.md)).
  - **Component Variants:** API variasi resmi satu komponen (misal `variant="primary" | "secondary" | "ghost" | "destructive"`, `size="sm" | "md" | "lg"`) alih-alih menimpa class CSS ad-hoc di tiap pemakaian.
