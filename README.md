# Fundamental Software Engineering

Catatan belajar terstruktur untuk memperkuat fondasi Software Engineering dari teori, cara kerja di balik layar, contoh sederhana hingga kompleks, serta studi kasus nyata di pekerjaan sehari-hari.

## Struktur Materi

1. **[Computational Thinking](computational-thinking/README.md)** — Fondasi Berpikir Komputasional, Decomposition, Pattern Recognition, Abstraction, Algorithmic Thinking, Evaluation/Debugging/Generalization, dan Studi Kasus Lintas Bidang & SWE.
2. **[Data Structure](data-structure/README.md)** — Array, String, Hash Map, Hash Set, Linked List, Stack, Queue & Deque, Tree & BST, Heap, Graph.
3. **[Algorithm](algorithm/README.md)** — Big-O, Search, Two Pointers, Sliding Window, Recursion, Sorting, BFS & DFS, Greedy, Backtracking, DP, Prefix Sum, Topological Sort, Dijkstra, Union-Find, Trie, Consistent Hashing, Bloom Filter, Rolling Hash/KMP, A\*, Bitmask, Sampling, Quickselect.
4. **[Math for SWE](math/README.md)** — Modulo, Logaritma, Kombinatorik, Statistik, Vektor & Cosine Similarity, Geometri & Haversine, Floating-Point & Uang, GCD/LCM/Prima, De Morgan & Jaccard, Kalkulus & EMA, Interpolasi & Easing, Entropi & Checksum, Matriks 2D.
5. **[Design Pattern](design-pattern/README.md)** — Prinsip OOP & SOLID, Factory, Builder, Singleton vs DI, Adapter & Facade, Decorator, Strategy, Observer/Pub-Sub, State Machine.
6. **[System Design](system-design/README.md)** — Client-Server & HTTP, SQL & Indexing, Transaksi & Locking, Caching, Load Balancing & Scaling, Async Queue & Worker, Rate Limiting, Object Storage & CDN, Observability & Failure Handling.
7. **[Study Case](study-case/README.md)** — Bedah arsitektur skala industri (WhatsApp, Discord, Gmail, Uber/Gojek, Stripe) yang menggabungkan pilar-pilar di atas.

## Cara Membaca di Browser (Viewer Web)

Viewer Vue + Vite di folder `src/` merender seluruh materi Markdown di atas (termasuk diagram Mermaid, rumus KaTeX, dan *syntax highlighting*). Membutuhkan Node.js `22.16.0` (lihat `.node-version`).

```bash
npm ci
npm run dev
```

Untuk memeriksa hasil build produksi atau deploy ke Cloudflare Pages, lihat [DEPLOY.md](DEPLOY.md).
