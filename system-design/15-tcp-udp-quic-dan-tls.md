---
type: Learning Lesson
title: 15 — Jaringan, TCP, UDP, HTTP, dan TLS
description: DNS membantu browser menemukan alamat untuk nama domain. IP membawa paket ke alamat tujuan, dan port membantu sistem operasi menyerahkan trafik ke layanan yang sesuai. TCP dan UDP adalah protokol transport. HTTP mendefin
tags:
  - system-design
status: active
generated:
  by: process:okf-bootstrap
  at: 2026-12-23T23:53:00+07:00
---

# 15 — Jaringan, TCP, UDP, HTTP, dan TLS

**DNS** membantu browser menemukan alamat untuk nama domain. **IP** membawa paket ke alamat tujuan, dan **port** membantu sistem operasi menyerahkan trafik ke layanan yang sesuai. **TCP** dan **UDP** adalah protokol transport. **HTTP** mendefinisikan cara browser menyampaikan permintaan dan membaca respons.

| Konsep | Cara kerja | Kapan relevan |
| --- | --- | --- |
| TCP | Membuka koneksi dengan SYN, SYN-ACK, ACK. Nomor urut, ACK, dan retransmisi menyediakan aliran byte terurut. Aplikasi tetap bisa menerima error saat koneksi gagal. | HTTP/1.1, HTTP/2, dan banyak koneksi database. Byte yang hilang dapat menahan byte berikutnya sampai pemulihan. |
| UDP | Mengirim datagram. UDP sendiri tidak menyediakan retransmisi, pengurutan, atau jaminan pengantaran. Aplikasi atau protokol di atasnya dapat menambah mekanisme yang dibutuhkan. | DNS sering memakai UDP. Media real-time dapat membuang data yang sudah terlambat. QUIC memakai UDP dan menyediakan stream andal serta kontrol kemacetan. |
| HTTP | Request membawa metode, alamat resource, header, dan kadang body. Respons membawa status, header, dan kadang body. Identitas antar-request bisa dipertahankan aplikasi melalui cookie atau token. | `GET /m7Q2` meminta tautan. Status `302` dan header `Location` memberi tahu browser tujuan berikutnya. |
| TLS | Browser memverifikasi sertifikat dan nama host. Pada handshake TLS 1.3 biasa, key agreement menghasilkan rahasia untuk menurunkan kunci trafik, lalu enkripsi simetris terautentikasi melindungi data. | HTTPS melindungi data dalam perjalanan sampai titik terminasi TLS. Jika TLS berhenti di load balancer, koneksi berikutnya perlu pertimbangan keamanan tersendiri. |

Pada **HTTP/1.1**, koneksi bisa digunakan kembali. Browser bisa membuka beberapa koneksi agar resource dimuat paralel. **HTTP/2** dapat memultipleks banyak stream di satu koneksi TCP, tetapi kehilangan segmen TCP bisa menahan pengiriman data untuk beberapa stream. **HTTP/3** menjalankan stream di atas QUIC dengan TLS 1.3 terintegrasi. Kehilangan data pada satu stream tidak mewajibkan stream lain menunggu urutan byte yang sama, meski kapasitas koneksi dan kontrol kemacetan tetap digunakan bersama.

**Contoh berpasangan.** Untuk redirect, kehilangan sebagian respons harus dipulihkan atau dilaporkan gagal karena browser membutuhkan header `Location` yang utuh. Untuk obrolan video, frame yang baru tiba setelah waktu tayangnya bisa dilewati demi menjaga percakapan lancar. Aplikasi menentukan apakah data lama masih bernilai.

Lanjut ke [Client, Server, DNS, dan HTTP](01-client-server-http.md) serta [Keamanan Aplikasi dan Auth](12-application-security-auth.md).

## Telusuri perjalanan byte, bukan sekadar nama protokol

Pada koneksi baru melalui TCP, DNS yang belum tersimpan perlu diselesaikan lebih dulu. Setelah alamat diketahui, klien dan server membuat koneksi, menjalankan handshake TLS, lalu bertukar HTTP. Jika RTT 40 ms dan setiap fase menunggu satu RTT (TCP, TLS 1.3 biasa, request sampai respons pertama), perkiraan latensi minimum sekitar 120 ms setelah DNS, sebelum kerja server dan transfer body. Koneksi yang masih hidup dapat menghilangkan dua handshake dari jalur request berikutnya. Koneksi lama juga bisa gagal setelah idle, sehingga klien perlu menangani kegagalan pada penggunaan ulang.

TCP menyediakan byte stream. Dua kali write di pengirim bisa terbaca dalam satu kali read, dan sebuah write bisa terbagi ke beberapa read. Karena itu penerima memakai framing pada lapisan aplikasi. UDP mempertahankan batas datagram. Untuk pengiriman besar, mempertimbangkan ukuran datagram terhadap jalur jaringan membantu menghindari ketergantungan pada fragmentasi.

**Flow control** mengikuti kemampuan penerima menyerap data. **Congestion control** mengikuti kapasitas jalur. Jika aplikasi penerima lambat, jendela penerimaan bisa mengecil meski jaringan longgar. Jika banyak aliran berebut link, congestion control dapat membatasi pengiriman walaupun penerima masih sanggup membaca.

## Dua stream saat jaringan kehilangan data

Pada HTTP/2, respons A dan B bisa memakai koneksi TCP yang sama. Jika segmen TCP pembawa bagian A hilang, data B yang datang sesudahnya tertahan di lapisan TCP sampai urutan byte dapat dipulihkan. Pada QUIC, data B yang tidak ikut hilang dapat diteruskan pada stream B meski A menunggu retransmisi. Kehilangan paket masih dapat menurunkan congestion window untuk seluruh koneksi. Paket yang membawa data A dan B sekaligus juga bisa membuat keduanya perlu pemulihan.

TLS memberi kerahasiaan, integritas, dan autentikasi peer sesuai konfigurasi. Tentukan titik terminasi saat menggambar diagram. Bila gateway membuka koneksi baru ke backend, ukur waktu DNS, connect, dan TLS pada hop itu tersendiri. TLS 1.3 dapat mendukung early data pada kondisi tertentu. Early data punya risiko replay, sehingga operasi dengan efek samping membutuhkan kebijakan penanganan khusus.

## Latihan dengan pembahasan

1. Browser mengukur 170 ms sebelum byte pertama, tetapi aplikasi mencatat 25 ms. Petakan waktu DNS, connect, TLS, antrean proxy, dan waktu transfer. Gunakan timing di kedua sisi sebelum menyimpulkan penyebabnya.
2. Untuk koneksi baru pada jalur ber-RTT 80 ms, hitung ulang contoh TCP dan TLS. Perkiraan modelnya 240 ms ditambah DNS dan pemrosesan. Koneksi yang bisa digunakan ulang memangkas sekitar 160 ms pada model yang sama.
3. Satu request membuat pembayaran dan timeout sebelum klien menerima respons. Keandalan transport tidak memberi kepastian hasil bisnis. Nyatakan batas tanggung jawab transport lalu jelaskan kontrak retry melalui [Idempotensi dan Event Delivery](20-idempotensi-dan-event-delivery.md).

Bacaan primer [QUIC, RFC 9000](https://www.rfc-editor.org/rfc/rfc9000) dan [TLS 1.3, RFC 8446](https://www.rfc-editor.org/rfc/rfc8446).
