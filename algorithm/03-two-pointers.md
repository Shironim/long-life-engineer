---
type: Learning Lesson
title: 03 — Two Pointers
description: Two Pointers adalah teknik memakai dua indeks (pointer) yang bergerak secara terkoordinasi di atas array atau string—baik saling mendekat dari kedua ujung, maupun bergerak searah dengan kecepatan berbeda—untuk menurunkan
tags:
  - algorithm
status: active
generated:
  by: process:okf-bootstrap
  at: 2026-12-23T23:53:00+07:00
---

# 03 — Two Pointers

**Two Pointers** adalah teknik memakai dua indeks (pointer) yang bergerak secara terkoordinasi di atas array atau string—baik saling mendekat dari kedua ujung, maupun bergerak searah dengan kecepatan berbeda—untuk menurunkan kompleksitas dari **`O(n²)` menjadi `O(n)`** dengan memori **`O(1)`**.

---

## 1. Teori & Cara Kerja

Ada dua pola utama Two Pointers:
1. **Arah Berlawanan (*Opposite Ends*):** `left` mulai dari `0`, `right` mulai dari `n - 1`, lalu bergerak saling mendekat hingga bertemu. Cocok untuk data terurut (mencari pasangan jumlah tertentu) atau membalik/mengecek simetri (*palindrome*).
2. **Searah (*Same Direction / Fast-Slow*):** Kedua pointer mulai dari kiri; `fast` menjelajah ke depan, sementara `slow` menandai batas area hasil yang valid (misalnya menghapus duplikat *in-place* atau memadatkan elemen).

Mengapa bisa `O(n)`? Karena tidak ada pointer yang pernah mundur melewati posisi sebelumnya secara berulang—masing-masing pointer maksimal melangkah `n` kali.

| Pola | Arah Gerak | Syarat Umum | Contoh Masalah |
| :--- | :--- | :--- | :--- |
| Opposite Ends | `left ->` dan `<- right` | Sering butuh array terurut | Two Sum terurut, *container*, *reverse* |
| Same Direction | `slow ->` dan `fast ->` | Tidak harus terurut | Hapus duplikat, *partitioning* |
| Two Arrays | `i ->` di A, `j ->` di B | Kedua array terurut | Merge dua daftar, irisan dua daftar |

---

## 2. Contoh Sederhana

**Masalah:** Diberikan array harga item yang **sudah terurut**, cari apakah ada 2 item yang total harganya tepat sama dengan `voucherAmount`.

### Pseudocode

```text
function findPairWithSum(sortedPrices, target):
    left = 0
    right = length(sortedPrices) - 1

    while left < right:
        sum = sortedPrices[left] + sortedPrices[right]
        if sum == target:
            return [left, right]
        else if sum < target:
            left = left + 1      // butuh jumlah lebih besar
        else:
            right = right - 1    // butuh jumlah lebih kecil

    return null
```

### Implementasi Kode Nyata (Python)

```python
def find_pair_with_sum(sorted_prices: list[int], target: int) -> tuple[int, int] | None:
    left, right = 0, len(sorted_prices) - 1

    while left < right:
        current = sorted_prices[left] + sorted_prices[right]
        if current == target:
            return (left, right)
        if current < target:
            left += 1
        else:
            right -= 1

    return None
```

---

## 3. Contoh Lebih Kompleks: *Merge* Dua Aliran Event Terurut

**Masalah:** Kamu punya dua *shard* database yang masing-masing mengembalikan daftar event yang sudah terurut berdasarkan `timestamp`. Gabungkan keduanya menjadi satu daftar terurut dalam `O(n + m)` tanpa memanggil `.sort()` ulang (`O((n+m) log(n+m))`).

### Pseudocode

```text
function mergeSortedEvents(listA, listB):
    i = 0, j = 0
    merged = []

    while i < length(listA) and j < length(listB):
        if listA[i].ts <= listB[j].ts:
            append listA[i] to merged
            i = i + 1
        else:
            append listB[j] to merged
            j = j + 1

    // Tambahkan sisa elemen yang belum habis
    while i < length(listA): append listA[i] to merged; i = i + 1
    while j < length(listB): append listB[j] to merged; j = j + 1

    return merged
```

### Implementasi Kode Nyata (TypeScript)

```ts
interface TimelineEvent {
  ts: number
  id: string
}

function mergeSortedEvents(a: TimelineEvent[], b: TimelineEvent[]): TimelineEvent[] {
  const merged: TimelineEvent[] = []
  let i = 0
  let j = 0

  while (i < a.length && j < b.length) {
    if (a[i].ts <= b[j].ts) {
      merged.push(a[i++])
    } else {
      merged.push(b[j++])
    }
  }

  while (i < a.length) merged.push(a[i++])
  while (j < b.length) merged.push(b[j++])

  return merged
}
```

---

## 4. Studi Kasus Nyata: *Rekonsiliasi Settlement* Bank vs Database Internal

Di sistem keuangan, setiap malam backend membandingkan dua daftar ID transaksi yang sudah terurut:
- `internalTxIds`: transaksi berstatus `PAID` di database kita.
- `bankSettlementIds`: transaksi yang benar-benar masuk mutasi bank.

Dengan **Two Pointers pada dua array terurut**, kita bisa menemukan dalam **satu kali jalan (`O(n + m)`)** dan **memori tambahan minimal**:
- Transaksi yang ada di kedua sisi (cocok).
- Transaksi yang ada di internal tapi tidak ada di bank (*perlu investigasi*).
- Transaksi yang ada di bank tapi tidak ada di internal (*orphan settlement*).

```go
package main

import "fmt"

func reconcile(internalIDs, bankIDs []string) (onlyInternal, onlyBank []string) {
	i, j := 0, 0
	for i < len(internalIDs) && j < len(bankIDs) {
		if internalIDs[i] == bankIDs[j] {
			i++
			j++
		} else if internalIDs[i] < bankIDs[j] {
			onlyInternal = append(onlyInternal, internalIDs[i])
			i++
		} else {
			onlyBank = append(onlyBank, bankIDs[j])
			j++
		}
	}
	onlyInternal = append(onlyInternal, internalIDs[i:]...)
	onlyBank = append(onlyBank, bankIDs[j:]...)
	return onlyInternal, onlyBank
}

func main() {
	onlyInt, onlyBnk := reconcile(
		[]string{"TX-01", "TX-02", "TX-04"},
		[]string{"TX-01", "TX-03", "TX-04"},
	)
	fmt.Println("Hanya di internal:", onlyInt) // [TX-02]
	fmt.Println("Hanya di bank:", onlyBnk)     // [TX-03]
}
```

---

## 5. Cek Pemahaman

1. Mengapa pola Two Pointers berlawanan arah (*opposite ends*) untuk mencari pasangan jumlah `target` membutuhkan array yang sudah terurut?
2. Bagaimana cara memastikan loop Two Pointers pasti berhenti dan tetap `O(n)`?
3. Kapan Two Pointers pada dua array terurut lebih hemat memori daripada memasukkan satu array ke Hash Set?
