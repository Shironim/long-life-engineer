---
type: Learning Lesson
title: 07 — Aritmetika Floating-Point & Uang (IEEE 754)
description: Di hampir semua bahasa pemrograman, 0.1 + 0.2 === 0.30000000000000004. Ini bukan bug bahasa—melainkan konsekuensi matematis standar IEEE 754 ketika bilangan desimal basis-10 dipaksa masuk ke pecahan biner basis-2 terbata
tags:
  - math
status: active
generated:
  by: process:okf-bootstrap
  at: 2026-12-23T23:53:00+07:00
---

# 07 — Aritmetika Floating-Point & Uang (IEEE 754)

Di hampir semua bahasa pemrograman, `0.1 + 0.2 === 0.30000000000000004`. Ini bukan bug bahasa—melainkan konsekuensi matematis standar **IEEE 754** ketika bilangan desimal basis-10 dipaksa masuk ke pecahan biner basis-2 terbatas.

---

## 1. Teori & Kode

Dalam basis-10, pecahan `1/3` tidak bisa ditulis tepat (`0.333333...`). Dalam basis-2 (komputer), pecahan **`1/10` (`0.1`) dan `1/5` (`0.2`) tidak bisa ditulis tepat**—keduanya berulang tanpa henti di biner! Ketika disimpan dalam 64-bit `float64` / `number`, bit sisa dipotong (*rounding error*).

**Aturan Emas Keuangan di SWE:**
- **Jangan pernah** menyimpan saldo, harga, pajak, atau total transaksi menggunakan `float` / `double` / JS `number` desimal.
- Simpan uang sebagai **Integer dalam satuan terkecil** (*minor units*): misalnya `cents` untuk USD (`$12.50` → `1250`), atau `rupiah` bulat untuk IDR, atau gunakan tipe `NUMERIC(18, 2)` / `Decimal` di database & library desimal presisi tetap.

---

## 2. Contoh Sederhana: Mengapa `float` Gagal pada Perhitungan Diskon & Pajak

### Implementasi Kode Nyata (Python & TypeScript)

```ts
// BAHAYA dengan float:
console.log(0.1 + 0.2 === 0.3) // false! (0.30000000000000004)
console.log(19.99 * 100)       // 1998.9999999999998 (jika di-floor jadi 1998 -> hilang 1 sen!)

// AMAN dengan Integer (satuan terkecil):
const priceCents = 1999 // $19.99
const qty = 3
const taxRateBps = 1100 // 11.00% dinyatakan dalam basis points (1% = 100 bps)

const subtotalCents = priceCents * qty // 5997
// Pembulatan eksplisit ke integer terdekat:
const taxCents = Math.round((subtotalCents * taxRateBps) / 10_000)
const totalCents = subtotalCents + taxCents
```

---

## 3. Contoh Lebih Kompleks: *Remainder Distribution* (Membagi Tagihan Adil Tanpa Kehilangan 1 Rupiah)

**Masalah:** Kamu harus membagi tagihan `Rp10.000` (atau `100` sen) secara rata untuk `3` bulan cicilan atau `3` penerima komisi.
- Jika masing-masing mendapat `floor(10000 / 3) = 3333`, totalnya `3333 × 3 = 9999` → **hilang Rp1!**
- Jika memakai `round()`, sama saja (`9999`), atau jika `10001` dibagi `3` bisa kelebihan!

**Solusi (*Largest Remainder / Fair Penny Distribution*):**
1. Bagi rata dengan pembulatan ke bawah: `base = floor(total / n)`.
2. Hitung sisa pembagian: `remainder = total % n` (pasti `< n`).
3. Tambahkan `+1` ke `remainder` penerima pertama agar **`sum(parts) === total` secara matematis**.

### Pseudocode

```text
function splitMoneyFairly(totalMinorUnits, partsCount):
    base = floor(totalMinorUnits / partsCount)
    rem = totalMinorUnits % partsCount
    result = []

    for i from 0 to partsCount - 1:
        extra = (i < rem) ? 1 : 0
        append (base + extra) to result

    return result
```

### Implementasi Kode Nyata (Go)

```go
package main

import "fmt"

func splitMoney(total int64, parts int) []int64 {
	base := total / int64(parts)
	rem := int(total % int64(parts))
	out := make([]int64, parts)

	for i := 0; i < parts; i++ {
		out[i] = base
		if i < rem {
			out[i]++
		}
	}
	return out
}

func main() {
	fmt.Println(splitMoney(10000, 3)) // [3334 3333 3333] -> jumlah tepat 10000!
}
```

---

## 4. Studi Kasus Nyata: *Double-Entry Ledger* di Sistem Fintech & E-Commerce

Di sistem keuangan (wallet, pembayaran cicilan, atau *marketplace split payment* antara platform, penjual, dan kurir), hukum akuntansi mutlaknya adalah: **total kredit harus selalu persis sama dengan total debit (`sum == 0`)**.

Jika sistem memakai `float` atau membulatkan setiap bagian secara naif tanpa *remainder distribution*, di akhir bulan laporan rekonsiliasi bank akan selisih ribuan rupiah dari jutaan transaksi mikro—memicu audit failure. Memakai **integer minor units + basis points + remainder distribution** menjamin saldo tidak pernah bocor satu sen pun.

---

## 5. Cek Pemahaman

1. Mengapa `0.1 + 0.2` di komputer biner tidak menghasilkan tepat `0.3`?
2. Apa keuntungan menyatakan persentase pajak/diskon dalam **basis points** (`11% = 1100 bps`) dibanding `0.11`?
3. Bagaimana cara membagi total `Rp10.000` menjadi `3` bagian integer agar jumlah ketiganya tetap persis `Rp10.000`?
