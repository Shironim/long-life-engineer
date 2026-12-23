---
type: Section Index
title: Algorithm (Algoritma & Pola Pemecahan Masalah)
description: Algoritma adalah langkah-langkah logis untuk menyelesaikan masalah komputasi secara efisien. Di dunia kerja SWE, kamu jarang menulis algoritma sorting dari nol, tetapi pola berpikirnya (Binary Search, Sliding Window, BFS
tags:
  - algorithm
status: active
generated:
  by: process:okf-bootstrap
  at: 2026-12-23T23:53:00+07:00
---

# Algorithm (Algoritma & Pola Pemecahan Masalah)

Algoritma adalah langkah-langkah logis untuk menyelesaikan masalah komputasi secara efisien. Di dunia kerja SWE, kamu jarang menulis algoritma sorting dari nol, tetapi **pola berpikirnya** (*Binary Search*, *Sliding Window*, *BFS/DFS*, *Greedy*, *DP*) menentukan apakah fitur yang kamu buat tetap cepat saat data tumbuh 100x lipat atau justru membuat server kehabisan CPU.

> **Catatan Praktik:** Contoh kode di folder ini sengaja memakai lintas bahasa (TypeScript, Go, Python) agar kamu memahami logika di balik sintaks. Saat mulai latihan **LeetCode**, pilih **1 bahasa utama** saja (mis. TypeScript, Python, atau Go) agar sintaks struktur data standarnya otomatis di luar kepala. Kamu bisa langsung berlatih menulis solusi dan benchmark di folder [practice/](../practice/README.md).

## Peta Topik

| Urutan | Topik | Fokus Utama | Studi Kasus Nyata |
| :--- | :--- | :--- | :--- |
| 01 | [Big-O Complexity](01-big-o-complexity.md) | Laju pertumbuhan waktu & memori | Audit bottleneck endpoint lambat (`O(n²)` → `O(n)`) |
| 02 | [Linear & Binary Search](02-linear-binary-search.md) | Pencarian `O(n)` vs `O(log n)` pada ruang monotonik | *Git Bisect* & Pencarian *Log Timestamp* |
| 03 | [Two Pointers](03-two-pointers.md) | Dua indeks bergerak terkoordinasi (`O(n)`, ruang `O(1)`) | *Merge Sorted Streams* & *Reconcile Transaksi* |
| 04 | [Sliding Window](04-sliding-window.md) | Jendela rentang dinamis/tetap tanpa hitung ulang | *Deteksi Lonjakan Error* pada *Stream* Metrik |
| 05 | [Recursion](05-recursion.md) | *Base case*, *call stack*, batas kedalaman | *Recursive Comment Thread* & *JSON Schema Walker* |
| 06 | [Sorting](06-sorting.md) | *Divide & conquer*, stabilitas, `O(n log n)` | *Multi-Column Table Sorting* di Backend/UI |
| 07 | [BFS & DFS](07-bfs-dfs.md) | Penjelajahan *level-by-level* vs *deep-first* | *Blast Radius Impact Analysis* & *Shortest Hop* |
| 08 | [Greedy](08-greedy.md) | Keputusan lokal optimal di setiap langkah | *Interval Scheduling* (Booking Ruang/Slot) & *Coin Change* |
| 09 | [Backtracking](09-backtracking.md) | Eksplorasi pilihan + *pruning* + *undo* | *Constraint Solver* (Jadwal Shift / Kombinasi Promo) |
| 10 | [Dynamic Programming](10-dynamic-programming.md) | *Overlapping subproblems*, *memoization* vs *tabulation* | *Optimal Bundle Pricing* & *Edit Distance (Typo Suggestion)* |
| 11 | [Prefix Sum & Difference Array](11-prefix-sum.md) | Pra-komputasi kumulatif, query rentang `O(1)` | *Weighted Load Balancing* & *Analytics Range Query* |
| 12 | [Topological Sort](12-topological-sort.md) | Urutan dependensi DAG (*Kahn's Algorithm*), *wave scheduling* | *Terraform Resource Graph* & *Workflow DAG Engine* |
| 13 | [Shortest Path (Dijkstra)](13-shortest-path-dijkstra.md) | Jalur bobot minimum non-negatif dengan *Min-Heap* | *Network Latency Routing* & *Rute Hub Logistik* |
| 14 | [Union-Find (DSU)](14-union-find.md) | Penggabungan grup dinamis `O(α(n))`, *path compression* | *Fraud Ring Detection* & *Customer Identity Merging* |
| 15 | [Trie (Prefix Tree)](15-trie-prefix-search.md) | Pencarian awalan `O(L)`, *Radix Tree* | *Search Autocomplete* & *HTTP URL Router* |
| 16 | [Consistent Hashing](16-consistent-hashing.md) | Hash Ring + *virtual nodes*, minim perpindahan key | *Distributed Redis Sharding* & *WebSocket Routing* |
| 17 | [Bloom Filter](17-bloom-filter.md) | Cek keanggotaan probabilistik `O(k)`, nol *false negative* | *Database Disk Read Shield* & *Cache Penetration Guard* |
| 18 | [String Matching (Rolling Hash & KMP)](18-string-matching-kmp-rolling-hash.md) | Pencocokan teks `O(n + m)`, *streaming & chunking* | *Content-Defined Chunking (rsync/backup)* & *Log Scanner* |
| 19 | [A* (A-Star) Search](19-a-star-search.md) | Jalur terpendek terarah dengan heuristik `f = g + h` | *Warehouse Picker Routing* & *Navigation ETA* |
| 20 | [Bit Manipulation & Bitmask](20-bit-manipulation-bitmask.md) | Operasi bit CPU-native `O(1)`, flag padat | *IPv4 CIDR Firewall Matching* & *Compact RBAC Bitmask* |
| 21 | [Randomization & Sampling](21-fisher-yates-reservoir-sampling.md) | *Fisher-Yates* tanpa bias, *Reservoir Sampling* streaming | *Observability Trace Sampling* & *A/B Testing Bucketing* |
| 22 | [Quickselect & Binary Search on Answer](22-quickselect-binary-search-answer.md) | Seleksi `O(n)` & pencarian batas kapasitas monotonik | *Real-Time p95/p99 Percentile* & *SLA Capacity Solver* |
| 23 | [Divide and Conquer](23-divide-and-conquer.md) | *Divide → Conquer → Combine*, sub-masalah independen | *Binary Exponentiation* & *Count Inversions (Kendall Tau)* |
| 24 | [Monotonic Stack & Queue](24-monotonic-stack-queue.md) | Stack/Deque terurut teramortisasi `O(n)` | *Next Greater Element*, *Histogram*, & *Sliding Window Peak* |
| 25 | [Knapsack & Pola DP Lanjutan](25-knapsack-dp-patterns.md) | *0/1 Knapsack*, *Unbounded Knapsack*, *Subset Sum* | *Cloud VM Packing* & *Alokasi Anggaran Kampanye* |
| 26 | [Merge Intervals & Sweep Line](26-merge-intervals-sweep-line.md) | Gabung rentang overlap & sapu event konkurensi | *SLA Downtime Aggregation* & *Peak Concurrent Users* |
| 27 | [Two Heaps & K-Way Merge](27-two-heaps-k-way-merge.md) | *Streaming Median* `O(log n)` & gabung `k` stream `O(N log k)` | *External Merge Sort* & *Real-Time p50 Telemetry* |
| 28 | [Kadane's Algorithm & Subarray](28-kadane-subarray-patterns.md) | *Maximum Subarray* `O(n)` waktu, `O(1)` memori | *Profit Streak* & *Net Delta Surge Analysis* |
| 29 | [Pengenalan Pola & Benchmarking](29-pattern-recognition-dan-benchmarking.md) | *Constraint → Big-O → Pola*, *profiling* Go/TS/Python | *LeetCode Pattern Triage* & *Evaluasi Performa Produksi* |
| 30 | [Cyclic Sort](30-cyclic-sort.md) | Penempatan indeks `1..n` in-place `O(n)` waktu, `O(1)` ruang | *Missing/Duplicate Batch Sequence Audit* |

## Peta Cepat 25+ DSA Patterns

Ringkasan pemetaan pola klasik *coding interview* & produksi ke catatan di repositori ini:

| # | Pola DSA | Catatan Utama |
| :-: | :--- | :--- |
| 1 | **Two Pointers** | [03 — Two Pointers](03-two-pointers.md) |
| 2 | **Fast & Slow Pointers (Cycle Detection)** | [03 — Two Pointers](03-two-pointers.md) & [05 — Linked List](../data-structure/05-linked-list.md#L88) |
| 3 | **Sliding Window** | [04 — Sliding Window](04-sliding-window.md) |
| 4 | **Prefix Sum & Difference Array** | [11 — Prefix Sum](11-prefix-sum.md) |
| 5 | **Kadane's Algorithm** | [28 — Kadane's Algorithm](28-kadane-subarray-patterns.md) |
| 6 | **Binary Search** | [02 — Linear & Binary Search](02-linear-binary-search.md) |
| 7 | **Binary Search on Answer** | [22 — Quickselect & Binary Search on Answer](22-quickselect-binary-search-answer.md) |
| 8 | **Merge Intervals** | [26 — Merge Intervals & Sweep Line](26-merge-intervals-sweep-line.md) |
| 9 | **Sweep Line** | [26 — Merge Intervals & Sweep Line](26-merge-intervals-sweep-line.md) |
| 10 | **Sorting & Divide and Conquer** | [06 — Sorting](06-sorting.md) & [23 — Divide and Conquer](23-divide-and-conquer.md) |
| 11 | **Quickselect (Top-K Selection)** | [22 — Quickselect & Binary Search on Answer](22-quickselect-binary-search-answer.md) |
| 12 | **Monotonic Stack** | [24 — Monotonic Stack & Queue](24-monotonic-stack-queue.md) |
| 13 | **Monotonic Queue (Deque)** | [24 — Monotonic Stack & Queue](24-monotonic-stack-queue.md) & [07 — Queue & Deque](../data-structure/07-queue-deque.md#L113) |
| 14 | **Top-K Elements (Heap)** | [09 — Heap / Priority Queue](../data-structure/09-heap-priority-queue.md#L77) |
| 15 | **Two Heaps (Streaming Median)** | [27 — Two Heaps & K-Way Merge](27-two-heaps-k-way-merge.md) |
| 16 | **K-Way Merge** | [27 — Two Heaps & K-Way Merge](27-two-heaps-k-way-merge.md) |
| 17 | **Recursion** | [05 — Recursion](05-recursion.md) |
| 18 | **Backtracking** | [09 — Backtracking](09-backtracking.md) |
| 19 | **Greedy** | [08 — Greedy](08-greedy.md) |
| 20 | **Dynamic Programming (1D/2D Dasar)** | [10 — Dynamic Programming](10-dynamic-programming.md) |
| 21 | **Knapsack (0/1, Unbounded, Subset Sum)** | [25 — Knapsack & Pola DP Lanjutan](25-knapsack-dp-patterns.md) |
| 22 | **BFS & DFS (Tree / Graph / Grid)** | [07 — BFS & DFS](07-bfs-dfs.md) |
| 23 | **Topological Sort (DAG)** | [12 — Topological Sort](12-topological-sort.md) |
| 24 | **Shortest Path (Dijkstra & A\*)** | [13 — Dijkstra](13-shortest-path-dijkstra.md) & [19 — A\* Search](19-a-star-search.md) |
| 25 | **Union-Find (DSU)** | [14 — Union-Find](14-union-find.md) |
| 26 | **Trie (Prefix Tree)** | [15 — Trie](15-trie-prefix-search.md) |
| 27 | **String Matching (KMP & Rolling Hash)** | [18 — String Matching](18-string-matching-kmp-rolling-hash.md) |
| 28 | **Bit Manipulation & Bitmask** | [20 — Bit Manipulation & Bitmask](20-bit-manipulation-bitmask.md) |
| 29 | **Cyclic Sort (`1..n`)** | [30 — Cyclic Sort](30-cyclic-sort.md) |
