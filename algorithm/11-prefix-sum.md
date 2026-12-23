---
type: Learning Lesson
title: 11 — Prefix Sum & Difference Array
description: Prefix Sum melakukan pra-komputasi jumlah kumulatif sekali di awal (O(n)), sehingga setiap pertanyaan "berapa total nilai dari indeks L sampai R?" dapat dijawab dalam O(1) tanpa loop ulang.
tags:
  - algorithm
status: active
generated:
  by: process:okf-bootstrap
  at: 2026-12-23T23:53:00+07:00
---

# 11 — Prefix Sum & Difference Array

**Prefix Sum** melakukan pra-komputasi jumlah kumulatif sekali di awal (`O(n)`), sehingga setiap pertanyaan *"berapa total nilai dari indeks `L` sampai `R`?"* dapat dijawab dalam **`O(1)`** tanpa loop ulang.

---

## 1. Teori & Cara Kerja

Jika kamu punya array `sales = [10, 20, 15, 30, 25]` dan menerima 10.000 query rentang `[L, R]`:
- **Tanpa Prefix Sum:** Setiap query menjumlahkan dari `L` ke `R` (`O(n)` per query → `O(n × q)` total).
- **Dengan Prefix Sum:** Buat array `prefix` berukuran `n + 1` dengan `prefix[0] = 0` dan `prefix[i + 1] = prefix[i] + arr[i]`.
  Maka jumlah rentang inklusif `[L, R]` cukup dihitung:
  `sum(L..R) = prefix[R + 1] - prefix[L]` → **`O(1)`**!

Kebalikannya adalah **Difference Array**: jika kamu sering **menambah nilai `+delta` ke seluruh rentang `[L, R]`** (misal menandai jam sibuk booking dari jam `L` sampai `R`), cukup catat `diff[L] += delta` dan `diff[R + 1] -= delta` dalam `O(1)`, lalu lakukan satu kali prefix sum di akhir (`O(n)`).

| Operasi | Array Biasa | Prefix Sum | Difference Array |
| :--- | :--- | :--- | :--- |
| Query jumlah rentang `[L, R]` | `O(n)` | **`O(1)`** | `O(n)` |
| Update satu elemen `arr[i] += x` | `O(1)` | `O(n)` (bangun ulang) | `O(1)` |
| Update rentang `[L, R] += delta` | `O(n)` | `O(n)` | **`O(1)`** |

**Kapan dipakai:** Data jarang berubah (*read-heavy*), tetapi sering ada query agregasi rentang. Jika data sering di-update sekaligus di-query rentang secara acak, gunakan *Fenwick Tree (BIT)* atau *Segment Tree*.

---

## 2. Contoh Sederhana

**Masalah:** Diberikan pendapatan harian selama sebulan, jawab banyak query total pendapatan dari hari ke-`L` sampai hari ke-`R` secara instan.

### Pseudocode

```text
function buildPrefixSum(nums):
    prefix = array of size length(nums) + 1 filled with 0
    for i from 0 to length(nums) - 1:
        prefix[i + 1] = prefix[i] + nums[i]
    return prefix

function rangeSum(prefix, left, right):
    return prefix[right + 1] - prefix[left]
```

### Implementasi Kode Nyata (TypeScript)

```ts
class RangeSumIndex {
  private readonly prefix: number[]

  constructor(values: number[]) {
    this.prefix = new Array(values.length + 1).fill(0)
    for (let i = 0; i < values.length; i++) {
      this.prefix[i + 1] = this.prefix[i] + values[i]
    }
  }

  query(left: number, right: number): number {
    if (left < 0 || right >= this.prefix.length - 1 || left > right) {
      throw new Error('Rentang indeks tidak valid')
    }
    return this.prefix[right + 1] - this.prefix[left]
  }
}
```

---

## 3. Contoh Lebih Kompleks: *Subarray Sum Equals K* (Prefix Sum + Hash Map)

**Masalah:** Diberikan aliran mutasi saldo (bisa **positif** dan **negatif**, misal `[100, -50, 50, 200, -100]`), hitung berapa banyak rentang berurutan yang jumlah totalnya tepat `K = 100`.

*Sliding Window* gagal di sini karena adanya angka negatif (memperbesar jendela tidak selalu memperbesar jumlah). Solusinya: jika `currentPrefix - previousPrefix == K`, maka sub-array di antara keduanya berjumlah `K`. Kita simpan frekuensi `previousPrefix` di **Hash Map** untuk lookup `O(1)` (`O(n)` total).

### Pseudocode

```text
function countSubarraysWithSum(nums, k):
    prefixCount = Map({ 0: 1 })
    runningSum = 0
    matches = 0

    for each x in nums:
        runningSum = runningSum + x
        needed = runningSum - k
        if prefixCount.has(needed):
            matches = matches + prefixCount.get(needed)
        prefixCount.set(runningSum, prefixCount.getOrDefault(runningSum, 0) + 1)

    return matches
```

### Implementasi Kode Nyata (Python)

```python
def count_subarrays_with_sum(nums: list[int], target: int) -> int:
    prefix_counts: dict[int, int] = {0: 1}
    running_sum = 0
    total_matches = 0

    for val in nums:
        running_sum += val
        total_matches += prefix_counts.get(running_sum - target, 0)
        prefix_counts[running_sum] = prefix_counts.get(running_sum, 0) + 1

    return total_matches


print(count_subarrays_with_sum([100, -50, 50, 200, -100], 100))  # 4
```

---

## 4. Studi Kasus Nyata: *Weighted Random Load Balancing* & *Analytics Dashboard*

1. **Weighted Random Server Selection (Prefix Sum + Binary Search):**
   Misalnya kamu punya 3 server dengan bobot kapasitas `[10, 30, 60]` (total 100). Bangun Prefix Sum `[10, 40, 100]`. Setiap ada request baru, bangkitkan angka acak `r` antara `1..100`, lalu cari indeks pertama `>= r` dengan Binary Search (`O(log n)`):
   - `1..10` → Server 0 (10%)
   - `11..40` → Server 1 (30%)
   - `41..100` → Server 2 (60%)
2. **Dashboard Grafik Interaktif:** Saat pengguna menggeser *date-range slider* di UI analitik harian (365 hari), frontend cukup memakai array Prefix Sum sekali bangun untuk menampilkan total klik/omzet rentang tanggal mana pun dalam `O(1)` tanpa memanggil ulang API backend.

---

## 5. Cek Pemahaman

1. Mengapa array `prefix` dibuat berukuran `n + 1` dengan `prefix[0] = 0` dibanding berukuran `n`?
2. Kapan kombinasi **Prefix Sum + Hash Map** wajib menggantikan **Sliding Window** saat mencari sub-array dengan jumlah target tertentu?
3. Bagaimana *Difference Array* mempercepat proses menghitung jumlah kursi/kamar terpakai dari ribuan data reservasi `[checkIn, checkOut]`?
