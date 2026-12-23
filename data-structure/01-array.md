---
type: Learning Lesson
title: 01 — Array
description: Array menyimpan sekumpulan elemen secara bersebelahan di memori (contiguous memory) sehingga elemen ke-i dapat diakses langsung dalam waktu O(1) hanya dengan menghitung alamat dasar ditambah offset indeks.
tags:
  - data-structure
status: active
generated:
  by: process:okf-bootstrap
  at: 2026-12-23T23:53:00+07:00
---

# 01 — Array

Array menyimpan sekumpulan elemen secara **bersebelahan di memori** (*contiguous memory*) sehingga elemen ke-`i` dapat diakses langsung dalam waktu `O(1)` hanya dengan menghitung alamat dasar ditambah offset indeks.

---

## 1. Teori & Cara Kerja

Di balik layar, array memesan satu blok memori kontinu. Jika alamat awal array adalah `1000` dan setiap elemen berukuran `4 byte` (misalnya integer 32-bit), maka alamat elemen indeks ke-`3` langsung dihitung: `1000 + (3 × 4) = 1012`. CPU tidak perlu menelusuri elemen `0`, `1`, dan `2`.

Ada dua jenis array yang perlu dibedakan:
1. **Static Array** (seperti array di C atau `[4]int` di Go): ukuran tetap sejak awal.
2. **Dynamic Array** (seperti `Array` di JS/TS, `slice` di Go, `list` di Python): membungkus static array di balik layar. Ketika kapasitas penuh, runtime mengalokasikan blok memori baru (biasanya **1.5x–2x lebih besar**), menyalin semua elemen lama ke blok baru, lalu membebaskan blok lama. Karena penyalinan ini jarang terjadi, `append` di akhir memiliki kompleksitas **`O(1)` amortized**.

| Operasi | Kompleksitas Waktu | Penjelasan |
| :--- | :--- | :--- |
| Akses berdasarkan indeks (`arr[i]`) | `O(1)` | Perhitungan alamat memori langsung |
| Ubah nilai di indeks (`arr[i] = x`) | `O(1)` | Menimpa blok memori pada offset tertentu |
| Tambah di akhir (`append`/`push`) | `O(1)` *amortized* | Langsung isi slot kosong; sesekali `O(n)` saat *resize* |
| Sisip/hapus di awal atau tengah | `O(n)` | Semua elemen setelahnya harus digeser |
| Cari nilai tanpa indeks (belum terurut) | `O(n)` | Harus memeriksa elemen satu per satu |

**Kapan dipakai:**
- Data memiliki urutan yang jelas dan sering dibaca per indeks atau diiterasi seluruhnya (CPU *cache-friendly* karena datanya berdekatan di memori).
- Penambahan data mayoritas terjadi di bagian akhir.

**Kapan dihindari:**
- Sering menyisipkan atau menghapus elemen di awal/tengah pada daftar yang sangat besar.
- Sering mencari elemen berdasarkan ID/key unik tanpa tahu indeksnya (lebih cocok [Object / Hash Map](03-object-hash-map.md)).

---

## 2. Contoh Sederhana

**Masalah:** Ambil 3 SKU teratas dari daftar produk yang sudah dimuat, dan hitung total harga seluruh item di keranjang.

### Pseudocode

```text
function getTopThreeAndTotal(prices):
    topThree = []
    limit = min(3, length(prices))

    for i from 0 to limit - 1:
        append prices[i] to topThree    // akses indeks O(1)

    total = 0
    for i from 0 to length(prices) - 1:
        total = total + prices[i]       // iterasi penuh O(n)

    return topThree, total
```

### Implementasi Kode Nyata (TypeScript)

```ts
function summarizeCart(prices: number[]): { topThree: number[]; total: number } {
  // slice(0, 3) membaca maksimal 3 elemen awal: O(1)
  const topThree = prices.slice(0, 3)

  let total = 0
  for (let i = 0; i < prices.length; i++) {
    total += prices[i]
  }

  return { topThree, total }
}
```

---

## 3. Contoh Lebih Kompleks: *In-Place Deduplication* pada Array Terurut

**Masalah:** Diberikan array ID transaksi yang **sudah terurut**, hapus duplikatnya **tanpa membuat array baru** (*in-place*, ruang `O(1)`) agar hemat memori pada jutaan baris log.

Jika kita memanggil `splice()` di dalam loop, setiap penghapusan menggeser sisa array (`O(n)`), sehingga total menjadi `O(n²)`. Solusinya adalah memakai teknik dua indeks (*write pointer* dan *read pointer*) agar semua elemen unik digeser sekali saja dalam `O(n)`.

### Pseudocode

```text
function deduplicateSorted(items):
    if length(items) == 0:
        return 0

    writeIndex = 1
    for readIndex from 1 to length(items) - 1:
        if items[readIndex] != items[writeIndex - 1]:
            items[writeIndex] = items[readIndex]
            writeIndex = writeIndex + 1

    return writeIndex  // panjang baru bagian array yang unik
```

### Implementasi Kode Nyata (Go)

```go
package main

import "fmt"

// deduplicateSorted memadatkan elemen unik ke bagian depan slice secara in-place.
// Mengembalikan panjang efektif elemen unik tanpa alokasi slice baru.
func deduplicateSorted(ids []int) int {
	if len(ids) == 0 {
		return 0
	}

	writeIdx := 1
	for readIdx := 1; readIdx < len(ids); readIdx++ {
		if ids[readIdx] != ids[writeIdx-1] {
			ids[writeIdx] = ids[readIdx]
			writeIdx++
		}
	}
	return writeIdx
}

func main() {
	txIDs := []int{101, 101, 102, 105, 105, 105, 109}
	uniqueLen := deduplicateSorted(txIDs)
	fmt.Println(txIDs[:uniqueLen]) // [101 102 105 109]
}
```

---

## 4. Studi Kasus Nyata: *Batching* Pengiriman Metrik Telemetri di Agent / SDK

Di aplikasi backend atau SDK *observability* (seperti pengirim log/metrik ke server), mengirim HTTP request setiap kali 1 event terjadi akan menghancurkan performa jaringan. Karena itu, SDK menampung event ke dalam **buffer berbasis Array** sebelum mengirimnya sekaligus (*batch flush*).

**Mengapa Array menjadi tulang punggungnya:**
- **Urutan waktu terjaga** secara alami karena event masuk berurutan lewat `append` (`O(1)` amortized).
- **Pre-allocation kapasitas:** Saat buffer dibuat dengan kapasitas tetap (misalnya `maxBatchSize = 500`), array tidak perlu melakukan *resizing* berulang-ulang dan tidak membebani Garbage Collector.
- **Zero-copy slicing / swap:** Saat buffer penuh atau timer habis, buffer aktif dikirim ke worker pengirim dan diganti array baru yang kosong.

```ts
interface MetricEvent {
  name: string
  value: number
  timestampMs: number
}

class MetricBatchBuffer {
  private buffer: MetricEvent[] = []

  constructor(
    private readonly maxBatchSize: number,
    private readonly onFlush: (batch: MetricEvent[]) => Promise<void>,
  ) {}

  async record(event: MetricEvent): Promise<void> {
    this.buffer.push(event)

    if (this.buffer.length >= this.maxBatchSize) {
      await this.flush()
    }
  }

  async flush(): Promise<void> {
    if (this.buffer.length === 0) return

    // Ambil referensi array saat ini, lalu reset buffer ke array kosong baru
    const batchToSend = this.buffer
    this.buffer = []

    await this.onFlush(batchToSend)
  }
}
```

> **Catatan produksi:** Di sistem dengan trafik tinggi, `onFlush` bisa gagal karena jaringan. Jika array `batchToSend` tidak langsung dibuang (atau dimasukkan ke *retry queue* dengan batas maksimum), data tidak hilang—namun tetap harus ada batas kapasitas agar memori tidak meledak (*OOM*).

---

## 5. Cek Pemahaman

1. Mengapa `arr[500000]` sama cepatnya dengan `arr[0]` pada array di memori?
2. Apa yang terjadi di balik layar saat *dynamic array* berkapasitas 8 elemen menerima elemen ke-9?
3. Mengapa menghapus elemen dari indeks `0` di dalam loop pada array berukuran 100.000 elemen berbahaya bagi latensi?
