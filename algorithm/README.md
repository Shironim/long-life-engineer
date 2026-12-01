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
