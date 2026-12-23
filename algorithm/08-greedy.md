---
type: Learning Lesson
title: 08 — Greedy Algorithm
description: Greedy Algorithm membuat keputusan terbaik secara lokal di setiap langkah dengan harapan menghasilkan solusi optimal secara global, tanpa melihat ke belakang atau mencoba semua kombinasi.
tags:
  - algorithm
status: active
generated:
  by: process:okf-bootstrap
  at: 2026-12-23T23:53:00+07:00
---

# 08 — Greedy Algorithm

**Greedy Algorithm** membuat keputusan **terbaik secara lokal** di setiap langkah dengan harapan menghasilkan solusi **optimal secara global**, tanpa melihat ke belakang atau mencoba semua kombinasi.

---

## 1. Teori & Cara Kerja

Greedy adalah algoritma yang cepat dan sederhana (sering hanya butuh sorting `O(n log n)` lalu satu kali loop `O(n)`). Namun ada satu syarat kritis: **Greedy tidak selalu menghasilkan jawaban benar untuk semua masalah!**

Untuk memastikan Greedy valid, masalah harus memiliki dua sifat:
1. **Greedy Choice Property:** Pilihan terbaik saat ini tidak pernah menghalangi kita mencapai solusi optimal global.
2. **Optimal Substructure:** Sisa masalah setelah mengambil pilihan tersebut masih bisa diselesaikan secara optimal dengan cara yang sama.

Contoh klasik kegagalan Greedy:
- Jika pecahan koin adalah `[1, 3, 4]` dan targetnya `6`:
  - Greedy mengambil koin terbesar `4`, lalu `1 + 1` → **3 koin** (`4 + 1 + 1`).
  - Solusi optimal sebenarnya adalah `3 + 3` → **2 koin**! (Kasus ini butuh [Dynamic Programming](10-dynamic-programming.md)).

**Kapan dipakai:**
- Masalah penjadwalan interval (*interval scheduling*), pemilihan tugas dengan deadline, kompresi Huffman, atau jalur terpendek Dijkstra (bobot non-negatif).

---

## 2. Contoh Sederhana

**Masalah:** Kembalikan uang kembalian dengan jumlah lembar paling sedikit untuk sistem mata uang standar (misal `[100000, 50000, 20000, 10000, 5000, 2000, 1000]` di mana setiap pecahan adalah kelipatan/kombinasi yang aman untuk Greedy).

### Pseudocode

```text
function makeChangeGreedy(amount, denominationsDesc):
    result = {}
    remaining = amount

    for each coin in denominationsDesc:
        if remaining >= coin:
            count = floor(remaining / coin)
            result[coin] = count
            remaining = remaining - (count * coin)

    return result
```

### Implementasi Kode Nyata (Go)

```go
package main

import "fmt"

func makeChange(amount int, denoms []int) map[int]int {
	used := make(map[int]int)
	for _, d := range denoms {
		if amount >= d {
			count := amount / d
			used[d] = count
			amount -= count * d
		}
	}
	return used
}

func main() {
	fmt.Println(makeChange(87000, []int{50000, 20000, 10000, 5000, 2000, 1000}))
	// Output: map[2000:1 5000:1 10000:1 20000:1 50000:1]
}
```

---

## 3. Contoh Lebih Kompleks: *Interval Scheduling* (Memaksimalkan Jumlah Booking yang Tidak Bentrok)

**Masalah:** Sebuah ruang meeting (atau slot *maintenance window* satu mesin) menerima banyak permintaan booking `[start, end]`. Pilih **sebanyak mungkin booking** yang tidak saling tumpang tindih.

**Intuisi Greedy yang benar:**
- Jangan pilih yang paling pendek durasinya atau yang mulai paling awal—keduanya bisa gagal.
- Pilih yang **selesai paling awal (*earliest end time*)**! Semakin cepat sebuah booking selesai, semakin banyak sisa waktu yang tersedia untuk booking berikutnya.

### Pseudocode

```text
function maxNonOverlapping(intervals):
    sort intervals by endTime ascending
    selected = []
    lastEnd = -INFINITY

    for each iv in intervals:
        if iv.start >= lastEnd:
            append iv to selected
            lastEnd = iv.end

    return selected
```

### Implementasi Kode Nyata (TypeScript)

```ts
interface Booking {
  id: string
  start: number
  end: number
}

function maxBookings(bookings: Booking[]): Booking[] {
  const sorted = [...bookings].sort((a, b) => a.end - b.end)
  const selected: Booking[] = []
  let lastEnd = -Infinity

  for (const b of sorted) {
    if (b.start >= lastEnd) {
      selected.push(b)
      lastEnd = b.end
    }
  }

  return selected
}
```

---

## 4. Studi Kasus Nyata: *Batching / Packing* Pesan ke dalam Chunk Ukuran Maksimum

Saat mengirim batch job atau mengemas item ke dalam kontainer/paket pengiriman (atau menggabungkan SQL `INSERT` batch dengan batas maksimal 1.000 baris atau 1 MiB per request), kita ingin **jumlah request sesedikit mungkin**.

Dengan pendekatan Greedy *First-Fit* (isi batch saat ini sampai hampir penuh; jika item berikutnya tidak muat, tutup batch ini dan buka batch baru), sistem bisa mengemas aliran event dalam **`O(n)`** waktu dan memori minimal tanpa perlu mencari kombinasi partisi optimal yang mahal secara komputasi.

---

## 5. Cek Pemahaman

1. Mengapa algoritma Greedy untuk masalah *Coin Change* bisa gagal pada pecahan koin tertentu seperti `[1, 3, 4]`?
2. Dalam *Interval Scheduling*, mengapa mengurutkan berdasarkan `endTime` terkecil menghasilkan jumlah interval terbanyak dibanding mengurutkan berdasarkan `startTime`?
3. Bagaimana cara menguji apakah ide Greedy yang kamu buat benar-benar valid sebelum dipakai di produksi? (Coba cari *counterexample* kecil!)
