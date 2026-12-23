---
type: Learning Lesson
title: 16 — Estimasi kapasitas, latensi, dan saturasi
description: RPS biasanya dipakai untuk request API atau HTTP. QPS bisa berarti query database atau operasi per detik pada suatu layanan. Selalu sebutkan lapisannya. Satu request dapat memicu nol, satu, atau beberapa query.
tags:
  - system-design
status: active
generated:
  by: process:okf-bootstrap
  at: 2026-12-23T23:53:00+07:00
---

# 16 — Estimasi kapasitas, latensi, dan saturasi

**RPS** biasanya dipakai untuk request API atau HTTP. **QPS** bisa berarti query database atau operasi per detik pada suatu layanan. Selalu sebutkan lapisannya. Satu request dapat memicu nol, satu, atau beberapa query.

| Konversi | Nilai | Pembulatan cepat |
| --- | ---: | ---: |
| Detik per hari | 86.400 | 100.000 |
| Detik per 30 hari | 2.592.000 | 2,5 juta |
| Detik per 365 hari | 31.536.000 | 31,5 juta |
| 1 juta request/hari | 11,57 RPS | 10 RPS |
| 100 juta request/hari | 1.157,41 RPS | 1.000 RPS |
| 1 miliar request/hari | 11.574,07 RPS | 10.000 RPS |

Gunakan satuan desimal untuk contoh ini. 1 GB = 10⁹ byte, 1 TB = 10¹² byte, dan 1 byte = 8 bit. Karakter ASCII memakai satu byte di UTF-8. Karakter lain dapat memakai lebih banyak byte. Ukur payload dan entri aktual saat tersedia.

### Contoh A — URL shortener dengan hot set yang muat

Asumsi latihan mengikuti PDF: 100 juta link baru per bulan, rasio redirect terhadap pembuatan 100:1, faktor puncak redirect 2,5×, dan retensi lima tahun. Tambahkan dua asumsi yang diukur terpisah, yaitu ukuran per baris di database dan ukuran per entri cache.

| Metrik | Perhitungan | Implikasi |
| --- | --- | --- |
| Write rata-rata | 100 juta ÷ 2.592.000 ≈ 38,6 pembuatan/detik | Bulatkan menjadi 40 untuk diskusi. Ukur jumlah operasi database per pembuatan. |
| Read rata-rata dan puncak | 38,6 × 100 ≈ 3.858 redirect/detik. Puncak ≈ 9.645 redirect/detik. | Pembulatan 40 menghasilkan sekitar 4.000 rata-rata dan 10.000 saat puncak. Faktor puncak adalah asumsi trafik. |
| Storage lima tahun | 100 juta × 12 × 5 = 6 miliar baris. Dengan 500 byte per baris termasuk asumsi indeks, totalnya 3 TB. | Hitung salinan replica, backup, log, headroom, dan ruang sementara operasi secara terpisah. Kapasitas disk harus mempertimbangkan waktu restore dan karakteristik workload. |
| Bandwidth respons | 10.000 redirect/detik × 500 byte/respons = 5 MB/s ≈ 40 Mbps. | Ini estimasi payload pada puncak. Hitung ingress dan overhead protokol sesuai titik pengukuran. |
| RAM cache | 2 juta kode unik dalam hot set × 500 byte per entri = 1 GB sebelum overhead yang belum dimodelkan. | Ukur key, value, metadata dan overhead allocator. Sediakan headroom serta kapasitas untuk salinan jika cache direplikasi. |

Volume klik harian sekitar 333 juta pada skenario 30 hari. Klik berulang pada kode yang sama tetap memakai satu entri cache. Memilih 20% kunci terpopuler hanya membantu bila distribusi akses menunjukkan bahwa kelompok tersebut memberi hit ratio yang diinginkan. Ukur jumlah kunci unik dalam jendela TTL dan hit ratio pada ukuran cache yang direncanakan.

### Contoh B — Trafiknya sama, tetapi URL jarang dibuka ulang

Pada puncak 10.000 redirect/detik, dengan satu query per cache miss, hit ratio 80% menghasilkan sekitar 2.000 query baca/detik ke database. Jika pola pemakaian berubah dan hit ratio turun ke 10%, database harus menangani sekitar 9.000 query baca/detik. Saat cache padam, beban bisa mendekati 10.000 query baca/detik sebelum pembatasan. Ketiga angka ini belum termasuk write dan query lain.

Konsekuensinya, cache memberi manfaat jauh lebih kecil di skenario B. Bandingkan latensi lookup terindeks, pool, kapasitas replica untuk pembacaan yang boleh tertinggal, dan biaya RAM cache. Jalankan load test dengan data representatif, distribusi kunci realistis, dan target p95/p99 serta error rate. Uji cold cache, lonjakan, dan kegagalan dependensi. Angka nominal PostgreSQL atau Redis dari artikel bergantung pada workload, konfigurasi, hardware, dan target latensi.

## Modelkan antrean dan concurrency

Dalam sistem stabil, **Little’s Law** menyatakan rata-rata jumlah pekerjaan di dalam suatu batas sistem sama dengan throughput rata-rata dikali rata-rata waktu di dalam batas yang sama. Jika API memproses 400 request/detik dan setiap request tinggal rata-rata 0,125 detik, rata-rata ada 50 request yang sedang berjalan atau menunggu. Jangan memasangkan p99 dengan throughput rata-rata. Hasilnya juga bukan rekomendasi ukuran pool karena pool database hanya dipakai selama bagian tertentu dari request.

**Contoh A.** Jika 400 request/detik masing-masing memegang satu koneksi DB selama rata-rata 20 ms, kebutuhan rata-rata sekitar 8 koneksi. Pool 16 memberi ruang, tetapi ukuran akhir harus diuji pada distribusi waktu pegang transaksi dan jumlah instance.

**Contoh B.** Query atau lock contention memperpanjang waktu pegang menjadi 80 ms. Beban yang sama kini memerlukan rata-rata 32 koneksi aktif untuk mempertahankan throughput. Pool 16 akan membentuk antrean jika permintaan terus melebihi kemampuan lepas koneksi. Memperbesar pool bisa memperburuk contention. Ukur waktu tunggu pool, durasi transaksi, CPU, dan lock untuk menemukan pembatasnya.

Rata-rata yang sama bisa menyembunyikan distribusi yang berbeda. Jika seluruh request 50 ms, p99 juga 50 ms. Jika 98% request 20 ms dan 2% request 1.520 ms, rata-ratanya tetap 50 ms tetapi p99 menjadi 1.520 ms. Latensi ekor penting pada fan-out. Dengan 20 dependency call independen, masing-masing punya peluang 1% melampaui ambang latency, peluang setidaknya satu call melampaui ambang sekitar 18,2%. Di produksi ketergantungan antarpanggilan perlu diukur.

## Verifikasi sebelum menaikkan kapasitas

Jalankan pengujian naik bertahap dengan laju kedatangan terkontrol. Catat offered load, throughput yang selesai, latency percentile, antrean, timeout, dan error per tingkat beban. Gunakan traffic mix dan kardinalitas data yang masuk akal. Pada generator yang menunggu respons sebelum mengirim request berikutnya, sistem lambat bisa otomatis mendapat lebih sedikit trafik dan membuat hasil tampak lebih baik dari kondisi lonjakan tetap.

Ulangi dengan cache hangat, cache kosong, instance hilang, dan satu kunci atau tenant sangat populer. Tetapkan batas berdasarkan titik ketika target latensi atau error mulai dilanggar. Sediakan ruang untuk failover dan deploy. Jika menaikkan jumlah instance, pastikan total pool aplikasi dan worker tetap dalam anggaran downstream.

## Latihan dengan pembahasan

1. Tiga instance memiliki pool maksimum 30 koneksi. Satu deploy berjalan dengan tiga instance lama dan tiga baru. Berapa budget terburuk yang dibutuhkan? **180** koneksi sebelum worker dan koneksi operasional.
2. Beban 200 request/detik menghabiskan rata-rata 75 ms di API dan 12 ms memegang DB. Kira-kira **15 request berada di API** dan **2,4 koneksi DB terpakai** jika setiap request memegang sekali. Jelaskan mengapa keduanya bertambah berbeda ketika lock menahan koneksi.
