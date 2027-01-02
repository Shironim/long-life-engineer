---
type: Section Index
title: Ruang Latihan Mandiri (practice/)
description: Folder ini adalah sandbox eksekusi untuk mempraktikkan pola algoritma dan struktur data tanpa mengandalkan catatan. Seluruh tes berjalan langsung menggunakan Node.js (v24+) dengan TypeScript bawaan dan node:test—tanpa pe
tags:
  - practice
status: active
generated:
  by: process:okf-bootstrap
  at: 2026-12-23T23:53:00+07:00
---

# Ruang Latihan Mandiri (`practice/`)

Folder ini adalah **sandbox eksekusi** untuk mempraktikkan pola algoritma dan struktur data tanpa mengandalkan catatan. Seluruh tes berjalan langsung menggunakan Node.js (`v24+`) dengan TypeScript bawaan dan `node:test`—tanpa perlu instalasi library tambahan.

## Daftar Latihan

| No  | Topik                          | File Solusi                                                                    | Unit Test                                                                           | Pola & Kompleksitas Utama                                   |
| --- | ------------------------------ | ------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------- | ----------------------------------------------------------- |
| 01  | Binary Search (Lower Bound)    | [`01-binary-search.ts`](./01-binary-search.ts)                                 | [`01-binary-search.test.ts`](./01-binary-search.test.ts)                            | Invarian `[lo, hi)`, Time $O(\log n)$, Space $O(1)$         |
| 02  | Sliding Window                 | [`02-sliding-window.ts`](./02-sliding-window.ts)                               | [`02-sliding-window.test.ts`](./02-sliding-window.test.ts)                          | Longest unique substring & min subarray sum, Time $O(n)$    |
| 03  | Two Pointers                   | [`03-two-pointers.ts`](./03-two-pointers.ts)                                   | [`03-two-pointers.test.ts`](./03-two-pointers.test.ts)                              | Container with most water $O(n)$ & 3Sum unik $O(n^2)$       |
| 04  | LRU Cache                      | [`04-lru-cache.ts`](./04-lru-cache.ts)                                         | [`04-lru-cache.test.ts`](./04-lru-cache.test.ts)                                    | Hash Map + Doubly Linked List, `get`/`put` $O(1)$           |
| 05  | Topological Sort               | [`05-topological-sort.ts`](./05-topological-sort.ts)                           | [`05-topological-sort.test.ts`](./05-topological-sort.test.ts)                      | Kahn's BFS + deteksi siklus, Time $O(V + E)$                |
| 06  | Dijkstra Shortest Path         | [`06-dijkstra-shortest-path.ts`](./06-dijkstra-shortest-path.ts)               | [`06-dijkstra-shortest-path.test.ts`](./06-dijkstra-shortest-path.test.ts)          | Binary Min-Heap + rekonstruksi jalur, Time $O((V+E)\log V)$ |
| 07  | Rate Limiter (Token Bucket)    | [`07-rate-limiter-token-bucket.ts`](./07-rate-limiter-token-bucket.ts)         | [`07-rate-limiter-token-bucket.test.ts`](./07-rate-limiter-token-bucket.test.ts)    | Token bucket deterministik (injectable clock), Time $O(1)$  |
| 08  | Prefix Trie & Autocomplete     | [`08-trie-autocomplete.ts`](./08-trie-autocomplete.ts)                         | [`08-trie-autocomplete.test.ts`](./08-trie-autocomplete.test.ts)                    | `insert`/`search`/`startsWith` $O(L)$ + top-K autocomplete  |
| 09  | Union-Find (Disjoint Set)      | [`09-union-find.ts`](./09-union-find.ts)                                       | [`09-union-find.test.ts`](./09-union-find.test.ts)                                  | Path compression + union by rank, Time $O(\alpha(n))$       |
| 10  | Merge Intervals & Sweep Line   | [`10-merge-intervals.ts`](./10-merge-intervals.ts)                             | [`10-merge-intervals.test.ts`](./10-merge-intervals.test.ts)                        | Interval merging & concurrent slots, Time $O(n \log n)$     |
| 11  | Monotonic Stack                | [`11-monotonic-stack.ts`](./11-monotonic-stack.ts)                             | [`11-monotonic-stack.test.ts`](./11-monotonic-stack.test.ts)                        | Next Greater Element / distance, Time $O(n)$                |
| 12  | 0/1 Knapsack (DP)              | [`12-knapsack-dp.ts`](./12-knapsack-dp.ts)                                     | [`12-knapsack-dp.test.ts`](./12-knapsack-dp.test.ts)                                | Space-optimized 1D DP, Time $O(nW)$, Space $O(W)$           |
| 13  | Consistent Hashing Ring        | [`13-consistent-hashing.ts`](./13-consistent-hashing.ts)                       | [`13-consistent-hashing.test.ts`](./13-consistent-hashing.test.ts)                  | Virtual nodes + binary search, Lookup $O(\log(NV))$         |
| 14  | Bloom Filter                   | [`14-bloom-filter.ts`](./14-bloom-filter.ts)                                   | [`14-bloom-filter.test.ts`](./14-bloom-filter.test.ts)                            | Bitset + double hashing, zero false-negative, Time $O(k)$   |
| 15  | Circuit Breaker                | [`15-circuit-breaker.ts`](./15-circuit-breaker.ts)                             | [`15-circuit-breaker.test.ts`](./15-circuit-breaker.test.ts)                        | State machine `CLOSED`/`OPEN`/`HALF_OPEN`, Time $O(1)$      |
| 16  | Worker Pool & Backpressure     | [`16-worker-pool-backpressure.ts`](./16-worker-pool-backpressure.ts)           | [`16-worker-pool-backpressure.test.ts`](./16-worker-pool-backpressure.test.ts)      | Bounded queue + concurrency limit, Time $O(1)$              |
| 17  | Hybrid Search & RRF            | [`17-hybrid-search-rrf.ts`](./17-hybrid-search-rrf.ts)                         | [`17-hybrid-search-rrf.test.ts`](./17-hybrid-search-rrf.test.ts)                    | Cosine similarity + Reciprocal Rank Fusion, Time $O(N \log N)$ |
| 18  | Paged KV-Cache & Prefix Cache  | [`18-paged-kv-allocator.ts`](./18-paged-kv-allocator.ts)                       | [`18-paged-kv-allocator.test.ts`](./18-paged-kv-allocator.test.ts)                  | PagedAttention block table + prefix hashing, Time $O(T/B)$     |
| 19  | Expression Lexer & Parser      | [`19-expression-pratt-parser.ts`](./19-expression-pratt-parser.ts)             | [`19-expression-pratt-parser.test.ts`](./19-expression-pratt-parser.test.ts)        | Tokenizer + Recursive Descent evaluator, Time $O(n)$           |
| 20  | Feature Flag Bucketing         | [`20-feature-flag-bucketing.ts`](./20-feature-flag-bucketing.ts)               | [`20-feature-flag-bucketing.test.ts`](./20-feature-flag-bucketing.test.ts)          | Deterministic SHA-256 sticky rollout & A/B split, Time $O(1)$  |

## Cara Menjalankan

```bash
# Jalankan semua unit test di folder practice/
npm run test:practice

# Atau jalankan 1 file test tertentu
node --test practice/01-binary-search.test.ts
node --test practice/04-lru-cache.test.ts
node --test practice/06-dijkstra-shortest-path.test.ts

# Verifikasi lint, format, dan typecheck
npx eslint practice/
npx prettier --check practice/
npm run typecheck
```

## Aturan Latihan yang Disarankan

1. **Pilih 1 bahasa utama** (di sini memakai TypeScript agar seragam dengan viewer web, atau kamu bisa buat subfolder Go/Python terpisah).
2. **Baca soal & batasan input ($n$)**, tentukan target Big-O terlebih dahulu sebelum menulis kode.
3. **Tulis solusi di file `.ts`** tanpa melihat `algorithm/`, lalu jalankan `node --test` untuk memverifikasi _happy path_ maupun _edge case_ (array kosong, 1 elemen, duplikat, angka negatif).
4. **Tambahkan file baru** mengikuti penomoran: `09-<topik>.ts` + `09-<topik>.test.ts`, dan seterusnya.
