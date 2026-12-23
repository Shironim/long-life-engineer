---
type: Learning Lesson
title: 17 — Model konsistensi, CAP, dan konsensus
description: Setelah pelajaran ini, kamu bisa menulis jaminan yang dapat diuji, menunjukkan riwayat operasi yang melanggarnya, dan menjelaskan mengapa sistem kadang menolak operasi saat jaringan terputus.
tags:
  - system-design
status: active
generated:
  by: process:okf-bootstrap
  at: 2026-12-23T23:53:00+07:00
---

# 17 — Model konsistensi, CAP, dan konsensus

Setelah pelajaran ini, kamu bisa menulis jaminan yang dapat diuji, menunjukkan riwayat operasi yang melanggarnya, dan menjelaskan mengapa sistem kadang menolak operasi saat jaringan terputus.

## Jaminan yang dilihat klien

| Model atau jaminan | Contoh perilaku |
| --- | --- |
| Linearizability | Jika write selesai sebelum read dimulai dan tidak ada write lain, read melihat nilai baru. Operasi yang bertumpang tindih boleh diurutkan dengan cara yang tetap sah. |
| Read-your-writes | Setelah membuat link, pengguna yang sama dapat melihat link itu pada pembacaan berikutnya. Pengguna lain masih mungkin melihat state lama. |
| Monotonic reads | Setelah klien membaca versi 7, pembacaan berikutnya tidak mundur ke versi 6 karena berpindah replica. |
| Eventual consistency | Jika pembaruan berhenti dan kondisi pengiriman serta resolusi konflik terpenuhi, replica akhirnya konvergen. Waktu maksimum untuk konvergen perlu kontrak tambahan. |

Isolation mengatur interaksi transaksi. Serializability menuntut hasil setara dengan suatu urutan transaksi serial. Strict serializability juga menghormati urutan waktu nyata antartansaksi. Huruf C pada ACID berbicara tentang pemeliharaan invariant data. Dalam pembahasan CAP, C merujuk pada atomic consistency atau linearizability.

## Buktikan trade-off dengan satu riwayat

A dan B mula-mula menyimpan nilai 0. Jaringan antar-node terputus. Klien menulis nilai 1 ke A dan menerima sukses. Klien lain kemudian membaca B.

1. B tidak memiliki informasi yang membedakan riwayat ketika write berhasil di A dari riwayat ketika write tidak pernah terjadi.
2. Jika B harus selalu memberikan hasil, ia dapat mengembalikan nilai yang salah untuk salah satu riwayat.
3. Sistem yang menjanjikan linearizability harus mencegah write tadi diakui dalam kondisi tersebut atau menghentikan pembacaan yang tidak dapat dipastikan hasilnya.

Availability CAP menuntut operasi terhadap node yang hidup dapat diselesaikan, sehingga menjawab error untuk semua request tidak memenuhi jaminannya. Angka SLO availability operasional dihitung dengan definisi keberhasilan layanan dan periode tertentu. Kemampuan menoleransi partisi berarti desain mendefinisikan perilakunya ketika pesan antar-node terhambat atau hilang.

**Variasi bisnis.** Untuk kursi terakhir, hanya pihak berwenang yang dapat mengonfirmasi booking. Untuk analitik klik, masing-masing region bisa mencatat event ber-ID unik dan menggabungkannya kemudian. Penggabungan membutuhkan aturan yang sesuai. Counter yang dihitung ulang dari event berbeda dengan satu register yang menimpa nilai terakhir berdasarkan jam mesin.

## Quorum dan konsensus

Pada tiga anggota voting, mayoritas adalah dua. Dua mayoritas dalam konfigurasi yang sama pasti beririsan. Jika partisi memisahkan 2 anggota dari 1, sisi dengan 2 anggota dapat melanjutkan sesuai protokol, sedangkan sisi dengan 1 anggota tidak bisa membentuk mayoritas. Jika ada lima anggota, dibutuhkan tiga. Keuntungan toleransi kegagalan datang dengan biaya komunikasi, penempatan, dan pemulihan.

Raft memakai term, pemilihan leader, dan aturan replikasi log. Leader mengirim entri log dan mengikuti aturan commit. Untuk entri dari term-nya saat ini, mayoritas yang menyimpan entri memungkinkan leader memajukan commit. Entri dari term lama punya aturan tambahan. Mayoritas saja belum memberi jaminan pada sembarang algoritma. Aturan pemilihan, pencocokan prefix log, dan pengelolaan term menjaga keamanan commit ketika leader berganti. Pembacaan linearizable juga perlu cara memastikan otoritas leader dan state yang sudah diaplikasikan.

Bedakan **safety** dan **liveness**. Safety mencegah dua keputusan yang bertentangan pada posisi log yang sama. Liveness berarti operasi berlanjut saat kondisi untuk kemajuan kembali terpenuhi. Sistem bisa aman selama partisi dengan menunda operasi.

## Latihan dengan pembahasan

- Klien membaca versi 9 lalu 8 dari replica lain, tanpa operasi write dari klien tersebut. Jaminan yang langsung dilanggar adalah monotonic reads. Riwayat ini saja belum menguji read-your-writes.
- Pada cluster lima anggota dengan partisi 3–2, berapa anggota yang dapat memilih leader baru selama hanya koneksi di dalam kelompok yang berfungsi? Kelompok tiga bisa membentuk mayoritas jika syarat protokol lainnya terpenuhi.
- Definisikan konsistensi terpisah untuk booking, pencarian jadwal, dan penghitung jumlah pengunjung. Tulis riwayat yang diizinkan dan satu riwayat yang harus ditolak untuk masing-masing.

Bacaan primer [Gilbert dan Lynch, Perspectives on the CAP Theorem](https://groups.csail.mit.edu/tds/papers/Gilbert/Brewer2.pdf) dan [Ongaro dan Ousterhout, Raft](https://www.usenix.org/conference/atc14/technical-sessions/presentation/ongaro).
