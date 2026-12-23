---
type: Glossary Domain
title: 03. Backend & API Design
description: Istilah-istilah di domain ini membahas protokol komunikasi antar-aplikasi, kontrak API & format error, idempotency, pagination, caching di lapisan aplikasi, serta evolusi skema kontrak.
tags:
  - glossary
status: active
generated:
  by: process:okf-bootstrap
  at: 2026-12-23T23:53:00+07:00
---

# 03. Backend & API Design

Istilah-istilah di domain ini membahas **protokol komunikasi antar-aplikasi**, **kontrak API & format error**, **idempotency**, **pagination**, **caching di lapisan aplikasi**, serta **evolusi skema kontrak**.

> **Batas Domain:** Fokus pada desain layanan backend dan antarmuka API. Penyimpanan disk, transaksi SQL, dan query planner ada di [04. Database Engineering & Internals](04-database-engineering-dan-internals.md). Replikasi, sharding, konsensus, dan messaging terdistribusi ada di [06. Distributed Systems & System Design](06-distributed-systems-dan-system-design.md). Autentikasi/otorisasi dan keamanan ada di [07. Security & Supply Chain](07-security-dan-supply-chain.md).

---

## Stateless vs Stateful

- **Inti Konsep:**
  - **Stateless:** Server tidak menyimpan memori sesi/kondisi client di antara satu request dan request berikutnya; setiap request harus membawa seluruh informasi yang dibutuhkan (misal token JWT).
  - **Stateful:** Server mengingat kondisi interaksi sebelumnya di memori lokal atau sesi (misal koneksi WebSocket aktif atau session in-memory).
- **Konteks di Dunia Kerja:** *"API kita harus stateless supaya gampang di-scale horizontal di belakang load balancer."*
- **Contoh Nyata:** REST API dengan header `Authorization: Bearer <token>` bersifat *stateless*—request pertama bisa masuk ke Server A dan request kedua ke Server B tanpa masalah.

---

## Control Plane vs Data Plane

- **Inti Konsep:**
  - **Control Plane:** Bagian sistem yang mengurus konfigurasi, aturan routing, izin, dan manajemen status (jarang berubah, wajib sangat konsisten).
  - **Data Plane:** Bagian sistem yang meneruskan dan memproses lalu lintas request pengguna nyata secara super cepat mengikuti aturan dari *control plane*.
- **Konteks di Dunia Kerja:** *"Kalau control plane dashboard down sebentar, data plane gateway harus tetap bisa melayani request API memakai snapshot config terakhir."*

---

## REST, GraphQL, dan gRPC

- **Inti Konsep:** Tiga gaya komunikasi API yang paling umum:
  - **REST:** Berbasis resource dan HTTP verb (`GET`, `POST`, `PUT`, `DELETE`) dengan payload umumnya JSON.
  - **GraphQL:** Client menentukan sendiri field apa saja yang ingin diambil dalam satu endpoint tunggal untuk menghindari *over-fetching* atau *under-fetching*.
  - **gRPC:** Protokol RPC berkecepatan tinggi berbasis HTTP/2 dan *Protocol Buffers* (format biner terstruktur), banyak dipakai untuk komunikasi antar-service internal.
- **Konteks di Dunia Kerja:** *"Untuk komunikasi internal antar-microservice yang butuh latensi rendah, kita pakai gRPC; untuk API publik ke web/mobile, tetap REST."*

---

## Webhook vs Polling vs WebSocket vs SSE

- **Inti Konsep:** Empat cara mendapatkan pembaruan data:
  - **Polling:** Client terus-menerus bertanya ke server setiap X detik (*"Sudah selesai belum?"*).
  - **Webhook:** Server pengirim memanggil URL callback milik kita secara otomatis ketika suatu event terjadi (*"Ini ada pembayaran masuk"*).
  - **Server-Sent Events (SSE):** Koneksi HTTP satu arah di mana server bisa mendorong (*push*) aliran event ke browser secara real-time (cocok untuk streaming respons AI atau notifikasi).
  - **WebSocket:** Koneksi dua arah (*full-duplex*) yang terus terbuka antara client dan server (cocok untuk chat atau game real-time).
- **Konteks di Dunia Kerja:** *"Jangan pakai polling tiap detik buat cek status pembayaran, tunggu saja webhook dari payment gateway."*

---

## RFC 9457 (Problem Details)

- **Inti Konsep:** Standar format respons error HTTP terstruktur (sebelumnya RFC 7807) menggunakan field konsisten (`type`, `title`, `status`, `detail`, `instance`) tanpa membocorkan stack trace, query SQL, atau secret.
- **Konteks di Dunia Kerja:** *"Seragamkan semua respons `4xx`/`5xx` pakai format RFC 9457 supaya frontend tidak perlu menebak struktur error per endpoint."*
- **Contoh Nyata:** Mengembalikan `Content-Type: application/problem+json` dengan `{ "type": "https://example.com/errors/insufficient-balance", "title": "Saldo tidak cukup", "status": 422, "detail": "Sisa saldo Rp50.000, tagihan Rp75.000." }`.

---

## Idempotency (`Idempotency-Key`)

- **Inti Konsep:** Sifat operasi yang aman diulang: mengirim permintaan yang sama satu kali atau berkali-kali menghasilkan efek tunggal yang identik (mengembalikan respons hasil eksekusi pertama, atau menolak dengan `409 Conflict` jika `Idempotency-Key` sama dipakai untuk payload berbeda).
- **Konteks di Dunia Kerja:** Krusial pada API pembayaran, webhook, dan job queue: *"Endpoint charge kartu ini harus idempotent supaya kalau user klik dua kali atau network retry, saldonya tidak terpotong dua kali."*
- **Contoh Nyata:** Client mengirim `Idempotency-Key: abc-123` pada `POST /payments`. Server menyimpan hasil eksekusi pertama beserta hash payload; jika kunci yang sama masuk lagi dengan payload identik, server melakukan *replay* respons lama tanpa memotong saldo ulang.

---

## Pagination: Offset vs Cursor (Keyset)

- **Inti Konsep:**
  - **Offset Pagination (`LIMIT 20 OFFSET 1000`):** Mengambil halaman berdasarkan nomor halaman/lompatan baris. Mudah dipakai, tetapi lambat di halaman dalam dan data bisa bergeser/duplikat jika ada baris baru masuk.
  - **Cursor / Keyset Pagination (`WHERE id > last_id LIMIT 20`):** Mengambil halaman berikutnya berdasarkan penanda item terakhir. Sangat cepat dan konsisten untuk *infinite scroll* atau data yang sering berubah.
- **Konteks di Dunia Kerja:** *"Feed timeline jangan pakai offset pagination karena kalau ada post baru masuk, item-nya bakal ke-duplikat pas user scroll."*

---

## Rate Limiting & Throttling

- **Inti Konsep:**
  - **Rate Limiting:** Membatasi jumlah maksimum request per pengguna/IP/API key dalam rentang waktu tertentu (misal 100 req/menit); kelebihannya ditolak (`429 Too Many Requests`).
  - **Throttling:** Memperlambat laju pemrosesan atau respons agar layanan tidak kewalahan saat menerima lonjakan trafik.
- **Bedanya dengan Istilah Mirip:** **Backpressure** (dibahas di [09. OS, Concurrency & Runtime Systems](09-os-concurrency-dan-runtime-systems.md)) adalah mekanisme internal saat komponen hilir memberi sinyal ke hulu untuk menahan aliran data; *Rate Limiting* umumnya diterapkan di gerbang API terhadap client eksternal.

---

## Cache Invalidation, TTL, & Cache Stampede

- **Inti Konsep:**
  - **TTL (*Time-To-Live*):** Batas waktu hidup data di cache sebelum otomatis kedaluwarsa.
  - **Cache Invalidation:** Proses menghapus atau memperbarui cache ketika data asli di database berubah agar pengguna tidak melihat data basi (*stale*).
  - **Cache Stampede:** Kondisi saat cache kunci populer tiba-tiba kedaluwarsa, lalu ribuan request masuk bersamaan dan semuanya menghantam database sekaligus untuk membangun ulang cache tersebut.
- **Konteks di Dunia Kerja:** *"Pasang lock/singleflight di cache layer biar tidak kena cache stampede waktu flash sale."*

---

## Cache-Aside, Write-Through, Write-Back, & Eviction Policies (LRU, LFU)

- **Inti Konsep:**
  - **Cache-Aside (Lazy Loading):** Aplikasi cek cache dulu; jika *miss*, ambil dari DB lalu simpan ke cache.
  - **Write-Through:** Setiap penulisan data langsung memperbarui cache dan DB secara bersamaan (cache selalu segar, tulis sedikit lebih lambat).
  - **Write-Back (Write-Behind):** Data ditulis ke cache lebih dulu agar super cepat, lalu disinkronkan ke DB secara asinkron (risiko hilang jika cache crash sebelum flush).
  - **Eviction Policies:** Aturan membuang data saat memori cache penuh—**LRU** (*Least Recently Used*, buang yang paling lama tidak dipakai) vs **LFU** (*Least Frequently Used*, buang yang paling jarang diakses).

---

## Breaking Change, Backward Compatibility, & Deprecation

- **Inti Konsep:**
  - **Breaking Change:** Perubahan pada API, skema, atau kontrak publik yang membuat pemanggil/versi lama langsung rusak jika tidak ikut diperbarui (misal menghapus field JSON atau mengubah tipe dari `string` ke `number`).
  - **Backward Compatibility:** Jaminan bahwa versi baru sistem tetap bisa bekerja mulus dengan client atau data versi lama.
  - **Deprecation:** Menandai suatu fitur/endpoint sebagai "akan dihapus di masa depan" sambil memberi waktu migrasi bagi pengguna sebelum benar-benar dimatikan.
- **Konteks di Dunia Kerja:** *"Mengubah struktur response API ini adalah breaking change; kita harus versi-kan ke `/v2` dan deprecate `/v1` dulu."*

---

## Schema Evolution

- **Inti Konsep:** Teknik mengubah skema API, database, atau kontrak event (*Protobuf/Avro/JSON*) secara aman saat client atau consumer versi lama masih aktif berjalan di produksi—umumnya dengan menambahkan field opsional terlebih dahulu, bukan menghapus atau mengganti makna field yang sudah dipakai.
- **Bedanya dengan Istilah Mirip:** *Expand-Contract* (di [04. Database Engineering & Internals](04-database-engineering-dan-internals.md)) adalah pola implementasi zero-downtime khusus untuk migrasi tabel SQL.

---

## Breaking-Change Gate

- **Inti Konsep:** Pemeriksaan otomatis di CI yang membandingkan spesifikasi `openapi.yml` (atau `.proto`) pada Pull Request terhadap branch utama untuk memblokir perubahan yang merusak kompatibilitas client lama.
- **Contoh Nyata:** Menjalankan `oasdiff` pada pipeline CI sebelum merge agar penghapusan field atau perubahan tipe respons langsung tertahan.

---

## Consumer-Driven Contract Testing (CDC / `Pact`)

- **Inti Konsep:** Pola pengujian kontrak di mana setiap *consumer* (web, mobile, atau service tetangga) mendefinisikan ekspektasi respons nyata yang ia pakai dari *provider*; CI pada *provider* wajib memverifikasi perubahan kode tetap memenuhi seluruh kontrak consumer tersebut.
- **Konteks di Dunia Kerja:** *"Unit test Service Order hijau, tapi kontrak CDC milik aplikasi kasir gagal karena field `discount_total` berubah dari integer menjadi string."*
- **Bedanya dengan Istilah Mirip:** `Breaking-Change Gate` (`oasdiff`) membandingkan skema *provider* terhadap **versi lamanya sendiri**; CDC memverifikasi kompatibilitas terhadap **pemakaian aktual setiap consumer**.

---

## OpenAPI Static Linting & Codegen Drift

- **Inti Konsep:**
  - **OpenAPI Static Linting:** Memvalidasi kelengkapan dan konsistensi struktur `openapi.yml` (schema, tipe, contoh, dan respons `4xx`/`5xx`) sebelum kode di-generate (misal memakai `vacuum` atau `redocly`).
  - **Codegen Drift:** Ketidaksinkronan antara spesifikasi sumber (`openapi.yml`, SQL, `.proto`) dan kode hasil generate di repositori; dicegah di CI dengan pola `generate && git diff --exit-code`.
- **Konteks di Dunia Kerja:** *"CI gagal karena ada codegen drift: `openapi.yml` sudah diubah, tapi client TypeScript-nya belum di-generate ulang."*

---

## Tenant Isolation (Strict Multi-Tenancy)

- **Inti Konsep:** Isolasi ketat data dan akses antar-pelanggan (*tenant*) di seluruh query, cache key, antrean job, dan objek storage sehingga *tenant* A mustahil membaca atau mengubah sumber daya milik *tenant* B—umumnya mengembalikan `404 Not Found` (bukan `403`) untuk akses lintas tenant guna mencegah kebocoran eksistensi ID.
- **Konteks di Dunia Kerja:** *"Setiap query repository wajib menyertakan `WHERE tenant_id = $1` dari klaim auth server, bukan dari payload request klien."*
- **Bedanya dengan Istilah Mirip:** `IDOR` ([07](07-security-dan-supply-chain.md)) adalah kerentanan akibat kegagalan otorisasi objek secara umum; *Tenant Isolation* adalah jaminan arsitektural lintas batas organisasi/toko pada sistem multi-tenant.

---

## Webhook Replay & Signature Verification

- **Inti Konsep:** Pola pengamanan endpoint penerima webhook dari pemalsuan maupun pengiriman ulang (*replay attack*) dengan memverifikasi tanda tangan HMAC atas *raw request body*, menolak timestamp di luar jendela toleransi (misal >5 menit), dan mendeduplikasi `event_id` secara idempoten.
- **Konteks di Dunia Kerja:** *"Jangan proses webhook pembayaran sebelum signature HMAC dan `provider_event_id` unik dicek dalam satu transaksi atomik."*
- **Contoh Nyata:** Gateway pembayaran mengirim ulang webhook `payment.settled` akibat timeout jaringan; server memverifikasi header signature lalu melewati pemrosesan ulang karena `event_id` sudah tercatat.
