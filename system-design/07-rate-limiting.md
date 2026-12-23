---
type: Learning Lesson
title: 07 — Rate Limiting & Backpressure
description: "Rate Limiting membatasi jumlah request yang boleh dilakukan oleh satu client/IP/API key dalam rentang waktu tertentu. Backpressure adalah mekanisme sistem untuk menolak atau memperlambat pekerjaan masuk ketika kapasitas "
tags:
  - system-design
status: active
generated:
  by: process:okf-bootstrap
  at: 2026-12-23T23:53:00+07:00
---

# 07 — Rate Limiting & Backpressure

**Rate Limiting** membatasi jumlah request yang boleh dilakukan oleh satu client/IP/API key dalam rentang waktu tertentu. **Backpressure** adalah mekanisme sistem untuk menolak atau memperlambat pekerjaan masuk ketika kapasitas internalnya hampir penuh, agar seluruh sistem tidak ikut kolaps.

---

## 1. Teori & Cara Kerja

Tanpa Rate Limiting:
- Satu bug di script client (loop `while true` memanggil API) atau serangan *brute-force* pada `/login` bisa menghabiskan seluruh koneksi database dan membuat semua pengguna lain mengalami downtime.

Algoritma Rate Limiting yang paling sering dipakai:

| Algoritma | Cara Kerja | Kelebihan & Kekurangan |
| :--- | :--- | :--- |
| **Fixed Window Counter** | Hitung request per menit (`12:01`, `12:02`). Reset tiap ganti menit. | Sangat hemat memori, tapi ada celah *burst* 2x di perbatasan menit (`12:01:59` + `12:02:00`). |
| **Sliding Window Log / Counter** | Menghitung request dalam jendela waktu bergeser (misal 60 detik terakhir). | Akurat tanpa celah perbatasan, butuh sedikit lebih banyak memori/operasi. |
| **Token Bucket** | Ember diisi token secara berkala (`refillRate`), maksimal `capacity`. Tiap request mengambil 1 token. | **Mengizinkan *burst* singkat yang wajar** sambil menjaga rata-rata jangka panjang. Standar industri (AWS, Stripe, Nginx). |

---

## 2. Contoh Sederhana (*Token Bucket* in-memory)

### Pseudocode

```text
class TokenBucket(capacity, refillPerSecond):
    tokens = capacity
    lastRefillTime = now()

    function allowRequest():
        elapsed = now() - lastRefillTime
        tokens = min(capacity, tokens + elapsed * refillPerSecond)
        lastRefillTime = now()

        if tokens >= 1:
            tokens = tokens - 1
            return true
        return false
```

### Implementasi Kode Nyata (TypeScript)

```ts
class TokenBucket {
  private tokens: number
  private lastRefillMs: number

  constructor(
    private readonly capacity: number,
    private readonly refillPerSec: number,
  ) {
    this.tokens = capacity
    this.lastRefillMs = Date.now()
  }

  allow(nowMs = Date.now()): boolean {
    const elapsedSec = Math.max(0, (nowMs - this.lastRefillMs) / 1000)
    this.tokens = Math.min(this.capacity, this.tokens + elapsedSec * this.refillPerSec)
    this.lastRefillMs = nowMs

    if (this.tokens >= 1) {
      this.tokens -= 1
      return true
    }
    return false
  }
}
```

---

## 3. Contoh Lebih Kompleks: Distributed Rate Limiter dengan Redis (Multi-Instance)

**Masalah:** Jika kamu punya 4 server API di belakang Load Balancer, Rate Limiter di memori lokal tiap server tidak akurat (user bisa mengirim `limit × 4` request). Kita butuh penyimpanan bersama (**Redis**) yang mengeksekusi cek + tambah secara **atomik** (pakai Lua script atau `INCR` + `EXPIRE`) agar tidak terjadi *race condition*.

### Contoh Kontrak Respons HTTP `429` yang Benar

```http
HTTP/1.1 429 Too Many Requests
Retry-After: 30
X-RateLimit-Limit: 60
X-RateLimit-Remaining: 0
Content-Type: application/json

{"error": "rate_limit_exceeded", "message": "Terlalu banyak percobaan. Coba lagi dalam 30 detik."}
```

Memberikan header `Retry-After` sangat penting agar client yang baik (dan SDK) tahu kapan harus mencoba ulang alih-alih langsung membanjiri server lagi.

---

## 4. Studi Kasus Nyata: Melindungi Endpoint `/auth/login` & `/otp/send`

Endpoint seperti kirim OTP SMS/WhatsApp punya **biaya uang nyata per request** (misal Rp300/SMS) dan rawan disalahgunakan (*SMS pumping attack*).
Dengan menerapkan **Layered Rate Limiting**:
1. **Di Edge/Reverse Proxy (Cloudflare/Nginx):** Batasi per IP address (misal 20 req/menit) untuk menyaring bot sebelum menyentuh aplikasi.
2. **Di Application Layer:** Batasi per `phone_number` atau `user_id` di Redis (misal maksimal 3 kali kirim OTP per 10 menit).
3. **Backpressure pada Worker:** Jika antrian OTP sudah menumpuk melebihi ambang batas, tolak request non-kritis lebih awal (*fail fast* dengan `503` + `Retry-After`) daripada membiarkan antrian membengkak sampai OOM.

---

## 5. Cek Pemahaman

1. Mengapa *Fixed Window Counter* bisa meloloskan trafik hingga 2x batas dalam rentang waktu singkat di sekitar pergantian menit?
2. Kapan *Token Bucket* lebih disukai daripada pembatasan yang kaku untuk API publik?
3. Apa yang terjadi pada server jika Rate Limiter tidak mengembalikan header `Retry-After` dan client melakukan retry agresif?
