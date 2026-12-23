---
type: Learning Lesson
title: 08 — Object Storage & CDN
description: "Menyimpan gambar, PDF, atau video langsung di disk lokal server aplikasi (atau sebagai BLOB di database SQL) membuat server sulit di-scale, membebani backup database, dan memakan RAM/bandwidth aplikasi. Solusinya adalah "
tags:
  - system-design
status: active
generated:
  by: process:okf-bootstrap
  at: 2026-12-23T23:53:00+07:00
---

# 08 — Object Storage & CDN

Menyimpan gambar, PDF, atau video langsung di disk lokal server aplikasi (atau sebagai `BLOB` di database SQL) membuat server sulit di-*scale*, membebani backup database, dan memakan RAM/bandwidth aplikasi. Solusinya adalah **Object Storage** dan **CDN**.

---

## 1. Teori & Cara Kerja

1. **Object Storage (AWS S3, Cloudflare R2, MinIO, GCS):**
   - Menyimpan file sebagai *object* (bytes + metadata) di dalam *bucket* dengan key unik (misalnya `products/2026/sku-101.webp`).
   - Didesain untuk durabilitas sangat tinggi, kapasitas nyaris tak terbatas, dan biaya jauh lebih murah daripada SSD server aplikasi atau storage database.
2. **CDN (*Content Delivery Network* — Cloudflare, CloudFront):**
   - Jaringan server *edge* yang tersebar di berbagai kota/negara.
   - Saat user di Jakarta meminta gambar `cdn.toko.com/banner.webp`, CDN mengambilnya sekali dari Object Storage (*origin*), lalu menyimpannya di server edge Jakarta. User berikutnya di Jakarta mendapat file itu dalam `< 20 ms` tanpa membebani origin server kita.

| Aspek | Disk Lokal App Server | Database `BYTEA/BLOB` | Object Storage + CDN |
| :--- | :--- | :--- | :--- |
| Horizontal Scaling App | Rusak (file tidak sinkron antar server) | Jalan, tapi DB cepat membengkak | **Mulus (App tetap stateless)** |
| Beban Backup DB | Aman | Sangat berat & mahal | DB tetap ramping |
| Kecepatan akses global | Lambat untuk user jauh | Lambat & boros koneksi DB | **Sangat cepat via Edge CDN** |

---

## 2. Contoh Sederhana: Pola *Direct Upload* dengan *Presigned URL*

**Masalah:** Jika file 20 MB di-upload ke App Server dulu lalu App Server meneruskannya ke S3, bandwidth dan RAM App Server terpakai 2x lipat dan koneksi HTTP tertahan lama!

**Solusi (*Presigned URL*):**
1. Client meminta izin upload ke Backend (`POST /uploads/presign`).
2. Backend memvalidasi otorisasi user, ukuran/tipe file, lalu menghasilkan **Presigned URL** (URL S3 bertanda tangan kriptografi yang hanya berlaku misalnya 60 detik untuk 1 key spesifik).
3. Client mengunggah file **langsung ke Object Storage** tanpa melewati App Server.

```mermaid
sequenceDiagram
    participant Client
    participant API as Backend API
    participant S3 as Object Storage (S3/R2)

    Client->>API: 1. POST /uploads/presign (mimeType, size)
    API-->>Client: 2. 200 OK { uploadUrl, objectKey }
    Client->>S3: 3. PUT uploadUrl (binary file langsung ke S3)
    S3-->>Client: 4. 200 OK
    Client->>API: 5. POST /products (simpan objectKey ke DB)
```

---

## 3. Contoh Lebih Kompleks: *Cache-Control* & *Cache Busting* untuk File Statis

**Masalah:** Kamu mengganti logo atau foto produk di S3 dengan nama key yang sama (`logo.png`), tetapi CDN dan browser user masih menampilkan gambar lama selama berhari-hari.

**Solusi:**
- **Untuk aset immutable (nama file unik/berisi hash, misal `avatar-9f8a2b.webp`):** Pasang header `Cache-Control: public, max-age=31536000, immutable` (cache 1 tahun penuh). Saat user ganti avatar, buat **key baru** (`avatar-7c1d3e.webp`) dan update URL di DB—otomatis langsung segar tanpa perlu purge CDN!
- **Jangan pernah** meng-cache respons HTML/API privat pengguna di CDN publik (`Cache-Control: private, no-store`).

---

## 4. Studi Kasus Nyata: VPS 2 GB RAM Menangani Ribuan Upload Gambar Produk

Pada aplikasi e-commerce yang berjalan di satu VPS kecil (2 GB RAM), jika 50 penjual mengunggah foto 5 MB secara bersamaan melalui endpoint PHP/Node.js/Go biasa, memori VPS akan habis (*OOM Kill*) dan CPU penuh hanya untuk mem-proxy byte gambar.

Dengan memindahkan upload ke **Presigned URL langsung ke S3/R2** dan menyajikan gambar lewat **CDN**:
- VPS 2 GB hanya melayani JSON metadata ringan (`< 5 KB` per request).
- Bandwidth egress server hampir nol untuk aset media, dan halaman katalog terasa instan bagi pembeli di berbagai daerah.

---

## 5. Cek Pemahaman

1. Mengapa menyimpan file gambar di dalam kolom `BLOB` database SQL umumnya dianggap anti-pattern?
2. Bagaimana *Presigned URL* menghemat CPU, RAM, dan bandwidth App Server saat user mengunggah file besar?
3. Mengapa membuat nama file baru yang unik (atau mengandung content hash) lebih aman untuk CDN daripada menimpa file dengan nama yang sama?
