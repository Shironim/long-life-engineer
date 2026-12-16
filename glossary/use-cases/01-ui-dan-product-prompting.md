# 01. Use Case: UI & Product Prompting

Skenario penggunaan kosakata UI Craft dan Hukum UX saat mengarahkan coding agent atau mereview desain antarmuka.

---

## 1. Memperbaiki UI Halaman Checkout
- **Situasi:** Halaman checkout terlihat berantakan, terasa kaku saat loading, dan tidak jelas saat ada error input.
- **Tanpa Istilah (Kabur):**
  *"Tolong rapikan halaman checkout ini biar kelihatan modern, gampang dipakai, dan tidak aneh waktu loading."*
- **Dengan Istilah Presisi:**
  *"Perbaiki halaman checkout ini: pakai **8pt spacing scale**, pastikan **concentric radii** antara card dan tombol di dalamnya, gunakan **tabular numerals** di ringkasan harga agar angkanya rata, lengkapi **complete state coverage** (**skeleton screen** saat memuat, **inline validation** di form kartu, dan **error recovery** yang jelas), serta ubah konfirmasi hapus item menjadi **undo over confirm** lewat **toast**."*
- **Istilah Kunci:** `8pt spacing scale`, `concentric radii`, `tabular numerals`, `complete state coverage`, `skeleton screen`, `inline validation`, `undo over confirm`, `toast`.

---

## 2. Mendesain Tabel Data Keuangan / Dashboard Admin
- **Situasi:** Tabel transaksi sulit dipindai karena angka tidak sejajar, header hilang saat scroll, dan teks panjang merusak layout.
- **Tanpa Istilah (Kabur):**
  *"Buat tabel transaksinya lebih rapi dan gampang dibaca kalau datanya banyak."*
- **Dengan Istilah Presisi:**
  *"Tingkatkan **information density** tabel ini: aktifkan **tabular numerals** di semua kolom nominal, buat header tabel **sticky**, terapkan **truncation / line clamp** pada kolom deskripsi panjang agar tidak memicu **layout shift**, dan tambahkan **empty state** dengan CTA jelas saat filter pencarian tidak menemukan hasil."*
- **Istilah Kunci:** `information density`, `tabular numerals`, `sticky elements`, `truncation / line clamp`, `layout shift (CLS)`, `empty state`.

---

## 3. Audit Dark Mode, Warna, & Aksesibilitas (a11y)
- **Situasi:** Mode gelap terlihat datar dan beberapa status error/sukses sulit dibaca pengguna.
- **Tanpa Istilah (Kabur):**
  *"Tolong cek dark mode-nya biar lebih bagus dan gampang dibaca semua orang."*
- **Dengan Istilah Presisi:**
  *"Audit mode gelap memakai **semantic colour tokens** berbasis **OKLCH**: terapkan **dark mode elevation** dengan permukaan lebih terang untuk modal/popover dan **hairline borders** daripada bayangan hitam. Pastikan **contrast ratio (WCAG AA)** minimal 4.5:1, **colour never the only signal** (sertai ikon pada status error/sukses), serta pastikan **focus rings** dan **focus trap** berfungsi di modal."*
- **Istilah Kunci:** `semantic colour tokens`, `OKLCH`, `dark mode elevation`, `hairline borders`, `contrast ratio (WCAG AA)`, `colour never the only signal`, `focus rings`, `focus trap`.
