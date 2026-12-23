---
type: Learning Lesson
title: 09 — Backtracking Dasar
description: Backtracking adalah teknik pencarian sistematis untuk mencoba semua kemungkinan solusi secara bertahap, dan langsung mundur (undo) begitu sebuah jalur terbukti tidak mungkin menghasilkan solusi valid (pruning).
tags:
  - algorithm
status: active
generated:
  by: process:okf-bootstrap
  at: 2026-12-23T23:53:00+07:00
---

# 09 — Backtracking Dasar

**Backtracking** adalah teknik pencarian sistematis untuk mencoba semua kemungkinan solusi secara bertahap, dan **langsung mundur (*undo*)** begitu sebuah jalur terbukti tidak mungkin menghasilkan solusi valid (*pruning*).

---

## 1. Teori & Cara Kerja

Bayangkan menjelajahi labirin: kamu melangkah maju di satu persimpangan (`choose`), mengeksplorasi lebih jauh (`explore`), dan jika menemui jalan buntu, kamu mundur kembali ke persimpangan terakhir (`unchoose` / *backtrack*) untuk mencoba belokan lain.

Pola umum Backtracking berbentuk 3 langkah di dalam rekursi:
1. **Choose:** Tambahkan satu pilihan ke jalur kandidat saat ini.
2. **Explore:** Panggil rekursi untuk langkah berikutnya.
3. **Unchoose (Backtrack):** Hapus pilihan tadi sebelum loop mencoba opsi berikutnya.

**Kompleksitas:** Umumnya eksponensial (`O(2ⁿ)` atau `O(n!)`), karena mengeksplorasi ruang kombinasi/permutasi. Oleh karena itu, **pruning** (membuang cabang invalid sedini mungkin) adalah kunci agar Backtracking tetap cepat untuk `n` kecil-menengah (`n <= 20..30`).

**Kapan dipakai:**
- Masalah kepuasan kendala (*constraint satisfaction*): penjadwalan, konfigurasi paket yang memenuhi aturan kompatibilitas, pencarian semua kombinasi valid.

**Kapan dihindari:**
- Input `n` besar dan kamu hanya butuh *nilai optimal* (bukan daftar semua kombinasi), di mana [Dynamic Programming](10-dynamic-programming.md) atau [Greedy](08-greedy.md) jauh lebih cepat.

---

## 2. Contoh Sederhana

**Masalah:** Hasilkan semua kombinasi subset item yang bisa dipilih dari daftar fitur opsional `["ssl", "backup", "cdn"]` (untuk *power set* / kombinasi konfigurasi).

### Pseudocode

```text
function generateSubsets(items):
    results = []

    function backtrack(index, current):
        if index == length(items):
            append copy(current) to results
            return

        // Opsi 1: Sertakan items[index]
        append items[index] to current
        backtrack(index + 1, current)
        removeLast(current) // Undo

        // Opsi 2: Lewati items[index]
        backtrack(index + 1, current)

    backtrack(0, [])
    return results
```

### Implementasi Kode Nyata (Python)

```python
def generate_subsets(items: list[str]) -> list[list[str]]:
    results: list[list[str]] = []

    def backtrack(idx: int, current: list[str]) -> None:
        if idx == len(items):
            results.append(current.copy())
            return

        current.append(items[idx])
        backtrack(idx + 1, current)
        current.pop()  # backtrack

        backtrack(idx + 1, current)

    backtrack(0, [])
    return results


print(generate_subsets(["ssl", "backup"]))
# [['ssl', 'backup'], ['ssl'], ['backup'], []]
```

---

## 3. Contoh Lebih Kompleks: Kombinasi Promo dengan Batas Anggaran (*Pruning*)

**Masalah:** Diberikan daftar voucher `[10_000, 25_000, 50_000]` (boleh dipakai berulang atau sekali—di sini sekali per voucher) dan batas diskon maksimal `60_000`. Cari semua kombinasi voucher yang totalnya tepat `<= 60_000` tetapi minimal `50_000`. **Pangkas cabang** jika `currentSum > 60_000`.

### Pseudocode

```text
function findValidVoucherCombos(vouchers, minTarget, maxTarget):
    sort vouchers ascending
    results = []

    function backtrack(startIdx, current, currentSum):
        if currentSum >= minTarget:
            append copy(current) to results

        for i from startIdx to length(vouchers) - 1:
            nextSum = currentSum + vouchers[i]
            if nextSum > maxTarget:
                break // Pruning: karena sudah terurut, elemen berikutnya pasti lebih besar

            append vouchers[i] to current
            backtrack(i + 1, current, nextSum)
            removeLast(current)

    backtrack(0, [], 0)
    return results
```

### Implementasi Kode Nyata (TypeScript)

```ts
function findValidVoucherCombos(
  vouchers: number[],
  minTarget: number,
  maxTarget: number,
): number[][] {
  const sorted = [...vouchers].sort((a, b) => a - b)
  const results: number[][] = []

  function backtrack(start: number, curr: number[], sum: number) {
    if (sum >= minTarget) {
      results.push([...curr])
    }

    for (let i = start; i < sorted.length; i++) {
      const nextSum = sum + sorted[i]
      if (nextSum > maxTarget) break // pruning

      curr.push(sorted[i])
      backtrack(i + 1, curr, nextSum)
      curr.pop()
    }
  }

  backtrack(0, [], 0)
  return results
}
```

---

## 4. Studi Kasus Nyata: *Constraint Solver* Jadwal Shift On-Call Sederhana

Sebuah tim kecil punya 5 engineer untuk mengisi 3 slot shift on-call (`Pagi`, `Siang`, `Malam`) dengan aturan:
1. Satu engineer tidak boleh mengisi lebih dari 1 shift di hari yang sama.
2. Engineer tertentu punya *blackout* (misal sedang cuti atau tidak bisa shift Malam).

Dengan **Backtracking**, *scheduler* mencoba menugaskan engineer yang memenuhi syarat untuk shift `0`, lanjut ke shift `1`, dan jika di shift `2` tidak ada engineer yang tersisa yang memenuhi aturan, ia mundur (*backtrack*) untuk mengganti pilihan di shift `1` sampai menemukan jadwal yang sah.

---

## 5. Cek Pemahaman

1. Mengapa pada Backtracking kita selalu menyalin `current` (`[...curr]` atau `curr.copy()`) saat menyimpannya ke `results`?
2. Apa fungsi *pruning* dan bagaimana pengurutan input di awal membantu mempercepat pruning?
3. Kapan Backtracking tidak lagi layak dijalankan (terlalu lambat)?
