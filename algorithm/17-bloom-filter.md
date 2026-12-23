---
type: Learning Lesson
title: 17 — Bloom Filter (Probabilistic Membership)
description: Bloom Filter adalah struktur data & algoritma probabilistik super hemat memori untuk menjawab pertanyaan "apakah elemen X mungkin ada di himpunan ini, atau pasti tidak ada?" dalam waktu O(k) konstan.
tags:
  - algorithm
status: active
generated:
  by: process:okf-bootstrap
  at: 2026-12-23T23:53:00+07:00
---

# 17 — Bloom Filter (Probabilistic Membership)

**Bloom Filter** adalah struktur data & algoritma probabilistik super hemat memori untuk menjawab pertanyaan *"apakah elemen `X` mungkin ada di himpunan ini, atau **pasti tidak ada**?"* dalam waktu **`O(k)`** konstan.

---

## 1. Teori & Cara Kerja

Menyimpan 100 juta email atau URL berbahaya di dalam [Hash Set](../data-structure/04-hash-set.md) biasa memakan **beberapa gigabyte RAM**. Bloom Filter menyusutkannya menjadi **~100 MB** dengan menukar kepastian 100% menjadi probabilistik:

1. Siapkan satu array bit berukuran `m` (awalnya semua `0`).
2. Siapkan `k` fungsi hash independen.
3. **Add(`x`):** Hitung `k` posisi indeks `h₁(x) % m, ..., hₖ(x) % m` dan set semua bit tersebut menjadi `1`.
4. **MightContain(`x`):** Periksa ke-`k` bit tersebut:
   - Jika **ada minimal satu bit yang bernilai `0`** → `x` **100% PASTI TIDAK ADA** (*False Negative = 0%*).
   - Jika **semua bit bernilai `1`** → `x` **MUNGKIN ADA** (*bisa jadi False Positive* karena bit-bit itu kebetulan sudah dinyalakan oleh gabungan elemen lain).

| Karakteristik | Bloom Filter | Hash Set |
| :--- | :--- | :--- |
| Penggunaan memori (100 juta item) | Sangat kecil (~10 bit/item untuk 1% FP) | Besar (menyimpan seluruh string/key + pointer) |
| False Negative ("bilang tidak ada padahal ada") | **0% (Tidak pernah terjadi)** | 0% |
| False Positive ("bilang ada padahal tidak") | Bisa diatur (misal 1% atau 0.1%) | 0% |
| Hapus elemen (`delete`) | **Tidak bisa** di Bloom Filter standar | Bisa (`O(1)`) |

---

## 2. Contoh Sederhana

**Masalah:** Implementasikan Bloom Filter sederhana di memori untuk menyaring ID yang pasti belum pernah terdaftar.

### Pseudocode

```text
class BloomFilter(bitSize, numHashes):
    bits = array of booleans of size bitSize, all false

    function add(item):
        for i from 0 to numHashes - 1:
            idx = hashWithSeed(item, i) % bitSize
            bits[idx] = true

    function mightContain(item):
        for i from 0 to numHashes - 1:
            idx = hashWithSeed(item, i) % bitSize
            if bits[idx] == false:
                return false // 100% pasti tidak ada
        return true          // mungkin ada
```

### Implementasi Kode Nyata (TypeScript)

```ts
class SimpleBloomFilter {
  private readonly bits: Uint8Array

  constructor(
    private readonly bitSize: number,
    private readonly numHashes: number,
  ) {
    this.bits = new Uint8Array(Math.ceil(bitSize / 8))
  }

  private hash(value: string, seed: number): number {
    let h = 2166136261 ^ seed
    for (let i = 0; i < value.length; i++) {
      h ^= value.charCodeAt(i)
      h = Math.imul(h, 16777619)
    }
    return (h >>> 0) % this.bitSize
  }

  add(value: string): void {
    for (let s = 0; s < this.numHashes; s++) {
      const bitIdx = this.hash(value, s)
      this.bits[bitIdx >> 3] |= 1 << (bitIdx & 7)
    }
  }

  mightContain(value: string): boolean {
    for (let s = 0; s < this.numHashes; s++) {
      const bitIdx = this.hash(value, s)
      if ((this.bits[bitIdx >> 3] & (1 << (bitIdx & 7))) === 0) {
        return false // pasti belum pernah dimasukkan
      }
    }
    return true // mungkin ada -> lanjut cek DB/cache
  }
}
```

---

## 3. Contoh Lebih Kompleks: Menghitung Ukuran Bit (`m`) & Jumlah Hash (`k`) Optimal

**Masalah:** Kamu ingin menyimpan `n = 1.000.000` item dengan toleransi *false positive* maksimal `p = 0.01` (1%). Berapa `bitSize` dan `numHashes` yang harus dialokasikan?

Rumus standarnya:
- `m = -(n × ln(p)) / (ln(2))²` ≈ **9.58 juta bit (~1.14 MB)** untuk 1 juta item pada 1% FP!
- `k = (m / n) × ln(2)` ≈ **7 fungsi hash**.

```python
import math


def optimal_bloom_params(expected_items: int, false_positive_rate: float) -> tuple[int, int]:
    m = - (expected_items * math.log(false_positive_rate)) / (math.log(2) ** 2)
    k = (m / expected_items) * math.log(2)
    return math.ceil(m), max(1, round(k))


print(optimal_bloom_params(1_000_000, 0.01))  # (9585059 bits ≈ 1.14 MB, 7 hashes)
```

---

## 4. Studi Kasus Nyata: *Database Disk Read Shield* & *Cache Penetration Guard*

1. **Database Storage Engines (RocksDB, Cassandra, PostgreSQL):** Saat membaca sebuah key di LSM-Tree yang tersebar di puluhan file SSTable di disk, membaca setiap file sangat lambat. Setiap file SSTable punya Bloom Filter kecil di RAM: jika Bloom Filter berkata *"tidak ada"*, engine langsung melewati file itu tanpa menyentuh disk sama sekali!
2. **CDN "One-Hit Wonder" Filter:** Mayoritas URL yang diminta di internet hanya diakses 1 kali saja. CDN (seperti Cloudflare/Akamai) memakai Bloom Filter untuk hanya menaruh URL ke disk cache pada **permintaan ke-2** (`mightContain == true`), menghemat puluhan persen SSD write wear.

---

## 5. Cek Pemahaman

1. Mengapa Bloom Filter standar tidak mendukung operasi `delete(item)`?
2. Jika `bloom.mightContain("abc")` mengembalikan `false`, apakah kita masih perlu mengecek ke database? Mengapa?
3. Bagaimana Bloom Filter melindungi database dari serangan *Cache Penetration* (permintaan ribuan ID acak yang tidak ada di DB)?
