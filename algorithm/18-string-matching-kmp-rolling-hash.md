---
type: Learning Lesson
title: 18 — String Matching (Rolling Hash & KMP)
description: Mencari pola pendek pattern (panjang m) di dalam teks panjang text (panjang n) secara naif memakan waktu O(n × m). Algoritma Rolling Hash (Rabin-Karp) dan KMP (Knuth-Morris-Pratt) menurunkannya menjadi O(n + m).
tags:
  - algorithm
status: active
generated:
  by: process:okf-bootstrap
  at: 2026-12-23T23:53:00+07:00
---

# 18 — String Matching (Rolling Hash & KMP)

Mencari pola pendek `pattern` (panjang `m`) di dalam teks panjang `text` (panjang `n`) secara naif memakan waktu `O(n × m)`. Algoritma **Rolling Hash (Rabin-Karp)** dan **KMP (Knuth-Morris-Pratt)** menurunkannya menjadi **`O(n + m)`**.

---

## 1. Teori & Cara Kerja

1. **Rolling Hash (Rabin-Karp):**
   - Alih-alih membandingkan `m` karakter satu per satu di setiap posisi, kita menghitung **nilai hash angka** dari jendela `text[i .. i+m-1]`.
   - Saat jendela bergeser 1 karakter ke kanan, hash baru dihitung dalam **`O(1)`** dari hash sebelumnya (keluarkan karakter paling kiri, kalikan basis, tambahkan karakter paling kanan)—tanpa meng-hash ulang seluruh substring!
   - Hanya jika nilai hash cocok, lakukan verifikasi karakter per karakter untuk menghindari *hash collision*.
2. **KMP (Knuth-Morris-Pratt):**
   - Saat terjadi ketidakcocokan karakter di tengah pola, algoritma naif mengulang dari awal lagi.
   - KMP membangun tabel **LPS (*Longest Proper Prefix which is also Suffix*)** berukuran `O(m)` sehingga pointer `text` **tidak pernah mundur**—cocok untuk membaca aliran teks (*streaming*).

| Algoritma | Time Complexity | Space | Keunggulan Utama |
| :--- | :--- | :--- | :--- |
| Brute Force | `O(n × m)` | `O(1)` | Sederhana untuk teks pendek |
| Rabin-Karp (Rolling Hash) | `O(n + m)` rata-rata | `O(1)` | Mencari banyak pola sekaligus & *Content-Defined Chunking* |
| KMP | `O(n + m)` dijamin | `O(m)` | Streaming tanpa pointer mundur |

---

## 2. Contoh Sederhana (*Rolling Hash* untuk Pencarian Substring)

### Pseudocode

```text
function rabinKarp(text, pattern):
    n = length(text), m = length(pattern)
    if m > n: return -1

    base = 256, mod = 1_000_000_007
    patHash = hash(pattern)
    winHash = hash(text[0 .. m - 1])
    highPower = pow(base, m - 1) mod mod

    for i from 0 to n - m:
        if winHash == patHash and text[i .. i + m - 1] == pattern:
            return i
        if i < n - m:
            // Geser jendela dalam O(1)
            winHash = ((winHash - text[i] * highPower) * base + text[i + m]) mod mod
    return -1
```

### Implementasi Kode Nyata (Python)

```python
def rabin_karp(text: str, pattern: str) -> int:
    n, m = len(text), len(pattern)
    if m == 0:
        return 0
    if m > n:
        return -1

    base, mod = 256, 1_000_000_007
    high_power = pow(base, m - 1, mod)
    pat_hash = 0
    win_hash = 0

    for i in range(m):
        pat_hash = (pat_hash * base + ord(pattern[i])) % mod
        win_hash = (win_hash * base + ord(text[i])) % mod

    for i in range(n - m + 1):
        if pat_hash == win_hash and text[i : i + m] == pattern:
            return i
        if i < n - m:
            win_hash = ((win_hash - ord(text[i]) * high_power) * base + ord(text[i + m])) % mod

    return -1


print(rabin_karp("error: connection refused on port 5432", "refused"))  # 18
```

---

## 3. Contoh Lebih Kompleks: *KMP Prefix Table (LPS)* untuk Streaming Pattern Match

**Masalah:** Deteksi kata kunci terlarang atau signature error di aliran log byte-per-byte tanpa menyimpan buffer besar dan tanpa mundur ke karakter sebelumnya.

### Implementasi Kode Nyata (Go)

```go
package main

import "fmt"

func buildLPS(pattern string) []int {
	lps := make([]int, len(pattern))
	length := 0
	for i := 1; i < len(pattern); {
		if pattern[i] == pattern[length] {
			length++
			lps[i] = length
			i++
		} else if length > 0 {
			length = lps[length-1]
		} else {
			lps[i] = 0
			i++
		}
	}
	return lps
}

func kmpSearch(text, pattern string) int {
	if len(pattern) == 0 {
		return 0
	}
	lps := buildLPS(pattern)
	i, j := 0, 0
	for i < len(text) {
		if text[i] == pattern[j] {
			i++
			j++
			if j == len(pattern) {
				return i - j
			}
		} else if j > 0 {
			j = lps[j-1]
		} else {
			i++
		}
	}
	return -1
}

func main() {
	fmt.Println(kmpSearch("ababcabcabababd", "ababd")) // 10
}
```

---

## 4. Studi Kasus Nyata: *Content-Defined Chunking* (rsync, Backup Deduplication, Dropbox)

Bayangkan kamu punya file backup database berukuran 10 GB, lalu di bagian awal file bertambah 100 byte baru:
- Jika kamu memotong file berdasarkan ukuran tetap (*fixed-size chunking*, misal tiap 4 MB), **semua potongan setelah byte ke-100 bergeser** dan hash-nya berubah semua—sistem akan mengunggah ulang 10 GB!
- Tools seperti `rsync`, `restic`, dan layanan cloud sync memakai **Rolling Hash (Rabin Fingerprint / Buzhash)**: jendela bergeser byte demi byte; setiap kali `rollingHash % avgChunkSize == 0`, di situlah batas potongan (*chunk boundary*) dibuat. Hasilnya, hanya 1–2 potongan di dekat bagian yang diedit yang berubah, sedangkan 99.9% potongan lainnya tetap sama dan **tidak perlu dikirim ulang melalui jaringan**.

---

## 5. Cek Pemahaman

1. Mengapa Rabin-Karp tetap harus melakukan perbandingan string langsung ketika `winHash == patHash`?
2. Apa keunggulan utama KMP dibanding pendekatan naif ketika memindai *stream* data berukuran besar?
3. Bagaimana *Rolling Hash* memecahkan masalah pergeseran batas blok pada *file synchronization* / deduplikasi backup?
