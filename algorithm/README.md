# Algorithm (Algoritma & Pola Pemecahan Masalah)

Algoritma adalah langkah-langkah logis untuk menyelesaikan masalah komputasi secara efisien. Di dunia kerja SWE, kamu jarang menulis algoritma sorting dari nol, tetapi **pola berpikirnya** (*Binary Search*, *Sliding Window*, *BFS/DFS*, *Greedy*, *DP*) menentukan apakah fitur yang kamu buat tetap cepat saat data tumbuh 100x lipat atau justru membuat server kehabisan CPU.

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
