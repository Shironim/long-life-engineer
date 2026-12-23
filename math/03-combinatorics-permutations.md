---
type: Learning Lesson
title: 03 — Kombinatorik, Permutasi & Birthday Paradox
description: Kombinatorik menghitung berapa banyak cara elemen dapat disusun (Permutasi, urutan berpengaruh) atau dipilih (Kombinasi, urutan tidak berpengaruh). Di rekayasa perangkat lunak, rumus ini dipakai untuk menghitung ruang ID
tags:
  - math
status: active
generated:
  by: process:okf-bootstrap
  at: 2026-12-23T23:53:00+07:00
---

# 03 — Kombinatorik, Permutasi & Birthday Paradox

**Kombinatorik** menghitung berapa banyak cara elemen dapat disusun (**Permutasi**, urutan berpengaruh) atau dipilih (**Kombinasi**, urutan tidak berpengaruh). Di rekayasa perangkat lunak, rumus ini dipakai untuk menghitung **ruang ID unik** dan mencegah **tabrakan (*collision*)**.

---

## 1. Teori & Rumus Matematika → Kode

1. **Aturan Perkalian (Ruang Token/Kode):**
   Jika satu slot punya $C$ pilihan karakter dan panjangnya $L$, total kombinasi unik adalah:
   $$N = C^L$$
   Contoh: 62 karakter Base62 sepanjang 7 karakter menghasilkan $62^7 \approx 3{,}52 \times 10^{12}$ (3,5 triliun) kombinasi.
2. **Kombinasi $\binom{n}{k}$ (Memilih $k$ item dari $n$ tanpa peduli urutan):**
   $$\binom{n}{k} = \frac{n!}{k!(n-k)!}$$
3. **Birthday Paradox (Jebakan Terbesar dalam Pembuatan ID Acak!):**
   Banyak engineer mengira jika ruang ID berukuran $N = 2^{32}$ (~4,29 miliar), maka aman membuat 1 juta ID acak tanpa tabrakan. **Salah!**
   Peluang minimal satu tabrakan mencapai **50%** ketika jumlah item $k$ mendekati:
   $$k \approx \sqrt{2 N \ln(2)} \approx 1{,}177 \sqrt{N}$$
   - Untuk ID acak **32-bit** ($N \approx 4{,}29 \times 10^9$): tabrakan 50% terjadi hanya di **~77.163 item**!
   - Untuk **UUID v4** (122 bit acak, $N = 2^{122}$): butuh $\sim 2^{61}$ ID untuk 50% tabrakan—praktis aman seumur hidup.

---

## 2. Contoh Sederhana: Menghitung Kombinasi Tanpa Overflow

**Masalah:** Hitung $\binom{n}{k}$ (misal untuk menghitung jumlah pasangan atau skenario pengujian) tanpa menghitung `n!` utuh yang langsung overflow pada `n > 20`.

### Pseudocode

```text
function nChooseK(n, k):
    if k < 0 or k > n: return 0
    k = min(k, n - k) // simetri: C(n, k) == C(n, n - k)
    result = 1
    for i from 1 to k:
        result = result * (n - k + i) / i
    return result
```

### Implementasi Kode Nyata (Python)

```python
def n_choose_k(n: int, k: int) -> int:
    if k < 0 or k > n:
        return 0
    k = min(k, n - k)
    res = 1
    for i in range(1, k + 1):
        res = res * (n - k + i) // i
    return res


print(n_choose_k(50, 5))  # 2118760 (tanpa menghitung 50!)
```

---

## 3. Contoh Lebih Kompleks: Estimator Peluang *Collision* (Birthday Bound)

**Masalah:** Sebelum merilis fitur *Random Order Code* atau *Short Token* sepanjang `L` karakter dengan alfabet berukuran `C`, hitung estimasi peluang tabrakan jika sistem menampung `k` record aktif.

Rumus aproksimasi:
$$P(\text{collision}) \approx 1 - e^{-\frac{k(k-1)}{2N}}$$

### Implementasi Kode Nyata (TypeScript)

```ts
function estimateCollisionProbability(
  alphabetSize: number,
  codeLength: number,
  activeRecords: number,
): number {
  const space = Math.pow(alphabetSize, codeLength)
  const exponent = -(activeRecords * (activeRecords - 1)) / (2 * space)
  return 1 - Math.exp(exponent)
}

// Misal kode promo 6 karakter angka (0-9 -> 10^6 = 1 juta) untuk 1.500 pemenang:
const p = estimateCollisionProbability(10, 6, 1500)
console.log(`Peluang tabrakan: ${(p * 100).toFixed(2)}%`) // ~67.53%!! Sangat berbahaya!
```

---

## 4. Studi Kasus Nyata: Memilih Panjang *Short Token / NanoID* yang Aman

Sebuah tim ingin membuat kode transaksi ramah-manusia (hanya huruf besar + angka tanpa karakter mirip seperti `0/O, 1/I`, tersisa **32 karakter**).
- Jika memakai panjang **6 karakter** ($32^6 \approx 1{,}07 \times 10^9$): lewat Birthday Paradox, pada **38.000 transaksi** saja peluang tabrakan sudah ~50%!
- Jika dinaikkan menjadi **10 karakter** ($32^{10} \approx 1{,}12 \times 10^{15}$): untuk mencapai peluang tabrakan 1%, butuh jutaan transaksi aktif **di ruang acak yang sama**—ditambah tetap wajib memasang **UNIQUE constraint + retry** di database sebagai pengaman mutlak.

---

## 5. Cek Pemahaman

1. Mengapa menghitung `n!` langsung untuk mencari $\binom{100}{3}$ buruk di kode, dan bagaimana rumus iteratif menghindarinya?
2. Berdasarkan *Birthday Paradox*, kira-kira pada berapa jumlah item sebuah hash acak 32-bit mulai memiliki peluang tabrakan 50%?
3. Mengapa kode OTP/Short Token acak yang sudah dihitung aman dengan Birthday Bound tetap wajib memiliki `UNIQUE` index di database?
