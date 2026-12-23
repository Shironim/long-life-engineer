---
type: Learning Lesson
title: 23 — Reliabilitas dan keputusan arsitektur
description: Untuk menilai desain lintas tim, ubah kebutuhan pengguna menjadi kontrak terukur. Tentukan invariant, target layanan, siapa memiliki sumber data, cara mengenali degradasi, dan cara memulihkan sistem. Tuliskan kapan keput
tags:
  - system-design
status: active
generated:
  by: process:okf-bootstrap
  at: 2026-12-23T23:53:00+07:00
---

# 23 — Reliabilitas dan keputusan arsitektur

Untuk menilai desain lintas tim, ubah kebutuhan pengguna menjadi kontrak terukur. Tentukan invariant, target layanan, siapa memiliki sumber data, cara mengenali degradasi, dan cara memulihkan sistem. Tuliskan kapan keputusan perlu ditinjau ulang.

## Dari kebutuhan ke SLI, SLO, dan error budget

SLI mengukur aspek layanan, misalnya proporsi redirect yang valid dan selesai dalam 150 ms. Tetapkan titik ukur dan klasifikasi respons. Kode yang memang hilang menghasilkan 404 yang sah. Kode yang masih aktif tetapi menghasilkan 404 karena replica lag melanggar ekspektasi produk. Sistem observability perlu membedakan keduanya dengan bukti yang tersedia.

SLO adalah target pada jendela waktu. Dengan target 99,9% untuk 10 juta request eligible per 30 hari, error budget adalah 10.000 request yang tidak memenuhi kriteria. Seribu kegagalan menghabiskan 10% budget. Persentase request dan durasi downtime mengukur hal berbeda. Per menit, hitung burn rate sebagai error ratio aktual dibagi error ratio yang diizinkan untuk menilai seberapa cepat budget terkikis.

## Deadline dan kegagalan parsial

Dengan deadline end-to-end 250 ms, gateway, aplikasi, dan dependensi berbagi waktu yang sama. Jika 80 ms sudah habis sebelum handler, handler hanya memiliki 170 ms termasuk waktu respons. Propagasikan sisa deadline, batasi concurrency, dan hindari retry yang tidak mungkin selesai sebelum deadline.

Jika tiga lapisan masing-masing membuat hingga tiga percobaan total, satu request awal bisa menghasilkan sampai 27 panggilan ke lapisan terdalam pada jalur retry terburuk. Tentukan lapisan yang memiliki retry, gunakan backoff dengan jitter, dan tetapkan anggaran retry. Periksa efek samping sebelum mengulang. Circuit breaker membatasi panggilan ke dependensi yang gagal. Bulkhead membatasi penyebaran kegagalan antar-workload, misalnya memisahkan pool redirect dan analitik.

**Variasi pada URL shortener.** Ketika analitik lambat, tetap layani redirect bila kontrak event mengizinkan buffering terbatas atau sampling. Ketika status pencabutan tidak bisa diverifikasi, keputusan tergantung kebutuhan produk. Untuk link yang wajib segera diblokir, kegagalan tertutup dapat menjaga invariant dengan biaya availability. Jelaskan dampak ke pengguna dan jalur pemulihan.

## Review perubahan dengan bukti dan jalan kembali

Gunakan catatan keputusan ringkas yang berisi kebutuhan, baseline, opsi, biaya, asumsi, pemilik, indikator tinjau ulang, serta cara rollout dan rollback. Untuk penambahan cache, ukur hit ratio dan sisa kapasitas DB. Untuk replica, ukur lag dan waktu failover. Untuk shard, ukur distribusi beban, biaya migrasi, dan kemampuan restore. Pertimbangkan pekerjaan operator seperti on-call, upgrade, pengujian pemulihan, dan penanganan saat data baru sudah masuk setelah cutover.

Contoh keputusan yang dapat diverifikasi:

| Pertanyaan review | Bukti yang perlu dikumpulkan |
| --- | --- |
| Apakah jalur redirect memenuhi target? | Persentase redirect valid di bawah ambang latency, pada trafik representatif dan selama deploy |
| Apakah cache bisa rusak tanpa menjatuhkan DB? | Load test memutus cache dan mengamati antrean pool, shedding, error, serta waktu pemulihan |
| Apakah rollback aman setelah skema berubah? | Simulasi versi lama dan baru membaca data yang ditulis selama rollout |
| Apakah data dapat dipulihkan? | Hasil uji restore, verifikasi invariant, RPO dan RTO yang terukur |

## Latihan dengan pembahasan

1. Selama lima menit, 2% dari 100.000 request eligible gagal dengan target 99,9%. Burn rate adalah 20× dan 2.000 request gagal. Hitung kontribusinya pada error budget bulanan dari contoh di atas, yaitu 20%.
2. Susun rencana rollout cache-aside dengan satu kelompok canary. Tetapkan baseline hit ratio, p99, QPS database, freshness, dan kondisi rollback. Jalankan variasi cache hangat, cache kosong, serta cache tidak dapat diakses.
3. Tulis desain satu halaman untuk pimpinan produk dan tim on-call. Nyatakan efek ke pengguna, keputusan yang dibutuhkan, siapa mengoperasikan perubahan, dan kapan indikatornya ditinjau kembali.

Lanjut ke [Observability dan Failure](09-observability-failure.md), [Release Safety dan Migrasi](13-release-safety-migrations.md), serta [Capstone URL Shortener](24-capstone-url-shortener.md).
