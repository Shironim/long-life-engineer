---
type: Learning Lesson
title: 20 — Idempotensi, pengiriman pesan, dan konsistensi efek samping
description: Andaikan klien membuat link melalui POST. Server commit lalu koneksi putus sebelum respons terbaca. Dari sudut pandang klien, request bisa gagal sebelum commit atau berhasil tanpa respons. Retry aman membutuhkan identita
tags:
  - system-design
status: active
generated:
  by: process:okf-bootstrap
  at: 2026-12-23T23:53:00+07:00
---

# 20 — Idempotensi, pengiriman pesan, dan konsistensi efek samping

Andaikan klien membuat link melalui POST. Server commit lalu koneksi putus sebelum respons terbaca. Dari sudut pandang klien, request bisa gagal sebelum commit atau berhasil tanpa respons. Retry aman membutuhkan identitas operasi yang stabil.

## Satu percobaan bisnis, beberapa percobaan transport

Klien mengirim idempotency key yang sama saat mengulang operasi. Server mengikat key ke tenant, jenis operasi, dan payload yang sudah dinormalisasi. Simpan key dan hasil bisnis dalam batas transaksi yang sama bila state ada pada satu database. Constraint unik menangani persaingan dua request. Setelah commit, pengulangan payload yang sama dapat mengambil hasil yang tercatat. Key yang sama dengan payload berbeda perlu ditolak sesuai kontrak.

| Kejadian | Perilaku yang perlu diuji |
| --- | --- |
| Dua request tiba bersamaan | Satu perubahan bisnis terjadi dan keduanya memperoleh hasil konsisten atau salah satu diberi status sedang diproses |
| Server mati sebelum commit | Transaksi batal dan percobaan berikutnya dapat menyelesaikan operasi |
| Server mati setelah commit sebelum respons | Retry membaca hasil lama tanpa membuat link kedua |
| Key kedaluwarsa | Tetapkan jendela dukungan retry. Retry di luar batas dapat kehilangan jaminan deduplikasi |

## Dual write dan outbox

Server harus menyimpan link sekaligus menerbitkan event `LinkCreated`. Jika publish terjadi dulu, konsumen bisa menerima event untuk link yang gagal dibuat. Jika database commit dulu, server bisa mati sebelum publish. Outbox menulis perubahan dan record event dalam transaksi yang sama. Relay menerbitkan event setelah commit.

Relay dapat crash setelah broker menerima pesan tetapi sebelum outbox ditandai terkirim. Event bisa dikirim ulang. Consumer yang menyimpan hasil di database bisa mencatat event ID di inbox dengan constraint unik dan menjalankan perubahan dalam transaksi yang sama. Setelah commit ia baru ACK. Jika pesan diterima ulang, inbox menunjukkan efek sudah dilakukan. Ordering perlu keputusan tersendiri. Partisi berdasarkan entity ID dapat membantu dalam batas ordering broker, sementara worker paralel dan retry perlu ditelusuri kembali.

At-most-once dapat kehilangan pesan. At-least-once mengizinkan duplikasi dan bergantung pada asumsi ketersediaan serta retry. Exactly-once untuk satu batas transaksi atau mekanisme broker tidak otomatis melindungi perubahan pada email provider, payment gateway, atau database lain.

## Variasi: side effect di luar database

Untuk penyedia pembayaran, kirim identifier bisnis stabil sebagai kunci idempotensi jika kontraknya mendukung. Setelah timeout, pakai lookup status atau retry sesuai aturan penyedia. Jangan anggap hasilnya gagal hanya karena request putus. Untuk provider email tanpa deduplikasi atau status yang dapat ditanya, ada jendela ketika pengiriman sukses tapi pencatatan gagal. Produk perlu memutuskan apakah duplikasi atau kehilangan lebih dapat diterima dan menyediakan rekonsiliasi jika perlu.

## Latihan dengan pembahasan

1. Worker menambah counter, commit, lalu crash sebelum ACK. Pada retry, counter bertambah dua kali. Ubah transaksi agar deduplikasi event dan update counter berlaku bersama.
2. Ada 100.000 event yang menunggu dan kapasitas aman downstream 500/detik. Event baru terus masuk 450/detik. Berapa waktu menguras backlog? Sekitar 2.000 detik atau 33 menit 20 detik dengan laju stabil.
3. Buat tabel skenario crash untuk producer sebelum commit, relay setelah publish, dan consumer sebelum atau sesudah efek eksternal. Pada setiap baris, tulis apa yang durable dan apa yang harus dilakukan saat restart.

Prasyarat [Async Queue dan Worker](06-async-queue-worker.md) dan [Transaksi, ACID, dan Locking](03-transactions-acid-locks.md).
