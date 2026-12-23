---
type: Learning Lesson
title: 04 — Sliding Window
description: Sliding Window adalah teknik untuk memproses sub-array atau substring yang bersebelahan (contiguous) dengan menjaga batas jendela [left, right] yang bergeser maju secara bertahap—menghindari perhitungan ulang dari nol se
tags:
  - algorithm
status: active
generated:
  by: process:okf-bootstrap
  at: 2026-12-23T23:53:00+07:00
---

# 04 — Sliding Window

**Sliding Window** adalah teknik untuk memproses sub-array atau substring yang **bersebelahan (*contiguous*)** dengan menjaga batas jendela `[left, right]` yang bergeser maju secara bertahap—menghindari perhitungan ulang dari nol sehingga kompleksitas turun dari **`O(n × k)` menjadi `O(n)`**.

---

## 1. Teori & Cara Kerja

Bayangkan kamu harus menghitung rata-rata jumlah pengunjung dalam 7 hari terakhir untuk setiap hari sepanjang tahun:
- **Cara naif:** Setiap hari, jumlahkan ulang 7 hari ke belakang (`7 × 365` operasi; jika jendelanya `k`, jadi `O(n × k)`).
- **Sliding Window:** Saat jendela bergeser 1 hari ke kanan, cukup **tambahkan 1 elemen baru** yang masuk dari kanan (`right`) dan **kurangi 1 elemen lama** yang keluar dari kiri (`left`). Setiap elemen masuk 1 kali dan keluar 1 kali → total **`O(n)`**.

Ada dua jenis Sliding Window:
1. **Fixed-Size Window:** Ukuran jendela `k` tetap (misalnya rata-rata bergerak 7 hari).
2. **Dynamic-Size Window:** Jendela membesar ke kanan (`right++`) sampai melanggar kondisi tertentu, lalu menyusut dari kiri (`left++`) sampai kembali valid (misalnya mencari substring terpanjang tanpa karakter berulang).

---

## 2. Contoh Sederhana (*Fixed-Size Window*)

**Masalah:** Diberikan jumlah request per detik selama 1 hari, cari total request tertinggi dalam rentang `k` detik berturut-turut (*peak traffic window*).

### Pseudocode

```text
function maxTrafficInWindow(rps, k):
    if length(rps) < k: return 0

    windowSum = sum(rps[0 .. k - 1])
    maxSum = windowSum

    for right from k to length(rps) - 1:
        windowSum = windowSum + rps[right] - rps[right - k]
        maxSum = max(maxSum, windowSum)

    return maxSum
```

### Implementasi Kode Nyata (TypeScript)

```ts
function maxTrafficInWindow(rps: number[], k: number): number {
  if (k <= 0 || rps.length < k) return 0

  let windowSum = 0
  for (let i = 0; i < k; i++) {
    windowSum += rps[i]
  }

  let maxSum = windowSum
  for (let right = k; right < rps.length; right++) {
    windowSum += rps[right] - rps[right - k]
    if (windowSum > maxSum) {
      maxSum = windowSum
    }
  }

  return maxSum
}
```

---

## 3. Contoh Lebih Kompleks (*Dynamic-Size Window*): Subarray Terpendek Melebihi Ambang Batas

**Masalah:** Diberikan daftar ukuran payload (dalam KB) tiap pesan yang masuk `[120, 40, 200, 300, 80, 150]`. Cari **panjang rentang pesan berurutan paling sedikit** yang total ukurannya `>= 450 KB` (untuk mendeteksi *burst* bandwidth terkecil).

### Pseudocode

```text
function minBurstLength(sizes, threshold):
    left = 0
    windowSum = 0
    bestLen = INFINITY

    for right from 0 to length(sizes) - 1:
        windowSum = windowSum + sizes[right]

        while windowSum >= threshold:
            bestLen = min(bestLen, right - left + 1)
            windowSum = windowSum - sizes[left]
            left = left + 1

    return bestLen == INFINITY ? 0 : bestLen
```

### Implementasi Kode Nyata (Python)

```python
def min_burst_length(sizes: list[int], threshold: int) -> int:
    left = 0
    window_sum = 0
    best_len = float("inf")

    for right, val in enumerate(sizes):
        window_sum += val
        while window_sum >= threshold:
            best_len = min(best_len, right - left + 1)
            window_sum -= sizes[left]
            left += 1

    return 0 if best_len == float("inf") else int(best_len)


print(min_burst_length([120, 40, 200, 300, 80, 150], 450))  # 2 (200 + 300)
```

---

## 4. Studi Kasus Nyata: *Alerting* Lonjakan Error Rate di Monitoring Pipeline

Di sistem observability (seperti Prometheus alert atau custom log watcher), kita tidak ingin mengirim alert hanya karena 1 request gagal. Kita ingin memicu alert jika **dalam 5 bucket waktu berturut-turut, persentase error `5xx` melewati batas**.

Dengan **Sliding Window**, *stream processor* menyimpan jumlah `errors` dan `totalRequests` di dalam jendela aktif saja. Setiap bucket baru (misal tiap 10 detik) masuk, bucket tertua dikurangi—sehingga perhitungan *error rate* berjalan konstan `O(1)` per event tanpa query agregasi ulang ke database.

```go
package main

import "fmt"

type Bucket struct {
	Total  int
	Errors int
}

func detectErrorSpike(buckets []Bucket, windowSize int, maxErrorRate float64) int {
	totalSum, errSum := 0, 0

	for i, b := range buckets {
		totalSum += b.Total
		errSum += b.Errors

		if i >= windowSize {
			totalSum -= buckets[i-windowSize].Total
			errSum -= buckets[i-windowSize].Errors
		}

		if i >= windowSize-1 && totalSum > 0 {
			rate := float64(errSum) / float64(totalSum)
			if rate >= maxErrorRate {
				return i // indeks bucket saat alert pertama kali terpicu
			}
		}
	}
	return -1
}

func main() {
	stream := []Bucket{{100, 1}, {100, 2}, {100, 8}, {100, 12}, {100, 15}}
	fmt.Println("Alert triggered at bucket:", detectErrorSpike(stream, 3, 0.10)) // 4
}
```

---

## 5. Cek Pemahaman

1. Apa perbedaan utama antara *Two Pointers* secara umum dan *Sliding Window*?
2. Mengapa loop `while` di dalam loop `for` pada *Dynamic Sliding Window* tetap menghasilkan kompleksitas waktu `O(n)`, bukan `O(n²)`?
3. Pada kasus apa Sliding Window **tidak** bisa dipakai langsung (misalnya jika angka di array bisa bernilai negatif saat mencari *subarray* dengan jumlah target)?
