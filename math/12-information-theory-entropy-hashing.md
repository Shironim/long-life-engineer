---
type: Learning Lesson
title: "12 — Teori Informasi: Entropi Shannon & Checksum"
description: Teori Informasi mengukur seberapa banyak "informasi/ketidakpastian" dalam data (Entropi). Di kode produksi, rumus ini dipakai untuk mendeteksi kebocoran API key, mengukur kekuatan password, dan memvalidasi kesalahan keti
tags:
  - math
status: active
generated:
  by: process:okf-bootstrap
  at: 2026-12-23T23:53:00+07:00
---

# 12 — Teori Informasi: Entropi Shannon & Checksum

**Teori Informasi** mengukur seberapa banyak "informasi/ketidakpastian" dalam data (**Entropi**). Di kode produksi, rumus ini dipakai untuk **mendeteksi kebocoran API key**, **mengukur kekuatan password**, dan **memvalidasi kesalahan ketik ID/kartu secara instan**.

---

## 1. Teori & Rumus Matematika → Kode

1. **Entropi Shannon ($H$):**
   $$H(X) = -\sum_{i} p_i \log_2(p_i)$$
   Di mana $p_i$ adalah frekuensi relatif karakter ke-$i$ dalam string.
   - String `"aaaaaa"` punya $H = 0$ bit per karakter (sangat dapat ditebak).
   - API key acak `"x9K#mP2q..."` punya entropi tinggi ($H \approx 4{,}5 - 6{,}0$ bit/karakter).
2. **Kekuatan Ruang Password (Bit Entropi):**
   $$E = L \times \log_2(C)$$
   ($L$ = panjang password, $C$ = ukuran alfabet karakter yang dipakai).
   Password 16 karakter acak dari huruf kecil saja ($C = 26, E \approx 75$ bit) **jauh lebih kuat** daripada password 8 karakter dengan simbol ($C = 95, E \approx 52$ bit)!
3. **Algoritma Luhn (Checksum Modulo 10):**
   Rumus validasi digit terakhir pada nomor kartu kredit, IMEI, atau nomor pelanggan untuk menangkap 1 kesalahan ketik atau tertukarnya 2 digit bersebelahan dalam $O(L)$ sebelum memanggil API eksternal.

---

## 2. Contoh Sederhana (*Shannon Entropy Calculator*)

### Pseudocode

```text
function shannonEntropy(text):
    if length(text) == 0: return 0
    freq = Map()
    for each ch in text:
        freq[ch] = freq.getOrDefault(ch, 0) + 1

    entropy = 0.0
    n = length(text)
    for each count in freq.values():
        p = count / n
        entropy = entropy - p * log2(p)
    return entropy
```

### Implementasi Kode Nyata (Python)

```python
import math
from collections import Counter


def shannon_entropy(text: str) -> float:
    if not text:
        return 0.0
    n = len(text)
    counts = Counter(text)
    return -sum((c / n) * math.log2(c / n) for c in counts.values())


print(f"Teks biasa: {shannon_entropy('hello_world_config'):.2f}")     # ~3.45
print(f"API Secret: {shannon_entropy('sk_live_9fA2xK8mPqZ1vL7w'):.2f}") # ~4.41
```

---

## 3. Banyak Use Case Nyata di Pekerjaan SWE

### Use Case 1: *Secret Leak Scanner* di CI/CD (Gitleaks / TruffleHog)
Bagaimana GitHub Secret Scanning atau pre-commit hook mendeteksi bahwa developer tidak sengaja menaruh token rahasia yang formatnya tidak dikenal? Dengan menghitung **Shannon Entropy** pada string literal di diff: string acak dengan panjang `>= 20` dan entropi `> 4.5` langsung ditandai sebagai kandidat *leaked secret*!

### Use Case 2: Estimator Kekuatan Password Berbasis Entropi
Mengukur entropi sebenarnya mencegah aturan menyebalkan (seperti memaksa simbol padahal user memakai passphrase 4 kata acak yang jauh lebih aman).

### Use Case 3: Validasi Cepat Nomor Kartu / ID Pelanggan (*Luhn Checksum*)
Sebelum mengirim request pembayaran ke Payment Gateway (yang memakan biaya & latensi jaringan), frontend/backend menjalankan **Luhn Check** untuk langsung menolak nomor yang salah ketik.

### Use Case 4: Verifikasi Integritas File & *HTTP ETag / Content-Addressable Storage*
Fungsi hash kriptografis (`SHA-256`) memiliki sifat *avalanche effect*: mengubah 1 bit saja di file 1 GB mengubah ~50% bit output hash-nya. Git, Docker image layers, dan HTTP cache (`ETag`) bergantung pada prinsip ini.

---

## 4. Contoh Lebih Kompleks: *Luhn Checksum Validator*

### Implementasi Kode Nyata (TypeScript)

```ts
function isValidLuhn(digitsOnly: string): boolean {
  if (!/^\d{2,}$/.test(digitsOnly)) return false

  let sum = 0
  let shouldDouble = false

  for (let i = digitsOnly.length - 1; i >= 0; i--) {
    let digit = digitsOnly.charCodeAt(i) - 48
    if (shouldDouble) {
      digit *= 2
      if (digit > 9) digit -= 9
    }
    sum += digit
    shouldDouble = !shouldDouble
  }

  return sum % 10 === 0
}
```

---

## 5. Cek Pemahaman

1. Mengapa string `"aaaaaaaaaa"` memiliki entropi Shannon `0`, sedangkan string acak panjang punya entropi tinggi?
2. Mengapa password panjang 16 huruf kecil acak lebih sulit di-*brute-force* dibanding password 8 karakter campuran simbol?
3. Apa jenis kesalahan input manusia yang bisa langsung ditangkap oleh algoritma *Luhn Checksum* sebelum menyentuh API pembayaran?
