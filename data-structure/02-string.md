---
type: Learning Lesson
title: 02 — String
description: "String adalah urutan karakter yang merepresentasikan teks. Di hampir semua bahasa modern (JavaScript/TypeScript, Python, Go, Java), string bersifat immutable (tidak dapat diubah di tempat), dan memahami cara penyimpanan "
tags:
  - data-structure
status: active
generated:
  by: process:okf-bootstrap
  at: 2026-12-23T23:53:00+07:00
---

# 02 — String

String adalah urutan karakter yang merepresentasikan teks. Di hampir semua bahasa modern (JavaScript/TypeScript, Python, Go, Java), **string bersifat *immutable*** (tidak dapat diubah di tempat), dan memahami cara penyimpanan byte-nya krusial untuk mencegah bug encoding serta kebocoran memori.

---

## 1. Teori & Cara Kerja

Di level memori, string sebenarnya adalah **array of bytes** (atau *code units*). Namun ada dua hal yang membedakannya dari array biasa:

1. **Immutability:** Setiap kali kamu melakukan `s = s + "a"`, runtime **tidak** menambah `"a"` di ujung blok memori lama. Runtime mengalokasikan blok memori baru sebesar `len(s) + 1`, menyalin seluruh isi `s`, lalu menambahkan `"a"`. Jika ini dilakukan di dalam loop `n` kali, total biaya penyalinan menjadi `1 + 2 + ... + n = O(n²)`.
2. **Encoding (UTF-8 vs UTF-16):**
   - 1 karakter visual (*grapheme*) tidak selalu sama dengan 1 byte.
   - Huruf ASCII (`'A'`) memakan 1 byte di UTF-8, sedangkan karakter non-ASCII seperti `'é'` memakan 2 byte dan emoji `'🚀'` memakan 4 byte.
   - Di **Go**, `len(s)` menghitung jumlah **byte**, bukan jumlah karakter; iterasi `for range s` membaca *rune* (Unicode code point).
   - Di **JavaScript/TypeScript**, string memakai UTF-16 sehingga `"🚀".length` bernilai `2` (karena *surrogate pair*), bukan `1`.

| Operasi | Kompleksitas Waktu | Catatan Penting |
| :--- | :--- | :--- |
| Akses byte/code-unit (`s[i]`) | `O(1)` | Di UTF-8, `s[i]` bisa memotong karakter multi-byte |
| Konkatenasi `n` kali dengan `+` di loop | `O(n²)` | Gunakan `StringBuilder` / `strings.Builder` / `array.join()` agar `O(n)` |
| Pencarian substring (`includes`/`contains`) | `O(n × m)` naif | `n` panjang teks, `m` panjang pola |
| `slice` / `substring` | `O(k)` (atau `O(1)` *view*) | Di JS/Go modern sering menyalin atau meminjam *backing array* |

**Kapan String Builder wajib dipakai:**
- Menggabungkan puluhan hingga ribuan potongan teks di dalam loop (misalnya membuat CSV, SQL query dinamis, atau template HTML/email).

---

## 2. Contoh Sederhana

**Masalah:** Gabungkan daftar nama tag menjadi satu string dipisahkan koma tanpa performa `O(n²)`.

### Pseudocode

```text
function joinTags(tags):
    if length(tags) == 0:
        return ""

    builder = new StringBuilder()
    for i from 0 to length(tags) - 1:
        if i > 0:
            builder.append(", ")
        builder.append(tags[i])

    return builder.toString()
```

### Implementasi Kode Nyata (Go)

```go
package main

import (
	"fmt"
	"strings"
)

func joinTags(tags []string) string {
	if len(tags) == 0 {
		return ""
	}

	var b strings.Builder
	for i, tag := range tags {
		if i > 0 {
			b.WriteString(", ")
		}
		b.WriteString(tag)
	}
	return b.String()
}

func main() {
	fmt.Println(joinTags([]string{"backend", "go", "postgres"}))
}
```

---

## 3. Contoh Lebih Kompleks: Memotong Teks Aman untuk Unicode (`truncate`)

**Masalah:** Potong judul produk maksimal `N` karakter untuk tampilan kartu UI atau SMS, tanpa memotong di tengah karakter multi-byte atau *surrogate pair* emoji (yang menghasilkan karakter rusak ``).

### Pseudocode

```text
function safeTruncate(text, maxChars):
    if maxChars <= 0:
        return ""

    chars = splitToUnicodeCodePoints(text)
    if length(chars) <= maxChars:
        return text

    return join(chars[0 .. maxChars - 1]) + "..."
```

### Implementasi Kode Nyata (TypeScript)

```ts
// Array.from(text) memecah string berdasarkan Unicode code point,
// bukan UTF-16 code unit, sehingga emoji tidak terbelah dua.
function safeTruncate(text: string, maxChars: number): string {
  if (maxChars <= 0) return ''

  const codePoints = Array.from(text)
  if (codePoints.length <= maxChars) {
    return text
  }

  return `${codePoints.slice(0, maxChars).join('')}...`
}

// "Promo 🚀✨" memiliki 9 code point, meski .length di JS adalah 10
console.log(safeTruncate('Promo 🚀✨ Spesial', 8)) // "Promo 🚀✨..."
```

---

## 4. Studi Kasus Nyata: *Log Sanitizer* & *URL Slug Generator*

Di sistem produksi, data teks dari pengguna atau header HTTP tidak boleh langsung dipakai untuk URL atau ditulis mentah ke log:
1. **URL Slug Generator:** Judul artikel `"Belajar Go & SQL: Dari 0 ke Produksi!"` harus diubah menjadi `"belajar-go-sql-dari-0-ke-produksi"` dengan karakter berulang `-` dirapikan menjadi satu `-`.
2. **Structured Log Sanitizer:** Token sensitif atau karakter newline (`\n`, `\r`) di input pengguna harus dibersihkan agar tidak memicu *log injection* (pemalsuan baris log).

Di sini, pemrosesan **string per karakter (*single-pass scan* dengan buffer)** membuat kita hanya membaca string satu kali (`O(n)`) dan menulis hasilnya ke satu buffer, alih-alih memanggil `.replace()` berantai yang mengalokasikan 5–6 string baru di memori.

```python
def to_slug(raw_title: str) -> str:
    """Mengubah judul bebas menjadi URL slug yang aman dalam satu kali scan O(n)."""
    buffer: list[str] = []
    prev_was_dash = False

    for ch in raw_title.strip().lower():
        if ch.isalnum() and ch.isascii():
            buffer.append(ch)
            prev_was_dash = False
        elif not prev_was_dash and len(buffer) > 0:
            buffer.append("-")
            prev_was_dash = True

    # Hapus trailing dash jika ada
    if buffer and buffer[-1] == "-":
        buffer.pop()

    return "".join(buffer)


print(to_slug("  Belajar Go & SQL: Dari 0 ke Produksi!!  "))
# Output: "belajar-go-sql-dari-0-ke-produksi"
```

---

## 5. Cek Pemahaman

1. Mengapa `str += item` di dalam loop 50.000 iterasi jauh lebih lambat dibanding `StringBuilder` atau `list.append()` + `join()`?
2. Mengapa `"🚀".length` di JavaScript bernilai `2`, sedangkan di Go `len("🚀")` bernilai `4`?
3. Apa risiko memotong string berdasarkan indeks byte mentah pada teks berbahasa Indonesia yang mengandung emoji?
