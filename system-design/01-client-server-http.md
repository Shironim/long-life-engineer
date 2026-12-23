---
type: Learning Lesson
title: 01 — Client-Server, DNS & Protokol HTTP/HTTPS
description: "Setiap kali pengguna mengetik URL atau menekan tombol di browser/aplikasi mobile, permintaan melewati DNS, koneksi TCP/TLS, dan beberapa lapisan server sebelum kembali sebagai respons. Memahami fondasi Client-Server dan "
tags:
  - system-design
status: active
generated:
  by: process:okf-bootstrap
  at: 2026-12-23T23:53:00+07:00
---

# 01 — Client-Server, DNS & Protokol HTTP/HTTPS

Setiap kali pengguna mengetik URL atau menekan tombol di browser/aplikasi mobile, permintaan melewati DNS, koneksi TCP/TLS, dan beberapa lapisan server sebelum kembali sebagai respons. Memahami fondasi Client-Server dan jalur protokol ini membuatmu bisa melokalisasi apakah *bottleneck* ada di DNS, jaringan, enkripsi, proxy, aplikasi, atau database.

---

## 1. Teori & Cara Kerja

### A. Fondasi Arsitektur Client-Server & Batasannya

Hampir seluruh aplikasi skala produksi dibangun di atas pemisahan peran **Client** dan **Server**:
- **Client** (*browser*, aplikasi mobile iOS/Android, aplikasi desktop, atau layanan lain): bertanggung jawab atas antarmuka pengguna, validasi input awal di sisi layar, serta **menginisiasi Request** ke jaringan. Client tidak boleh dipercaya sepenuhnya karena kode di perangkat pengguna bisa dimodifikasi.
- **Server** (program yang berjalan terus-menerus di mesin/cloud dengan IP publik): menjadi pusat logika bisnis, otorisasi, dan akses data persisten. Server **menunggu Request**, memproses logika/database, lalu **mengembalikan Response**.

Siklus dasar komunikasi selalu mengikuti pola:
**Client menginisiasi Request → Server memproses logika & data → Server mengembalikan Response.**

Mengapa fondasi ini dominan? Karena sentralisasi di server memudahkan pembaruan aturan bisnis tanpa menunggu semua pengguna update aplikasi, menjaga kerahasiaan data/kredensial, dan memastikan seluruh pengguna melihat sumber kebenaran (*Single Source of Truth*) yang sama.

**Batasan arsitektur *single-server* (1 Client/banyak Client → 1 Server):**
- **Batas perangkat keras (*Resource Ceiling*):** CPU, RAM, dan jumlah *file descriptor*/koneksi TCP pada satu mesin pasti ada batasnya.
- **Single Point of Failure (SPOF):** Jika satu server tersebut mati atau sedang restart saat deploy, seluruh layanan lumpuh total (dibahas lebih lanjut di [Load Balancing & Scaling](05-load-balancing-scaling.md)).
- **Latensi geografis:** Pengguna yang jauh dari lokasi fisik server mengalami *round-trip time* (RTT) jaringan lebih tinggi.

### B. Cara Kerja DNS (*Domain Name System*)

Komputer berkomunikasi memakai alamat IP (misalnya `203.0.113.42`), bukan nama domain seperti `api.toko.com`. **DNS** berfungsi seperti buku telepon internet yang menerjemahkan nama domain ramah manusia menjadi alamat IP:

1. **Cek Cache Lokal:** Browser dan OS mengecek apakah IP untuk `api.toko.com` sudah ada di cache lokal yang belum kedaluwarsa (**TTL** / *Time-To-Live*).
2. **Recursive Resolver (ISP / `1.1.1.1` / `8.8.8.8`):** Jika cache kosong, OS bertanya ke *DNS Resolver*. Bila resolver juga tidak punya cache, resolver menelusuri hierarki DNS secara bertahap:
   - **Root Nameserver** (`.`) → mengarahkan ke server `.com`
   - **TLD Nameserver** (`.com`) → mengarahkan ke *Authoritative Nameserver* milik `toko.com`
   - **Authoritative Nameserver** → mengembalikan alamat IP resmi `api.toko.com`
3. **Caching TTL:** Resolver dan browser menyimpan hasil lookup selama nilai TTL (misalnya `300` detik) agar request berikutnya tidak perlu mengulang perjalanan penuh.

| Catatan DNS (*Record*) | Fungsi Utama | Contoh Penggunaan |
| :--- | :--- | :--- |
| **A / AAAA** | Memetakan domain ke alamat **IPv4** (`A`) atau **IPv6** (`AAAA`) | `api.toko.com -> 203.0.113.42` |
| **CNAME** | Alias dari satu domain ke domain lain (*canonical name*) | `www.toko.com -> toko.pages.dev` |
| **MX** | Menunjuk server penerima email untuk domain tersebut | `@ -> mail.provider.com` |
| **TXT** | Menyimpan teks metadata (verifikasi domain, SPF/DKIM anti-spam email) | `"v=spf1 include:..."` |

### C. Anatomi HTTP Request/Response & Perbedaan HTTP vs HTTPS

Setelah alamat IP didapat, Client mengirim pesan terstruktur menggunakan protokol **HTTP** (*Hypertext Transfer Protocol*):

- **HTTP Request** terdiri dari:
  1. **Method & URL/Path** (misalnya `POST /v1/orders HTTP/1.1` — lihat detail desain method & path di [Desain API RESTful](10-api-design-rest.md)).
  2. **Headers** (metadata kunci-nilai seperti `Host`, `Authorization: Bearer ...`, `Content-Type: application/json`, `Accept`).
  3. **Body** (opsional, berisi payload JSON/form/binary untuk `POST`/`PUT`/`PATCH`).
- **HTTP Response** terdiri dari:
  1. **Status Code** (misalnya `200 OK`, `201 Created`, `404 Not Found`, `500 Internal Server Error`).
  2. **Headers** (seperti `Content-Type`, `Cache-Control`, `Set-Cookie`, `X-Request-Id`).
  3. **Body** (data JSON, HTML, atau file yang diminta).

**Mengapa produksi wajib memakai HTTPS (bukan HTTP polos)?**
- **HTTP** mengirim seluruh headers (termasuk token login/cookie) dan body dalam bentuk *plaintext*—siapa pun di jalur jaringan (Wi-Fi publik, ISP, router perantara) bisa membaca (*eavesdropping*) atau mengubah isinya (*tampering*).
- **HTTPS** membungkus HTTP di atas **TLS (*Transport Layer Security*)** yang memberikan 3 jaminan:
  1. **Enkripsi:** Isi request/response diacak dengan kunci sesi simetris sehingga pihak tengah hanya melihat byte acak.
  2. **Integritas Data:** Jika ada satu bit pesan diubah di tengah jalan, verifikasi kriptografi langsung mendeteksinya.
  3. **Autentikasi Identitas:** Sertifikat digital (diterbitkan *Certificate Authority* / CA) membuktikan kamu benar-benar terhubung ke server `toko.com`, bukan server tiruan.
- **Ringkasan *TLS Handshake*:** Sebelum HTTP dikirim, Client & Server melakukan pertukaran singkat (1–2 *round-trip* pada TLS 1.3): saling menyepakati versi cipher, Server mengirim sertifikat publik untuk diverifikasi Client, lalu keduanya membentuk *session key* bersama secara aman.

### D. Jalur Request Produksi: *End-to-End Trace* dari URL Browser ke Database

```mermaid
flowchart LR
    Client["Client / Browser"] -->|1. DNS Lookup| DNS["DNS Resolver"]
    Client -->|2. TCP + TLS Handshake| Proxy["Reverse Proxy (Nginx / Caddy)"]
    Proxy -->|3. Forward HTTP| App["App Server (Go / Node / Python)"]
    App -->|4. Connection Pool| DB[("Database (PostgreSQL)")]
```

Penelusuran alur inti saat pengguna mengetik `https://toko.com/produk/123` di browser:
1. **Cari IP via DNS:** Browser mengecek cache lokal. Jika kosong, *DNS Resolver* menelusuri hierarki DNS hingga mendapat IP server `toko.com`.
2. **Buka Koneksi Aman (TCP + TLS):** Browser membuka koneksi jaringan TCP dan menyelesaikan *TLS handshake* untuk memverifikasi sertifikat `toko.com` serta menyepakati kunci enkripsi.
3. **Terima Request di Reverse Proxy & App Server:** Reverse Proxy (Nginx/Caddy) menghentikan enkripsi TLS, lalu meneruskan HTTP request ke proses App Server di port internal (`localhost:3000`).
4. **Ambil Data & Kirim Respons:** App Server memvalidasi input, mengambil data produk dari database memakai **Connection Pool**, lalu mengembalikan HTML/JSON.
5. **Render Halaman di Browser:** Browser membaca HTML, mengirim request tambahan untuk CSS/JS/gambar/API, lalu menampilkan halaman ke pengguna.

> **Optimasi agar tidak lambat di produksi:** Membuka koneksi TCP/TLS dan koneksi database baru untuk setiap request sangat lambat. Karena itu, browser–proxy memakai ulang koneksi yang sama (**HTTP Keep-Alive / HTTP/2**), sementara App Server meminjam koneksi yang sudah terbuka dari **DB Connection Pool**.

| Komponen | Tugas Utama | Kegagalan Umum |
| :--- | :--- | :--- |
| DNS Resolver | Memetakan domain ke IP dan menyimpannya sementara sesuai TTL | TTL terlalu lama menghambat migrasi IP; salah konfigurasi membuat situs tidak dapat diakses |
| Reverse Proxy | TLS termination, routing, file statis, buffer koneksi lambat | Timeout terlalu pendek (`504 Gateway Timeout`) atau proxy tidak meneruskan IP client asli (`X-Forwarded-For`) |
| App Server | Validasi, logika bisnis, orkestrasi I/O | Memblokir thread/event-loop dengan kerja sinkron berat |
| Connection Pool | Membatasi dan mendaur ulang koneksi ke DB | Pool habis (*connection exhausted*) karena transaksi menggantung |

---

## 2. Contoh Sederhana: Anatomi Request-Response, Kontrak Handler & Timeout

### Anatomi HTTP Request & Response (Teks Mentah)

```text
// --- HTTP Request yang dikirim Client ---
POST /v1/orders HTTP/1.1
Host: api.toko.com
Authorization: Bearer eyJhbGciOi...
Content-Type: application/json

{"productId": "prod_101", "qty": 2}

// --- HTTP Response dari Server ---
HTTP/1.1 201 Created
Content-Type: application/json
X-Request-Id: req_98a7bc

{"orderId": "ord_551", "status": "PENDING_PAYMENT", "totalRupiah": 150000}
```

### Pseudocode Handler API

```text
function handleGetOrder(request):
    // 1. Validasi batas (boundary validation)
    orderId = parseUUID(request.params.id)
    if invalid: return HTTP 400 { error: "ID pesanan tidak valid" }

    // 2. Autentikasi & Otorisasi
    if not canAccess(request.user, orderId):
        return HTTP 403 { error: "Akses ditolak" }

    // 3. Query dengan batas timeout agar tidak menggantung selamanya
    order = db.queryWithTimeout("SELECT ... WHERE id = $1", orderId, timeout=2s)
    if order == null: return HTTP 404 { error: "Pesanan tidak ditemukan" }

    return HTTP 200 order
```

### Implementasi Kode Nyata (TypeScript — Timeout saat Memanggil Layanan Luar di Dalam Handler)

Saat handler pesanan di atas perlu memanggil layanan luar (misalnya cek ongkos kirim kurir sebelum menghitung total order), pasang batas waktu eksplisit agar request tidak menggantung selamanya:

```ts
// Selalu pasang AbortSignal.timeout saat memanggil service luar
async function fetchShippingRate(destination: string): Promise<number> {
  const res = await fetch(`https://courier.example.com/rate?city=${encodeURIComponent(destination)}`, {
    signal: AbortSignal.timeout(3000), // gagal cepat dalam 3 detik, jangan tunggu selamanya
  })
  if (!res.ok) {
    throw new Error(`Courier API returned ${res.status}`)
  }
  const data = (await res.json()) as { feeRupiah: number }
  return data.feeRupiah
}
```

---

## 3. Contoh Lebih Kompleks: *Keep-Alive*, *Connection Pooling* & Trade-offs TLS/DNS

**Masalah:** Di server bertrafik 500 RPS, jika setiap request membuka koneksi PostgreSQL baru (handshake TCP + auth Postgres ~20–50 ms dan ~10 MB RAM per koneksi di Postgres), database akan kehabisan RAM dan CPU dalam hitungan detik. Hal serupa terjadi di sisi jaringan publik jika Client terus memutus koneksi sehingga harus mengulang TCP + TLS handshake tiap request.

**Solusi:**
- Di sisi jaringan luar: aktifkan **HTTP Keep-Alive / HTTP/2** di Reverse Proxy agar satu koneksi TLS bisa mengirim puluhan request sekaligus tanpa handshake berulang.
- Di sisi aplikasi ke database: buka **Connection Pool** tetap (misalnya `max_connections = 20`) saat startup. 500 request per detik berbagi 20 koneksi tersebut secara bergiliran karena tiap query normal hanya memakan `1–5 ms`.
- **Pitfall DNS TTL:** Memasang TTL DNS sangat pendek (misal `5 detik`) mempercepat perpindahan IP saat *failover*, tetapi menaikkan beban query ke DNS dan menambah latensi *cache miss* bagi pengguna baru. Sebaliknya, TTL `24 jam` membuat migrasi server terasa sangat lama karena banyak resolver masih menyimpan IP lama. Nilai kompromi umum untuk record produksi adalah `60–300 detik`.

---

## 4. Studi Kasus Nyata: Mendiagnosis Latency `504 Gateway Timeout` pada Endpoint Checkout

Pengguna mengeluh halaman checkout berputar 60 detik lalu gagal dengan `504 Gateway Timeout` dari Nginx.
Dengan memahami alur request:
1. `504` berarti **Nginx (Reverse Proxy)** sudah berhasil melewati DNS + TLS dan terhubung ke App Server, tetapi App Server tidak mengirim respons sebelum batas `proxy_read_timeout` (default 60s).
2. Penyebabnya bukan di database atau frontend—ternyata App Server memanggil API payment gateway **tanpa timeout** saat gateway sedang lambat, sehingga worker/koneksi app server menumpuk dan membeku.
3. **Perbaikan:** Pasang HTTP client timeout (`3–5s`), pindahkan notifikasi non-kritis ke background queue, dan kembalikan respons error yang cepat & jelas ke client.

---

## 5. Cek Pemahaman

1. Mengapa aplikasi backend tidak boleh membuka dan menutup koneksi database baru di setiap HTTP request?
2. Jelaskan perbedaan fungsi **DNS Recursive Resolver** vs **Authoritative Nameserver**, serta apa dampaknya jika DNS `TTL` diset terlalu tinggi (misal 24 jam) sebelum migrasi server!
3. Apa bahayanya menjalankan endpoint login atau checkout di atas HTTP tanpa TLS (HTTPS), dan 3 hal apa yang dijamin oleh HTTPS?
4. Apa fungsi Reverse Proxy (Nginx/Caddy) di depan aplikasi Go/Node/Python, serta apa perbedaan arti HTTP `502 Bad Gateway` dan `504 Gateway Timeout`?
