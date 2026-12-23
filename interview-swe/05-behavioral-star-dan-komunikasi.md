---
type: Interview Guide
title: 05 — Behavioral Interview (STAR) & Komunikasi Teknis
description: Banyak kandidat kuat di coding dan arsitektur tetap gugur di tahap akhir (Hiring Manager / Culture Fit) karena terdengar defensif saat ditanya tentang kegagalan, tidak jelas menjelaskan peran pribadinya di dalam tim, ata
tags:
  - interview-swe
status: active
generated:
  by: process:okf-bootstrap
  at: 2026-12-23T23:53:00+07:00
---

# 05 — Behavioral Interview (STAR) & Komunikasi Teknis

Banyak kandidat kuat di coding dan arsitektur tetap gugur di tahap akhir (*Hiring Manager / Culture Fit*) karena terdengar defensif saat ditanya tentang kegagalan, tidak jelas menjelaskan peran pribadinya di dalam tim, atau gagal menerjemahkan keputusan teknis menjadi dampak bisnis. Sesi *Behavioral* menilai **bagaimana rasanya bekerja bersamamu setiap hari**.

---

## 1. Apa yang Sebenarnya Diukur di Sesi Behavioral?

| Dimensi | Pertanyaan yang Sebenarnya Ingin Dijawab Pewawancara |
| :--- | :--- |
| **Ownership & Akuntabilitas** | Apakah kamu menyalahkan orang lain saat terjadi bug, atau mengambil tanggung jawab dan membereskan akar masalahnya? |
| **Kolaborasi & Konflik Sehat** | Saat tidak setuju dengan rekan/PM, apakah kamu memaksakan ego atau berdiskusi berbasis data & *trade-offs*? |
| **Growth & Belajar dari Kesalahan** | Apakah kamu reflektif setelah insiden atau kegagalan, dan mengubah cara kerja agar tidak terulang? |
| **Pragmatisme & Prioritas** | Bisakah kamu membedakan kapan harus mengejar kesempurnaan kode vs kapan harus mengirim solusi sederhana tepat waktu? |

---

## 2. Metode STAR Versi Software Engineer

Gunakan kerangka **STAR** agar jawabanmu ringkas (2–3 menit, tidak bertele-tele) namun penuh bukti konkret:
- **S — Situation (15%):** Konteks singkat masalah/proyek & taruhannya (skala trafik, tenggat, atau dampak ke pengguna).
- **T — Task (10%):** Tanggung jawab spesifik **kamu** (gunakan kata *"Saya"*, bukan *"Kami"* untuk bagian yang memang kamu kerjakan).
- **A — Action (55%):** Langkah teknis & kolaboratif yang kamu ambil, **opsi alternatif yang kamu pertimbangkan**, dan **mengapa kamu memilih opsi tersebut**.
- **R — Result (20%):** Hasil terukur (angka latensi, penurunan error, waktu hemat, pelajaran bagi tim).

### Contoh Perbandingan Jawaban

- ❌ **Lemah (Terlalu Umum & Tanpa Bukti):** *"Dulu API kami lambat, lalu tim kami optimasi query dan pasang Redis sehingga sekarang sudah cepat dan user senang."*
- ✅ **Kuat (STAR Spesifik & Terukur):**
  - **S:** *"Pada proyek e-commerce kami, halaman riwayat pesanan mengalami lonjakan latensi hingga 2,4 detik saat jumlah baris menembus 5 juta, memicu timeout di jam promo."*
  - **T:** *"Saya ditugaskan menginvestigasi bottleneck dan memperbaikinya sebelum kampanye akhir bulan tanpa menambah biaya server baru."*
  - **A:** *"Saya mengecek rencana eksekusi query di database dan menemukan dua penyebab utama: tabel belum memiliki index yang sesuai dengan filter pengguna, dan paginasi `OFFSET` membaca ribuan baris lama sebelum membuangnya. Saya sempat mempertimbangkan langsung memasang cache Redis, tetapi data status pesanan terlalu sering berubah dan pengguna membuka halaman yang acak. Karena itu, saya memilih membenahi akar masalahnya di database lebih dulu—menambahkan index tanpa mengunci tabel saat jam aktif, lalu mengganti paginasi ke cursor pagination."*
  - **R:** *"Latensi p95 turun dari 2,4 detik menjadi 12 ms dengan biaya infrastruktur nol, dan kami menambahkan aturan wajib mengecek `EXPLAIN` di PR review untuk query baru."*

---

## 3. Bank 5 Cerita Wajib Disiapkan Sebelum Wawancara

Siapkan 5 cerita nyata dari proyek kerja, freelance, organisasi, atau proyek mandiri (masing-masing dalam format STAR 2–3 menit):
1. **Insiden / Bug Sulit yang Berhasil Dipecahkan:** Bagaimana kamu melokalisasi akar masalah dan apa pencegahan jangka panjangnya.
2. **Keputusan Teknis dengan *Trade-off* Sulit:** Misalnya memilih *monolith modular* vs *microservices*, atau memilih SQL vs NoSQL di bawah batasan waktu/biaya.
3. **Perbedaan Pendapat Teknis dengan Rekan / Atasan:** Bagaimana kamu mendengarkan argumen lawan, menguji dengan data/prototipe kecil, dan menjaga hubungan kerja tetap baik.
4. **Kegagalan atau Kesalahan yang Kamu Buat Sendiri:** Jujur mengakui kesalahan (misalnya migrasi bermasalah atau salah estimasi), tindakan pemulihan cepat, dan sistem pengaman yang kamu buat sesudahnya.
5. **Menangani Ketidakjelasan (*Ambiguity*) atau *Deadline* Ketat:** Bagaimana kamu memecah ruang lingkup bersama PM/klien agar inti produk tetap rilis aman tepat waktu.

---

## 4. Pertanyaan Cerdas untuk Diajukan Balik ke Interviewer

Di akhir sesi, kalimat *"Tidak ada pertanyaan"* sering dianggap kurang antusias. Pilih 2–3 pertanyaan yang menunjukkan *engineering mindset*:
- *"Seperti apa proses dari kode di-merge hingga sampai ke produksi di sini (automated test, code review, canary/rollback)?"*
- *"Tantangan keandalan atau skalabilitas terbesar apa yang sedang dihadapi tim ini dalam 6 bulan ke depan?"*
- *"Jika terjadi insiden produksi, bagaimana tim menangani post-mortem dan menyeimbangkan fitur baru dengan perbaikan utang teknis?"*
- *"Apa perbedaan yang paling membedakan engineer yang sukses di peran ini dalam 90 hari pertama?"*

---

## 5. Cek Pemahaman / Latihan

1. Pilih satu masalah teknis nyata yang pernah kamu selesaikan, lalu tuliskan dalam format **STAR** maksimal 150 kata dengan menyertakan **1 alternatif solusi yang tidak kamu pilih beserta alasannya**.
2. Mengapa menggunakan kata *"Kami"* di seluruh jawaban wawancara membuat *interviewer* sulit menilai kontribusimu?
3. Bagaimana cara menjawab pertanyaan *"Ceritakan kesalahan teknis terbesar yang pernah kamu buat"* tanpa terlihat ceroboh maupun defensif?
