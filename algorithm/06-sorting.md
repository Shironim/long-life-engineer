---
type: Learning Lesson
title: 06 — Sorting Fundamentals
description: Sorting mengurutkan elemen berdasarkan aturan perbandingan tertentu. Di dunia kerja, kamu hampir selalu memanggil .sort() bawaan bahasa—tetapi memahami kompleksitas O(n log n), stabilitas (stability), dan custom comparat
tags:
  - algorithm
status: active
generated:
  by: process:okf-bootstrap
  at: 2026-12-23T23:53:00+07:00
---

# 06 — Sorting Fundamentals

**Sorting** mengurutkan elemen berdasarkan aturan perbandingan tertentu. Di dunia kerja, kamu hampir selalu memanggil `.sort()` bawaan bahasa—tetapi memahami **kompleksitas `O(n log n)`**, **stabilitas (*stability*)**, dan **custom comparator** mencegah bug halus di aplikasi.

---

## 1. Teori & Cara Kerja

Algoritma sorting dasar (*Bubble, Insertion, Selection Sort*) memakan waktu **`O(n²)`**, kecuali *Insertion Sort* yang sangat cepat (`O(n)`) pada array sangat kecil atau yang hampir terurut.

Algoritma sorting produksi modern berjalan dalam **`O(n log n)`** menggunakan strategi *Divide & Conquer*:
1. **Merge Sort:** Memecah array jadi dua terus-menerus hingga ukuran 1, lalu menggabungkannya (*merge*) secara terurut. Selalu `O(n log n)` dan **stabil**, tetapi butuh memori ekstra `O(n)`.
2. **Quick Sort:** Memilih *pivot*, mempartisi elemen `< pivot` ke kiri dan `> pivot` ke kanan, lalu rekursi. Rata-rata `O(n log n)` dan *in-place*, tetapi *worst-case* `O(n²)` jika pemilihan pivot buruk.
3. **Timsort (Python, JS V8, Java) & pdqsort (Go, Rust):** Algoritma hybrid yang menggabungkan keandalan `O(n log n)` dengan kecepatan *Insertion Sort* untuk potongan kecil yang sudah terurut.

| Algoritma | Rata-rata | Terburuk | Memori Ekstra | Stabil? |
| :--- | :--- | :--- | :--- | :--- |
| Merge Sort | `O(n log n)` | `O(n log n)` | `O(n)` | **Ya** |
| Quick Sort | `O(n log n)` | `O(n²)` | `O(log n)` | Tidak |
| Timsort (bawaan Python/V8) | `O(n log n)` | `O(n log n)` | `O(n)` | **Ya** |

**Apa itu *Stable Sort*?**
Jika dua item punya kunci pengurutan yang sama (misalnya dua produk sama-sama berharga Rp50.000), *stable sort* **mempertahankan urutan relatif aslinya** sebelum sorting. Ini krusial untuk *multi-column sort* (misalnya urutkan berdasarkan nama dulu, lalu berdasarkan harga).

> **Jebakan klasik JavaScript:** `[10, 2, 1].sort()` tanpa comparator akan mengurutkan **sebagai string** dan menghasilkan `[1, 10, 2]`! Selalu berikan comparator `(a, b) => a - b` untuk angka.

---

## 2. Contoh Sederhana (*Merge Sort* untuk Memahami *Divide & Conquer*)

**Masalah:** Urutkan array angka secara ascending dengan Merge Sort agar terlihat cara kerja pemecahan dan penggabungannya.

### Pseudocode

```text
function mergeSort(arr):
    if length(arr) <= 1:
        return arr

    mid = floor(length(arr) / 2)
    left = mergeSort(arr[0 .. mid - 1])
    right = mergeSort(arr[mid .. end])

    return merge(left, right)
```

### Implementasi Kode Nyata (Python)

```python
def merge_sort(nums: list[int]) -> list[int]:
    if len(nums) <= 1:
        return nums

    mid = len(nums) // 2
    left = merge_sort(nums[:mid])
    right = merge_sort(nums[mid:])

    merged: list[int] = []
    i = j = 0
    while i < len(left) and j < len(right):
        # <= menjaga stabilitas sort
        if left[i] <= right[j]:
            merged.append(left[i])
            i += 1
        else:
            merged.append(right[j])
            j += 1

    merged.extend(left[i:])
    merged.extend(right[j:])
    return merged
```

---

## 3. Contoh Lebih Kompleks: *Multi-Criteria Comparator* yang Deterministik

**Masalah:** Urutkan daftar tiket support:
1. Prioritas `URGENT` selalu di atas `HIGH`, lalu `NORMAL`.
2. Jika prioritas sama, yang `createdAt` lebih lama (lebih tua) didahulukan.
3. Jika masih sama, urutkan berdasarkan `id` agar hasil selalu deterministik (*tie-breaker*).

### Pseudocode

```text
function compareTickets(a, b):
    rankDiff = priorityRank[a.priority] - priorityRank[b.priority]
    if rankDiff != 0: return rankDiff

    timeDiff = a.createdAt - b.createdAt
    if timeDiff != 0: return timeDiff

    return compareString(a.id, b.id)
```

### Implementasi Kode Nyata (TypeScript)

```ts
type Priority = 'URGENT' | 'HIGH' | 'NORMAL'

interface Ticket {
  id: string
  priority: Priority
  createdAtMs: number
}

const PRIORITY_RANK: Record<Priority, number> = {
  URGENT: 0,
  HIGH: 1,
  NORMAL: 2,
}

function sortTickets(tickets: Ticket[]): Ticket[] {
  // [...tickets] agar tidak memutasi array asli
  return [...tickets].sort((a, b) => {
    const byPriority = PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority]
    if (byPriority !== 0) return byPriority

    const byAge = a.createdAtMs - b.createdAtMs
    if (byAge !== 0) return byAge

    return a.id.localeCompare(b.id)
  })
}
```

---

## 4. Studi Kasus Nyata: *Pagination* yang Konsisten vs Sorting di Memori

Di backend dan UI admin dashboard, sorting sering menjadi sumber bug saat digabung dengan pagination:
1. **Jangan sort di memori jika data di-paginate dari database:** Jika tabel punya 500.000 baris, mengurutkan hanya 20 baris per halaman di frontend salah total; dan memuat 500.000 baris ke Node.js/Go untuk di-sort akan meledakkan RAM. Gunakan `ORDER BY created_at DESC, id DESC` di SQL dengan **index** yang sesuai.
2. **Tie-breaker wajib untuk pagination:** Jika 100 baris punya `created_at` yang sama dan query hanya menulis `ORDER BY created_at DESC LIMIT 20 OFFSET 20`, database boleh mengembalikan urutan yang berubah-ubah antar halaman (item muncul ganda atau hilang). Menambahkan `, id DESC` sebagai *tie-breaker* menjamin urutan deterministik.

---

## 5. Cek Pemahaman

1. Apa yang dimaksud dengan *stable sort* dan mengapa penting saat mengurutkan tabel berdasarkan beberapa kolom?
2. Mengapa `[10, 2, 1].sort()` di JavaScript menghasilkan `[1, 10, 2]` jika tidak diberi fungsi pembanding?
3. Mengapa *tie-breaker* unik (seperti `id`) penting pada sorting hasil query yang menggunakan pagination?
