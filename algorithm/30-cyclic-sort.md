---
type: Learning Lesson
title: 30 — Cyclic Sort
description: Cyclic Sort adalah pola pengurutan in-place berwaktu O(n) dan ruang O(1) untuk array yang elemennya berada pada rentang nilai terbatas 1..n (atau 0..n). Pola ini langsung menjawab soal pencarian angka hilang (missing) at
tags:
  - algorithm
status: active
generated:
  by: process:okf-bootstrap
  at: 2026-12-23T23:53:00+07:00
---

# 30 — Cyclic Sort

**Cyclic Sort** adalah pola pengurutan *in-place* berwaktu **`O(n)`** dan ruang **`O(1)`** untuk array yang elemennya berada pada rentang nilai terbatas **`1..n`** (atau `0..n`). Pola ini langsung menjawab soal pencarian angka hilang (*missing*) atau angka duplikat (*duplicate*) tanpa perlu `HashSet` berbiaya memori `O(n)`.

---

## 1. Kapan Menggunakan Cyclic Sort?

Ciri masalah yang hampir selalu mengarah ke *Cyclic Sort*:
1. Input berupa array berukuran `n` dengan nilai integer berada di rentang **`1..n`** atau **`0..n`**.
2. Diminta mencari:
   - angka yang hilang (*Missing Number*, *Find All Missing Numbers*),
   - angka yang duplikat (*Find the Duplicate Number*),
   - angka positif terkecil yang hilang (*First Missing Positive*).
3. Ada syarat efisiensi **ruang ekstra `O(1)`** (*in-place*) dan waktu **`O(n)`**.

---

## 2. Intuisi & Invariant (`O(n)` Waktu, Bukan `O(n²)`)

Jika nilai valid berada di `1..n`, posisi ideal nilai `x` adalah indeks **`x - 1`**.
Algoritma melakukan iterasi indeks `i` dari `0` sampai `n - 1`:
- Selama `nums[i]` berada dalam rentang valid dan belum berada di posisi idealnya (`nums[i] !== nums[targetIdx]`), tukar (*swap*) `nums[i]` dengan `nums[targetIdx]`.
- Jika sudah di posisi benar (atau nilai di `targetIdx` sudah sama — tanda duplikat), majukan `i++`.

> **Mengapa kompleksitas waktunya `O(n)` meski ada `while` di dalam `for`?**
> Setiap kali terjadi *swap*, minimal **1 elemen** berpindah ke posisi finalnya dan tidak akan pernah ditukar lagi. Karena hanya ada `n` posisi, jumlah total *swap* di seluruh eksekusi maksimal `n - 1`. Total langkah adalah `O(n) + O(n) = O(n)`.

---

## 3. Contoh Implementasi (TypeScript & Go)

### A. Menemukan Semua Angka yang Hilang (`1..n`) — TypeScript

```ts
export function findMissingNumbers(nums: number[]): number[] {
  let i = 0;
  while (i < nums.length) {
    const targetIdx = nums[i] - 1;
    if (nums[i] >= 1 && nums[i] <= nums.length && nums[i] !== nums[targetIdx]) {
      [nums[i], nums[targetIdx]] = [nums[targetIdx], nums[i]];
    } else {
      i++;
    }
  }

  const missing: number[] = [];
  for (let idx = 0; idx < nums.length; idx++) {
    if (nums[idx] !== idx + 1) {
      missing.push(idx + 1);
    }
  }
  return missing;
}
```

### B. First Missing Positive (`1..n`) — Go

Mengabaikan angka `<= 0` dan `> n` karena angka positif terkecil yang hilang dari array panjang `n` pasti berada di rentang `1..n+1`.

```go
func firstMissingPositive(nums []int) int {
	n := len(nums)
	i := 0
	for i < n {
		target := nums[i] - 1
		if nums[i] >= 1 && nums[i] <= n && nums[i] != nums[target] {
			nums[i], nums[target] = nums[target], nums[i]
		} else {
			i++
		}
	}

	for idx, val := range nums {
		if val != idx+1 {
			return idx + 1
		}
	}
	return n + 1
}
```

---

## 4. Batasan & Studi Kasus Nyata SWE

**Kapan tidak cocok:**
- Nilai tidak berada pada rentang padat `1..n` (mis. ID acak `UUID` atau integer tersebar hingga `10⁹`) → gunakan [Hash Set](../data-structure/04-hash-set.md) atau [Sorting](06-sorting.md).
- Array bersifat *read-only* (tidak boleh dimodifikasi *in-place*) → gunakan `HashSet` (`O(n)` ruang) atau [Fast & Slow Pointers](03-two-pointers.md) (untuk kasus 1 duplikat di `1..n`).

**Studi kasus produksi:**
- **Audit Sequence Number / Batch ID:** Memverifikasi kelengkapan nomor urut dokumen, invoice, atau *chunk* upload `1..N` yang datang acak untuk mendeteksi nomor hilang atau terkirim ganda dengan alokasi memori `O(1)`.
