---
type: Learning Lesson
title: 28 — Kadane's Algorithm & Subarray Patterns
description: Kadane's Algorithm adalah algoritma Dynamic Programming ruang-konstan (O(n) waktu, O(1) memori) untuk menemukan jumlah maksimum dari subarray berurutan (contiguous subarray), terutama ketika array mengandung bilangan neg
tags:
  - algorithm
status: active
generated:
  by: process:okf-bootstrap
  at: 2026-12-23T23:53:00+07:00
---

# 28 — Kadane's Algorithm & Subarray Patterns

**Kadane's Algorithm** adalah algoritma *Dynamic Programming* ruang-konstan (`O(n)` waktu, `O(1)` memori) untuk menemukan **jumlah maksimum dari subarray berurutan (*contiguous subarray*)**, terutama ketika array mengandung bilangan negatif.

---

## 1. Teori & Cara Kerja

Mengapa *Sliding Window* biasa **gagal** untuk mencari *Maximum Subarray Sum* jika ada bilangan negatif?
- *Sliding Window* mengandalkan sifat monotonik: menambah elemen selalu memperbesar nilai, membuang elemen selalu memperkecil nilai.
- Saat ada bilangan negatif, memperluas window bisa membuat total turun sementara lalu naik tajam lagi di elemen berikutnya.

**Inti Kadane's Algorithm (keputusan lokal di setiap indeks `i`):**
Untuk setiap elemen `x = nums[i]`, hanya ada dua pilihan bagi subarray terbaik yang **berakhir di `i`**:
1. **Lanjutkan** subarray terbaik sebelumnya (`currentSum + x`).
2. **Mulai baru** dari `x` saja (buang masa lalu jika `currentSum` sebelumnya negatif/merugikan).

$$\text{currentSum} = \max(x,\; \text{currentSum} + x)$$
$$\text{bestSum} = \max(\text{bestSum},\; \text{currentSum})$$

---

## 2. Contoh Sederhana (*Maximum Subarray Sum*)

**Masalah:** Diberikan array `nums` (boleh mengandung angka negatif), cari jumlah maksimum dari subarray berurutan (minimal 1 elemen).

### Pseudocode

```text
function maxSubarray(nums):
    currentSum = nums[0]
    bestSum = nums[0]

    for i from 1 to length(nums) - 1:
        currentSum = max(nums[i], currentSum + nums[i])
        bestSum = max(bestSum, currentSum)

    return bestSum
```

### Implementasi Kode Nyata (TypeScript)

```ts
// Time: O(n), Space: O(1)
function maxSubarray(nums: number[]): number {
  let currentSum = nums[0]
  let bestSum = nums[0]

  for (let i = 1; i < nums.length; i++) {
    currentSum = Math.max(nums[i], currentSum + nums[i])
    bestSum = Math.max(bestSum, currentSum)
  }

  return bestSum
}

console.log(maxSubarray([-2, 1, -3, 4, -1, 2, 1, -5, 4])) // 6 -> [4, -1, 2, 1]
```

---

## 3. Contoh Lebih Kompleks: *Maximum Sum Circular Subarray*

**Masalah:** Bagaimana jika array bersifat **melingkar (*circular*)**—ujung kanan menyambung kembali ke indeks `0` (misalnya jadwal 24 jam yang melintasi tengah malam)?

Ada dua kemungkinan lokasi subarray maksimum:
1. **Tidak melintasi batas ujung:** cukup pakai Kadane standar (`maxKadane`).
2. **Melintasi batas ujung:** artinya bagian tengah yang **tidak dipilih** membentuk subarray dengan **jumlah minimum** (`minKadane`). Jadi hasil melingkarnya adalah `totalSum - minKadane`.
   *(Kasus khusus: jika semua elemen negatif, `totalSum == minKadane`, sehingga hasilnya langsung `maxKadane` agar tidak mengembalikan subarray kosong `0`.)*

### Pseudocode

```text
function maxCircularSubarray(nums):
    total = 0
    currMax = 0, bestMax = nums[0]
    currMin = 0, bestMin = nums[0]

    for each x in nums:
        total += x
        currMax = max(x, currMax + x)
        bestMax = max(bestMax, currMax)
        currMin = min(x, currMin + x)
        bestMin = min(bestMin, currMin)

    if bestMax < 0:
        return bestMax
    return max(bestMax, total - bestMin)
```

### Implementasi Kode Nyata (Go)

```go
package main

import "fmt"

// Time: O(n), Space: O(1)
func maxCircularSubarray(nums []int) int {
	total := 0
	currMax, bestMax := 0, nums[0]
	currMin, bestMin := 0, nums[0]

	for _, x := range nums {
		total += x
		if currMax+x > x {
			currMax += x
		} else {
			currMax = x
		}
		if currMax > bestMax {
			bestMax = currMax
		}

		if currMin+x < x {
			currMin += x
		} else {
			currMin = x
		}
		if currMin < bestMin {
			bestMin = currMin
		}
	}

	if bestMax < 0 {
		return bestMax
	}
	if total-bestMin > bestMax {
		return total - bestMin
	}
	return bestMax
}

func main() {
	fmt.Println(maxCircularSubarray([]int{5, -3, 5})) // 10 (5 + 5 melingkar)
}
```

---

## 4. Studi Kasus Nyata: *Profit Streak & Net Delta Analysis*

1. **Best Time to Buy and Sell Stock:** Mengubah array harga `[7, 1, 5, 3, 6, 4]` menjadi array selisih harian `[-6, +4, -2, +3, -2]`, lalu menjalankan Kadane untuk menemukan periode keuntungan maksimum dalam `O(n)` waktu dan `O(1)` ruang.
2. **Analisis Lonjakan Saldo / Traffic Net:** Mencari rentang waktu di mana arus kas bersih (`pemasukan - pengeluaran`) atau pertumbuhan pengguna bersih mencapai rekor tertinggi sepanjang sejarah log harian.

---

## 5. Cek Pemahaman

1. Mengapa *Kadane's Algorithm* menginisialisasi `currentSum` dan `bestSum` dengan `nums[0]`, bukan `0`?
2. Kapan kita memakai **Prefix Sum + Hash Map** (di [Prefix Sum](11-prefix-sum.md)) alih-alih **Kadane's Algorithm** untuk masalah subarray?
3. Pada *Maximum Circular Subarray*, mengapa kita harus memeriksa `if bestMax < 0` sebelum menghitung `total - bestMin`?
