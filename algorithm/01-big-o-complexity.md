---
type: Learning Lesson
title: 01 — Big-O Complexity
description: Notasi Big-O mengukur bagaimana waktu eksekusi (Time Complexity) atau penggunaan memori (Space Complexity) bertambah seiring membesarnya ukuran input n—bukan mengukur durasi dalam milidetik secara absolut.
tags:
  - algorithm
status: active
generated:
  by: process:okf-bootstrap
  at: 2026-12-23T23:53:00+07:00
---

# 01 — Big-O Complexity

Notasi **Big-O** mengukur **bagaimana waktu eksekusi (*Time Complexity*) atau penggunaan memori (*Space Complexity*) bertambah seiring membesarnya ukuran input `n`**—bukan mengukur durasi dalam milidetik secara absolut.

---

## 1. Teori & Cara Kerja

Di laptop dengan 10 data, kode `O(n²)` dan `O(n)` sama-sama selesai dalam `< 1 ms`. Perbedaannya baru meledak di produksi ketika `n = 50.000`:
- `O(n)` melakukan ~50.000 operasi (selesai ~1 ms).
- `O(n²)` melakukan ~2.500.000.000 operasi (bisa memakan puluhan detik dan memblokir event loop / CPU!).

Aturan praktis menghitung Big-O:
1. **Abaikan konstanta:** `O(2n)` atau `O(n + 500)` tetap ditulis **`O(n)`**.
2. **Ambil suku paling dominan:** `O(n² + n)` ditulis **`O(n²)`**.
3. **Beda input = beda variabel:** Loop atas `orders` (`n`) lalu loop terpisah atas `users` (`m`) adalah **`O(n + m)`**; jika bersarang, **`O(n × m)`**.

| Notasi | Nama | Contoh Operasi | Jika `n = 10.000` (estimasi operasi) |
| :--- | :--- | :--- | :--- |
| `O(1)` | Konstan | Akses `arr[i]`, lookup `Map` | `1` |
| `O(log n)` | Logaritmik | Binary search | `~14` |
| `O(n)` | Linear | Satu kali loop seluruh item | `10.000` |
| `O(n log n)` | Linearitmik | Sorting cepat (`MergeSort`, `Timsort`) | `~133.000` |
| `O(n²)` | Kuadratik | Nested loop membandingkan tiap pasang | `100.000.000` |
| `O(2ⁿ)` | Eksponensial | Rekursi bercabang tanpa memoization | Tidak layak untuk `n > 30` |

**Space Complexity** juga sama pentingnya: membuat salinan array berukuran `n` memakan `O(n)` memori ekstra; memodifikasi di tempat (*in-place*) hanya memakai beberapa variabel tambahan (`O(1)`).

---

## 2. Contoh Sederhana

**Masalah:** Bandingkan dua cara mengecek apakah ada angka duplikat di array.

### Pseudocode

```text
// Cara 1: Time O(n^2), Space O(1)
function hasDuplicateSlow(nums):
    for i from 0 to length(nums) - 1:
        for j from i + 1 to length(nums) - 1:
            if nums[i] == nums[j]:
                return true
    return false

// Cara 2: Time O(n), Space O(n) -> Menukar memori demi kecepatan
function hasDuplicateFast(nums):
    seen = new Set()
    for each x in nums:
        if seen.has(x): return true
        seen.add(x)
    return false
```

### Implementasi Kode Nyata (TypeScript)

```ts
// O(n) Time, O(n) Space
function hasDuplicate(nums: number[]): boolean {
  const seen = new Set<number>()
  for (const n of nums) {
    if (seen.has(n)) return true
    seen.add(n)
  }
  return false
}
```

---

## 3. Contoh Lebih Kompleks: Jebakan Big-O Tersembunyi di Helper Bawaan

**Masalah:** Sering kali kode terlihat hanya punya **satu loop** (`O(n)`), padahal di dalamnya memanggil fungsi bawaan seperti `.includes()`, `.indexOf()`, `.shift()`, atau `string +=` yang diam-diam bernilai `O(n)`—sehingga totalnya diam-diam menjadi **`O(n²)`**.

### Pseudocode

```text
// Jebakan O(n^2): terlihat 1 loop, tapi indexOf di dalamnya juga O(n)
function filterAllowedSlow(items, allowedList):
    result = []
    for each item in items:               // O(n)
        if allowedList.contains(item):    // O(m) jika allowedList adalah array!
            append item to result
    return result

// Perbaikan O(n + m):
function filterAllowedFast(items, allowedList):
    allowedSet = Set(allowedList)         // O(m)
    result = []
    for each item in items:               // O(n)
        if allowedSet.has(item):          // O(1)
            append item to result
    return result
```

### Implementasi Kode Nyata (Python)

```python
def filter_allowed(items: list[str], allowed: list[str]) -> list[str]:
    allowed_set = set(allowed)  # O(m) satu kali di awal
    return [item for item in items if item in allowed_set]  # O(n) total
```

---

## 4. Studi Kasus Nyata: Mengatasi *CPU Spike* pada Endpoint Sinkronisasi Produk

Sebuah endpoint `POST /sync-inventory` menerima 20.000 SKU dari ERP dan mencocokkannya dengan 20.000 SKU di memori aplikasi untuk mencari produk yang harganya berubah.

- **Versi awal:** Untuk setiap SKU dari ERP, kode memanggil `existingProducts.find(p => p.sku === item.sku)`. Dengan `20.000 × 20.000`, ada hingga **400 juta perbandingan** per request! Di Node.js yang single-threaded, event loop membeku beberapa detik dan *health check* Kubernetes menganggap pod mati.
- **Perbaikan:** Bangun `Map<sku, Product>` satu kali (`O(n)`), lalu lakukan lookup `O(1)` untuk 20.000 item ERP. Jumlah operasi turun dari ~400 juta menjadi ~40.000 (**10.000x lebih sedikit**), waktu turun dari detik menjadi beberapa milidetik.

---

## 5. Cek Pemahaman

1. Mengapa `O(1)` bukan berarti "selalu 1 milidetik", melainkan "tidak bergantung pada ukuran input `n`"?
2. Sebutkan 2 operasi bawaan bahasa (JS/Python/Go) yang terlihat seperti 1 baris kode tetapi sebenarnya berbiaya `O(n)`.
3. Kapan kita sengaja memilih *Space-Time Trade-off* (memakai memori ekstra agar waktu eksekusi turun)?
