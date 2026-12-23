---
type: Learning Lesson
title: 22 — Quickselect & Binary Search on Answer
description: "Dua teknik lanjutan yang sangat sering dipakai di sistem produksi: 1. Quickselect: Menemukan elemen ke-k terkecil/terbesar (seperti median atau p95/p99 latensi) dalam O(n) rata-rata tanpa harus menyortir seluruh array (O"
tags:
  - algorithm
status: active
generated:
  by: process:okf-bootstrap
  at: 2026-12-23T23:53:00+07:00
---

# 22 — Quickselect & Binary Search on Answer

Dua teknik lanjutan yang sangat sering dipakai di sistem produksi:
1. **Quickselect:** Menemukan elemen ke-`k` terkecil/terbesar (seperti **median** atau **p95/p99 latensi**) dalam **`O(n)` rata-rata** tanpa harus menyortir seluruh array (`O(n log n)`).
2. **Binary Search on Answer:** Menggunakan Binary Search bukan untuk mencari di dalam array, melainkan untuk mencari **nilai kapasitas/batas optimal** pada rentang jawaban yang bersifat monotonik.

---

## 1. Teori & Cara Kerja

### A. Quickselect (`O(n)` rata-rata)
Bayangkan kamu punya 1.000.000 data latensi dan hanya ingin tahu **p95** (elemen di posisi ke-`950.000`):
- **Sorting penuh:** Mengurutkan semua 1 juta elemen (`O(n log n)`).
- **Quickselect:** Memakai langkah *partition* milik Quick Sort (pilih `pivot`, pindahkan elemen `< pivot` ke kiri dan `>= pivot` ke kanan). Setelah `pivot` mendarat di posisi finalnya `p`:
  - Jika `p == k`, selesai!
  - Jika `k < p`, cukup rekursi ke **bagian kiri saja** (buang separuh kanan).
  - Jika `k > p`, cukup rekursi ke **bagian kanan saja**.
  Total kerja menjadi `n + n/2 + n/4 + ... ≈ 2n = O(n)`.

### B. Binary Search on Answer (`O(n log M)`)
Sering muncul di masalah optimasi kapasitas:
*"Berapa kecepatan/jumlah worker minimum `X` agar semua tugas selesai dalam batas waktu `T`?"*
Jika `X` memenuhi syarat (`canFinish(X) == true`), maka semua nilai `> X` pasti juga memenuhi syarat (**monotonik**: `false, false, ..., true, true`). Kita bisa melakukan Binary Search langsung di rentang jawaban `[minPossible .. maxPossible]`!

---

## 2. Contoh Sederhana (*Quickselect* untuk Median / Persentil)

### Pseudocode

```text
function quickselect(arr, left, right, kIndex):
    if left == right: return arr[left]

    pivotIdx = partition(arr, left, right)
    if pivotIdx == kIndex:
        return arr[pivotIdx]
    else if kIndex < pivotIdx:
        return quickselect(arr, left, pivotIdx - 1, kIndex)
    else:
        return quickselect(arr, pivotIdx + 1, right, kIndex)
```

### Implementasi Kode Nyata (Python)

```python
import random


def quickselect(nums: list[int], k_index: int) -> int:
    """Mengembalikan elemen pada indeks k_index (0-based) jika array terurut, dalam O(n) rata-rata."""
    left, right = 0, len(nums) - 1

    while left <= right:
        pivot_idx = random.randint(left, right)
        nums[pivot_idx], nums[right] = nums[right], nums[pivot_idx]
        pivot = nums[right]

        store = left
        for i in range(left, right):
            if nums[i] < pivot:
                nums[store], nums[i] = nums[i], nums[store]
                store += 1
        nums[store], nums[right] = nums[right], nums[store]

        if store == k_index:
            return nums[store]
        if k_index < store:
            right = store - 1
        else:
            left = store + 1

    raise IndexError("k_index out of bounds")


latencies = [120, 15, 430, 80, 210, 95, 50, 600, 110, 45]
p90_idx = int(0.9 * (len(latencies) - 1))
print("p90 latency:", quickselect(latencies.copy(), p90_idx))  # 430
```

---

## 3. Contoh Lebih Kompleks (*Binary Search on Answer*): Menentukan Kapasitas Worker Minimum

**Masalah:** Kamu punya daftar ukuran batch pekerjaan `[10, 20, 30, 40]` yang harus dikerjakan berurutan oleh `D = 2` worker (atau dalam `2` hari kerja), di mana satu batch tidak boleh dipecah. Berapa **kapasitas minimum per worker** agar semua batch selesai dalam `<= 2` giliran?

- Batas bawah `low = max(jobs)` (`40`, karena job terbesar harus muat).
- Batas atas `high = sum(jobs)` (`100`, jika 1 worker mengerjakan semua).
- Kita Binary Search di `[40 .. 100]` dan menguji setiap kandidat kapasitas `mid` dengan fungsi Greedy `canFinish(jobs, D, mid)` dalam `O(n)`.

### Implementasi Kode Nyata (TypeScript)

```ts
function canFinishInDays(weights: number[], maxDays: number, capacity: number): boolean {
  let days = 1
  let currentLoad = 0

  for (const w of weights) {
    if (currentLoad + w > capacity) {
      days++
      currentLoad = w
      if (days > maxDays) return false
    } else {
      currentLoad += w
    }
  }
  return true
}

function minWorkerCapacity(weights: number[], maxDays: number): number {
  let low = Math.max(...weights)
  let high = weights.reduce((a, b) => a + b, 0)
  let best = high

  while (low <= high) {
    const mid = low + Math.floor((high - low) / 2)
    if (canFinishInDays(weights, maxDays, mid)) {
      best = mid
      high = mid - 1 // coba kapasitas lebih kecil lagi
    } else {
      low = mid + 1
    }
  }
  return best
}

console.log(minWorkerCapacity([10, 20, 30, 40], 2)) // 60 ([10,20,30] dan [40])
```

---

## 4. Studi Kasus Nyata: *SLA Capacity Planning* & *Metrics Aggregation*

1. **Capacity Solver untuk Batch Processing / Auto-Scaling:** Ketika platform data harus memproses ribuan partisi file dalam jendela SLA malam hari (misal maksimal 4 jam), *Binary Search on Answer* dapat menghitung jumlah minimum worker paralel atau ukuran *shard* maksimum yang dibutuhkan tanpa menebak-nebak secara manual.
2. **Menghitung Persentil p95/p99 Cepat:** Saat agen monitoring mengumpulkan jutaan sampel durasi dalam satu window, Quickselect (atau algoritma streaming seperti *t-digest* / *HDR Histogram*) menghindari sorting penuh `O(n log n)` hanya untuk mengambil 1–2 angka persentil.

---

## 5. Cek Pemahaman

1. Mengapa Quickselect hanya memproses satu sisi partisi setelah memilih pivot, berbeda dengan Quick Sort yang memproses kedua sisi?
2. Apa sifat wajib dari fungsi `canFinish(x)` agar **Binary Search on Answer** menghasilkan jawaban yang benar?
3. Bagaimana cara menentukan batas awal `low` dan `high` pada Binary Search on Answer untuk masalah kapasitas pengiriman?
