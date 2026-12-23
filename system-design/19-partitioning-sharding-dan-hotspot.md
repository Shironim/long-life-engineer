---
type: Learning Lesson
title: 19 — Partitioning, sharding, dan hotspot
description: Partitioning membagi data menjadi kelompok berdasarkan aturan tertentu. Partisi dapat berada dalam satu database. Sharding mendistribusikan kelompok tersebut ke beberapa mesin atau database dengan routing tersendiri. Set
tags:
  - system-design
status: active
generated:
  by: process:okf-bootstrap
  at: 2026-12-23T23:53:00+07:00
---

# 19 — Partitioning, sharding, dan hotspot

Partitioning membagi data menjadi kelompok berdasarkan aturan tertentu. Partisi dapat berada dalam satu database. Sharding mendistribusikan kelompok tersebut ke beberapa mesin atau database dengan routing tersendiri. Setiap shard dapat direplikasi. Jadi pembagian data dan jumlah salinannya perlu dihitung secara terpisah.

## Pilih shard key dari pola akses

| Pembagian | Manfaat | Biaya utama |
| --- | --- | --- |
| Range ID atau waktu | Query rentang bisa diarahkan ke kelompok yang relevan | ID naik atau trafik pada interval terbaru bisa menumpuk di satu partisi |
| Hash dari kode link | Lookup exact-match dapat dirutekan ke satu shard dan banyak kode tersebar | Query rentang dan daftar berdasarkan pemilik dapat memerlukan indeks atau agregasi tambahan |
| Tenant | Operasi milik satu tenant bisa tinggal bersama | Tenant besar dapat melampaui kemampuan satu shard dan tenant kecil dapat menciptakan distribusi timpang |

Sebelum memilih key, daftar query beserta jumlah data yang disentuh dan invariant yang perlu dijaga. Menjaga keunikan `short_code` sederhana jika tiap nilai selalu merutekan ke shard yang sama. Jika link disimpan berdasarkan pemilik, alias unik global memerlukan cara koordinasi atau lookup terpisah.

## Dua jenis hotspot pada kasus yang sama

Empat shard idealnya masing-masing menerima 25% lookup bila akses ke kode tersebar merata. Sekarang satu kode viral mengambil 70% trafik dan sisa 30% tersebar rata. Shard yang memegang kode viral menerima sekitar 77,5% trafik. Menambah shard menyebar trafik ekor, sementara satu kode itu tetap tinggal di satu shard. Untuk lookup publik yang bisa disalin, cache edge atau request coalescing dapat meredam hotspot sumber. Untuk satu penghitung klik yang terus ditulis, pembagian counter atau agregasi event bisa mendistribusikan penulisan jika semantik total mengizinkan.

Variasi lain adalah banyak kode masuk ke shard yang sama karena pemilihan range. Hash atau pemecahan range dapat membantu bila tiap kode relatif independen. Pantau p95/p99 dan throughput per shard, kardinalitas, serta distribusi kunci. Rata-rata seluruh cluster menyembunyikan shard yang jenuh.

## Pindahkan data dengan checkpoint dan batas kepemilikan

1. Siapkan tabel routing dan kepemilikan untuk range atau bucket yang akan dipindah.
2. Backfill snapshot ke tujuan. Catat titik awal perubahan dan lanjutkan penerapan update sejak snapshot, termasuk delete. Gunakan checkpoint, pengurutan atau pemeriksaan versi sesuai model yang digunakan.
3. Cocokkan hitungan dan isi sampel pada posisi data yang sebanding. Ukur lag dan pastikan perubahan tertinggal sudah berada di bawah ambang cutover.
4. Alihkan pemilik write dengan fencing atau jendela penghentian write yang dirancang. Ganti routing read dan write dengan prosedur yang memperhitungkan klien memakai mapping lama.
5. Selama masa verifikasi, bandingkan error rate, latency, hasil baca, dan write yang sudah diakui. Rencana kembali memerlukan cara menyalin perubahan yang sudah masuk ke pemilik baru.

Pemindahan langsung dengan `hash(key) % jumlah_shard` membuat banyak key berganti tujuan ketika jumlah shard berubah. Pemetaan lewat bucket virtual membantu memindahkan sebagian bucket pada satu waktu dan memberi kontrol atas penempatan, dengan biaya metadata routing.

## Latihan dengan pembahasan

- Ukuran data 3 TB terbagi rata pada enam shard dan setiap shard punya tiga salinan total. Berapa data per salinan dan seluruh cluster? Sekitar 0,5 TB dan total 9 TB sebelum backup serta overhead yang belum dihitung.
- Query daftar link per pemilik sekarang menyentuh semua shard karena routing memakai hash kode. Bandingkan fan-out query dengan tabel lookup berdasarkan pemilik. Tabel tambahan memberi jalur terarah, dengan konsekuensi konsistensi dan biaya update.
- Selama backfill, link dihapus setelah snapshot dibuat. Jika stream perubahan melewatkan delete, link muncul kembali setelah cutover. Tentukan tes migrasi yang membuat urutan itu dan membuktikan hasilnya tetap terhapus.
