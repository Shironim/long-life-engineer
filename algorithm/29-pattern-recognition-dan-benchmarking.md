---
type: Learning Lesson
title: 29 — Pengenalan Pola & Benchmarking Performa Nyata
description: Menguasai algoritma bukan soal menghafal solusi, melainkan menghubungkan batasan masalah (input constraint) dengan target kompleksitas Big-O, lalu membuktikan peningkatan performanya dengan pengukuran (benchmarking & pro
tags:
  - algorithm
status: active
generated:
  by: process:okf-bootstrap
  at: 2026-12-23T23:53:00+07:00
---

# 29 — Pengenalan Pola & Benchmarking Performa Nyata

Menguasai algoritma bukan soal menghafal solusi, melainkan menghubungkan **batasan masalah (*input constraint*)** dengan **target kompleksitas Big-O**, lalu membuktikan peningkatan performanya dengan **pengukuran (*benchmarking & profiling*)** pada kode nyata.

---

## 1. Cheat Sheet Pengenalan Pola (*Constraint → Big-O → Pola*)

Sebagai aturan praktis pada CPU modern (kapasitas kasar ~`10⁷`–`10⁸` operasi sederhana per detik):

| Ukuran Input (`n`) | Target Big-O Maksimal | Pola yang Umumnya Cocok |
| :--- | :--- | :--- |
| `n ≤ 20` | `O(2ⁿ)` atau `O(n!)` | [Backtracking](09-backtracking.md), [Bitmask DP](20-bit-manipulation-bitmask.md) |
| `n ≤ 100` | `O(n³)` | DP 2D/3D, *Floyd-Warshall*, *Matrix Chain* |
| `n ≤ 2.000` | `O(n²)` | DP 2D ([10](10-dynamic-programming.md), [25](25-knapsack-dp-patterns.md)), Nested Loop + Pruning |
| `n ≤ 10⁵` | `O(n log n)` | [Sorting](06-sorting.md), [Binary Search](02-linear-binary-search.md), [Heap / K-Way Merge](27-two-heaps-k-way-merge.md), [Merge Intervals](26-merge-intervals-sweep-line.md), [Divide & Conquer](23-divide-and-conquer.md), [Dijkstra](13-shortest-path-dijkstra.md) |
| `n ≤ 10⁶` | `O(n)` | [Two Pointers](03-two-pointers.md), [Sliding Window](04-sliding-window.md), [Prefix Sum](11-prefix-sum.md), [Monotonic Stack/Queue](24-monotonic-stack-queue.md), [Kadane](28-kadane-subarray-patterns.md), [BFS/DFS](07-bfs-dfs.md), [Union-Find](14-union-find.md), Hash Map |
| `n ≥ 10⁹` | `O(log n)` atau `O(1)` | [Binary Search](02-linear-binary-search.md), [Binary Search on Answer](22-quickselect-binary-search-answer.md), [Binary Exponentiation](23-divide-and-conquer.md), Matematika / Rumus Tertutup |

### Peta Cepat: Kata Kunci Soal → Kandidat Pola

| Ciri / Kata Kunci Masalah | Kandidat Pola Utama |
| :--- | :--- |
| Array terurut + pasangan/target, atau deteksi siklus Linked List | [Two Pointers / Fast-Slow](03-two-pointers.md) |
| Array terurut / fungsi monotonik / *"apakah X feasible?"* | [Binary Search](02-linear-binary-search.md) / [Binary Search on Answer](22-quickselect-binary-search-answer.md) |
| *"Sudah pernah muncul?"* / frekuensi / pasangan komplemen | [Hash Map](../data-structure/03-object-hash-map.md) |
| Subarray/substring terpanjang atau terpendek dengan syarat rentang | [Sliding Window](04-sliding-window.md) |
| Banyak query jumlah rentang (*range-sum*) atau subarray sum dengan angka negatif | [Prefix Sum + Hash Map](11-prefix-sum.md) / [Kadane's Algorithm](28-kadane-subarray-patterns.md) |
| Elemen pertama lebih besar/kecil di kiri/kanan, atau max dalam window | [Monotonic Stack & Queue](24-monotonic-stack-queue.md) |
| Jadwal, rentang waktu, overlap, atau konkurensi puncak | [Merge Intervals & Sweep Line](26-merge-intervals-sweep-line.md) |
| Pilihan lokal terbaik terbukti aman (*provably safe greedy choice*) | [Greedy](08-greedy.md) |
| Angka hilang atau duplikat pada rentang `1..n` | [Cyclic Sort](30-cyclic-sort.md) |
| *Top-K*, elemen terbesar ke-`k`, median *streaming*, atau gabung `k` list terurut | [Heap](../data-structure/09-heap-priority-queue.md) / [Quickselect](22-quickselect-binary-search-answer.md) / [Two Heaps & K-Way Merge](27-two-heaps-k-way-merge.md) |
| Jalur terpendek tanpa bobot / level-by-level | [BFS](07-bfs-dfs.md) |
| Jalur terpendek berbobot non-negatif / berheuristik | [Dijkstra](13-shortest-path-dijkstra.md) / [A* Search](19-a-star-search.md) |
| Ketergantungan antar tugas (*prerequisites*, *build graph*) | [Topological Sort](12-topological-sort.md) |
| Pengelompokan dinamis & cek konektivitas komponen | [Union-Find (DSU)](14-union-find.md) / [DFS](07-bfs-dfs.md) |
| Semua permutasi / kombinasi / *constraint solver* | [Backtracking](09-backtracking.md) |
| Hitung jumlah cara, min/max dari pilihan, atau pilih subset di bawah batas kapasitas | [DP Dasar](10-dynamic-programming.md) / [Knapsack](25-knapsack-dp-patterns.md) |
| Pencarian awalan (*prefix*) atau *autocomplete* | [Trie (Prefix Tree)](15-trie-prefix-search.md) |
| Angka unik (XOR), *flags*, atau *bitmask* | [Bit Manipulation & Bitmask](20-bit-manipulation-bitmask.md) |

---

## 2. Mengapa Big-O Saja Tidak Cukup di Produksi?

Big-O mengukur **laju pertumbuhan**, tetapi performa nyata di produksi juga dipengaruhi oleh:
1. **Faktor Konstanta & Cache Locality:** `Array` berurutan (`O(n)`) sering kali jauh lebih cepat daripada `Linked List` atau `Pointer-heavy Tree` untuk `n` kecil karena *CPU cache line*.
2. **Alokasi Memori & Garbage Collection (GC):** Membuat ribuan objek sementara di dalam loop memicu GC pause, meskipun Big-O waktunya tetap `O(n)`.
3. **I/O vs CPU:** Mengoptimalkan loop dari `O(n²)` ke `O(n)` tidak terasa jika bottleneck sebenarnya adalah query SQL tanpa indeks (*N+1 query*).

Aturan wajib sebelum dan sesudah optimasi: **Measure, don't guess (Ukur baseline, profilkan bottleneck, ubah algoritma, ukur ulang).**

---

## 3. Cara Benchmarking & Profiling Performa Nyata

### A. Go (`testing.B` + `pprof`)
Go memiliki *micro-benchmark* bawaan yang otomatis menjalankan kode ribuan kali hingga stabil dan melaporkan **waktu per operasi (`ns/op`)** serta **alokasi memori (`B/op`, `allocs/op`)**.

```go
// file: search_test.go
package bench

import "testing"

func BenchmarkTwoSumBruteForce(b *testing.B) {
	nums := make([]int, 10_000)
	for i := range nums {
		nums[i] = i
	}
	target := 19_997

	b.ResetTimer()
	for i := 0; i < b.N; i++ {
		// O(n²)
		for x := 0; x < len(nums); x++ {
			for y := x + 1; y < len(nums); y++ {
				if nums[x]+nums[y] == target {
					break
				}
			}
		}
	}
}

func BenchmarkTwoSumHashMap(b *testing.B) {
	nums := make([]int, 10_000)
	for i := range nums {
		nums[i] = i
	}
	target := 19_997

	b.ResetTimer()
	for i := 0; i < b.N; i++ {
		// O(n)
		seen := make(map[int]int, len(nums))
		for idx, val := range nums {
			if _, ok := seen[target-val]; ok {
				break
			}
			seen[val] = idx
		}
	}
}
```

Jalankan dengan metrik alokasi memori dan CPU profile:
```bash
go test -bench=. -benchmem -cpuprofile=cpu.out
go tool pprof -http=:8080 cpu.out
```

### B. TypeScript / Node.js (`performance.now()` + `--cpu-prof`)
Di Node.js, lakukan **warm-up** terlebih dahulu agar JIT compiler (*V8 TurboFan*) mengoptimalkan fungsi sebelum diukur, lalu gunakan `performance.now()` (presisi sub-milidetik).

```ts
import { performance } from 'node:perf_hooks'

function measure(label: string, fn: () => void, iterations = 100): number {
  for (let i = 0; i < 5; i++) fn() // warm-up JIT

  const start = performance.now()
  for (let i = 0; i < iterations; i++) fn()
  const avgMs = (performance.now() - start) / iterations
  console.log(`${label}: ${avgMs.toFixed(4)} ms/op`)
  return avgMs
}
```

Untuk mencari fungsi mana yang paling banyak memakan waktu CPU atau heap di aplikasi nyata:
```bash
node --cpu-prof app.js      # menghasilkan file .cpuprofile (bisa dibuka di Chrome DevTools)
node --heap-prof app.js     # melacak alokasi memori
```

### C. Python (`timeit` + `cProfile`)
Gunakan `timeit` untuk membandingkan dua implementasi secara adil, dan `cProfile` untuk melihat fungsi mana yang memakan waktu total terbanyak (*cumulative time*).

```python
import timeit

setup = "nums = list(range(10_000)); target = 19_997"

brute_code = """
for i in range(len(nums)):
    for j in range(i + 1, len(nums)):
        if nums[i] + nums[j] == target:
            break
"""

hash_code = """
seen = set()
for x in nums:
    if (target - x) in seen:
        break
    seen.add(x)
"""

print("Brute O(n²):", timeit.timeit(brute_code, setup=setup, number=5))
print("Hash  O(n) :", timeit.timeit(hash_code, setup=setup, number=5))
```

Untuk profiling script Python secara menyeluruh:
```bash
python -m cProfile -s cumtime my_script.py | head -n 25
```

---

## 4. Alur Evaluasi Performa di Pekerjaan Sehari-hari

1. **Tulis versi yang benar & jelas dulu** (*correctness first*), lengkapi dengan unit test.
2. **Ukur pada ukuran data realistis** (mis. `10k`–`100k` baris, bukan hanya `5` item dummy).
3. **Cari bottleneck dengan profiler** (`pprof`, `--cpu-prof`, `cProfile`, atau `EXPLAIN ANALYZE` untuk SQL)—jangan optimalkan kode yang cuma menyumbang 1% waktu eksekusi.
4. **Turunkan kompleksitasnya** menggunakan pola yang tepat (mis. `O(n²)` loop bersarang → `O(n)` Hash Map / Sliding Window / Monotonic Stack).
5. **Bandingkan angka sebelum vs sesudah** (`ns/op`, `p95 latency`, `allocs/op`) untuk membuktikan perubahan benar-benar berdampak.

---

## 5. Cek Pemahaman

1. Jika sebuah soal memiliki batasan `n ≤ 10⁵` dan batas waktu 1 detik, mengapa solusi `O(n²)` hampir pasti terkena *Time Limit Exceeded (TLE)*?
2. Mengapa pada benchmark Node.js kita perlu melakukan *warm-up* sebelum mulai mencatat `performance.now()`?
3. Kapan algoritma dengan Big-O lebih baik (`O(n log n)`) bisa kalah cepat di dunia nyata dibanding algoritma `O(n²)` pada `n` sangat kecil (mis. `n = 10`)?
