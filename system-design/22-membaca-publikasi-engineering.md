---
type: Learning Lesson
title: 22 — Membaca angka engineering dari dunia nyata
description: Setiap baris berikut mengacu pada snapshot publikasi. Saat membandingkan dua laporan, periksa periode, batas sistem, total mesin aktif, operasi yang dihitung, latensi, dan headroom.
tags:
  - system-design
status: active
generated:
  by: process:okf-bootstrap
  at: 2026-12-23T23:53:00+07:00
---

# 22 — Membaca angka engineering dari dunia nyata

Setiap baris berikut mengacu pada snapshot publikasi. Saat membandingkan dua laporan, periksa periode, batas sistem, total mesin aktif, operasi yang dihitung, latensi, dan headroom.

| Publikasi | Angka atau perubahan yang dilaporkan | Cara membacanya |
| --- | --- | --- |
| [Stack Overflow, arsitektur 2016](https://nickcraver.com/blog/2016/02/17/stack-overflow-the-architecture-2016-edition/) | Dalam satu hari tercatat sekitar 209 juta HTTP request ke load balancer, 66 juta page load, dan 505 juta query SQL dari request HTTP. Ada sembilan web server utama. | 209 juta request/hari sekitar 2.424 RPS rata-rata pada hari itu. Jumlah HTTP request, page load, dan query SQL mengukur pekerjaan berbeda. |
| [Figma, scaling Postgres 2024](https://www.figma.com/blog/how-figmas-databases-team-lived-to-tell-the-scale/) | Dari satu Postgres pada 2020, Figma menambahkan cache, read replica, dan pemisahan kelompok tabel ke beberapa database sebelum horizontal sharding. | Mengisolasi kelompok tabel memberi ruang bertumbuh. Membagi baris dari tabel yang sama ke beberapa shard menambah kebutuhan routing dan migrasi. |
| [Discord, penyimpanan pesan 2023](https://discord.com/blog/how-discord-stores-trillions-of-messages) | Discord melaporkan 177 node Cassandra pada awal 2022 dan kemudian 72 node ScyllaDB untuk penyimpanan pesan. | Baca perubahan distribusi partisi, penanganan hot partition, coalescing, dan hasil tail latency bersama perubahan jumlah node. |
| [WhatsApp, satu juta sesi TCP](https://blog.whatsapp.com/on-e-millio-n) | WhatsApp melaporkan 1.016.313 sesi TCP established pada satu mesin FreeBSD dengan Erlang. | Kapasitas koneksi bersamaan mengukur state yang ditahan. Throughput pesan membutuhkan pengukuran terpisah. |
| [Netflix, EVCache global](https://netflixtechblog.com/caching-for-a-global-netflix-7bcc457012f1) | Netflix melaporkan lebih dari 30 juta request/detik pada puncak deployment EVCache produksi, tersebar di puluhan ribu instance memcached. | Angka agregat lapisan cache berguna untuk memahami distribusi dan replikasi. Untuk perencanaan satu node, cari ukuran objek, pola akses, dan latensi. |
| [Cloudflare, trafik HTTP](https://blog.cloudflare.com/agentic-web/) | Cloudflare melaporkan rata-rata 63 juta HTTP request/detik pada akhir 2024. | Ini agregat jaringan global. Kapasitas satu lokasi bergantung pada campuran trafik, hardware, dan pekerjaan di edge. |

Untuk menemukan laporan lain, telusuri [Discord Engineering](https://discord.com/category/engineering), [Figma Engineering](https://www.figma.com/blog/engineering/), [Cloudflare Blog](https://blog.cloudflare.com/), [High Scalability](https://highscalability.com/), dan [The Pragmatic Engineer](https://blog.pragmaticengineer.com/). Jika sebuah ringkasan mengutip angka, cari laporan tim yang mengukurnya.

## Bedah angka sebelum menjadikannya dasar desain

Pada snapshot Stack Overflow, sekitar 505 juta query SQL dari sekitar 209 juta request HTTP menghasilkan rasio agregat sekitar 2,4 query per request HTTP. Penyebutnya adalah seluruh HTTP request yang dilaporkan. Untuk estimasi endpoint checkout, cari fan-out query per endpoint, distribusi, dan proporsi request yang selesai dari cache. Angka agregat saja tidak memberi ketiganya. [Publikasi arsitektur Stack Overflow](https://nickcraver.com/blog/2016/02/17/stack-overflow-the-architecture-2016-edition/).

Pada migrasi Discord, node ScyllaDB memiliki 9 TB disk per node dibanding rata-rata 4 TB pada node Cassandra. Publikasi juga melaporkan p99 pengambilan pesan historis 40–125 ms pada Cassandra dan sekitar 15 ms pada ScyllaDB. Jumlah node dan latency berubah bersama storage per node serta desain layanan. Untuk membandingkan teknologi pada sistem sendiri, replikasi workload, kesetaraan kapasitas, tujuan latency, dan biaya operasi perlu dinyatakan. [Publikasi penyimpanan pesan Discord](https://discord.com/blog/how-discord-stores-trillions-of-messages).

## Latihan membaca sumber

Pilih dua publikasi. Catat unit pengukuran, cakupan (per node, cluster, atau global), periode, jenis operasi, dan baseline. Beri label “tidak dilaporkan” jika kolom kosong. Buat satu hipotesis yang bisa dipakai tim. Contoh: daripada memakai angka puncak industri sebagai batas hardware, perkirakan kapasitas saat ini dari load test dan uji apakah manfaat coalescing muncul pada distribusi baca aktual.
