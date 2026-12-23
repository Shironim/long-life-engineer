---
type: Learning Lesson
title: 01 — Aritmetika Modulo & Wrap-Around
description: "Aritmetika Modulo (a mod m) mengambil sisa pembagian dari a dibagi m. Dalam source code, modulo adalah rumus matematika paling sering dipakai untuk membuat indeks melingkar (wrap-around), memetakan data ke bucket tetap, "
tags:
  - math
status: active
generated:
  by: process:okf-bootstrap
  at: 2026-12-23T23:53:00+07:00
---

# 01 — Aritmetika Modulo & Wrap-Around

**Aritmetika Modulo (`a mod m`)** mengambil **sisa pembagian** dari `a` dibagi `m`. Dalam source code, modulo adalah rumus matematika paling sering dipakai untuk membuat indeks **melingkar (*wrap-around*)**, memetakan data ke *bucket* tetap, dan mengubah angka menjadi basis karakter (seperti Base62).

---

## 1. Teori & Rumus Matematika → Kode

Secara matematis:
$$a \equiv r \pmod{m}, \quad 0 \le r < m$$

Properti penting yang langsung dipakai di kode:
1. **Sifat Distributif (Mencegah Integer Overflow):**
   $$(a + b) \bmod m = ((a \bmod m) + (b \bmod m)) \bmod m$$
   $$(a \times b) \bmod m = ((a \bmod m) \times (b \bmod m)) \bmod m$$
   Di kode (misal *Rolling Hash* atau kriptografi), kamu tidak perlu menunggu angka membengkak sampai overflow—lakukan `% m` di setiap langkah!
2. **Jebakan Modulo Negatif Antar Bahasa:**
   - Di **Python**, `-1 % 5 == 4` (selalu non-negatif, mengikuti tanda pembagi).
   - Di **JavaScript/TypeScript & Go**, `-1 % 5 == -1` (mengikuti tanda yang dibagi!).
   - **Rumus aman di JS/Go agar indeks selalu `0 .. m-1`:** `((a % m) + m) % m`.

---

## 2. Contoh Sederhana: Indeks Melingkar & Pergeseran Aman

**Masalah:** Geser indeks pada *Circular Buffer* atau daftar hari (`0..6`) maju atau mundur tanpa keluar batas array.

### Pseudocode

```text
function wrapIndex(index, step, size):
    return ((index + step) % size + size) % size
```

### Implementasi Kode Nyata (TypeScript)

```ts
function wrapIndex(index: number, step: number, size: number): number {
  return (((index + step) % size) + size) % size
}

const days = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab']
console.log(days[wrapIndex(1, -3, 7)]) // 'Sab' (Senin mundur 3 hari -> Sabtu)
```

---

## 3. Contoh Lebih Kompleks: *Fast Modular Exponentiation* ($a^b \bmod m$)

**Masalah:** Menghitung $base^{exp} \bmod m$ ketika `exp` sangat besar (misalnya $10^9$ pada algoritma kriptografi atau simulasi langkah). Mengalikan `base` sebanyak `exp` kali butuh $O(exp)$ dan pasti overflow jika tidak dimodulo tiap langkah.

Dengan memecah pangkat secara biner (*Exponentiation by Squaring*), kompleksitasnya turun menjadi **$O(\log exp)$**:
- Jika `exp` genap: $a^b = (a^2)^{b/2}$
- Jika `exp` ganjil: $a^b = a \times (a^2)^{(b-1)/2}$

### Implementasi Kode Nyata (Go)

```go
package main

import "fmt"

func modPow(base, exp, mod int64) int64 {
	result := int64(1)
	base %= mod

	for exp > 0 {
		if exp&1 == 1 { // jika ganjil
			result = (result * base) % mod
		}
		base = (base * base) % mod
		exp >>= 1
	}
	return result
}

func main() {
	fmt.Println(modPow(2, 1000000000, 1_000_000_007)) // selesai dalam ~30 iterasi!
}
```

---

## 4. Studi Kasus Nyata: *Base62 Encoding* untuk URL Shortener & ID Pendek

Di sistem URL Shortener (atau invoice ID pendek), database menghasilkan ID numerik unik yang terus naik (misal `125_890_231`). Untuk mengubah angka basis-10 itu menjadi kode pendek berisi huruf+angka (`[0-9a-zA-Z]`, total 62 karakter), kita menerapkan **pembagian dan modulo berulang** (konversi basis matematika):
- `digit = n % 62` → ambil karakter ke-`digit` dari alfabet Base62.
- `n = floor(n / 62)` → ulangi sampai `n == 0`.

```python
ALPHABET = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ"


def encode_base62(num: int) -> str:
    if num == 0:
        return ALPHABET[0]
    chars: list[str] = []
    while num > 0:
        num, rem = divmod(num, 62)
        chars.append(ALPHABET[rem])
    return "".join(reversed(chars))


print(encode_base62(125_890_231))  # "8ug3H"
```

**Use Case Lainnya dari Rumus Modulo di Produksi:**
- **Database Sharding (`userId % numShards`):** Membagi data user secara merata ke $N$ shard atau partisi Kafka (`hash(key) % numPartitions`).
- **Ring Buffer / Circular Queue (`(tail + 1) % capacity`):** Mendaur ulang slot array tetap tanpa alokasi memori baru.
- **UI Carousel / Pagination / Hari Kerja:** Menggeser slide atau menghitung hari ke-`N` setelah hari ini (`(today + n) % 7`).
- **Progress Logging / Sampling Berkala (`if (i % 1000 === 0)`):** Mencatat log progres setiap 1.000 baris saat memproses jutaan record agar log tidak penuh.

---

## 5. Cek Pemahaman

1. Mengapa `-1 % 5` di JavaScript menghasilkan `-1`, sedangkan di Python menghasilkan `4`, dan bagaimana rumus aman untuk mencegah error indeks negatif di JS/Go?
2. Bagaimana sifat $(a \times b) \bmod m$ mencegah integer overflow saat menghitung hash string panjang?
3. Bagaimana pembagian + modulo berulang mengubah ID integer database menjadi kode pendek Base62?
