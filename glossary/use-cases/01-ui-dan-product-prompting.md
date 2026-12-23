---
type: Playbook
title: "01. Use Case: UI/UX Design & Product Prompting"
description: Skenario penggunaan kosakata UI/UX Design, Visual Craft & Hukum UX saat mengarahkan coding agent atau mereview desain antarmuka—mencakup estetika visual (UI) sekaligus kemudahan, kejelasan, pencegahan kesalahan, dan keny
tags:
  - glossary
status: active
generated:
  by: process:okf-bootstrap
  at: 2026-12-23T23:53:00+07:00
---

# 01. Use Case: UI/UX Design & Product Prompting

Skenario penggunaan kosakata [UI/UX Design, Visual Craft & Hukum UX](../12-ui-ux-design-dan-hukum-ux.md) saat mengarahkan coding agent atau mereview desain antarmuka—mencakup **estetika visual (UI)** sekaligus **kemudahan, kejelasan, pencegahan kesalahan, dan kenyamanan pengguna (UX)**.

> **Catatan Batas:** Untuk mekanisme teknis browser & kode (`SSR/CSR/Hydration`, `Core Web Vitals`, `SWR`, `Debounce/Throttle`, `AbortController`, `Container Queries`), lihat [08. Frontend Engineering Playbook](08-frontend-engineering-playbook.md).

---

## 1. Memperbaiki UI & UX Halaman Checkout
- **Situasi:** Halaman checkout terlihat berantakan, terasa kaku saat loading, tombol membingungkan, dan tidak jelas saat ada error input.
- **Tanpa Istilah (Kabur):**
  *"Tolong rapikan halaman checkout ini biar kelihatan modern, gampang dipakai, dan tidak aneh waktu loading."*
- **Dengan Istilah Presisi:**
  *"Perbaiki UI dan UX halaman checkout ini: pakai **8pt spacing scale**, pastikan **concentric radii** antara card dan tombol di dalamnya, gunakan **tabular numerals** di ringkasan harga agar angka sejajar, dan jaga **button hierarchy** (satu tombol primary **action-led** bertuliskan `'Bayar Rp250.000'`, bukan `'Submit'`). Lengkapi **complete state coverage** (**skeleton screen** saat memuat, **inline validation** di form kartu, dan **error state** yang memberi langkah perbaikan), serta ubah konfirmasi hapus item menjadi **undo over confirm** lewat **toast**."*
- **Istilah Kunci:** `8pt spacing scale`, `concentric radii`, `tabular numerals`, `button hierarchy`, `action-led labels`, `complete state coverage`, `skeleton screen`, `inline validation`, `undo over confirm`, `toast` ([12. UI/UX Design & Hukum UX](../12-ui-ux-design-dan-hukum-ux.md)).

---

## 2. Mendesain Tabel Data Keuangan / Dashboard Admin
- **Situasi:** Tabel transaksi sulit dipindai karena angka tidak sejajar, header hilang saat scroll, dan teks panjang merusak layout.
- **Tanpa Istilah (Kabur):**
  *"Buat tabel transaksinya lebih rapi dan gampang dibaca kalau datanya banyak."*
- **Dengan Istilah Presisi:**
  *"Tingkatkan **information density** tabel ini: aktifkan **tabular numerals** di semua kolom nominal, buat header tabel **sticky**, terapkan **truncation / line clamp** pada kolom deskripsi panjang agar baris tidak meloncat, dan sediakan **empty state** dengan CTA jelas saat filter pencarian tidak menemukan hasil. Pastikan ada **signifier** jelas bila baris dapat diklik menuju panel **master–detail**."*
- **Istilah Kunci:** `information density`, `tabular numerals`, `sticky elements`, `truncation / line clamp`, `empty state`, `signifier`, `master–detail` ([12. UI/UX Design & Hukum UX](../12-ui-ux-design-dan-hukum-ux.md)).

---

## 3. Audit Dark Mode, Warna, & Aksesibilitas (a11y)
- **Situasi:** Mode gelap terlihat datar, beberapa status error/sukses sulit dibaca pengguna buta warna, dan navigasi keyboard tersangkut di modal.
- **Tanpa Istilah (Kabur):**
  *"Tolong cek dark mode-nya biar lebih bagus dan gampang dibaca semua orang."*
- **Dengan Istilah Presisi:**
  *"Audit mode gelap memakai **semantic colour tokens** berbasis **OKLCH**: terapkan **dark mode elevation** dengan permukaan lebih terang untuk modal/popover dan **hairline borders** daripada bayangan hitam untuk menjaga **dark mode parity**. Pastikan **contrast ratio (WCAG AA)** minimal 4.5:1, **colour never the only signal** (sertai ikon/label pada status error/sukses), sediakan **skip links**, **alt text**, **focus rings** yang jelas, dan **focus trap** di modal serta dukung `prefers-reduced-motion`."*
- **Istilah Kunci:** `semantic colour tokens`, `OKLCH`, `dark mode elevation`, `hairline borders`, `dark mode parity`, `contrast ratio (WCAG AA)`, `colour never the only signal`, `skip links`, `focus rings`, `focus trap`, `prefers-reduced-motion` ([12. UI/UX Design & Hukum UX](../12-ui-ux-design-dan-hukum-ux.md)).

---

## 4. Onboarding Pengguna Baru (FTUE) Tanpa Membebani Layar
- **Situasi:** Pengguna baru mendaftar, lalu langsung disodori dashboard kosong penuh grafik `0` dan 15 pengaturan opsional sehingga bingung harus mulai dari mana.
- **Tanpa Istilah (Kabur):**
  *"Buatin tampilan onboarding yang ramah buat user baru supaya nggak langsung bingung."*
- **Dengan Istilah Presisi:**
  *"Rancang **FTUE** yang menekan **time to value** menuju **aha moment**: kurangi **cognitive load** dengan **Hick's Law** (maksimal 1–3 langkah awal di **stepper**) dan **sensible defaults**. Ganti layar kosong dengan **empty state** bernuansa ajakan bertindak + **contextual help**, sembunyikan pengaturan rumit lewat **progressive disclosure**, dan manfaatkan **goal gradient / Zeigarnik effect** lewat checklist progres singkat yang mudah diselesaikan."*
- **Istilah Kunci:** `FTUE / onboarding`, `time to value / aha moment`, `cognitive load`, `Hick's Law`, `sensible defaults`, `stepper`, `empty state`, `contextual help`, `progressive disclosure`, `goal gradient`, `Zeigarnik effect` ([12. UI/UX Design & Hukum UX](../12-ui-ux-design-dan-hukum-ux.md)).

---

## 5. Form Panjang, Error Prevention & Poka-Yoke
- **Situasi:** Pengguna sering salah mengisi tanggal/nomor telepon, kehilangan draf saat koneksi putus, dan frustrasi karena pesan error baru muncul setelah menekan Submit.
- **Tanpa Istilah (Kabur):**
  *"Rapihin form pendaftaran ini biar user nggak sering salah isi dan nggak kesel kalau gagal submit."*
- **Dengan Istilah Presisi:**
  *"Terapkan **Poka-Yoke / error prevention**: nonaktifkan opsi tidak valid sejak awal, gunakan **forgiving formats** & **input mask** untuk nomor telepon/rekening, jangan pernah mengganti **label** dengan **placeholder**, dan aktifkan **inline validation** begitu user berpindah field. Gunakan **microcopy** spesifik (**one verb per action**, **sentence case**, **front-loading**), tambahkan **autosave / no lost work** (**local-first**) untuk draf panjang, serta prinsip **Tesler's Law**—biar sistem yang merapikan format, bukan pengguna."*
- **Istilah Kunci:** `Poka-Yoke`, `forgiving formats`, `input mask`, `label vs placeholder`, `inline validation`, `microcopy`, `one verb per action`, `sentence case`, `front-loading`, `autosave / no lost work`, `local-first`, `Tesler's Law` ([12. UI/UX Design & Hukum UX](../12-ui-ux-design-dan-hukum-ux.md)).

---

## 6. Menata Ulang Navigasi & Information Architecture (IA) Saat Fitur Membesar
- **Situasi:** Menu sidebar menumpuk tanpa pengelompokan jelas, pengguna sering tersesat, dan filter pencarian hilang ketika tombol Back browser ditekan.
- **Tanpa Istilah (Kabur):**
  *"Menu aplikasi kita sudah kepenuhan, tolong tata ulang biar user gampang cari fitur."*
- **Dengan Istilah Presisi:**
  *"Evaluasi ulang **information architecture (IA)** mengikuti **Jakob's Law** (pola navigasi akrab) dan **Miller's Law** (kelompokkan menu menjadi grup kecil). Perkuat **wayfinding** dan **information scent** agar user tahu ke mana arah tiap klik sebelum mengkliknya. Utamakan **recognition over recall** (ikon berlabel jelas + **command palette `Cmd+K`** untuk power user), dan wajibkan **deep linking** supaya tab/filter tersimpan di URL dan **back behaviour** bekerja sesuai **mental model** pengguna."*
- **Istilah Kunci:** `information architecture (IA)`, `Jakob's Law`, `Miller's Law`, `wayfinding`, `information scent`, `recognition over recall`, `command palette`, `deep linking`, `back behaviour`, `mental model` ([12. UI/UX Design & Hukum UX](../12-ui-ux-design-dan-hukum-ux.md)).

---

## 7. Memperbaiki Hierarki Visual, Tipografi, & Scannability Halaman Konten
- **Situasi:** Halaman artikel, landing page, atau detail pesanan terasa penuh sesak karena judul, subjudul, dan tombol sama-sama mencolok, serta paragraf melebar ke seluruh monitor ultrawide.
- **Tanpa Istilah (Kabur):**
  *"Bikin tampilan halaman ini lebih lega, enak dibaca, dan nggak kelihatan datar."*
- **Dengan Istilah Presisi:**
  *"Bangun **visual hierarchy** memakai **type scale** dan **weight contrast**, batasi **content max-width** dan **measure** teks di **55–75 karakter**, terapkan **`text-wrap: balance`** agar bebas **widows/orphans**, serta **optical alignment** pada ikon di dalam tombol. Gunakan **whitespace** dan **Gestalt principles (proximity / common region)** sehingga **let the layout explain** tanpa teks instruksi berlebih. Periksa hasil akhirnya lewat **squint test** dan **F/Z-pattern**."*
- **Istilah Kunci:** `visual hierarchy`, `type scale`, `weight contrast`, `content max-width`, `measure`, `text-wrap balance`, `widows/orphans`, `optical alignment`, `whitespace`, `Gestalt principles`, `let the layout explain`, `squint test`, `F/Z-pattern` ([12. UI/UX Design & Hukum UX](../12-ui-ux-design-dan-hukum-ux.md)).

---

## 8. UX Mobile, Ergonomi Ibu Jari & Aksi Sentuh
- **Situasi:** Di ponsel, tombol utama terlalu kecil dan sulit dijangkau satu tangan, bagian bawah tertutup bar navigasi sistem, dan dialog tengah terasa sempit.
- **Tanpa Istilah (Kabur):**
  *"Sesuaikan tampilan ini untuk HP supaya nyaman dipakai satu tangan."*
- **Dengan Istilah Presisi:**
  *"Rancang ulang untuk ergonomi mobile: letakkan aksi utama di **thumb zone**, hormati **safe areas / notch**, pastikan ukuran **touch targets** minimal **44pt** (**Fitts's Law**), ubah modal sempit menjadi **bottom sheet / drawer**, dan sediakan **press feedback / scale on tap** serta **haptics** halus. Uji **text expansion** (30–40% lebih panjang untuk bahasa lain) dan pastikan tidak ada konten terpotong."*
- **Istilah Kunci:** `thumb zone`, `safe areas / notch`, `touch targets (44pt)`, `Fitts's Law`, `sheet / drawer`, `press feedback`, `haptics`, `text expansion` ([12. UI/UX Design & Hukum UX](../12-ui-ux-design-dan-hukum-ux.md)).

---

## 9. UX Aksi Berisiko, Latensi Backend, & Kepercayaan Pengguna
- **Situasi:** Aksi transfer dana/hapus workspace berisiko tinggi, sementara pada fitur lain server kadang lambat (*p99*) atau data baru muncul 1–2 detik setelah disimpan.
- **Tanpa Istilah (Kabur):**
  *"Buat UX-nya tetap enak dan bikin user tenang walau servernya agak lemot atau aksinya sensitif."*
- **Dengan Istilah Presisi:**
  *"Untuk aksi destruktif/finansial wajib pakai **pessimistic UI** dengan **feedback** jujur dan **escape hatch** bila user ingin membatalkan proses. Untuk halaman yang terkena **tail latency (p99)**, **cold start**, atau **eventual consistency**, tampilkan status sinkronisasi yang jelas (jangan tampilkan sukses palsu atau spinner tanpa ujung—perhatikan **response time limits**). Jaga **peak-end rule** pada layar konfirmasi akhir, dan catat **paper cuts** di **friction log** saat **dogfooding**."*
- **Istilah Kunci:** `pessimistic UI`, `feedback`, `escape hatch`, `tail latency (p99)`, `cold start`, `eventual consistency`, `response time limits`, `peak-end rule`, `paper cuts`, `friction log`, `dogfooding` ([12. UI/UX Design & Hukum UX](../12-ui-ux-design-dan-hukum-ux.md), [11. Frontend Engineering](../11-frontend-engineering.md)).
