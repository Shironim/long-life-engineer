---
type: Learning Lesson
title: "04 — OWASP Top 10 & Secure Coding"
description: Membedah kerentanan aplikasi paling kritis di produksi—SQLi/NoSQLi, SSRF & IMDSv2, IDOR/BOLA, mass assignment, unsafe deserialization, dan TOCTOU race conditions—lengkap dengan contoh kode rentan vs aman.
tags:
  - security-engineering
status: active
generated:
  by: process:swarm-expansion
  at: 2026-12-29T12:45:00+07:00
---

# 04 — OWASP Top 10 & Secure Coding

Kerentanan aplikasi di produksi jarang berasal dari eksploitasi *zero-day* kernel—sebagian besar justru berasal dari pola kode harian yang gagal memisahkan **data** dari **instruksi**, lupa memeriksa **kepemilikan objek**, atau mengabaikan **konkurensi** pada transaksi kritis.

---

## 1. Teori & Cara Kerja

### A. SQL Injection (SQLi) & NoSQL Injection (NoSQLi)
- **SQLi:** Terjadi saat input pengguna digabungkan langsung (*string concatenation*) ke dalam *query SQL*, memungkinkan penyerang mengubah struktur sintaks *query*. Solusi mutlak: **Parameterized Query / Prepared Statement** (memisahkan kode SQL dari data di level *driver/protocol*).
- **NoSQLi:** Pada MongoDB, jika *request JSON* diteruskan mentah ke *query filter*, penyerang dapat menyisipkan *query operator* seperti `{"username": "admin", "password": {"$ne": ""}}` untuk melewati login tanpa mengetahui *password*. Solusi: validasi skema tipe primitif secara ketat (mis. `z.string()` dengan Zod) agar objek operator ditolak sebelum menyentuh DB.

### B. SSRF (Server-Side Request Forgery) & Cloud Metadata IMDSv2
- **SSRF** terjadi ketika aplikasi mengambil URL dari input pengguna (misalnya *webhook tester*, *URL preview*, *HTML-to-PDF*) lalu melakukan *HTTP request* dari server. Penyerang mengarahkan server ke alamat internal seperti `http://169.254.169.254/latest/meta-data/iam/security-credentials/` (AWS IMDSv1) atau layanan internal di `127.0.0.1` / `10.0.0.0/8` untuk mencuri kredensial IAM sementara.
- **Trik Bypass Umum:** Jangan hanya memblokir string `"169.254.169.254"` atau `"localhost"`. Penyerang dapat memakai IP oktal/desimal (`http://2852039166`), IPv6 mapped (`[::ffff:169.254.169.254]`), *HTTP 302 redirect*, atau **DNS Rebinding**.
- **Pertahanan Berlapis:**
  1. Wajibkan **AWS IMDSv2** (*session-oriented*, butuh `PUT` dengan header `X-aws-ec2-metadata-token-ttl-seconds` dan `http-put-response-hop-limit=1`).
  2. Gunakan *egress proxy* khusus atau validasi IP hasil resolusi DNS tepat sebelum koneksi dibuka, tolak seluruh rentang *private/link-local/loopback*, dan matikan *auto-redirect* (atau validasi ulang setiap *hop*).

```mermaid
flowchart LR
    Attacker["Penyerang"] -->|"POST /preview {url: http://169.254.169.254/...}"| App["Web App / Worker"]

    subgraph VulnerablePath["Jalur Rentan (Tanpa Proteksi)"]
        App -->|"GET langsung (IMDSv1)"| IMDS1["Cloud Metadata IMDSv1"]
        IMDS1 -->|"IAM Temp Credentials Bocor!"| App
    end

    subgraph HardenedPath["Jalur Aman (Defense in Depth)"]
        App2["Web App + Egress Validator"] -->|"1. Resolve DNS & Tolak Private IP"| Proxy["Restricted Egress Proxy"]
        Proxy -->|"2. Hanya Public HTTPS Port 443"| PublicSite["Target Publik Sah"]
        IMDS2["IMDSv2 (Wajib PUT Token + Hop Limit 1)"] -.->|"Menolak GET polos"| App2
    end
```

### C. IDOR / BOLA (Broken Object Level Authorization)
- **BOLA (OWASP API1:2023)** adalah kerentanan API nomor satu: server memeriksa bahwa pengguna sudah login (*authenticated*), tetapi **lupa memeriksa apakah pengguna tersebut berhak mengakses objek `id` yang diminta** (mis. mengubah `GET /api/invoices/1042` menjadi `/api/invoices/1043`).
- Menggunakan UUID acak saja **bukan** perbaikan (*security by obscurity*); UUID bisa bocor lewat *log*, *Referer*, atau *endpoint* lain. Otorisasi wajib ditegakkan di *query* atau *policy layer* (`WHERE id = $1 AND owner_id = $2`).

### D. Mass Assignment
- Terjadi ketika *payload JSON* klien langsung diikat (*bind*) ke model ORM (`User.update(req.body)`), sehingga penyerang dapat menambahkan properti tersembunyi seperti `{"name": "Budi", "role": "ADMIN", "isVerified": true}`.
- Solusi: gunakan **DTO / Schema Allowlist eksplisit** (Zod/Pydantic/DTO) yang hanya mengambil *field* yang diizinkan untuk *endpoint* tersebut.

### E. Unsafe Deserialization
- Melakukan deserialisasi data *untrusted* dengan format yang dapat mengeksekusi kode atau menginstansiasi objek sembarang (seperti Python `pickle.loads`, Java `ObjectInputStream`, PHP `unserialize`, atau `yaml.load` tanpa `SafeLoader`) berujung pada **Remote Code Execution (RCE)**.
- Solusi: gunakan format data murni tanpa eksekusi tipe (**JSON**, **Protobuf**) dengan validasi skema ketat, atau `yaml.safe_load`.

### F. TOCTOU (Time-of-Check to Time-of-Use) Race Conditions
- Terjadi ketika aplikasi mengecek syarat (mis. `if (wallet.balance >= amount)`) lalu memperbarui saldo di langkah terpisah tanpa *locking* atau operasi atomik.
- Penyerang mengirimkan 10 *request* penarikan paralel secara bersamaan (*single-packet attack* pada HTTP/2). Semua 10 *request* membaca saldo awal yang sama sebelum satu pun selesai mengurangi saldo, menyebabkan *double-spend* (saldo minus).
- Solusi: gunakan **atomic conditional UPDATE** (`UPDATE wallets SET balance = balance - $1 WHERE id = $2 AND balance >= $1`) atau transaksi dengan `SELECT ... FOR UPDATE` + *idempotency key*.

### Tabel Ringkasan Kerentanan & Pertahanan Berlapis

| Kerentanan | Akar Masalah | Pertahanan Primer | Lapisan Defense in Depth |
| :--- | :--- | :--- | :--- |
| **SQLi / NoSQLi** | Input dicampur ke sintaks *query* | *Parameterized query* + validasi tipe ketat | *Least-privilege DB user*, *read-only replica* |
| **SSRF** | Server melakukan *fetch* ke URL *untrusted* | Validasi IP hasil resolusi + *allowlist domain* | **IMDSv2**, *network egress policy*, *no redirects* |
| **IDOR / BOLA** | Tidak cek kepemilikan objek | Scoped query (`AND tenant_id = ?`) + *policy engine* | *Row-Level Security (RLS)* di PostgreSQL |
| **Mass Assignment** | *Binding* `req.body` mentah ke ORM | DTO / *schema allowlist* (Zod/Joi) | Pisahkan tabel/kolom sensitif dari profil publik |
| **Unsafe Deserialization** | Format serialisasi mampu memicu kode | Gunakan JSON / Protobuf + skema validasi | *Sandbox/seccomp* pada *worker* pemroses |
| **TOCTOU Race** | *Check-then-act* tidak atomik | *Atomic conditional UPDATE* / `SELECT FOR UPDATE` | *Database `CHECK (balance >= 0)` constraint* + *idempotency key* |

---

## 2. Contoh Kode: Vulnerable vs Fixed

### A. NoSQLi, IDOR & Mass Assignment

```ts
// ❌ VULNERABLE: IDOR (tidak cek ownerId) + Mass Assignment (req.body langsung ke DB)
app.patch('/api/v1/orders/:orderId', requireAuth, async (req, res) => {
  const updated = await db.orders.update({
    where: { id: req.params.orderId }, // Siapa saja bisa ubah order milik user lain!
    data: req.body,                    // Penyerang bisa kirim { status: 'PAID', price: 0 }!
  })
  return res.json(updated)
})

// ✅ FIXED: Scoped ownership check (BOLA) + Strict Zod allowlist (Mass Assignment)
const UpdateOrderNoteSchema = z.object({
  shippingAddress: z.string().min(5).max(200),
  deliveryNote: z.string().max(140).optional(),
})

app.patch('/api/v1/orders/:orderId', requireAuth, async (req, res) => {
  const parsed = UpdateOrderNoteSchema.safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: 'Invalid input' })

  // Hanya ubah jika order benar-benar milik req.user.id dan belum diproses
  const result = await db.orders.updateMany({
    where: {
      id: req.params.orderId,
      userId: req.user.id,
      status: 'PENDING',
    },
    data: {
      shippingAddress: parsed.data.shippingAddress,
      deliveryNote: parsed.data.deliveryNote,
    },
  })

  if (result.count === 0) return res.status(404).json({ error: 'Order not found' })
  return res.status(200).json({ updated: true })
})
```

### B. TOCTOU Race Condition pada Penarikan Saldo

```ts
// ❌ VULNERABLE: Check-then-act tanpa atomisitas -> rentan double-spend saat request paralel
async function withdrawWeak(userId: string, amount: number) {
  const wallet = await db.query('SELECT balance FROM wallets WHERE user_id = $1', [userId])
  if (wallet.rows[0].balance < amount) throw new Error('Saldo tidak cukup')

  // Jendela race condition terjadi di sini!
  await db.query('UPDATE wallets SET balance = balance - $1 WHERE user_id = $2', [amount, userId])
}

// ✅ FIXED: Atomic conditional UPDATE + DB CHECK constraint (balance >= 0)
async function withdrawSafe(userId: string, amount: number): Promise<number> {
  if (!Number.isInteger(amount) || amount <= 0) throw new Error('Nominal tidak valid')

  const result = await db.query(
    `UPDATE wallets
     SET balance = balance - $1
     WHERE user_id = $2 AND balance >= $1
     RETURNING balance`,
    [amount, userId],
  )

  if (result.rowCount === 0) {
    throw new Error('Saldo tidak cukup atau akun tidak ditemukan')
  }
  return result.rows[0].balance
}
```

---

## 3. Insiden Nyata & Failure Modes

1. **SSRF ke Cloud Metadata (Capital One, 2019):** Penyerang mengeksploitasi *reverse proxy* yang meneruskan permintaan ke `169.254.169.254` (IMDSv1) dan memperoleh kredensial *IAM Role* sementara yang digunakan untuk mengunduh data ratusan juta pelanggan. Insiden ini mendorong AWS meluncurkan **IMDSv2** dan menjadikannya standar wajib.
2. **BOLA/IDOR pada API Publik (Optus 2022 & banyak kasus API fintech):** *Endpoint* yang tidak memverifikasi kepemilikan objek memungkinkan skrip sederhana melakukan enumerasi jutaan catatan pelanggan berdasarkan ID numerik berurutan.
3. **Race Condition Double-Spend pada Kupon & Dompet Digital:** Dengan teknik *HTTP/2 single-packet attack* (mengirim 20 *request* dalam satu paket TCP sehingga tiba di server dalam jendela sub-milidetik), kode *check-then-act* hampir selalu berhasil ditembus untuk menggandakan kupon diskon atau penarikan saldo.

---

## 4. Security Review Checklist

- [ ] Apakah seluruh *query SQL* menggunakan *parameterized queries* dan input NoSQL divalidasi menjadi tipe primitif (*string/number*)?
- [ ] Apakah setiap *endpoint* yang menerima ID resource memverifikasi kepemilikan (`userId` / `tenantId`) di sisi server?
- [ ] Apakah tidak ada `req.body` mentah yang langsung diteruskan ke `ORM.create()` atau `ORM.update()` tanpa *schema allowlist*?
- [ ] Apakah fitur yang melakukan *outbound HTTP request* ke URL dari pengguna memblokir IP privat/link-local pasca-resolusi DNS dan mematikan *blind redirect*?
- [ ] Apakah seluruh instans cloud sudah menonaktifkan IMDSv1 dan mewajibkan **IMDSv2**?
- [ ] Apakah tidak ada deserialisasi *untrusted* dengan `pickle`, `yaml.load`, atau `ObjectInputStream`?
- [ ] Apakah operasi finansial, kuota, dan kupon menggunakan *atomic SQL update*, *row locking*, *DB CHECK constraint*, serta *idempotency key*?

---

## 5. Cek Pemahaman

1. Mengapa mengganti *integer auto-increment* menjadi **UUID v4** tidak cukup untuk memperbaiki kerentanan **IDOR / BOLA**?
2. Bagaimana cara kerja **AWS IMDSv2** sehingga serangan *SSRF* berupa *HTTP GET* biasa tidak lagi bisa mencuri kredensial IAM instans EC2?
3. Mengapa **validasi saldo di level aplikasi** (`if balance >= amount`) tetap bisa ditembus saat menerima *request* paralel, dan bagaimana *atomic conditional `UPDATE`* mencegahnya?
