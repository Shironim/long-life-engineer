---
type: Learning Lesson
title: 25 — Knapsack & Pola DP Lanjutan
description: Knapsack adalah keluarga pola Dynamic Programming untuk masalah pemilihan kombinasi optimal di bawah batas kapasitas tertentu (berat, anggaran, waktu, atau kuota memori). Menguasai variasi Knapsack membuka solusi untuk p
tags:
  - algorithm
status: active
generated:
  by: process:okf-bootstrap
  at: 2026-12-23T23:53:00+07:00
---

# 25 — Knapsack & Pola DP Lanjutan

**Knapsack** adalah keluarga pola *Dynamic Programming* untuk masalah **pemilihan kombinasi optimal di bawah batas kapasitas tertentu** (berat, anggaran, waktu, atau kuota memori). Menguasai variasi Knapsack membuka solusi untuk puluhan masalah optimasi sumber daya.

---

## 1. Teori & Cara Kerja

Tiga variasi utama Knapsack:

| Variasi | Aturan Pemakaian Item | Contoh Masalah | Arah Loop Kapasitas (Optimasi 1D) |
| :--- | :--- | :--- | :--- |
| **0/1 Knapsack** | Setiap item boleh diambil **maksimal 1 kali** | Pilih fitur untuk *sprint* dengan batas *story points* | **Mundur** (`W` turun ke `w`) |
| **Unbounded Knapsack** | Setiap item boleh diambil **berulang kali** | *Coin Change*, potong besi (*Rod Cutting*) | **Maju** (`w` naik ke `W`) |
| **Subset Sum / Partition** | Cek apakah target tepat bisa dibentuk (`true/false`) | Bagi beban kerja jadi 2 server seimbang | **Mundur** (`target` turun ke `num`) |

**Mengapa arah loop 1D sangat penting?**
- Pada **0/1 Knapsack**, saat menghitung `dp[c] = max(dp[c], value + dp[c - w])`, kita butuh nilai `dp[c - w]` dari **baris item sebelumnya** (sebelum item saat ini dipakai). Looping dari `W` ke `w` menjamin `dp[c - w]` belum tersentuh di iterasi ini.
- Pada **Unbounded Knapsack**, looping dari `w` ke `W` justru sengaja membolehkan item yang sama dipakai lagi di kapasitas yang lebih besar.

---

## 2. Contoh Sederhana (*0/1 Knapsack*: Maksimalkan Nilai dalam Batas Kapasitas)

**Masalah:** Diberikan `n` item dengan bobot `weights[i]` dan nilai `values[i]`, serta kapasitas maksimum `W`. Tentukan total nilai maksimum yang bisa dibawa tanpa melebihi `W`.

### Pseudocode (*1D Space-Optimized*)

```text
function knapsack01(weights, values, W):
    dp = array of size (W + 1) filled with 0

    for i from 0 to length(weights) - 1:
        w = weights[i]
        v = values[i]
        for cap from W down to w:
            dp[cap] = max(dp[cap], v + dp[cap - w])

    return dp[W]
```

### Implementasi Kode Nyata (Python)

```python
# Time: O(n * W), Space: O(W)
def knapsack_01(weights: list[int], values: list[int], capacity: int) -> int:
    dp = [0] * (capacity + 1)

    for w, v in zip(weights, values):
        for cap in range(capacity, w - 1, -1):
            dp[cap] = max(dp[cap], v + dp[cap - w])

    return dp[capacity]


print(knapsack_01([1, 3, 4, 5], [1, 4, 5, 7], 7))  # 9 (bobot 3+4 -> nilai 4+5)
```

---

## 3. Contoh Lebih Kompleks: *Partition Equal Subset Sum* (`Subset Sum`)

**Masalah:** Diberikan array bilangan positif `nums` (misalnya ukuran file atau durasi *job*), tentukan apakah array tersebut dapat dibagi menjadi **dua kelompok dengan total yang persis sama**.

Transformasi ke 0/1 Knapsack:
- Jika `totalSum` ganjil, langsung `false`.
- Jika genap, masalahnya berubah menjadi: *"Apakah ada subset yang jumlahnya tepat `target = totalSum / 2`?"*

### Pseudocode

```text
function canPartition(nums):
    total = sum(nums)
    if total % 2 != 0: return false

    target = total / 2
    dp = boolean array of size (target + 1) filled with false
    dp[0] = true

    for each num in nums:
        for s from target down to num:
            dp[s] = dp[s] or dp[s - num]

    return dp[target]
```

### Implementasi Kode Nyata (TypeScript)

```ts
// Time: O(n * target), Space: O(target)
function canPartition(nums: number[]): boolean {
  const total = nums.reduce((acc, x) => acc + x, 0)
  if (total % 2 !== 0) return false

  const target = total / 2
  const dp = new Array<boolean>(target + 1).fill(false)
  dp[0] = true

  for (const num of nums) {
    for (let s = target; s >= num; s--) {
      if (dp[s - num]) dp[s] = true
    }
  }

  return dp[target]
}

console.log(canPartition([1, 5, 11, 5])) // true ([1, 5, 5] and [11])
console.log(canPartition([1, 2, 3, 5]))  // false
```

---

## 4. Studi Kasus Nyata: *Cloud Spot Instance Packing & Ad Budget Allocation*

1. **Optimasi Biaya Cloud (*Bin / Knapsack Packing*):** Sebuah layanan batch memiliki container dengan kebutuhan RAM berbeda (`weights`) dan prioritas bisnis (`values`) untuk dimasukkan ke satu VM berkapasitas `64 GB`. *0/1 Knapsack* menentukan kombinasi *job* paling bernilai yang muat di VM tersebut.
2. **Alokasi Anggaran Kampanye:** Tim pemasaran memiliki anggaran `W` dan daftar kanal iklan dengan biaya serta estimasi konversi tetap per paket. *Unbounded Knapsack* membantu mencari kombinasi paket yang memaksimalkan konversi.

---

## 5. Cek Pemahaman

1. Apa akibatnya jika pada implementasi 1D *0/1 Knapsack* kita melakukan loop kapasitas dari `w` naik ke `W`?
2. Bagaimana cara merekonstruksi **item mana saja yang dipilih** jika kita hanya menyimpan array DP 1D vs tabel DP 2D?
3. Mengapa kompleksitas `O(n · W)` pada Knapsack disebut *pseudo-polynomial*?
