---
type: Learning Lesson
title: 24 — Monotonic Stack & Monotonic Queue
description: Monotonic Stack dan Monotonic Queue (Deque) adalah pola algoritma yang menjaga elemen di dalam stack atau deque agar selalu terurut (monoton naik atau monoton turun). Pola ini memangkas pencarian tetangga terdekat yang l
tags:
  - algorithm
status: active
generated:
  by: process:okf-bootstrap
  at: 2026-12-23T23:53:00+07:00
---

# 24 — Monotonic Stack & Monotonic Queue

**Monotonic Stack** dan **Monotonic Queue (Deque)** adalah pola algoritma yang menjaga elemen di dalam *stack* atau *deque* agar **selalu terurut** (monoton naik atau monoton turun). Pola ini memangkas pencarian tetangga terdekat yang lebih besar/kecil atau nilai ekstrem dalam *sliding window* dari `O(n²)` menjadi **`O(n)`**.

---

## 1. Teori & Cara Kerja

Mengapa kompleksitasnya tetap **`O(n)`** meskipun ada `while` loop di dalam `for` loop?
- Setiap elemen array **masuk (*push*) maksimal 1 kali** dan **keluar (*pop*) maksimal 1 kali** sepanjang eksekusi.
- Total operasi *push* + *pop* untuk `n` elemen paling banyak `2n` → kompleksitas teramortisasi **`O(n)`**.

Kapan memakai yang mana:

| Pola | Struktur | Fungsi Utama | Contoh Masalah |
| :--- | :--- | :--- | :--- |
| **Monotonic Stack** | LIFO (`stack`) | Cari elemen **pertama yang lebih besar/kecil** di kiri atau kanan | *Next Greater Element*, *Daily Temperatures*, *Largest Rectangle in Histogram* |
| **Monotonic Deque** | Double-ended (`deque`) | Cari **nilai maksimum/minimum** pada *Sliding Window* berukuran `k` | *Sliding Window Maximum*, *Shortest Subarray with Sum ≥ K* |

Aturan praktis (*Monotonic Decreasing Stack* untuk *Next Greater Element*):
- Sebelum memasukkan `nums[i]`, keluarkan (*pop*) semua indeks di puncak stack yang nilainya **lebih kecil** dari `nums[i]`.
- Setiap elemen yang di-`pop` baru saja menemukan **jawaban pertamanya yang lebih besar** yaitu `nums[i]`.

---

## 2. Contoh Sederhana (*Next Greater Element / Daily Temperatures*)

**Masalah:** Diberikan daftar suhu harian `temps`, untuk setiap hari `i` tentukan berapa hari harus menunggu sampai ada suhu yang **lebih hangat** (`0` jika tidak ada).

### Pseudocode

```text
function dailyTemperatures(temps):
    ans = array of length(temps) filled with 0
    stack = empty stack (menyimpan indeks)

    for i from 0 to length(temps) - 1:
        while stack is not empty and temps[i] > temps[stack.top()]:
            prevIdx = stack.pop()
            ans[prevIdx] = i - prevIdx
        stack.push(i)

    return ans
```

### Implementasi Kode Nyata (Go)

```go
package main

import "fmt"

// Time: O(n), Space: O(n)
func dailyTemperatures(temps []int) []int {
	ans := make([]int, len(temps))
	stack := make([]int, 0, len(temps)) // menyimpan indeks, suhu selalu menurun

	for i, t := range temps {
		for len(stack) > 0 && t > temps[stack[len(stack)-1]] {
			prev := stack[len(stack)-1]
			stack = stack[:len(stack)-1]
			ans[prev] = i - prev
		}
		stack = append(stack, i)
	}
	return ans
}

func main() {
	fmt.Println(dailyTemperatures([]int{73, 74, 75, 71, 69, 72, 76, 73}))
	// [1, 1, 4, 2, 1, 1, 0, 0]
}
```

---

## 3. Contoh Lebih Kompleks: *Largest Rectangle in Histogram* (`O(n)`)

**Masalah:** Diberikan tinggi batang histogram `heights` (masing-masing lebar `1`), cari luas persegi panjang terbesar yang dapat dibentuk di dalam histogram.

Dengan **Monotonic Increasing Stack**:
- Saat menemukan batang `heights[i]` yang lebih pendek dari puncak stack `heights[top]`, batang `top` tidak bisa lagi diperluas ke kanan melewati `i`.
- Batas kirinya adalah elemen tepat di bawah `top` pada stack (`leftBound`).
- Lebar maksimum untuk tinggi `heights[top]` adalah `i - leftBound - 1`.

### Pseudocode

```text
function largestRectangleArea(heights):
    stack = empty stack
    maxArea = 0
    append 0 to heights as sentinel

    for i from 0 to length(heights) - 1:
        while stack is not empty and heights[i] < heights[stack.top()]:
            h = heights[stack.pop()]
            left = stack.isEmpty() ? -1 : stack.top()
            width = i - left - 1
            maxArea = max(maxArea, h * width)
        stack.push(i)

    return maxArea
```

### Implementasi Kode Nyata (TypeScript)

```ts
// Time: O(n), Space: O(n)
function largestRectangleArea(heights: number[]): number {
  const stack: number[] = []
  let maxArea = 0
  const bars = [...heights, 0] // sentinel 0 memaksa semua batang di-pop di akhir

  for (let i = 0; i < bars.length; i++) {
    while (stack.length > 0 && bars[i] < bars[stack[stack.length - 1]]) {
      const h = bars[stack.pop()!]
      const left = stack.length === 0 ? -1 : stack[stack.length - 1]
      const width = i - left - 1
      maxArea = Math.max(maxArea, h * width)
    }
    stack.push(i)
  }

  return maxArea
}

console.log(largestRectangleArea([2, 1, 5, 6, 2, 3])) // 10 (5 * 2)
```

---

## 4. Studi Kasus Nyata: *Sliding Window Peak Latency & Stock Span*

1. **Monitoring Latensi Puncak (*Monotonic Deque*):** Dashboard metrik perlu menampilkan latensi maksimum dalam 60 detik terakhir setiap detik tanpa melakukan scan ulang `O(k)` per detik. Dengan *Monotonic Decreasing Deque* (lihat juga contoh implementasinya di [Queue & Deque](../data-structure/07-queue-deque.md#L113)), nilai puncak selalu ada di `deque[0]` dalam `O(1)` per pembaruan.
2. **Analisis Finansial (*Online Stock Span*):** Menghitung berapa hari berturut-turut hingga hari ini harga saham selalu ≤ harga hari ini menggunakan *Monotonic Decreasing Stack* yang menyimpan pasangan `(price, span)`.

---

## 5. Cek Pemahaman

1. Mengapa algoritma *Monotonic Stack* memiliki kompleksitas waktu `O(n)` meskipun menggunakan perulangan `while` di dalam `for`?
2. Untuk mencari **Next Smaller Element**, apakah stack harus dijaga monoton naik (*increasing*) atau monoton turun (*decreasing*)?
3. Apa fungsi angka `0` (*sentinel*) di akhir array pada solusi *Largest Rectangle in Histogram*?
