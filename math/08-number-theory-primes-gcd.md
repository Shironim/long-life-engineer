---
type: Learning Lesson
title: "08 — Teori Bilangan: GCD, LCM & Bilangan Prima"
description: "GCD (Greatest Common Divisor / FPB), LCM (Least Common Multiple / KPK), dan Bilangan Prima adalah rumus teori bilangan klasik yang sangat praktis di kode: mulai dari menyederhanakan rasio resolusi layar, menyinkronkan ja"
tags:
  - math
status: active
generated:
  by: process:okf-bootstrap
  at: 2026-12-23T23:53:00+07:00
---

# 08 — Teori Bilangan: GCD, LCM & Bilangan Prima

**GCD (*Greatest Common Divisor* / FPB)**, **LCM (*Least Common Multiple* / KPK)**, dan **Bilangan Prima** adalah rumus teori bilangan klasik yang sangat praktis di kode: mulai dari menyederhanakan rasio resolusi layar, menyinkronkan jadwal *cron*, hingga menjaga distribusi hash tetap merata.

---

## 1. Teori & Rumus Matematika → Kode

1. **Algoritma Euclid untuk GCD ($O(\log(\min(a, b)))$):**
   $$\gcd(a, b) = \gcd(b, a \bmod b), \quad \gcd(a, 0) = a$$
   Sangat cepat—bahkan untuk angka miliaran, hanya butuh puluhan iterasi.
2. **LCM (Kelipatan Persekutuan Terkecil):**
   $$\operatorname{lcm}(a, b) = \frac{|a \times b|}{\gcd(a, b)}$$
   *(Di kode, bagi dulu `a / gcd(a, b)` baru dikali `b` agar tidak overflow!)*
3. **Sieve of Eratosthenes ($O(n \log \log n)$):**
   Mencari semua bilangan prima hingga batas `N` dengan mencoret kelipatan tiap prima secara bertahap.

---

## 2. Contoh Sederhana (*GCD & LCM*)

### Pseudocode

```text
function gcd(a, b):
    while b != 0:
        temp = a % b
        a = b
        b = temp
    return abs(a)

function lcm(a, b):
    if a == 0 or b == 0: return 0
    return (abs(a) / gcd(a, b)) * abs(b)
```

### Implementasi Kode Nyata (TypeScript)

```ts
function gcd(a: number, b: number): number {
  let x = Math.abs(a)
  let y = Math.abs(b)
  while (y !== 0) {
    ;[x, y] = [y, x % y]
  }
  return x
}

function lcm(a: number, b: number): number {
  if (a === 0 || b === 0) return 0
  return (Math.abs(a) / gcd(a, b)) * Math.abs(b)
}
```

---

## 3. Banyak Use Case Nyata di Pekerjaan SWE

### Use Case 1: Menyederhanakan Rasio Aspek Gambar/Video (GCD)
Saat user mengunggah gambar `1920 × 1080` atau `2560 × 1440`, UI atau validator media ingin menampilkan label rasio aspeknya (`16:9`):
```ts
function aspectRatio(width: number, height: number): string {
  const divisor = gcd(width, height)
  return `${width / divisor}:${height / divisor}`
}
console.log(aspectRatio(1920, 1080)) // "16:9"
console.log(aspectRatio(1080, 1350)) // "4:5"
```

### Use Case 2: Sinkronisasi Dua Jadwal Polling / Cron (LCM)
Jika Job A berjalan setiap `12` menit dan Job B berjalan setiap `18` menit, kapan keduanya berjalan bersamaan dan berpotensi berebut CPU/DB? Jawabannya `lcm(12, 18) = 36` menit sekali! Di sistem *real-time* atau game loop, LCM dipakai untuk menentukan periode siklus gabungan beberapa timer.

### Use Case 3: Mengurangi Tabrakan pada *Hash Table* & *Sharding* (Bilangan Prima)
Jika jumlah *bucket* di hash table adalah angka kelipatan genap (misal `100`), key dengan pola berulang (misal alamat memori kelipatan `4` atau ID kelipatan `10`) hanya akan mendarat di sebagian kecil bucket. Memilih ukuran bucket berupa **bilangan prima** (misal `101`, `1009`) atau *coprime* ($\gcd(step, size) = 1$) memastikan sebaran jauh lebih merata.

### Use Case 4: Fondasi Enkripsi Kunci Publik (RSA)
Keamanan HTTPS/TLS klasik dan tanda tangan digital RSA bertumpu pada fakta matematika: mengalikan dua bilangan prima raksasa ($p \times q = n$) memakan mikrosekon, tetapi memfaktorkan $n$ kembali menjadi $p$ dan $q$ membutuhkan waktu ribuan tahun.

---

## 4. Contoh Lebih Kompleks: *Sieve of Eratosthenes* (Mencari Prima Hingga `N`)

### Implementasi Kode Nyata (Python)

```python
def sieve_primes(limit: int) -> list[int]:
    if limit < 2:
        return []
    is_prime = [True] * (limit + 1)
    is_prime[0] = is_prime[1] = False

    p = 2
    while p * p <= limit:
        if is_prime[p]:
            for multiple in range(p * p, limit + 1, p):
                is_prime[multiple] = False
        p += 1

    return [i for i, ok in enumerate(is_prime) if ok]


print(sieve_primes(30))  # [2, 3, 5, 7, 11, 13, 17, 19, 23, 29]
```

---

## 5. Cek Pemahaman

1. Mengapa pada rumus `lcm(a, b)` kita membagi `a / gcd(a, b)` terlebih dahulu sebelum mengalikan dengan `b`?
2. Bagaimana GCD membantu memvalidasi apakah rasio resolusi gambar yang diunggah user sesuai dengan `16:9` atau `4:5`?
3. Pada *Sieve of Eratosthenes*, mengapa pencoretan kelipatan prima `p` cukup dimulai dari `p * p` dan loop luar berhenti di `p * p <= limit`?
