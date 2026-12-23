---
type: Case Study
title: "01 — Studi Kasus: WhatsApp (Real-Time Messaging Skala Miliaran User)"
description: WhatsApp melayani miliaran pengguna dengan ratusan miliar pesan per hari, menjaga latensi pengiriman sub-detik di jaringan seluler yang tidak stabil, tanpa menyimpan seluruh riwayat chat selamanya di server pusat.
tags:
  - study-case
status: active
generated:
  by: process:okf-bootstrap
  at: 2026-12-23T23:53:00+07:00
---

# 01 — Studi Kasus: WhatsApp (Real-Time Messaging Skala Miliaran User)

WhatsApp melayani miliaran pengguna dengan ratusan miliar pesan per hari, menjaga latensi pengiriman sub-detik di jaringan seluler yang tidak stabil, tanpa menyimpan seluruh riwayat chat selamanya di server pusat.

---

## 1. Fitur Inti & Persoalan Skala Besar

| Fitur | Persoalan Teknis pada Skala Besar |
| :--- | :--- |
| **1-on-1 & Group Chat Real-Time** | Jutaan koneksi terbuka bersamaan; HTTP polling biasa akan menghancurkan baterai HP dan CPU server. |
| **Status Terkirim (`✓`, `✓✓`, Biru)** | Jaringan seluler sering putus di tengah pengiriman—bagaimana menjamin pesan tidak hilang dan tidak terkirim ganda? |
| **Online / Last Seen (Presence)** | Jika 100 juta user online bersamaan dan tiap perubahan status disiarkan ke 200 kontak, trafik *broadcast* meledak. |
| **End-to-End Encryption (E2EE)** | Server tidak boleh bisa membaca isi pesan, tetapi tetap harus bisa merutekan pesan ke penerima meski penerima sedang offline. |
| **Pengiriman Media (Foto/Video)** | Mengalirkan file 50 MB lewat jalur pesan teks akan menyumbat antrian pesan chat yang seharusnya instan. |

---

## 2. Bedah 5 Pilar: Mengapa Pilihan Ini Dipakai?

### A. System Design
```mermaid
flowchart LR
    UserA["User A (Mobile)"] <-->|Persistent TCP / WebSocket| GW1["Chat Gateway 1"]
    GW1 --> Router["Session & Routing Service"]
    Router -->|User B Online| GW2["Chat Gateway 2"]
    GW2 <-->|Push Real-Time| UserB["User B (Mobile)"]
    Router -->|User B Offline| Store[("Undelivered Queue / Mnesia-DB")]
    UserA -->|Presigned URL + Hash Check| MediaS3["Object Storage + CDN"]
```
- **Persistent Stateful Connection (WebSocket / Custom XMPP over TCP):** Dipilih menggantikan HTTP request/response per pesan agar server bisa langsung mendorong pesan (*server push*) dalam hitungan milidetik tanpa TLS handshake ulang.
- **Store-and-Forward (Antrian Pesan Offline):** Pesan disimpan di penyimpanan cepat sementara hanya sampai penerima mengirim `ACK` bahwa pesan sudah diterima di perangkat. Setelah `ACK` diterima, server menghapus payload pesan (hemat storage drastis!).
- **Pemisahan Jalur Media (Object Storage + CDN):** Media dienkripsi di perangkat pengirim, diunggah terpisah ke Blob Storage via HTTPS, lalu hanya **URL + hash SHA-256 + kunci dekripsi kecil** yang dikirim lewat jalur chat teks.

### B. Data Structure
- **Hash Map (`userId -> GatewayConnection`):** Routing service memetakan jutaan `userId` yang sedang online ke server gateway mana mereka terhubung dalam `O(1)`.
- **Queue / Ring Buffer per Koneksi:** Saat penerima offline sementara atau koneksi lambat, pesan ditampung berurutan (FIFO) agar urutan chat (`msg1`, `msg2`, `msg3`) tidak tertukar saat dikirim ulang.
- **Hash Set (`processedMessageIds`):** Mencegah pesan duplikat ditampilkan dua kali di HP penerima saat pengirim melakukan retry di jaringan buruk.

### C. Algorithm
- **Consistent Hashing:** Memetakan jutaan koneksi user dan session routing ke klaster gateway secara merata; jika 1 node gateway crash, hanya koneksi pada node tersebut yang perlu reconnect.
- **Exponential Backoff + Full Jitter:** Ketika 1 juta HP kehilangan sinyal bersamaan (misal listrik/BTS mati lalu nyala lagi), client tidak boleh langsung reconnect di detik yang sama (*thundering herd*). Jitter menyebar gelombang reconnect.
- **Sender Keys Fan-out untuk Group Chat:** Tanpa optimasi, mengirim 1 pesan ke grup 500 orang memaksa HP pengirim mengenkripsi pesan 500 kali! Dengan **Sender Keys**, pengirim cukup mengenkripsi pesan **1 kali** memakai kunci grup miliknya, lalu server melakukan *fan-out* salinan terenkripsi itu ke anggota grup.

### D. Math
- **Elliptic Curve Diffie-Hellman (Curve25519) + Double Ratchet:**
  - *Masalah:* Bagaimana User A mengenkripsi pesan untuk User B jika User B sedang offline?
  - *Solusi:* Saat User B online sebelumnya, ia menitipkan sekumpulan *One-Time Pre-Keys* ke server. User A mengambil satu *Pre-Key* milik User B, lalu menghitung kunci rahasia bersama secara matematis di HP-nya tanpa server pernah tahu kunci tersebut. Setiap pesan baru memutar kunci (*ratchet*), sehingga jika 1 kunci bocor, pesan lama dan pesan masa depan tetap aman (*Forward & Future Secrecy*).
- **Birthday Paradox & Entropi (64-bit / 128-bit Message ID):** Menjamin ID pesan unik secara global yang dibuat langsung di perangkat pengirim (bahkan saat offline!) tanpa bertabrakan.
- **Deduplikasi Media Berbasis Hash:** Sebelum mengunggah foto 5 MB yang diteruskan (*forward*) ke 10 grup, client mengirim hash file ke server. Jika hash sudah ada di CDN, server langsung mengembalikan referensi file lama tanpa upload ulang!

### E. Design Pattern
- **State Machine (`SENDING -> SENT_TO_SERVER (✓) -> DELIVERED_TO_DEVICE (✓✓) -> READ (Biru)`):** Mencegah status pesan mundur secara ilegal (misal paket `SENT` yang terlambat tidak boleh menimpa status yang sudah `READ`).
- **Observer / Pub-Sub:** Ketika satu pesan masuk, modul *delivery*, *push notification (APNs/FCM)*, dan *receipt ack* bereaksi secara terpisah.
- **Adapter:** Membungkus perbedaan layanan push notification OS (`APNs` untuk iOS, `FCM` untuk Android) di balik satu interface internal `PushNotifier`.

---

## 3. Deep-Dive Masalah Tersembunyi di Produksi

1. **Pesan Datang Tidak Berurutan (*Out-of-Order*):** Di jaringan seluler, pesan `M1` bisa gagal dan di-retry setelah `M2` sudah sampai. Client mengurutkan tampilan berdasarkan **Sequence Number / Logical Timestamp** per percakapan, bukan sekadar waktu kedatangan paket di socket.
2. **Presence Storm (*Online / Typing...*):** Mengirim update *"Online"* ke semua kontak setiap kali user membuka aplikasi sangat boros. WhatsApp memakai **Lazy Subscription**: status *"Online / Last Seen"* hanya di-subscribe untuk kontak yang ruang chat-nya sedang dibuka saat ini, dengan heartbeat TTL singkat.
3. **Database Lokal di Perangkat (SQLite):** Karena server tidak menyimpan riwayat chat permanen setelah `ACK`, perangkat pengguna menjadi *Source of Truth* untuk riwayat chat menggunakan SQLite lokal yang terindeks.

---

## 4. Contoh Alur Kritis (Pseudocode *Idempotent Delivery & Receipt*)

```text
function onServerReceiveMessage(senderId, msgId, recipientId, encryptedPayload):
    if dedupSet.has(msgId):
        sendAckToSender(msgId, STATUS_SENT)
        return

    dedupSet.addWithTTL(msgId, 24h)
    session = sessionMap.get(recipientId) // Hash Map O(1)

    if session != null and session.isOnline():
        pushToGateway(session.gatewayId, recipientId, encryptedPayload)
        sendAckToSender(msgId, STATUS_SENT) // Centang 1
    else:
        offlineQueue.enqueue(recipientId, msgId, encryptedPayload)
        pushNotifier.sendWakeup(recipientId) // APNs / FCM
        sendAckToSender(msgId, STATUS_SENT)
```

---

## 5. Pelajaran Arsitektural untuk Proyek Sehari-Hari

1. **Pisahkan Jalur Control/Teks dari Jalur Media Besar:** Jangan pernah mengalirkan file/gambar lewat koneksi WebSocket atau API JSON utama—gunakan Object Storage + Presigned URL.
2. **Hapus Data Setelah Di-ACK Jika Tidak Perlu Disimpan:** Pola *Store-and-Forward* memangkas biaya penyimpanan server secara ekstrem dibanding menyimpan semua state selamanya.
3. **Gunakan *Lazy Pull* untuk Status Ephemeral:** Status seperti *"sedang mengetik"* atau *"online"* tidak perlu di-broadcast ke seluruh database relasi; kirim hanya ke pihak yang sedang aktif melihatnya.
4. **Selalu Rancang Retry dengan Deduplikasi:** Di jaringan nyata, *at-least-once delivery* berarti duplikasi pasti terjadi—siapkan `msgId` idempoten sejak hari pertama.
