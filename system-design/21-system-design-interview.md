---
type: Learning Lesson
title: 21 — Menjawab pertanyaan interview
description: Gunakan empat langkah sebagai pembagian waktu yang fleksibel.
tags:
  - system-design
status: active
generated:
  by: process:okf-bootstrap
  at: 2026-12-23T23:53:00+07:00
---

# 21 — Menjawab pertanyaan interview

| Pola soal | Pertanyaan yang harus dijawab | Mekanisme yang bisa dibahas |
| --- | --- | --- |
| URL shortener atau Pastebin | Bagaimana kode unik dibuat dan lookup tetap cepat saat baca dominan? | Constraint unik, retry saat tabrakan, cache-aside, replica bila sesuai. Base62 adalah format kode. Keunikan bergantung pada cara menghasilkan nilainya. |
| Rate limiter, pengumpul log, crawler | Bagaimana membatasi lonjakan atau mengelola arus tulis? | Token bucket atomik untuk limit, batching dan antrean untuk log, scheduler dan batas per host untuk crawler. |
| Feed dengan akun populer | Apa yang terjadi saat satu post harus tampil pada jutaan feed? | Fan-out saat tulis untuk akun biasa, gabung saat baca untuk akun besar, cursor pagination. |
| Chat atau lokasi pengemudi | Bagaimana update dikirim dan klien pulih setelah reconnect? | Koneksi persisten, cursor lanjutan dan deduplikasi untuk chat, indeks geospasial dan expiry untuk lokasi. |
| Tiket atau pembayaran | Bagaimana dua permintaan bersamaan memperebutkan resource yang sama? | Constraint, transaksi atau update bersyarat, idempotensi, dan rekonsiliasi hasil yang sempat tidak pasti. |

Gunakan empat langkah sebagai pembagian waktu yang fleksibel.

1. **Klarifikasi kebutuhan (3–5 menit).** Apakah link boleh diedit, kedaluwarsa, atau memakai alias? Perlu analitik presisi atau perkiraan? Tentukan target p95 redirect dan semantik setelah link dihapus.
2. **Estimasi beban (2–3 menit).** Dengan 10 juta pengguna aktif harian × 5 request, rata-rata sekitar 579 RPS. Jika puncaknya 3×, sekitar 1.736 RPS. Belah per endpoint dan per jenis operasi database.
3. **Gambar baseline (10–15 menit).** `POST /api/v1/shorten` menerima tujuan dan membalas `201 Created` setelah commit. `GET /{short_code}` membalas `302` atau `404` untuk kode yang tidak tersedia. Tabel `links` bisa berisi `short_code` (primary key), `target_url`, `created_at`, dan `expires_at` yang opsional. Validasi skema URL yang diizinkan. Gunakan constraint unik untuk benturan kode dan pertimbangkan idempotency key jika retry pembuatan harus mengembalikan hasil yang sama.
4. **Bedah bottleneck dan kegagalan (15–20 menit).** Mulai dari alur satu request. Uji variasi baca berulang, cache padam, replica tertinggal, atau data makin besar. Untuk setiap perubahan, sebutkan metrik pemicu dan konsekuensinya.

Lanjut ke [API Design REST](10-api-design-rest.md), [Kerangka System Design](14-system-design-framework.md), dan [Playbook Interview](../interview-swe/03-system-design-interview-playbook.md).

## Bandingkan dua jawaban untuk satu kebutuhan yang berubah

**Versi A, tautan permanen.** Simpan mapping dengan unique constraint. Gunakan lookup terindeks. Jika profil beban menunjukkan repeated reads, cache yang mengizinkan TTL panjang dapat mengurangi beban DB. Ukur hit ratio, ketahanan terhadap cache kosong, dan latensi. Jika respons harus mengekspos penghapusan atau laporan penyalahgunaan, klarifikasi apakah tautan memang permanen dari sisi operasional.

**Versi B, tautan dapat dicabut dalam lima detik.** Tambahkan state pencabutan, definisikan titik mulai perhitungan lima detik, dan petakan cache di browser, edge, aplikasi, serta replica. Uji invalidasi terlambat, request yang sudah berjalan, dan lag replica. Jika pembacaan status perlu otoritatif, jelaskan kenaikan beban, deadline, dan respons selama sumber tidak dapat dijangkau.

Dalam review arsitektur, bawa jawaban lebih jauh dengan kapasitas normal dan saat kehilangan satu instance, rencana migrasi, rollback setelah versi baru menerima write, serta tim yang merespons alert.

## Latihan review

1. Jalankan sesi 45 menit dan minta rekan mengubah satu kebutuhan setelah diagram pertama selesai. Gunakan waktu tersisa untuk memperbarui jaminan, angka, dan rencana pengujian.
2. Nilai jawaban sendiri per aspek dengan skor 0–2. Beri 0 jika absen, 1 jika disebutkan, dan 2 jika disertai alasan serta cara membuktikannya. Nilai kebutuhan dan invariant, model beban, jalur data, skenario gagal, dan rollout. Perbaiki aspek dengan skor terendah sebelum mengulang.
3. Latih kenaikan kasus dari URL shortener ke booking. Jelaskan mengapa cache redirect dapat memakai data yang agak tertinggal pada versi A, sementara konfirmasi kursi terakhir membutuhkan keputusan atomik pada data otoritatif.
