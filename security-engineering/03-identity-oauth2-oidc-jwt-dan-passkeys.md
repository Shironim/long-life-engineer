---
type: Learning Lesson
title: "03 — Identity: OAuth 2.1, OIDC, JWT & Passkeys"
description: Merancang arsitektur autentikasi dan otorisasi modern menggunakan OAuth 2.1 + PKCE, membedakan ID Token vs Access Token, menghindari jebakan JWT, menerapkan BFF pattern untuk SPA, dan mengadopsi WebAuthn/Passkeys.
tags:
  - security-engineering
status: active
generated:
  by: process:swarm-expansion
  at: 2026-12-29T12:45:00+07:00
---

# 03 — Identity: OAuth 2.1, OIDC, JWT & Passkeys

Kesalahan desain identitas adalah salah satu penyebab utama *account takeover*. Banyak aplikasi modern mencampuradukkan **Authentication** (*siapa kamu?*) dengan **Authorization** (*apa yang boleh kamu lakukan?*), atau menyimpan token sensitif di tempat yang mudah dicuri oleh skrip XSS.

---

## 1. Teori & Cara Kerja

### A. OAuth 2.1 + PKCE
- **OAuth 2.1** mengonsolidasikan praktik terbaik keamanan OAuth 2.0: menghapus *Implicit Flow* dan *Resource Owner Password Credentials (ROPC)* karena keduanya mengekspos token di URL atau memaksa klien menangani *password* secara langsung.
- **PKCE (*Proof Key for Code Exchange*)** kini **wajib untuk semua klien** (bukan hanya *mobile/SPA*):
  1. Klien membuat string acak `code_verifier` dan mengirim *hash*-nya (`code_challenge = BASE64URL(SHA256(code_verifier))`, metode `S256`) saat memulai login.
  2. Ketika menukar `authorization_code` menjadi token, klien harus mengirimkan `code_verifier` asli. Jika penyerang mencuri `authorization_code` di tengah jalan, mereka tetap tidak bisa menukarnya menjadi token.

### B. OIDC: ID Token vs Access Token
OpenID Connect (OIDC) adalah lapisan **Authentication** di atas OAuth 2.1. Dua token yang dihasilkan memiliki peran yang sama sekali berbeda:
- **ID Token (selalu JWT):** Bukti *siapa pengguna yang baru saja login* (`sub`, `email`, `auth_time`). Ditujukan **hanya untuk aplikasi klien** (`aud` = `client_id`). **Jangan pernah** mengirim ID Token sebagai `Bearer` token ke *backend Resource API*.
- **Access Token (JWT atau *opaque token*):** Bukti *izin akses* ke *Resource API* (`scope`, `aud` = URL/ID API). Harus berumur pendek (5–15 menit).

### C. Jebakan Keamanan JWT & Strategi Revokasi
JWT memudahkan verifikasi *stateless*, tetapi memiliki banyak jebakan fatal jika diimplementasikan sembarangan:
1. **`alg: none` & Algorithm Confusion:** Penyerang mengubah header JWT dari `RS256` (asimetris) menjadi `HS256` (simetris) lalu menandatanganinya menggunakan *public key* server yang memang terbuka untuk umum.
2. **Klaim Tidak Diverifikasi:** Hanya mengecek tanda tangan tanpa memvalidasi `iss` (*issuer*), `aud` (*audience*), dan `exp` (*expiry*) membuat token dari aplikasi lain diterima oleh API kita.
3. **Masalah Revokasi:** Karena JWT *stateless*, tombol *"Log out all devices"* atau pencabutan akses karyawan yang dipecat tidak langsung berlaku sampai token kedaluwarsa.
   - **Solusi Produksi:** Gunakan **Access Token berumur sangat pendek (5–10 menit)** + **Refresh Token Rotation** (setiap kali dipakai, refresh token lama hangus dan diganti baru; jika refresh token lama dipakai ulang, seluruh *token family* langsung dicabut karena terindikasi dicuri) + opsional *denylist* berbasis Redis (`jti`) untuk aksi berisiko tinggi.

### D. BFF (Backend-for-Frontend) Pattern untuk SPA
Menyimpan *Access Token* atau *Refresh Token* di `localStorage` atau `sessionStorage` browser membuat satu celah XSS saja cukup untuk mencuri token dan menguasai akun dari mana saja.
- Dengan **BFF Pattern**, *token exchange* OAuth 2.1 dan penyimpanan token dilakukan di *backend* BFF.
- Browser hanya menerima **session cookie** dengan flag `HttpOnly; Secure; SameSite=Lax` (atau `Strict`) yang tidak dapat dibaca JavaScript.

```mermaid
sequenceDiagram
    participant Browser as SPA (Browser)
    participant BFF as BFF Server (Confidential Client)
    participant IdP as Identity Provider (OIDC / OAuth 2.1)
    participant API as Downstream Resource API

    Browser->>BFF: GET /auth/login
    BFF->>BFF: Generate PKCE (verifier + S256 challenge) & state
    BFF-->>Browser: 302 Redirect ke IdP (/authorize + challenge + state)
    Browser->>IdP: Login (Passkey / MFA) & Consent
    IdP-->>Browser: 302 Redirect ke BFF /auth/callback?code=...&state=...
    Browser->>BFF: Forward code + state
    BFF->>IdP: POST /token (code + code_verifier + client_secret)
    IdP-->>BFF: ID Token + Short-lived Access Token + Refresh Token
    BFF->>BFF: Simpan token di encrypted server session (Redis)
    BFF-->>Browser: Set-Cookie: sid=... (HttpOnly; Secure; SameSite=Lax)

    Browser->>BFF: GET /api/orders (Cookie otomatis terkirim)
    BFF->>API: GET /orders (Authorization: Bearer <Access Token>)
    API-->>BFF: 200 OK (Orders JSON)
    BFF-->>Browser: 200 OK (Orders JSON)
```

### E. WebAuthn / Passkeys (Phishing-Resistant Auth)
- **Passkeys** (berbasis standar **FIDO2 / WebAuthn**) menggantikan *password* dan SMS OTP dengan kriptografi kunci publik berbasis perangkat (*hardware-backed authenticator* / *synced passkey*).
- **Anti-Phishing Secara Kriptografis:** Saat login, browser menandatangani *challenge* dari server bersama **origin domain** (`https://app.example.com`). Jika pengguna tertipu membuka situs *phishing* `https://app-example.com`, *authenticator* menolak menandatangani *challenge* karena *origin* tidak cocok—sesuatu yang tidak bisa dicegah oleh OTP 6-digit.

### Tabel Trade-off Pola Autentikasi Web

| Pola | Keamanan terhadap XSS | Keamanan terhadap CSRF | Kemudahan Revokasi | Kompleksitas Infrastruktur |
| :--- | :--- | :--- | :--- | :--- |
| **JWT di `localStorage`** | **Rendah** (langsung dicuri JS) | Tinggi (tidak dikirim otomatis) | Sulit (menunggu `exp`) | Rendah |
| **Server Session Cookie (`HttpOnly`)** | **Tinggi** (tidak terbaca JS) | Sedang (butuh `SameSite` + CSRF token) | **Instan** (hapus di Redis) | Rendah–Sedang |
| **BFF + OAuth 2.1 + PKCE** | **Tinggi** (token tidak pernah ke browser) | Tinggi (`SameSite=Lax` + CSRF) | **Instan** (hapus sesi BFF + revoke) | Sedang (butuh komponen BFF) |
| **WebAuthn / Passkeys** | Tidak relevan untuk sesi; melindungi fase login | Tahan *phishing* & *replay* | Cabut *credential ID* di DB | Sedang (perlu *account recovery*) |

---

## 2. Contoh Kode: Vulnerable vs Fixed (Verifikasi JWT & Penyimpanan Sesi)

### Vulnerable (Algorithm Confusion, Tanpa Validasi `aud`/`iss`, Token di `localStorage`)

```ts
import jwt from 'jsonwebtoken'

// ❌ VULNERABLE: Tidak membatasi algoritma, tidak cek aud/iss!
// Penyerang dapat mengirim header {"alg": "HS256"} ditandatangani dengan publicKey!
export function verifyTokenWeak(token: string, publicKey: string) {
  return jwt.verify(token, publicKey)
}

// ❌ VULNERABLE (Frontend): Token mudah dieksfiltrasi jika ada 1 celah XSS
function onLoginSuccessWeak(accessToken: string) {
  localStorage.setItem('access_token', accessToken)
}
```

### Fixed (Strict Algorithm Allowlist, Claim Validation & HttpOnly Session Cookie)

```ts
import jwt, { JwtPayload } from 'jsonwebtoken'
import type { Response } from 'express'

// ✅ FIXED: Pin algoritma asimetris secara eksplisit, validasi iss, aud, dan clockTolerance
export function verifyAccessTokenStrict(token: string, publicKey: string): JwtPayload {
  const payload = jwt.verify(token, publicKey, {
    algorithms: ['RS256'], // Tolak 'none' dan 'HS256' secara tegas
    issuer: 'https://auth.example.com',
    audience: 'https://api.example.com',
    clockTolerance: 5,
  })

  if (typeof payload === 'string' || !payload.sub) {
    throw new Error('Invalid JWT subject')
  }
  return payload
}

// ✅ FIXED (BFF): Set session ID pada cookie HttpOnly, Secure, SameSite
export function setSessionCookie(res: Response, sessionId: string): void {
  res.cookie('sid', sessionId, {
    httpOnly: true,   // Tidak bisa diakses via document.cookie (mitigasi XSS)
    secure: true,     // Hanya dikirim lewat HTTPS
    sameSite: 'lax',  // Mitigasi CSRF pada navigasi lintas situs
    path: '/',
    maxAge: 1000 * 60 * 60 * 8, // 8 jam
  })
}
```

---

## 3. Insiden Nyata & Failure Modes

1. **JWT Key Confusion (`RS256` -> `HS256`):** Banyak implementasi awal library JWT menerima kunci publik RSA sebagai *HMAC secret* ketika header token diubah menjadi `HS256`. Penyerang cukup mengunduh `/.well-known/jwks.json` yang publik lalu mencetak token admin sendiri.
2. **MFA Fatigue & Real-Time Phishing Proxy (Evilginx):** Penyerang menggunakan *reverse proxy* *phishing* untuk mencegat *password* sekaligus kode TOTP/SMS secara *real-time* dan mencuri *session cookie*. Insiden besar seperti Uber (2022) dan Twilio (2022) mendorong industri bermigrasi ke **FIDO2 / WebAuthn Passkeys** yang terikat pada *origin*.
3. **Refresh Token Tanpa Deteksi Reuse:** Ketika *refresh token* jangka panjang (30–90 hari) bocor tanpa mekanisme *rotation + reuse detection*, penyerang bisa mempertahankan akses diam-diam selama berbulan-bulan meski pengguna sudah mengganti *password*.

---

## 4. Security Review Checklist

- [ ] Apakah seluruh alur OAuth menggunakan **Authorization Code + PKCE (`S256`)** dan tidak ada *Implicit Flow* atau *ROPC*?
- [ ] Apakah *Resource API* menolak **ID Token** dan hanya menerima **Access Token** dengan klaim `aud` dan `scope` yang tepat?
- [ ] Apakah verifikasi JWT mengunci `algorithms` secara eksplisit (mis. `['EdDSA']` atau `['RS256']`) serta memvalidasi `iss`, `aud`, dan `exp`?
- [ ] Apakah aplikasi web SPA menghindari penyimpanan token di `localStorage` dan menggunakan **BFF + `HttpOnly; Secure; SameSite` cookie**?
- [ ] Apakah *Refresh Token* menerapkan *rotation* dan *reuse detection*, serta dicabut saat *password reset* atau *logout*?
- [ ] Apakah akun admin/berisiko tinggi sudah mewajibkan MFA tahan *phishing* (**WebAuthn / Passkeys**)?

---

## 5. Cek Pemahaman

1. Apa perbedaan peran **ID Token** dan **Access Token** di OIDC, dan mengapa berbahaya jika *backend API* menerima ID Token untuk otorisasi?
2. Bagaimana mekanisme **PKCE** mencegah pencurian `authorization_code` dimanfaatkan oleh aplikasi berbahaya lain di perangkat pengguna?
3. Mengapa **WebAuthn / Passkeys** kebal terhadap serangan *phishing reverse proxy* (*man-in-the-middle*), sedangkan kode OTP 6-digit (TOTP/SMS) tetap bisa ditembus?
