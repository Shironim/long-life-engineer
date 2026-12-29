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
