---
type: Learning Lesson
title: 23 — Divide and Conquer
description: Divide and Conquer (Pecah dan Taklukkan) adalah paradigma algoritma yang memecah masalah besar menjadi beberapa sub-masalah independen yang lebih kecil dengan tipe yang sama, menyelesaikannya secara rekursif, lalu mengga
tags:
  - algorithm
status: active
generated:
  by: process:okf-bootstrap
  at: 2026-12-23T23:53:00+07:00
---

# 23 — Divide and Conquer

**Divide and Conquer** (Pecah dan Taklukkan) adalah paradigma algoritma yang memecah masalah besar menjadi beberapa sub-masalah independen yang lebih kecil dengan tipe yang sama, menyelesaikannya secara rekursif, lalu menggabungkan hasilnya.

---

## 1. Teori & Cara Kerja

Setiap algoritma *Divide and Conquer* terdiri dari tiga tahap:
1. **Divide:** Pecah masalah berukuran `n` menjadi `a` sub-masalah berukuran `n / b`.
2. **Conquer:** Selesaikan setiap sub-masalah secara rekursif; jika ukurannya sudah cukup kecil (*base case*), selesaikan langsung.
3. **Combine:** Gabungkan solusi sub-masalah menjadi solusi masalah awal.

Perbedaan krusial dengan **Dynamic Programming**:
- Pada *Divide and Conquer*, sub-masalah **tidak saling tumpang tindih** (*disjoint*). Setiap cabang bekerja pada bagian data yang terpisah (misalnya separuh kiri vs separuh kanan array).
- Pada *Dynamic Programming*, sub-masalah **saling tumpang tindih** (*overlapping*), sehingga hasilnya perlu disimpan di memo/tabel agar tidak dihitung ulang.

Kompleksitas umumnya dianalisis dengan pola pohon rekursi:
- Tinggi pohon pembagian dua: `log₂(n)` level.
- Jika pekerjaan di setiap level adalah `O(n)` (seperti *Merge Sort* atau *Count Inversions*), total waktu menjadi **`O(n log n)`**.
- Jika hanya satu cabang yang diambil (seperti *Binary Search* atau *Binary Exponentiation*), total waktu menjadi **`O(log n)`**.

---

## 2. Contoh Sederhana (*Binary Exponentiation* `xⁿ` dalam `O(log n)`)

**Masalah:** Hitung `xⁿ mod m` untuk `n` hingga `10⁹`. Perkalian berulang `n` kali butuh `O(n)` (terlalu lambat). Dengan *Divide and Conquer*, `xⁿ = (x^(n/2))²` jika `n` genap, dan `x · (x^((n-1)/2))²` jika `n` ganjil.

### Pseudocode

```text
function modPow(base, exp, mod):
    if exp == 0: return 1

    half = modPow(base, floor(exp / 2), mod)
    result = (half * half) % mod

    if exp is odd:
        result = (result * (base % mod)) % mod

    return result
```

### Implementasi Kode Nyata (TypeScript)

```ts
// Time: O(log exp), Space: O(log exp) call stack
function modPow(base: number, exp: number, mod: number): number {
  if (exp === 0) return 1

  const half = modPow(base, Math.floor(exp / 2), mod)
  let res = (half * half) % mod
  if (exp % 2 === 1) {
    res = (res * (base % mod)) % mod
  }
  return res
}

console.log(modPow(2, 30, 1_000_000_007)) // 73741817
```

---

## 3. Contoh Lebih Kompleks: *Count Inversions* (`O(n log n)`)

**Masalah:** Diberikan array `arr`, hitung berapa banyak pasangan indeks `(i, j)` dengan `i < j` tetapi `arr[i] > arr[j]` (*inversion*). Metrik ini mengukur seberapa "kacau" urutan sebuah daftar dibanding urutan ideal.

Brute force membandingkan semua pasangan dalam `O(n²)`. Dengan memodifikasi *Merge Sort*:
- Hitung inversi di separuh kiri (`left`), separuh kanan (`right`), dan **inversi lintas batas** saat tahap *merge*.
- Ketika elemen kanan `right[j]` lebih kecil dari elemen kiri `left[i]`, maka `right[j]` lebih kecil dari **semua sisa elemen** di `left[i..]`, sehingga jumlah inversi bertambah `len(left) - i`.

### Pseudocode

```text
function countInversions(arr):
    if length(arr) <= 1: return (arr, 0)

    mid = floor(length(arr) / 2)
    (left, invLeft) = countInversions(arr[0..mid-1])
    (right, invRight) = countInversions(arr[mid..end])
    (merged, invCross) = mergeAndCount(left, right)

    return (merged, invLeft + invRight + invCross)
```

### Implementasi Kode Nyata (Python)

```python
def count_inversions(nums: list[int]) -> tuple[list[int], int]:
    if len(nums) <= 1:
        return nums, 0

    mid = len(nums) // 2
    left, inv_left = count_inversions(nums[:mid])
    right, inv_right = count_inversions(nums[mid:])

    merged: list[int] = []
    i = j = inv_cross = 0

    while i < len(left) and j < len(right):
        if left[i] <= right[j]:
            merged.append(left[i])
            i += 1
        else:
            merged.append(right[j])
            inv_cross += len(left) - i
            j += 1

    merged.extend(left[i:])
    merged.extend(right[j:])
    return merged, inv_left + inv_right + inv_cross


_, total = count_inversions([2, 4, 1, 3, 5])
print(total)  # 3 -> (2,1), (4,1), (4,3)
```

---

## 4. Studi Kasus Nyata: *Collaborative Ranking & MapReduce Aggregation*

1. **Mengukur Kemiripan Ranking (*Kendall Tau Distance*):** Ketika dua model rekomendasi menghasilkan urutan produk berbeda untuk user yang sama, sistem evaluasi menghitung jumlah *inversions* antara ranking model A dan model B dalam `O(n log n)` untuk mengukur seberapa jauh perbedaannya.
2. **Pemrosesan Terdistribusi (*MapReduce*):** Worker memecah log jutaan baris menjadi partisi kecil (*Divide*), masing-masing menghitung agregasi lokal (*Conquer*), lalu *reducer* menggabungkan hasil parsial menjadi laporan akhir (*Combine*).

---

## 5. Cek Pemahaman

1. Mengapa *Merge Sort* termasuk *Divide and Conquer*, sedangkan *Fibonacci* dengan memoization termasuk *Dynamic Programming*?
2. Pada *Count Inversions*, mengapa saat `right[j] < left[i]` kita langsung menambahkan `len(left) - i` alih-alih `1`?
3. Kapan *Divide and Conquer* menjadi tidak efisien dibandingkan iterasi sederhana?
