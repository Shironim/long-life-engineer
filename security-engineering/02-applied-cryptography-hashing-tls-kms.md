---
type: Learning Lesson
title: "02 — Applied Cryptography: Hashing, TLS & KMS"
description: Memahami primitif kriptografi produksi—AES-256-GCM, RSA vs Ed25519, Argon2id untuk password, HMAC tahan timing attack, TLS 1.3 handshake, serta envelope encryption dan rotasi kunci menggunakan KMS.
tags:
  - security-engineering
status: active
generated:
  by: process:swarm-expansion
  at: 2026-12-29T12:45:00+07:00
---

# 02 — Applied Cryptography: Hashing, TLS & KMS

Aturan emas kriptografi terapan adalah **"Don't roll your own crypto"**—jangan merancang algoritma sendiri, tetapi insinyur **wajib memahami cara memilih dan merangkai primitif kriptografi standar dengan benar**. Sebagian besar kebocoran kriptografi di produksi terjadi bukan karena algoritma AES atau RSA ditembus secara matematis, melainkan karena salah mode enkripsi, *nonce* yang dipakai ulang, atau kunci yang dikelola buruk.

---

## 1. Teori & Cara Kerja

### A. Enkripsi Simetris: AES-256-GCM (AEAD)
- **Simetris** menggunakan satu kunci rahasia yang sama untuk enkripsi dan dekripsi; sangat cepat (didukung instruksi perangkat keras AES-NI).
- Selalu gunakan mode **AEAD (*Authenticated Encryption with Associated Data*)** seperti **AES-256-GCM** atau **ChaCha20-Poly1305**. AEAD menjamin kerahasiaan (*confidentiality*) **sekaligus** integritas (*authenticity*) melalui *authentication tag*.
- **Hindari AES-ECB** (pola blok identik terlihat jelas) dan **AES-CBC tanpa MAC** (rentan *Padding Oracle Attack*).
- **Aturan Kritis Nonce/IV:** Pada AES-GCM, *nonce* (96-bit / 12 byte) **tidak boleh pernah dipakai ulang** dengan kunci yang sama. Satu kali pengulangan *nonce* memungkinkan penyerang membongkar *plaintext* dan memalsukan *authentication tag*.

### B. Kriptografi Asimetris: RSA vs Ed25519 / ECDSA
- Menggunakan pasangan **Public Key** dan **Private Key**. Dipakai untuk tanda tangan digital (*digital signature*) dan pertukaran kunci (*key exchange*), **bukan** untuk mengenkripsi data berukuran besar secara langsung.
- **Ed25519** (berbasis kurva eliptik Curve25519) kini menjadi standar modern untuk *digital signature*: ukuran kunci sangat kecil (32 byte), sangat cepat, deterministik (tidak rentan *weak RNG* seperti ECDSA), dan tahan terhadap banyak kelas *side-channel attack*.
- **RSA-2048/3072** masih luas dipakai demi kompatibilitas sistem lama, namun jauh lebih lambat dan membutuhkan *padding* yang tepat (**OAEP** untuk enkripsi, **PSS** untuk tanda tangan—hindari PKCS#1 v1.5 untuk enkripsi baru).

### C. Password Hashing: Argon2id vs bcrypt
- *Hash* kriptografis cepat seperti **SHA-256** atau **SHA-512** (meski diberi *salt*) **salah besar untuk password** karena GPU modern dapat menebak miliaran kombinasi per detik.
- Gunakan **Password Hashing Function** yang lambat secara sengaja dan **memory-hard**:
  - **Argon2id** (rekomendasi OWASP #1): tahan serangan GPU/ASIC (*memory-hard*) sekaligus tahan *side-channel attack*.
  - **bcrypt**: masih aman jika memakai *cost factor* ≥ 12, namun memiliki batas panjang input 72 byte dan tidak se-efisien Argon2id dalam menahan serangan ASIC.

### D. HMAC & Constant-Time Comparison
- **HMAC-SHA256** memverifikasi integritas dan keaslian pesan (misalnya *signature webhook* pembayaran) menggunakan kunci rahasia bersama.
- Jangan pernah membandingkan *signature* dengan operator `===` biasa karena perbandingan berhenti di byte pertama yang berbeda—membuka celah **Timing Attack** yang memungkinkan penyerang menebak *HMAC* byte demi byte. Selalu gunakan *constant-time comparison* (`crypto.timingSafeEqual`).

### E. TLS 1.3 Handshake & Envelope Encryption (KMS)
- **TLS 1.3** memangkas *handshake* menjadi **1-RTT**, menghapus algoritma lemah (RSA key exchange, SHA-1, RC4, mode CBC), dan mewajibkan **Perfect Forward Secrecy (ECDHE)**—artinya jika *private key* sertifikat server bocor di masa depan, rekaman trafik masa lalu tetap tidak bisa didekripsi.
- **Envelope Encryption** menyelesaikan masalah enkripsi data besar dengan KMS:
  1. Aplikasi meminta KMS menghasilkan **DEK (*Data Encryption Key*)** dalam bentuk *plaintext* (sementara di RAM) dan *encrypted DEK* (terenkripsi oleh **KEK / Master Key** di dalam KMS).
  2. Data dienkripsi lokal menggunakan DEK (AES-256-GCM), lalu DEK *plaintext* langsung dihapus dari memori.
  3. *Ciphertext* disimpan bersama *encrypted DEK* dan `key_version`.
  4. **Key Rotation:** Saat KEK dirotasi di KMS, kita cukup mendekripsi ulang *encrypted DEK* kecil (atau membiarkan KMS mengelola versi KEK) tanpa harus mendekripsi-enkripsi ulang terabyte data di disk.

```mermaid
sequenceDiagram
    participant App as Application Service
    participant KMS as Cloud KMS (KEK / Master Key)
    participant DB as Database / Object Storage

    Note over App,DB: Alur Write (Envelope Encryption)
    App->>KMS: GenerateDataKey(KeyId: "alias/pii-kek")
    KMS-->>App: Plaintext DEK + Encrypted DEK (wrapped by KEK v2)
    App->>App: AES-256-GCM Encrypt(PII, Plaintext DEK, random 12B Nonce)
    App->>App: Zeroize Plaintext DEK dari RAM
    App->>DB: Simpan { ciphertext, iv, authTag, encryptedDek, kekVersion: "v2" }

    Note over App,DB: Alur Read (Dekripsi)
    App->>DB: Ambil record terenkripsi
    DB-->>App: { ciphertext, iv, authTag, encryptedDek }
    App->>KMS: Decrypt(encryptedDek)
    KMS-->>App: Plaintext DEK
    App->>App: AES-256-GCM Decrypt & Verify authTag
```

### Tabel Trade-off Primitif Kriptografi

| Kebutuhan | Pilihan Rekomendasi | Alternatif | Hindari | Catatan Produksi |
| :--- | :--- | :--- | :--- | :--- |
| **Enkripsi Data (At-Rest)** | AES-256-GCM | ChaCha20-Poly1305 | AES-ECB, AES-CBC tanpa MAC | Wajib *nonce* unik 96-bit setiap enkripsi |
| **Tanda Tangan Digital** | Ed25519 | ECDSA P-256, RSA-PSS | RSA-1024, DSA, SHA-1 | Ed25519 cepat, kunci ringkas, bebas *RNG bug* |
| **Hashing Password** | Argon2id | scrypt, bcrypt (cost ≥12) | MD5, SHA-1, SHA-256(+salt) | Atur parameter memori/waktu ~250–500ms di server |
| **Verifikasi Webhook** | HMAC-SHA256 | Ed25519 signature | `SHA256(secret + body)` | `SHA256(secret+body)` rentan *length extension*; pakai `timingSafeEqual` |
| **Transport Security** | TLS 1.3 | TLS 1.2 (AEAD + ECDHE only) | TLS 1.0/1.1, SSLv3 | Aktifkan HSTS & sertifikat otomatis (ACME) |

---

## 2. Contoh Kode: Vulnerable vs Fixed (Enkripsi & Verifikasi Webhook)

### Vulnerable (AES-CBC Tanpa Auth, IV Statis, dan Perbandingan HMAC Tidak Aman)

```ts
import crypto from 'node:crypto'

// ❌ VULNERABLE: IV statis, tidak ada authentication tag, dan compare tidak constant-time
const STATIC_IV = Buffer.alloc(16, 0)

export function encryptWeak(plaintext: string, key: Buffer): string {
  const cipher = crypto.createCipheriv('aes-256-cbc', key, STATIC_IV)
  return cipher.update(plaintext, 'utf8', 'hex') + cipher.final('hex')
}

export function verifyWebhookWeak(payload: string, sigHeader: string, secret: string): boolean {
  const expected = crypto.createHmac('sha256', secret).update(payload).digest('hex')
  return expected === sigHeader // Rentan timing attack!
}
```

### Fixed (AES-256-GCM dengan Nonce Acak + AAD & Constant-Time HMAC)

```ts
import crypto from 'node:crypto'

// ✅ FIXED: AES-256-GCM (AEAD) dengan random 12-byte nonce dan AAD pengikat konteks
export function encryptAead(plaintext: string, key: Buffer, aad: string): string {
  const iv = crypto.randomBytes(12) // Unik untuk setiap operasi enkripsi
  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv)
  cipher.setAAD(Buffer.from(aad, 'utf8'))

  const encrypted = Buffer.concat([cipher.update(plaintext, 'utf8'), cipher.final()])
  const authTag = cipher.getAuthTag() // 16 byte tag integritas

  return Buffer.concat([iv, authTag, encrypted]).toString('base64')
}

export function decryptAead(blobBase64: string, key: Buffer, aad: string): string {
  const raw = Buffer.from(blobBase64, 'base64')
  const iv = raw.subarray(0, 12)
  const authTag = raw.subarray(12, 28)
  const ciphertext = raw.subarray(28)

  const decipher = crypto.createDecipheriv('aes-256-gcm', key, iv)
  decipher.setAAD(Buffer.from(aad, 'utf8'))
  decipher.setAuthTag(authTag)

  return Buffer.concat([decipher.update(ciphertext), decipher.final()]).toString('utf8')
}

export function verifyWebhookSafe(payload: Buffer, sigHex: string, secret: string): boolean {
  const expected = crypto.createHmac('sha256', secret).update(payload).digest()
  const provided = Buffer.from(sigHex, 'hex')
  if (expected.length !== provided.length) return false
  return crypto.timingSafeEqual(expected, provided)
}
```

---

## 3. Insiden Nyata & Failure Modes

1. **AES-GCM Nonce Reuse:** Ketika sebuah layanan memakai *counter* di memori untuk *nonce* AES-GCM lalu *container* di-*restart* tanpa menyimpan *state* counter, *nonce* kembali ke `0`. Menggunakan ulang *nonce* pada kunci yang sama langsung membocorkan XOR dua *plaintext* dan menghancurkan integritas GCM (*Forbidden Attack*).
2. **Kebocoran Password Hash Cepat (LinkedIn 2012 & insiden serupa):** Penggunaan SHA-1 tanpa *salt* atau SHA-256 biasa memungkinkan penyerang membongkar jutaan kata sandi dalam hitungan jam memakai klaster GPU begitu *database dump* bocor.
3. **Padding Oracle pada AES-CBC:** Server yang membedakan pesan error *"Invalid Padding"* vs *"Invalid JSON"* setelah dekripsi AES-CBC secara efektif memberi penyerang *oracle* untuk mendekripsi seluruh *ciphertext* tanpa mengetahui kunci rahasia.

---

## 4. Security Review Checklist

- [ ] Apakah semua enkripsi simetris menggunakan mode AEAD (**AES-256-GCM** atau **ChaCha20-Poly1305**) dengan *nonce* acak unik dari CSPRNG?
- [ ] Apakah seluruh *password* pengguna di-*hash* memakai **Argon2id** (atau *bcrypt* dengan *cost* memadai), bukan SHA-256/MD5?
- [ ] Apakah setiap verifikasi HMAC, *API key*, atau *reset token* memakai fungsi perbandingan *constant-time* (`timingSafeEqual`)?
- [ ] Apakah enkripsi data di aplikasi menggunakan **Envelope Encryption** berbasis KMS sehingga *Master Key (KEK)* tidak pernah meninggalkan HSM/KMS?
- [ ] Apakah tersedia prosedur rotasi kunci (*key rotation*) otomatis yang sudah diuji tanpa memutus pembacaan data lama?
- [ ] Apakah TLS 1.3 (minimal TLS 1.2 dengan cipher AEAD + ECDHE) diwajibkan untuk trafik eksternal maupun internal?

---

## 5. Cek Pemahaman

1. Mengapa **SHA-256 + random salt** tetap dianggap tidak aman untuk menyimpan *password* pengguna di produksi?
2. Apa dampak keamanan jika dua pesan berbeda dienkripsi dengan **AES-256-GCM** memakai kunci dan *nonce* yang sama?
3. Bagaimana **Envelope Encryption** membuat proses rotasi *Master Key* di KMS tetap cepat meskipun kita menyimpan 50 TB data terenkripsi?
