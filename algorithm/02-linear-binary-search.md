---
type: Learning Lesson
title: 02 — Linear & Binary Search
description: Linear Search memeriksa elemen satu per satu (O(n)). Binary Search membelah ruang pencarian menjadi dua di setiap langkah (O(log n)) pada data yang terurut atau memiliki sifat monotonik (semua false di kiri, lalu semua t
tags:
  - algorithm
status: active
generated:
  by: process:okf-bootstrap
  at: 2026-12-23T23:53:00+07:00
---

# 02 — Linear & Binary Search

**Linear Search** memeriksa elemen satu per satu (`O(n)`). **Binary Search** membelah ruang pencarian menjadi dua di setiap langkah (`O(log n)`) pada data yang **terurut** atau memiliki sifat **monotonik** (*semua `false` di kiri, lalu semua `true` di kanan*).

---

## 1. Teori & Cara Kerja

Pada 1 miliar data terurut:
- Linear Search bisa memakan hingga **1.000.000.000** perbandingan.
- Binary Search maksimal hanya butuh **`log₂(1.000.000.000) ≈ 30`** perbandingan!

Mekanisme inti Binary Search:
1. Tentukan batas `low = 0` dan `high = n - 1`.
2. Hitung titik tengah dengan aman terhadap integer overflow: `mid = low + floor((high - low) / 2)`.
3. Bandingkan `arr[mid]` dengan target:
   - Jika cocok, kembalikan `mid`.
   - Jika `arr[mid] < target`, buang separuh kiri (`low = mid + 1`).
   - Jika `arr[mid] > target`, buang separuh kanan (`high = mid - 1`).

| Kriteria | Linear Search | Binary Search |
| :--- | :--- | :--- |
| Syarat data | Bebas (tidak perlu terurut) | **Harus terurut** / monotonik |
| Kompleksitas Waktu | `O(n)` | `O(log n)` |
| Kompleksitas Ruang | `O(1)` | `O(1)` (iteratif) |

**Jebakan klasik Binary Search:**
- *Off-by-one error*: salah memilih kondisi `low <= high` vs `low < high`, atau `high = mid` vs `high = mid - 1`, yang bisa memicu *infinite loop*.
- Mengurutkan array hanya untuk mencari 1 kali: sorting butuh `O(n log n)`, lebih mahal daripada Linear Search `O(n)`. Binary Search untung jika pencarian dilakukan **berulang kali** atau datanya memang sudah terurut.

---

## 2. Contoh Sederhana

**Masalah:** Cari indeks dari `target` di dalam array integer terurut; kembalikan `-1` jika tidak ditemukan.

### Pseudocode

```text
function binarySearch(arr, target):
    low = 0
    high = length(arr) - 1

    while low <= high:
        mid = low + floor((high - low) / 2)
        if arr[mid] == target:
            return mid
        else if arr[mid] < target:
            low = mid + 1
        else:
            high = mid - 1

    return -1
```

### Implementasi Kode Nyata (Go)

```go
package main

import "fmt"

func binarySearch(nums []int, target int) int {
	low, high := 0, len(nums)-1
	for low <= high {
		mid := low + (high-low)/2
		if nums[mid] == target {
			return mid
		}
		if nums[mid] < target {
			low = mid + 1
		} else {
			high = mid - 1
		}
	}
	return -1
}

func main() {
	fmt.Println(binarySearch([]int{10, 23, 35, 47, 59, 72}, 47)) // 3
}
```

---

## 3. Contoh Lebih Kompleks: *Lower Bound* (Cari Elemen Pertama `>= target`)

**Masalah:** Di banyak kasus nyata, nilai target tidak selalu ada persis di array—misalnya kita mencari **entri log pertama setelah pukul `14:00:00`**, atau **tier harga terendah yang mencakup berat paket `1.3 kg`**.

Di sini kita memakai variasi **Lower Bound**: saat kondisi `arr[mid] >= target` terpenuhi, kita simpan `mid` sebagai kandidat jawaban terbaik sejauh ini, lalu tetap menggeser `high = mid - 1` untuk mencari apakah ada posisi yang lebih kiri lagi.

### Pseudocode

```text
function lowerBound(arr, target):
    low = 0
    high = length(arr) - 1
    answer = length(arr) // jika semua elemen < target

    while low <= high:
        mid = low + floor((high - low) / 2)
        if arr[mid] >= target:
            answer = mid
            high = mid - 1
        else:
            low = mid + 1

    return answer
```

### Implementasi Kode Nyata (TypeScript)

```ts
// Mengembalikan indeks pertama di mana logs[i].timestamp >= targetTs
function findFirstLogAfter(
  logs: Array<{ timestamp: number; msg: string }>,
  targetTs: number,
): number {
  let low = 0
  let high = logs.length - 1
  let answer = logs.length

  while (low <= high) {
    const mid = low + Math.floor((high - low) / 2)
    if (logs[mid].timestamp >= targetTs) {
      answer = mid
      high = mid - 1
    } else {
      low = mid + 1
    }
  }

  return answer
}
```

---

## 4. Studi Kasus Nyata: `git bisect` & Pencarian *Log File* Terurut

1. **`git bisect` (Binary Search pada Riwayat Commit):**
   Bayangkan ada 2.000 commit antara versi stabil minggu lalu dan `HEAD` yang sekarang kena bug. Menguji satu per satu butuh ratusan kali build. Karena riwayat commit bersifat monotonik (`GOOD -> GOOD -> ... -> BAD -> BAD`), `git bisect` melompat ke commit ke-1.000, lalu ke-500, dst—menemukan commit penyebab bug hanya dalam **~11 langkah (`log₂ 2000`)**!
2. **Menemukan Awal Rentang Waktu di File Log Besar:**
   Saat file log berukuran gigabyte berisi baris yang berurutan berdasarkan timestamp, kita bisa melakukan Binary Search langsung berdasarkan *byte offset* file untuk melompat ke jam insiden terjadi tanpa membaca seluruh file dari awal.

---

## 5. Cek Pemahaman

1. Mengapa tidak masuk akal mengurutkan array terlebih dahulu jika kamu hanya ingin mencari satu nilai sebanyak 1 kali?
2. Mengapa `mid = low + (high - low) / 2` lebih aman daripada `(low + high) / 2` pada bahasa dengan integer bertipe tetap (seperti Go/Java/C++)?
3. Apa sifat yang harus dimiliki sebuah kondisi agar Binary Search bisa dipakai di luar array angka (misalnya pada `git bisect` atau estimasi kapasitas server)?
