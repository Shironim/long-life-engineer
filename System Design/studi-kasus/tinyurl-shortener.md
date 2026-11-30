# Studi Kasus Interaktif: Design TinyURL (URL Shortener)

Dokumen ini berisi pembedahan interaktif untuk studi kasus **TinyURL / URL Shortener** menggunakan **4-Step System Design Framework** (Fase 3).

---

## 🧭 Roadmap Pembahasan Studi Kasus

```
[1. Requirements] ──> [2. Estimations (Math)] ──> [3. High-Level Design] ──> [4. Deep Dive & Bottlenecks]
```

---

## Langkah 1: Requirement Clarification (Klarifikasi Persyaratan)

### A. Functional Requirements (Fitur Inti)
1. **Generate Short URL:** Pengguna memasukkan URL panjang (misal: `https://example.com/long/path/123`), sistem mengembalikan URL pendek (misal: `https://tiny.url/abc123xy`).
2. **Redirecting:** Saat pengguna mengakses URL pendek (`https://tiny.url/abc123xy`), sistem mengalihkan (HTTP Redirect) ke URL panjang asli.
3. **Custom Alias (Opsional):** Pengguna bisa memilih alias kustom (misal: `https://tiny.url/my-promo`).
4. **Default Expiration:** URL pendek berlaku secara permanen secara default, atau dapat diatur expired date-nya.

### B. Non-Functional Requirements (Kualitas Sistem)
* **High Availability (99.99%):** Sistem redirect harus selalu aktif dan tidak boleh *down*.
* **Low Latency:** Respon *redirect* URL harus ultra-cepat ($< 50\text{ ms}$).
* **Read-Heavy System:** Rasio Read (Redirect) dibanding Write (Create URL) adalah **100 : 1**.
* **Short Code Uniqueness:** Kode pendek yang dihasilkan harus unik dan tidak boleh *collision* (berbenturan).

---

## Langkah 2: Back-of-the-Envelope Estimation (Kalkulasi Matematis)

### A. Asumsi Trafik & RPS
* **New URLs Written per Bulan:** 100 Juta URL baru / bulan.
* **Write RPS (Create URL):**
  $$\text{Write RPS} = \frac{100.000.000}{30 \text{ hari} \times 86.400 \text{ detik}} \approx \mathbf{40 \text{ RPS}}$$
* **Read RPS (Redirect - Rasio 100:1):**
  $$\text{Read RPS} = 40 \text{ Write RPS} \times 100 \approx \mathbf{4.000 \text{ RPS}}$$
* **Peak Read RPS:** $2 \times 4.000 = \mathbf{8.000 \text{ RPS}}$.

### B. Storage Estimation (Penyimpanan 5 Tahun)
* Asumsi ukuran 1 record URL di Database = **500 Bytes** (URL asli, URL pendek, created_at, expired_at).
* **Total URLs dalam 5 tahun:** $100 \text{ Juta} \times 12 \text{ bulan} \times 5 \text{ tahun} = \mathbf{6 \text{ Miliar Records}}$.
* **Total Storage 5 Tahun:**
  $$\text{Storage} = 6 \text{ Miliar} \times 500 \text{ Bytes} = 3.000.000.000.000 \text{ Bytes} = \mathbf{3 \text{ TB}}$$

---

## Langkah 3: High-Level Design (HLD) & Key Generation Service

```mermaid
graph TD
    Client[Client / Browser] --> LB[Load Balancer]
    LB --> API[API Gateway / App Service]
    API --> Cache[(Redis Cache - Hot URLs)]
    API --> KGS[Key Generation Service / KGS]
    API --> DB[(Primary Database SQL/NoSQL)]
```

### Strategi Pembuatan Short Key (Base62 Encoding)
* Gunakan karakter `[a-z, A-Z, 0-9]` = **62 karakter**.
* Panjang karakter short code = **7 karakter**.
* Total kombinasi unik yang dapat dihasilkan:
  $$62^7 = \mathbf{3.5 \text{ Triliun Kombinasi Unik!}}$$
  *(Sangat cukup untuk menampung 6 miliar data 5 tahun kita!)*

---

## Langkah 4: Deep Dive & Pertanyaan Interaktif Diskusi

Mari bedah 2 isu paling kritis dalam arsitektur TinyURL ini:

1. **HTTP Redirect Code (301 vs 302):**
   * **HTTP 301 (Moved Permanently):** Browser client menaruh redirect secara permanen di cache lokal browser. Request selanjutnya tidak akan menyentuh server TinyURL sama sekali.
   * **HTTP 302 (Found / Temporary):** Browser akan selalu mengirim request ke server TinyURL terlebih dahulu sebelum di-redirect.
   * *Pertanyaan:* Jika bisnis butuh mencatat analitik jumlah klik (*Click Analytics*) secara akurat, kode HTTP redirect mana yang Wajib dipilih? Mengapa?

2. **Race Condition pada Key Generation Service (KGS):**
   * Jika ada 10 server backend bersamaan membuat Short URL, bagaimana mencegah 2 server secara tidak sengaja memakai *short key* yang sama?

