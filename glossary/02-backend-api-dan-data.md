# 02. Backend, API & Data

Istilah-istilah berikut sering terdengar saat tim backend merancang kontrak API, mengoptimalkan query database, atau menangani integrasi antar-layanan.

---

## Stateless vs Stateful

- **Inti Konsep:**
  - **Stateless:** Server tidak menyimpan memori sesi/kondisi client di antara satu request dan request berikutnya; setiap request harus membawa seluruh informasi yang dibutuhkan (misal token JWT).
  - **Stateful:** Server mengingat kondisi interaksi sebelumnya di memori lokal atau sesi (misal koneksi WebSocket aktif atau session in-memory).
- **Konteks di Dunia Kerja:** *"API kita harus stateless supaya gampang di-scale horizontal di belakang load balancer."*
- **Contoh Nyata:** REST API dengan header `Authorization: Bearer <token>` bersifat *stateless*—request pertama bisa masuk ke Server A dan request kedua ke Server B tanpa masalah.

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

## Schema, Migration, & Zero-Downtime Migration (Expand-Contract)

- **Inti Konsep:**
  - **Schema:** Struktur resmi tabel, kolom, tipe data, dan relasi di database (atau struktur JSON/Protobuf).
  - **Migration:** Skrip perubahan struktur database yang tercatat versinya (*versioned*).
  - **Expand-Contract:** Pola mengubah kolom/tabel di produksi tanpa mematikan aplikasi (*zero-downtime*) melalui 3 tahap: tambah kolom baru (*expand*), migrasikan pembacaan/penulisan kode, lalu hapus kolom lama (*contract*).
- **Konteks di Dunia Kerja:** *"Jangan langsung rename kolom `name` jadi `full_name` di satu deploy karena server versi lama masih query `name`—pakai pola expand-contract."*

---

## ORM vs Query Builder vs Raw SQL

- **Inti Konsep:**
  - **ORM (*Object-Relational Mapping*):** Memetakan tabel database ke objek/kelas di bahasa pemrograman (contoh: Prisma, Eloquent, GORM, SQLAlchemy).
  - **Query Builder:** Menyusun perintah SQL secara terprogram menggunakan method rantai (contoh: Knex, Kysely) tanpa abstraksi model penuh.
  - **Raw SQL:** Menulis query SQL murni langsung untuk kontrol penuh dan performa maksimal.
- **Konteks di Dunia Kerja:** *"Untuk CRUD biasa pakai ORM saja biar cepat, tapi untuk report analitik yang join banyak tabel, tulis Raw SQL."*

---

## N+1 Query Problem

- **Inti Konsep:** Bug performa klasik ketika aplikasi menjalankan **1 query** untuk mengambil N data induk, lalu secara tidak sadar menjalankan **N query tambahan** di dalam loop untuk mengambil relasi tiap data.
- **Konteks di Dunia Kerja:** *"Halaman daftar order ini lambat karena kena N+1 query saat ambil nama customer—pakai eager loading atau `WHERE IN`."*
- **Contoh Nyata:** Mengambil 100 artikel (`1 query`), lalu di dalam `for` loop memanggil `article.author.name` yang memicu `SELECT * FROM users WHERE id = ?` sebanyak 100 kali (total 101 query).

---

## ACID vs Eventual Consistency

- **Inti Konsep:**
  - **ACID (*Atomicity, Consistency, Isolation, Durability*):** Jaminan transaksi database relasional bahwa perubahan data bersifat "semua berhasil atau semua batal" dan langsung konsisten saat itu juga.
  - **Eventual Consistency:** Model di sistem terdistribusi di mana data di semua node/layanan tidak langsung sama seketika setelah ditulis, tetapi dijamin akan sinkron dalam hitungan milidetik hingga detik berikutnya.
- **Konteks di Dunia Kerja:** *"Saldo dompet wajib ACID, tapi jumlah likes atau sinkronisasi search index boleh eventual consistency."*

---

## Optimistic Locking vs Pessimistic Locking

- **Inti Konsep:** Dua strategi mencegah dua proses menimpa data yang sama secara bersamaan (*race condition*):
  - **Pessimistic Locking:** Mengunci baris data di database (`SELECT ... FOR UPDATE`) sejak awal hingga transaksi selesai, memaksa proses lain menunggu.
  - **Optimistic Locking:** Tidak mengunci di awal, tetapi membawa nomor `version` atau `updated_at`; saat menyimpan, sistem mengecek apakah versinya masih sama—jika sudah berubah, transaksi ditolak dan diulang.
- **Konteks di Dunia Kerja:** *"Karena konflik edit jarang terjadi, pakai optimistic locking saja pakai kolom `version` supaya database tidak macet kena lock."*

---

## Rate Limiting, Throttling, & Backpressure

- **Inti Konsep:**
  - **Rate Limiting:** Membatasi jumlah maksimum request per pengguna/IP dalam rentang waktu tertentu (misal 100 req/menit); kelebihannya ditolak (`429 Too Many Requests`).
  - **Throttling:** Memperlambat laju pemrosesan atau respons agar sistem tidak kewalahan.
  - **Backpressure:** Mekanisme di mana komponen hilir (*consumer*) yang kewalahan memberi sinyal ke komponen hulu (*producer*) untuk berhenti mengirim atau memperlambat aliran data.
- **Konteks di Dunia Kerja:** *"Worker kita kehabisan memori karena queue membanjiri; kita perlu terapkan backpressure atau batasi concurrency-nya."*

---

## Dead Letter Queue (DLQ) & Outbox Pattern

- **Inti Konsep:**
  - **Dead Letter Queue (DLQ):** Antrean khusus untuk menampung pesan/job yang gagal diproses berkali-kali agar tidak menyumbat antrean utama dan bisa diinvestigasi nanti.
  - **Outbox Pattern:** Pola menyimpan event yang akan dikirim ke message broker ke dalam tabel `outbox` di **transaksi database yang sama** dengan perubahan data bisnis, lalu worker terpisah mengirimkannya—menjamin tidak ada event yang hilang jika broker sedang mati.
- **Konteks di Dunia Kerja:** *"Jangan langsung publish ke Kafka di tengah transaksi DB; pakai Outbox Pattern supaya kalau commit gagal, event tidak terkirim."*

---

## Cache Invalidation, TTL, & Cache Stampede

- **Inti Konsep:**
  - **TTL (*Time-To-Live*):** Batas waktu hidup data di cache sebelum otomatis kedaluwarsa.
  - **Cache Invalidation:** Proses menghapus atau memperbarui cache ketika data asli di database berubah agar pengguna tidak melihat data basi (*stale*).
  - **Cache Stampede:** Kondisi saat cache kunci populer tiba-tiba kedaluwarsa, lalu ribuan request masuk bersamaan dan semuanya menghantam database sekaligus untuk membangun ulang cache tersebut.
- **Konteks di Dunia Kerja:** *"Pasang lock/singleflight di cache layer biar tidak kena cache stampede waktu flash sale."*

---

## Pagination: Offset vs Cursor (Keyset)

- **Inti Konsep:**
  - **Offset Pagination (`LIMIT 20 OFFSET 1000`):** Mengambil halaman berdasarkan nomor halaman/lompatan baris. Mudah dipakai, tetapi lambat di halaman dalam dan data bisa bergeser/duplikat jika ada baris baru masuk.
  - **Cursor / Keyset Pagination (`WHERE id > last_id LIMIT 20`):** Mengambil halaman berikutnya berdasarkan penanda item terakhir. Sangat cepat dan konsisten untuk *infinite scroll* atau data yang sering berubah.
- **Konteks di Dunia Kerja:** *"Feed timeline jangan pakai offset pagination karena kalau ada post baru masuk, item-nya bakal ke-duplikat pas user scroll."*
