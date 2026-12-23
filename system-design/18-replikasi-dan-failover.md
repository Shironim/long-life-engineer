---
type: Learning Lesson
title: 18 — Replikasi, replication lag, dan failover
description: "Replikasi menyimpan salinan data. Dalam model leader–follower, penulisan masuk ke leader. Replica dapat melayani pembacaan atau menjadi kandidat failover, tergantung konfigurasi. Replikasi asinkron berarti pengguna bisa "
tags:
  - system-design
status: active
generated:
  by: process:okf-bootstrap
  at: 2026-12-23T23:53:00+07:00
---

# 18 — Replikasi, replication lag, dan failover

**Replikasi** menyimpan salinan data. Dalam model leader–follower, penulisan masuk ke leader. Replica dapat melayani pembacaan atau menjadi kandidat failover, tergantung konfigurasi. Replikasi asinkron berarti pengguna bisa membuat link dan langsung menerima `404` jika GET berikutnya dibaca dari replica yang tertinggal. Arahkan pembacaan yang memerlukan *read-your-writes* ke leader atau tunggu replica mencapai posisi yang dibutuhkan. Replikasi sinkron punya biaya latensi dan bisa memengaruhi penerimaan write saat replica bermasalah.

Saat membahas failover, nyatakan target **RPO** (berapa banyak data yang boleh hilang) dan **RTO** (berapa lama pemulihan boleh berlangsung). Uji dampak lag, kehilangan leader, dan proses restore. Replica juga bisa menyalin penghapusan yang salah, sehingga backup punya fungsi pemulihan tersendiri.

## Urutkan tulis, ACK, dan apply

Pada replikasi berbasis log, leader menerima perubahan dan menyusun urutannya. Replica memperoleh log, menyimpannya sesuai konfigurasi, lalu menerapkannya ke state yang bisa dibaca. **Received**, **durably flushed**, dan **applied** adalah tahapan berbeda. Saat menilai sebuah janji durabilitas, sebutkan kondisi ACK yang ditunggu. Saat menilai freshness, tanyakan apakah pembaca sudah melihat posisi log terkait.

| Waktu | Leader | Replica | Dampak |
| --- | --- | --- | --- |
| t0 | Menyimpan link m7Q2 dan memberi ACK | Belum menerima log | Pengguna mengira link sudah dapat dibuka |
| t1 | Masih memiliki link | Lookup replica menghasilkan miss | Pengguna bisa melihat 404 sementara |
| t2 | Mati | Replica dipromosikan sebelum link tersalin | Link yang sudah diakui dapat hilang dalam failover |

Solusi untuk t1 dan t2 berbeda. Membaca dari leader setelah write mengatasi t1 selama leader dapat dijangkau. Menunggu ACK dari replica yang memenuhi syarat durabilitas dapat menekan risiko t2, tetapi failover harus memilih kandidat yang sesuai dan mencegah eks-leader menerima write. Untuk kebutuhan global, tambahan RTT antarlokasi ikut masuk ke jalur tulis.

## Timeout, split brain, dan fencing

Koordinator yang kehilangan heartbeat tidak bisa menyimpulkan mesin mati. Jaringan yang memisahkan leader lama dari koordinator bisa membuat leader lama masih terlihat sehat bagi sebagian klien. Fencing memastikan pihak lama kehilangan wewenang, misalnya resource menerima hanya epoch yang berlaku dan menolak epoch sebelumnya. Fencing harus ditegakkan di resource yang menerima efek. Mengubah DNS saja tidak menghentikan klien yang menyimpan koneksi lama.

Failover juga memerlukan kapasitas cadangan, routing ulang, validasi integritas, dan rencana memasukkan kembali node lama. Uji langkah tersebut dengan koneksi yang masih aktif. Restore backup di lingkungan terisolasi dan ukur waktu pemulihan. Bedakan waktu memilih leader, waktu trafik kembali, serta waktu menuju layanan normal.

## Latihan dengan pembahasan

1. Replica sudah menerima log hingga posisi 800, tetapi baru menerapkan hingga 780. Write pengguna ada pada posisi 790. Arahkan read ke leader atau tunggu replica mencapai posisi apply yang dibutuhkan dengan deadline.
2. Leader mengakui 40 write/detik, replica tertinggal lima detik. Sekitar 200 write dapat berada dalam jendela lag bila laju stabil, tetapi ukur posisi log dan status durabilitas untuk menentukan kehilangan sebenarnya.
3. Tulis runbook failover yang menjelaskan siapa memutuskan, bagaimana fencing berjalan, bagaimana rollback dilakukan, dan metrik mana yang menyatakan pemulihan. Lanjut ke [Model Konsistensi, CAP, dan Konsensus](17-konsistensi-cap-dan-konsensus.md).
