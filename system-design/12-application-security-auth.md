---
type: Learning Lesson
title: 12 — Keamanan Aplikasi & Autentikasi (AuthN/AuthZ & OWASP)
description: Menulis kode yang sekadar "berfungsi saat diuji dengan input normal" tidak cukup untuk produksi. Banyak kebocoran data terjadi bukan karena serangan kriptografi canggih, melainkan karena celah klasik seperti lupa mengece
tags:
  - system-design
status: active
generated:
  by: process:okf-bootstrap
  at: 2026-12-23T23:53:00+07:00
---

# 12 — Keamanan Aplikasi & Autentikasi (*AuthN/AuthZ & OWASP*)

Menulis kode yang sekadar "berfungsi saat diuji dengan input normal" tidak cukup untuk produksi. Banyak kebocoran data terjadi bukan karena serangan kriptografi canggih, melainkan karena celah klasik seperti lupa mengecek kepemilikan data (**IDOR**), merangkai string SQL, atau membocorkan *secret key*. Memahami fondasi keamanan aplikasi adalah syarat wajib agar sistem—termasuk kode yang dibantu AI—aman saat dirilis.

---

## 1. Teori & Cara Kerja

### A. Autentikasi (*AuthN*) vs. Otorisasi (*AuthZ*)

- **Authentication (*AuthN*) — "Siapa kamu?":** Memverifikasi identitas pengguna (email + password, OAuth, passkey). Jika gagal, kembalikan **`401 Unauthorized`**.
- **Authorization (*AuthZ*) — "Apa yang boleh kamu lakukan?":** Memeriksa apakah pengguna yang sudah login berhak mengakses atau mengubah *resource* tertentu (misal: hanya pemilik pesanan atau admin yang boleh melihat `ord_123`). Jika gagal, kembalikan **`403 Forbidden`** (atau `404` bila keberadaan resource itu sendiri rahasia).

### B. Penyimpanan Password & Manajemen Sesi

1. **Hashing Password (Jangan Pernah Enkripsi Dua Arah atau MD5/SHA-256 Polos):**
   - Gunakan algoritma hashing khusus password yang lambat secara sengaja dan memiliki *salt* unik per pengguna: **Argon2id** (pilihan utama modern) atau **bcrypt**.
   - Hashing cepat seperti `SHA-256` berbahaya untuk password karena GPU modern bisa menebak miliaran kombinasi per detik jika tabel `users` bocor.
2. **Session Cookie vs. JWT (*JSON Web Token*):**

| Aspek | Stateful Session Cookie | Stateless JWT (*Access Token*) |
| :--- | :--- | :--- |
| **Tempat Penyimpanan State** | Session ID disimpan di **Redis/DB**; browser hanya simpan ID acak | Data klaim (`sub`, `role`, `exp`) ditandatangani di token itu sendiri |
| **Revokasi (Logout / Blokir Instan)** | **Mudah dan instan** (hapus key session di Redis) | Sulit dicabut sebelum `exp` habis (harus tunggu kedaluwarsa atau pakai *denylist* di Redis) |
| **Penyimpanan Aman di Browser** | Cookie `HttpOnly; Secure; SameSite=Lax` (tidak bisa dibaca JS) | Hindari `localStorage` jika rentan XSS; simpan di memori atau cookie `HttpOnly` |
| **Cocok Untuk** | Aplikasi web SSR/SPA dengan domain utama sama | Komunikasi antar-layanan, mobile app, atau arsitektur *stateless* lintas gateway |

### C. Celah Keamanan Paling Umum (OWASP Top 10 Praktis)

```mermaid
flowchart LR
    Req["Request Masuk"] --> AuthN{"1. Token/Session Valid?"}
    AuthN -->|Tidak| E401["401 Unauthorized"]
    AuthN -->|Ya| AuthZ{"2. Pemilik Resource / Punya Role?"}
    AuthZ -->|Tidak| E403["403 Forbidden (Cegah IDOR!)"]
    AuthZ -->|Ya| Valid{"3. Validasi Input + Parameterized SQL"}
    Valid -->|Lolos| Exec["Eksekusi Aman"]
```

| Celah Keamanan | Mekanisme Serangan | Cara Pencegahan Wajib |
| :--- | :--- | :--- |
| **IDOR / BOLA** (*Broken Object Level Auth*) | User A mengganti URL `/v1/invoices/101` menjadi `/v1/invoices/102` milik User B | Selalu filter query dengan pemilik (`WHERE id = $1 AND user_id = $2`) |
| **SQL Injection** | Input berisi `' OR '1'='1` mengubah struktur query SQL | Selalu pakai **Parameterized Query / Prepared Statement**, jangan concatenasi string |
| **XSS** (*Cross-Site Scripting*) | Penyerang menyuntikkan `<script>` lewat input komentar/profil agar jalan di browser user lain | Escape output HTML, sanitasi rich-text dengan library tepercaya (mis. DOMPurify), pasang header **CSP** |
| **CSRF** (*Cross-Site Request Forgery*) | Situs jahat memaksa browser korban mengirim request ber-cookie ke situs kita | Gunakan cookie `SameSite=Lax/Strict` + verifikasi `Origin` / CSRF token pada mutasi state |
| **Secret Exposure & Supply Chain** | API key di-commit ke Git atau memakai paket npm/pip palsu/rentan | Simpan secret di *environment/secret manager*, audit dependensi, jangan *install* paket tanpa verifikasi |

---

## 2. Contoh Sederhana: Menutup Celah IDOR & SQL Injection

### Kode Rentan (Sering Lolos di Review Cepat / Kode AI Naif)

```ts
// ❌ BERBAHAYA:
// 1) Hanya cek "apakah sudah login", tapi lupa cek apakah invoice milik user itu! (IDOR)
// 2) Merangkai string SQL langsung (SQL Injection)
async function getInvoiceUnsafe(req: { userId?: string; params: { id: string } }, db: any) {
  if (!req.userId) return { status: 401 }
  const rows = await db.query(`SELECT * FROM invoices WHERE id = '${req.params.id}'`)
  return rows[0] ? { status: 200, data: rows[0] } : { status: 404 }
}
```

### Kode Aman (Boundary Validation + Parameterized Query + Ownership Scope)

```ts
// ✅ AMAN: Validasi format ID, pakai parameterized query, dan kunci kepemilikan di query
async function getInvoiceSafe(
  req: { userId?: string; params: { id: string } },
  db: { query: <T>(sql: string, params: unknown[]) => Promise<T[]> },
) {
  if (!req.userId) return { status: 401, body: { error: 'UNAUTHORIZED' } }

  const invoiceId = req.params.id.trim()
  if (!/^[0-9a-f-]{36}$/i.test(invoiceId)) {
    return { status: 400, body: { error: 'INVALID_ID' } }
  }

  const rows = await db.query<{ id: string; totalCents: number }>(
    'SELECT id, total_cents AS "totalCents" FROM invoices WHERE id = $1 AND user_id = $2 LIMIT 1',
    [invoiceId, req.userId],
  )

  if (!rows[0]) return { status: 404, body: { error: 'NOT_FOUND' } }
  return { status: 200, body: { data: rows[0] } }
}
```

---

## 3. Contoh Lebih Kompleks: Pola *Short-Lived Access Token + Refresh Token Rotation*

**Masalah:** Jika JWT *access token* diberi masa berlaku 30 hari agar user tidak sering login ulang, token yang dicuri akan tetap valid selama 30 hari penuh tanpa bisa dibatalkan server.

**Solusi Standar Produksi:**
1. **Access Token (JWT):** Masa berlaku singkat (**5–15 menit**). Dipakai untuk memanggil API secara cepat tanpa hit database sesi di setiap request.
2. **Refresh Token:** String acak panjang yang sulit ditebak (disimpan dalam bentuk hash di database/Redis), dikirim lewat cookie **`HttpOnly; Secure; SameSite=Strict`**, berlaku misalnya 7–14 hari.
3. **Token Rotation & Reuse Detection:** Setiap kali `/v1/auth/refresh` dipanggil, *refresh token* lama langsung hangus dan diganti token baru. Jika ada yang memakai ulang *refresh token* yang sudah hangus (tanda bahwa token mungkin dicuri), server segera mencabut seluruh sesi user tersebut.

---

## 4. Studi Kasus Nyata: Kebocoran 50.000 Invoice & Penyalahgunaan Endpoint Upload

Sebuah aplikasi SaaS B2B mendapati dua insiden berturut-turut setelah merilis fitur baru secara terburu-buru:
1. **Insiden 1 (IDOR):** Endpoint `GET /v1/invoices/download?invoice_id=10421` memakai ID sekuensial (`10421`, `10422`, ...) dan hanya mengecek apakah header `Authorization` ada, tanpa memverifikasi `invoice.company_id === currentUser.company_id`. Seseorang menulis skrip loop untuk mengunduh 50.000 PDF tagihan perusahaan lain.
   - **Perbaikan:** Terapkan *tenant/owner scoping* wajib di seluruh query repository (`WHERE id = $1 AND company_id = $2`), gunakan UUID/ULID, dan tambahkan *integration test* otomatis yang menguji akses lintas-tenant harus gagal (`403/404`).
2. **Insiden 2 (SSRF pada Fitur Import URL):** Fitur "Ambil Foto Profil dari URL" langsung menjalankan `fetch(req.body.imageUrl)` dari server backend. Penyerang mengirim `http://169.254.169.254/latest/meta-data/`—yaitu alamat internal *cloud metadata service* di mesin virtual cloud yang dapat diakses dari dalam server tanpa kata sandi—sehingga hampir berhasil membaca kredensial IAM server.
   - **Perbaikan:** Tolak skema selain `https://`, resolve DNS terlebih dahulu lalu blokir seluruh rentang IP privat/loopback/link-local (`127.0.0.0/8`, `10.0.0.0/8`, `169.254.0.0/16`), batasi ukuran respons, dan matikan *auto-redirect* ke alamat privat.

---

## 5. Cek Pemahaman / Latihan Mini

1. Mengapa menyimpan password dengan `SHA-256` (meski ditambah *salt*) jauh lebih berisiko daripada menggunakan **`Argon2id`** atau **`bcrypt`**?
2. Jelaskan mengapa celah **IDOR (Broken Object Level Authorization)** sangat sering lolos pada kode yang hanya memeriksa *middleware login*!
3. Apa keuntungan menyimpan *refresh token* di cookie `HttpOnly; Secure; SameSite=Strict` dibandingkan menyimpannya di `localStorage` browser?
4. Mengapa backend tidak boleh langsung memanggil `fetch(userProvidedUrl)` tanpa memvalidasi IP tujuan (*SSRF*)?
