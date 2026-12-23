---
type: Learning Lesson
title: 10 — Dynamic Programming (DP) Dasar
description: Dynamic Programming (DP) memecahkan masalah optimasi dengan memecahnya menjadi sub-masalah yang lebih kecil dan menyimpan hasil setiap sub-masalah agar tidak pernah dihitung dua kali.
tags:
  - algorithm
status: active
generated:
  by: process:okf-bootstrap
  at: 2026-12-23T23:53:00+07:00
---

# 10 — Dynamic Programming (DP) Dasar

**Dynamic Programming (DP)** memecahkan masalah optimasi dengan memecahnya menjadi sub-masalah yang lebih kecil dan **menyimpan hasil setiap sub-masalah** agar tidak pernah dihitung dua kali.

---

## 1. Teori & Cara Kerja

Rekursi naif sering kali lambat karena menghitung hal yang sama berulang-ulang (*overlapping subproblems*). Contohnya Fibonacci: menghitung `fib(5)` memanggil `fib(3)` dua kali, `fib(2)` tiga kali—kompleksitasnya meledak menjadi `O(2ⁿ)`.

DP mengubah `O(2ⁿ)` menjadi **`O(n)`** atau **`O(n × k)`** dengan dua pendekatan yang setara:
1. **Top-Down (Memoization):** Tetap menulis fungsi rekursif yang alami, tetapi tambahkan `cache/memo` (Map atau Array) untuk menyimpan hasil yang sudah pernah dihitung.
2. **Bottom-Up (Tabulation):** Menghitung dari kasus terkecil (`dp[0]`, `dp[1]`, ...) secara iteratif menggunakan array/tabel hingga mencapai `dp[n]`. Biasanya lebih hemat memori dan bebas risiko *stack overflow*.

Syarat masalah cocok diselesaikan dengan DP:
- **Optimal Substructure:** Solusi optimal masalah besar tersusun dari solusi optimal sub-masalahnya.
- **Overlapping Subproblems:** Sub-masalah yang sama muncul berulang kali.

---

## 2. Contoh Sederhana (*Climbing Stairs / Cara Mencapai Target*)

**Masalah:** Sebuah mesin paket hanya bisa menambah berat `1 kg` atau `2 kg` per langkah. Ada berapa banyak cara berbeda untuk mencapai total tepat `n kg`?

### Pseudocode (*Bottom-Up Tabulation*)

```text
function countWays(n):
    if n <= 2: return n

    prev2 = 1   // cara untuk n = 1
    prev1 = 2   // cara untuk n = 2

    for i from 3 to n:
        current = prev1 + prev2
        prev2 = prev1
        prev1 = current

    return prev1
```

### Implementasi Kode Nyata (TypeScript)

```ts
// Time: O(n), Space: O(1) karena hanya menyimpan 2 state terakhir
function countWays(n: number): number {
  if (n <= 2) return Math.max(0, n)

  let prev2 = 1
  let prev1 = 2
  for (let i = 3; i <= n; i++) {
    const curr = prev1 + prev2
    prev2 = prev1
    prev1 = curr
  }
  return prev1
}
```

---

## 3. Contoh Lebih Kompleks: *Coin Change* Minimum (*Bottom-Up*)

**Masalah:** Kembali ke kasus di mana Greedy gagal: diberikan pecahan voucher/koin `[1, 3, 4]` dan target `amount = 6`, cari **jumlah koin paling sedikit** yang membentuk `amount`.

Di sini `dp[x]` menyatakan **jumlah koin minimum untuk membentuk nilai `x`**. Untuk setiap nilai `x` dari `1` sampai `amount`, kita coba semua koin `c <= x` dan ambil `min(dp[x], 1 + dp[x - c])`.

### Pseudocode

```text
function minCoins(coins, amount):
    dp = array of size (amount + 1) filled with INFINITY
    dp[0] = 0

    for x from 1 to amount:
        for each c in coins:
            if c <= x and dp[x - c] != INFINITY:
                dp[x] = min(dp[x], 1 + dp[x - c])

    return dp[amount] == INFINITY ? -1 : dp[amount]
```

### Implementasi Kode Nyata (Python)

```python
def min_coins(coins: list[int], amount: int) -> int:
    dp = [amount + 1] * (amount + 1)
    dp[0] = 0

    for x in range(1, amount + 1):
        for c in coins:
            if c <= x:
                dp[x] = min(dp[x], 1 + dp[x - c])

    return -1 if dp[amount] > amount else dp[amount]


print(min_coins([1, 3, 4], 6))  # 2 (3 + 3), bukan 3 (4 + 1 + 1)
```

---

## 4. Studi Kasus Nyata: *Typo Suggestion ("Did you mean...?")* dengan *Edit Distance (Levenshtein)*

Saat user mengetik pencarian `"postgre"` atau salah ketik `"poyment"`, search bar atau CLI tool (seperti `git` yang menyarankan `git status` saat kamu mengetik `git statsu`) menghitung **Edit Distance**: jumlah operasi minimum (sisip, hapus, atau ganti 1 karakter) untuk mengubah kata A menjadi kata B.

**Mengapa DP (2D Tabulation) menjadi tulang punggungnya:**
- Membandingkan semua kemungkinan edit secara rekursif butuh waktu eksponensial.
- Dengan tabel DP berukuran `(len(a) + 1) × (len(b) + 1)`, `dp[i][j]` menyimpan edit distance minimum untuk `a[:i]` dan `b[:j]` dalam **`O(len(a) × len(b))`**.

```go
package main

import "fmt"

func editDistance(a, b string) int {
	m, n := len(a), len(b)
	dp := make([][]int, m+1)
	for i := range dp {
		dp[i] = make([]int, n+1)
		dp[i][0] = i
	}
	for j := 0; j <= n; j++ {
		dp[0][j] = j
	}

	for i := 1; i <= m; i++ {
		for j := 1; j <= n; j++ {
			if a[i-1] == b[j-1] {
				dp[i][j] = dp[i-1][j-1]
			} else {
				best := dp[i-1][j] // hapus
				if dp[i][j-1] < best {
					best = dp[i][j-1] // sisip
				}
				if dp[i-1][j-1] < best {
					best = dp[i-1][j-1] // ganti
				}
				dp[i][j] = 1 + best
			}
		}
	}
	return dp[m][n]
}

func main() {
	fmt.Println(editDistance("statsu", "status")) // 2
}
```

---

## 5. Cek Pemahaman

1. Apa perbedaan utama antara *Memoization* (Top-Down) dan *Tabulation* (Bottom-Up)?
2. Mengapa DP hanya efektif jika sub-masalahnya saling tumpang tindih (*overlapping subproblems*)?
3. Pada *Climbing Stairs*, bagaimana cara menurunkan penggunaan memori dari `O(n)` menjadi `O(1)`?
