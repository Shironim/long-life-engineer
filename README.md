# Fundamental Software Engineering

Catatan belajar terstruktur untuk memperkuat fondasi Software Engineering dari teori, cara kerja di balik layar, contoh sederhana hingga kompleks, serta studi kasus nyata di pekerjaan sehari-hari.

## Struktur Materi

1. **[Computational Thinking](computational-thinking/README.md)** — Fondasi Berpikir Komputasional, Decomposition, Pattern Recognition, Abstraction, Algorithmic Thinking, Evaluation/Debugging/Generalization, dan Studi Kasus Lintas Bidang & SWE.
2. **[Data Structure](data-structure/README.md)** — Array, String, Hash Map, Hash Set, Linked List, Stack, Queue & Deque, Tree & BST, Heap, Graph.
3. **[Algorithm](algorithm/README.md)** — Big-O, Search, Two Pointers, Sliding Window, Recursion, Sorting, BFS & DFS, Greedy, Backtracking, DP, Prefix Sum, Topological Sort, Dijkstra, Union-Find, Trie, Consistent Hashing, Bloom Filter, Rolling Hash/KMP, A\*, Bitmask, Sampling, Quickselect, Divide & Conquer, Monotonic Stack/Queue, Knapsack, Merge Intervals & Sweep Line, Two Heaps & K-Way Merge, Kadane, Pengenalan Pola & Benchmarking.
4. **[Math for SWE](math/README.md)** — Modulo, Logaritma, Kombinatorik, Statistik, Vektor & Cosine Similarity, Geometri & Haversine, Floating-Point & Uang, GCD/LCM/Prima, De Morgan & Jaccard, Kalkulus & EMA, Interpolasi & Easing, Entropi & Checksum, Matriks 2D.
5. **[Design Pattern](design-pattern/README.md)** — Prinsip OOP & SOLID, Factory, Builder, Singleton vs DI, Adapter & Facade, Decorator, Strategy, Observer/Pub-Sub, State Machine.
6. **[Software Architecture](software-architecture/README.md)** — Domain-Driven Design & Bounded Context, Clean/Hexagonal/Layered Architecture, Modular Monolith vs Microservices, Event-Driven Architecture (CQRS/Event Sourcing/Saga), Evolusi Kontrak API & Backward Compatibility, serta ADR, RFC, Technical Debt & Refactoring.
7. **[System Design](system-design/README.md)** — Client-Server, DNS & HTTP/HTTPS, SQL & Indexing, Transaksi & Locking, Caching, Load Balancing & Scaling (L4/L7), Async Queue & Worker, Rate Limiting, Object Storage & CDN, Observability & Metrik Kinerja, Desain API (RESTful), NoSQL & Pemilihan SQL vs. NoSQL, Keamanan Aplikasi, Release Reliability, dan Kerangka System Design.
8. **[Database Engineering](database-engineering/README.md)** — Storage Engine (B-Tree vs LSM-Tree), WAL & Buffer Pool, MVCC & Vacuum/Bloat, Query Planner & Join Algorithms, Connection Pooling (PgBouncer), Specialized Engines (Time-Series, Full-Text, Vector HNSW), Distributed SQL/Sharding (CockroachDB/Spanner), Query Optimization (`EXPLAIN ANALYZE`), serta Zero-Downtime Schema Migration & Backup/DR.
9. **[Data Engineering](data-engineering/README.md)** — OLTP vs OLAP & Columnar Storage (Parquet), Star Schema & SCD Type 2, ETL vs ELT & Orkestrasi Idempoten, Change Data Capture (CDC), Batch vs Stream Processing, Data Warehouse vs Lakehouse (Iceberg/Delta), Data Quality & Lineage, Streaming State/Windowing/Watermark (Kafka & Flink), serta Feature Store, ML Pipelines & Data Governance.
10. **[OS, Concurrency & Testing](systems-concurrency-testing/README.md)** — Process vs Thread, Virtual Memory & CPU Cache, Non-Blocking I/O (`epoll`/Event Loop), Mutex/Semaphore/Deadlock, Worker Pool & Backpressure, Testing Strategy & Deterministic Testing, Distributed Tracing/Profiling & eBPF, serta Chaos Engineering, Property-Based & Fuzz Testing.
11. **[Frontend Engineering](frontend-engineering/README.md)** — Browser Rendering Pipeline (Layout/Paint/Composite), Event Loop & Web Workers, State Management & Async Flow (`AbortController`), Core Web Vitals (`LCP/INP/CLS`), Browser Storage & Security (`XSS/CSP/CSRF`), SSR/RSC/Hydration & Edge Rendering, Design Systems/Accessibility/i18n, serta Frontend Architecture, Micro-Frontends & Testing.
12. **[DevOps, Cloud & SRE](devops-cloud-sre/README.md)** — Linux Containers (Namespaces, Cgroups v2 & OCI), Kubernetes Architecture & Scheduling, CI/CD Pipeline & Deployment Strategies, Infrastructure as Code (Terraform & State Management), Cloud Networking (VPC, DNS & Service Mesh), SRE (SLI/SLO, Error Budget & Incident Response), serta Cloud Cost (FinOps) & Capacity Planning.
13. **[Security Engineering](security-engineering/README.md)** — Threat Modeling (STRIDE & Attack Surface), Applied Cryptography (Hashing, TLS & KMS), Identity (OAuth 2.1, OIDC, JWT & Passkeys), OWASP Top 10 & Secure Coding, Secrets Management & Zero Trust, serta Supply Chain Security, SBOM & CI Hardening.
14. **[AI & Agent Engineering](ai-agent-engineering/README.md)** — LLM Internals (Tokenization, Attention & Context), Prompt Engineering & Context Architecture, RAG Architecture (Chunking & Hybrid Search), AI Agents (Tool Use, MCP & Memory), LLM Evaluation (Benchmarks, LLM-as-a-Judge & RAGAS), Guardrails/Safety & Hallucination Mitigation, Production AI (Latency, Cost & Observability), serta Evaluation-Driven Agent Skills & Judgment Architecture.
15. **[Study Case](study-case/README.md)** — Bedah arsitektur skala industri (WhatsApp, Discord, Gmail, Uber/Gojek, Stripe, Netflix, TikTok, dan Figma) yang menggabungkan pilar-pilar di atas.
16. **[Interview SWE](interview-swe/README.md)** — Peta proses rekrutmen, strategi *live coding* & *work trial*, *system design playbook*, *debugging/code review*, dan komunikasi *behavioral* (STAR).
17. **[Glossary](glossary/README.md)** — Kamus istilah teknis Software Engineering lintas bidang: arsitektur & desain kode, backend & data, DevOps & reliabilitas, frontend & UI/UX, agentic SEO & discoverability, serta kolaborasi, Git, testing, dan produk.
18. **[Prompt Library](prompt-library/README.md)** — Kumpulan prompt konkret siap pakai untuk 25 skill global (tanpa placeholder kosong) beserta resep orkestrasi multi-skill.
19. **[Practice](practice/README.md)** — Ruang latihan mandiri berbasis TypeScript (`node --test`) dengan 8 paket latihan + unit test (Binary Search, Sliding Window, Two Pointers, LRU Cache, Topological Sort, Dijkstra, Token Bucket Rate Limiter, dan Prefix Trie Autocomplete).

## Jalur Belajar (Urutan Disarankan)

| Tahap | Fokus | Materi Utama |
| :--- | :--- | :--- |
| **1. Fondasi Berpikir** | Memecah masalah & *trade-off* memori | [Computational Thinking](computational-thinking/README.md) → [Data Structure](data-structure/README.md) |
| **2. Pola Algoritma & Latihan** | Big-O, 28 pola algoritma, & *coding practice* | [Algorithm](algorithm/README.md) (`01`–`04` → `24`, `26`–`28` → `05`, `07`–`10`, `25` → [29](algorithm/29-pattern-recognition-dan-benchmarking.md)) + [Practice](practice/README.md) |
| **3. Desain Kode, Arsitektur & Runtime** | Modularitas, batas domain, konkurensi, OS, frontend, & testing | [Design Pattern](design-pattern/README.md) → [Software Architecture](software-architecture/README.md), [OS, Concurrency & Testing](systems-concurrency-testing/README.md), [Frontend](frontend-engineering/README.md), & [Math for SWE](math/README.md) |
| **4. Sistem Terdistribusi, Data & Produksi** | Skala, database internals, data pipeline, cloud/SRE, keamanan, AI, & studi kasus | [System Design](system-design/README.md) → [Database Engineering](database-engineering/README.md) & [Data Engineering](data-engineering/README.md) → [DevOps, Cloud & SRE](devops-cloud-sre/README.md), [Security Engineering](security-engineering/README.md), & [AI & Agent Engineering](ai-agent-engineering/README.md) → [Study Case](study-case/README.md) |
| **5. Praktik & Interview** | *Live coding*, *work trial*, review, & STAR | [Interview SWE](interview-swe/README.md) (gunakan [Glossary](glossary/README.md) sebagai referensi cepat) |

## Cara Membaca di Browser (Viewer Web)

Viewer Vue + Vite di folder `src/` merender seluruh materi Markdown di atas (termasuk diagram Mermaid, rumus KaTeX, dan *syntax highlighting*). Membutuhkan Node.js `22.16.0` (lihat `.node-version`).

```bash
npm ci
npm run dev
```

Untuk memeriksa hasil build produksi atau deploy ke Cloudflare Pages, lihat [DEPLOY.md](DEPLOY.md).
