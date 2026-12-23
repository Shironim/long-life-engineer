---
type: Learning Lesson
title: "24 — Capstone: merancang dan mengoperasikan URL shortener"
description: Pengguna membuat tautan pendek, misalnya https://s.example/m7Q2. Ketika orang lain membukanya, aplikasi mencari tujuan untuk kode m7Q2 lalu mengirim respons redirect. Versi pertama cukup dengan satu aplikasi dan satu dat
tags:
  - system-design
status: active
generated:
  by: process:okf-bootstrap
  at: 2026-12-23T23:53:00+07:00
---

# 24 — Capstone: merancang dan mengoperasikan URL shortener

Pengguna membuat tautan pendek, misalnya `https://s.example/m7Q2`. Ketika orang lain membukanya, aplikasi mencari tujuan untuk kode `m7Q2` lalu mengirim respons redirect. Versi pertama cukup dengan satu aplikasi dan satu database. Keduanya bisa satu mesin untuk latihan, atau terpisah sesuai kebutuhan operasional.

```mermaid
sequenceDiagram
    participant B as Browser
    participant A as Aplikasi
    participant D as Database
    B->>A: GET /m7Q2
    A->>D: Cari baris dengan short_code m7Q2
    D-->>A: URL tujuan
    A-->>B: 302 dengan header Location
    Note over B: Browser membuka URL tujuan
```

Jumlah pengguna terdaftar hanya memberi konteks. Sepuluh ribu pengguna yang membuka satu tautan dalam satu menit menghasilkan sekitar 167 request per detik selama menit tersebut. Sepuluh ribu akses yang tersebar sepanjang hari hanya sekitar 0,12 request per detik rata-rata. Distribusi trafik, kerja per request, dan target latensi menentukan kapan arsitektur perlu berubah.

## Latihan

1. **Telusuri request.** Gambar apa yang terjadi saat link dibuka pertama kali, dari DNS sampai respons redirect. Ulangi ketika koneksi dapat dipakai kembali dan cache sudah terisi.
2. **Ubah syarat freshness.** Tautan yang dicabut harus berhenti redirect dalam lima detik. Petakan lapisan yang bisa menyimpan respons lama dan jelaskan cara menguji batas lima detik saat invalidasi terlambat.
3. **Hitung ulang cache.** Pada 10.000 RPS, berapa hit ratio minimum agar query baca tidak melebihi 3.000 per detik jika satu miss memicu satu query? Ulangi jika tiap miss memicu dua query.
4. **Lakukan simulasi kegagalan di diagram.** Replica tertinggal 15 detik, lalu pengguna langsung membuka link yang baru dibuat. Tentukan respons yang diinginkan, ubah alur pembacaan, dan jelaskan biaya perubahan.
5. **Coba kasus write-heavy.** Rancang rate limiter per akun. Tentukan jendela atau laju token, burst yang boleh lewat, operasi atomik, dan perilaku ketika state pembatas tidak dapat diakses.

<details>
<summary>Pembahasan latihan hit ratio</summary>

Satu query per miss berarti maksimal 3.000 miss/detik atau 30% dari 10.000 request/detik, jadi hit ratio minimum 70%. Dengan dua query per miss, batasnya 1.500 miss/detik atau 15%, sehingga perlu minimal 85%. Hitung lagi bila database juga melayani endpoint lain atau replikasi memengaruhi kapasitasnya.

</details>

## Proyek akhir — review desain dan uji kegagalan

Rancang layanan dengan dua endpoint utama, `POST /api/v1/shorten` dan `GET /{short_code}`. Anggap kapasitas latihan 10.000 redirect/detik saat puncak dan write rata-rata 40/detik. Target latihan untuk redirect adalah p95 di bawah 150 ms dan keberhasilan 99,9% per 30 hari. Setelah link dicabut, redirect harus berhenti dalam lima detik. Pastikan kamu menjelaskan pengukuran lima detik dan apakah respons yang sudah berada di jaringan termasuk.

### Kerjakan dalam tiga tahap

1. **Baseline.** Gambar alur pembuatan serta redirect. Nyatakan skema, status, pemilik data, dan cara menghasilkan alias unik. Simulasikan dua request yang membuat alias sama dan satu retry setelah timeout. Tulis invariant yang harus bertahan, termasuk link yang sudah dicabut dan tidak boleh aktif kembali.
2. **Skala.** Gunakan model di [Kapasitas, Latensi, dan Saturasi](16-kapasitas-latensi-dan-saturasi.md). Hitung peak read, cache miss, kapasitas koneksi, ukuran penyimpanan, dan headroom. Sebutkan asumsi ukuran entri dan distribusi popularitas. Bandingkan lookup terindeks langsung, cache hasil redirect, dan cache mapping dengan status yang diperiksa terpisah. Pilih berdasarkan freshness, latensi, biaya, dan perilaku ketika sumber otoritatif gagal.
3. **Operasi.** Susun migrasi dan rollback. Simulasikan cache padam saat peak, link viral, replica lag, deploy dengan versi lama dan baru bersamaan, serta database leader gagal setelah write diakui. Untuk setiap skenario, catat gejala pengguna, invariant, metrik, ambang deteksi, serta tindakan operator. Tentukan RPO dan RTO yang masuk akal untuk skenario latihan dan cara mengujinya.

### Contoh mengubah keputusan

Trafik normal mencapai 10.000 redirect/detik dan cache hit 80%. Database menerima sekitar 2.000 lookup/detik ketika cache sehat. Misalkan load test latihan menunjukkan database hanya bisa mempertahankan target sampai 3.000 lookup/detik. Saat cache padam, meneruskan semua 10.000 lookup/detik melampaui batas terukur. Desain dapat menerapkan admission control, memilih kelompok trafik yang diprioritaskan, dan mengisi ulang cache bertahap. Nyatakan berapa banyak trafik yang masih bisa dilayani pada kondisi ini dan apakah dampaknya memenuhi SLO.

Ubah satu syarat. Tim produk mengizinkan redirect tetap berjalan saat analitik terlambat, tetapi link yang dicabut wajib segera dihentikan. Pindahkan pekerjaan analitik keluar dari jalur sinkron dengan kontrak durability yang disepakati. Untuk pencabutan, deadline lima detik perlu dipenuhi oleh seluruh cache dan jalur replica. Uji kasus ketika pembaca mulai dari state lama sebelum commit dan selesai setelah invalidasi. Target strict membutuhkan pembatasan waktu satu respons dapat dipakai, pemeriksaan state yang otoritatif, atau mekanisme versi yang benar-benar menolak lookup lama sesuai batas.

### Rubrik penilaian

| Aspek | Bukti jawaban yang siap direview |
| --- | --- |
| Kebutuhan dan invariant | Ada perilaku yang dapat diuji untuk create, retry, redirect, pencabutan, dan kegagalan |
| Teori dan keputusan | Pilihan dijelaskan dari aliran data, distribusi akses, konsistensi, dan kapasitas |
| Perhitungan | Satuan, asumsi, rata-rata, puncak, dan biaya salinan dapat dihitung ulang |
| Kegagalan dan pemulihan | Ada skenario yang konkret, dampak pengguna, mekanisme penahanan, serta cara mengukur restore |
| Migrasi lintas tim | Ada urutan rollout, titik rollback, pemilik keputusan, dan bukti kompatibilitas |

Kerjakan ulang jika sebuah keputusan hanya didukung oleh nama produk atau angka publik agregat. Minta reviewer mencoba membantah satu asumsi dengan mengubah trafik, kebutuhan freshness, atau kondisi kegagalan. Perbarui desain dan jelaskan mengapa perubahan itu diperlukan.
