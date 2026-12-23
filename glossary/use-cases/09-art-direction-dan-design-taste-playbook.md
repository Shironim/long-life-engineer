---
type: Playbook
title: "09. Use Case: Art Direction & Design Taste Playbook"
description: Skenario penggunaan kosakata Art Direction, Komposisi & Design Taste saat mengarahkan coding agent agar hasil UI terasa disengaja, berkarakter, dan setara kualitas editorial—bukan generic template look.
tags:
  - glossary
status: active
generated:
  by: process:okf-bootstrap
  at: 2026-12-23T23:53:00+07:00
---

# 09. Use Case: Art Direction & Design Taste Playbook

Skenario penggunaan kosakata [Art Direction, Komposisi & Design Taste](../18-art-direction-dan-design-taste.md) saat mengarahkan coding agent agar hasil UI terasa **disengaja, berkarakter, dan setara kualitas editorial**—bukan *generic template look*.

> **Catatan Batas:** Untuk ergonomi interaksi, hukum UX, aksesibilitas, dan state komponen, lihat [01. UI/UX Design & Product Prompting](01-ui-dan-product-prompting.md). Untuk implementasi CSS/runtime, lihat [08. Frontend Engineering Playbook](08-frontend-engineering-playbook.md).

---

## 1. Mengangkat Landing Page dari "AI Slop" Menjadi Editorial Premium
- **Situasi:** Halaman utama hasil generate terlihat klise: gradien ungu–biru neon, 3 kartu fitur simetris identik, semua teks berukuran tanggung, dan bayangan seragam.
- **Tanpa Istilah (Kabur):**
  *"Bikin landing page ini kelihatan lebih mahal, modern, estetik, dan jangan kayak template AI."*
- **Dengan Istilah Presisi:**
  *"Keluar dari **generic template look**: ganti simetri kaku menjadi **asymmetrical balance** pada hero (`62% / 38%` mendekati **golden ratio**), ciptakan **editorial contrast (scale drama)** antara headline besar dan label metadata kecil, serta terapkan **restraint** untuk menurunkan **visual noise** (hapus gradien dekoratif & border ganda). Gunakan **macro whitespace** antar-seksi dan **rhythm & pacing** (seksi lapang bergantian dengan blok padat), jaga satu **focal point** per viewport, dan sisipkan satu **visual signature** yang konsisten."*
- **Istilah Kunci:** `generic template look`, `asymmetrical balance`, `golden ratio`, `editorial contrast (scale drama)`, `restraint`, `visual noise`, `macro whitespace`, `rhythm & pacing`, `focal point`, `visual signature` ([18. Art Direction & Design Taste](../18-art-direction-dan-design-taste.md)).

---

## 2. Mengatur Suasana Warna & Kedalaman Tanpa Berisik
- **Situasi:** Aplikasi SaaS menggunakan terlalu banyak warna aksen cerah, foto ilustrasi terasa tabrakan warna, dan hierarki antara teks utama vs sekunder kurang jelas.
- **Tanpa Istilah (Kabur):**
  *"Tolong pilihkan warna yang lebih kalem, menyatu, dan elegan."*
- **Dengan Istilah Presisi:**
  *"Gunakan **color harmony** *monochromatic* dengan **cool color temperature** (slate/indigo) untuk kesan presisi teknis. Bangun hierarki utama dari **value vs hue** (beda terang–gelap, bukan beda rona warna), periksa **simultaneous contrast** ketika elemen netral diletakkan di atas permukaan berwarna, perkuat **figure–ground relationship** antara kanvas dan sheet konten, dan seragamkan seluruh gambar/ilustrasi dengan *treatment* **duotone**."*
- **Istilah Kunci:** `color harmony`, `color temperature`, `value vs hue`, `simultaneous contrast`, `figure–ground relationship`, `duotone` ([18. Art Direction & Design Taste](../18-art-direction-dan-design-taste.md)).

---

## 3. Memoles Tipografi Artikel & Komposisi Kolom
- **Situasi:** Halaman bacaan atau dokumentasi terasa melelahkan dan tidak rapi: tanda kutip tampak menjorok masuk, paragraf rata kanan-kiri penuh celah putih, dan angka di tabel bergoyang.
- **Tanpa Istilah (Kabur):**
  *"Bikin teks artikelnya lebih enak dibaca dan terlihat seperti majalah bagus."*
- **Dengan Istilah Presisi:**
  *"Gunakan **manuscript grid** untuk konten bacaan panjang dengan **baseline grid** `4px/8px`. Pilih **typographic voice** editorial dengan memadukan **display font** untuk judul dan **text font** ber-**x-height** tinggi untuk paragraf. Hindari *justify* agar bebas **rivers of white**—pakai rata kiri dengan **text rag** rapi, aktifkan **ligatures** dan **hanging punctuation** pada blockquote, serta gunakan **lining figures** pada tabel/metrik dan **oldstyle figures** bila ada angka di dalam narasi."*
- **Istilah Kunci:** `manuscript grid`, `baseline grid`, `typographic voice`, `display font vs text font`, `x-height`, `rivers of white`, `text rag`, `ligatures`, `hanging punctuation`, `lining vs oldstyle figures` ([18. Art Direction & Design Taste](../18-art-direction-dan-design-taste.md)).

---

## 4. Sentuhan Akhir (*Craft Audit* Sebelum Rilis)
- **Situasi:** Layout sudah benar secara fungsional, tetapi masih terasa "datar", kurang karakter, dan belum kohesif antar-komponen.
- **Tanpa Istilah (Kabur):**
  *"Tolong kasih finishing touch biar UI-nya kelihatan lebih niat dan profesional."*
- **Dengan Istilah Presisi:**
  *"Lakukan audit **ornament vs craft** dan **intentionality & visual coherence**: pastikan setiap dekorasi punya alasan fungsional (*signal-to-noise ratio*), selaraskan **modular/column grid** dan **micro vs macro whitespace**, tambahkan **visual tension** halus pada media utama bila perlu, lalu berikan **tactile polish** secukupnya (sorotan tepi `1px` tipis dan *press depth* halus pada tombol interaktif)."*
- **Istilah Kunci:** `ornament vs craft`, `intentionality & visual coherence`, `signal-to-noise ratio`, `modular/column grid`, `micro vs macro whitespace`, `visual tension`, `tactile polish` ([18. Art Direction & Design Taste](../18-art-direction-dan-design-taste.md)).
