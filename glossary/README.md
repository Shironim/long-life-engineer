# Glosarium Istilah Software Engineering & Produk

Kumpulan istilah teknis yang sering muncul di *code review*, diskusi arsitektur, *standup*, dokumen RFC, hingga kolaborasi dengan tim UI/UX dan Produk. Tujuannya bukan sekadar hafalan definisi, melainkan memahami **maksud di balik kata** ketika rekan tim mengucapkannya.

> **Cara membaca glosarium ini:** Setiap istilah disusun ringkas dengan empat bagian: **Inti Konsep** (definisi satu napas), **Konteks di Dunia Kerja** (kapan istilah ini diucapkan), **Contoh Nyata**, dan **Bedanya dengan Istilah Mirip** (bila sering tertukar).

## Peta Bidang

| Urutan | Bidang | Topik Utama yang Dibahas |
| :--- | :--- | :--- |
| 01 | [Arsitektur & Desain Kode](01-arsitektur-dan-desain-kode.md) | *Separation of Concerns*, *Modular Monolith*, *Layered* & *Clean Architecture*, *Hexagonal*, *DDD*, *Coupling/Cohesion*, *DI*, *DRY/KISS/YAGNI*, *Technical Debt*, *Idempotency* |
| 02 | [Backend, API & Data](02-backend-api-dan-data.md) | *Stateless vs Stateful*, *REST/GraphQL/gRPC*, *Webhook/WebSocket/SSE*, *Schema Migration*, *N+1 Query*, *ACID vs Eventual Consistency*, *Locking*, *Rate Limiting*, *DLQ/Outbox*, *Cache*, *Pagination* |
| 03 | [DevOps, Cloud & Reliabilitas](03-devops-cloud-dan-reliabilitas.md) | *CI/CD*, *Container/Orchestration*, *Reverse Proxy/Gateway*, *Blue-Green/Canary*, *Feature Flag*, *Graceful Shutdown*, *Circuit Breaker/Backoff*, *Observability*, *SLA/SLO/SLI*, *SPOF*, *IaC* |
| 04 | [Frontend & UI/UX](04-frontend-dan-ui-ux.md) | *Design System & Token*, *Wireframe/Mockup/Prototype*, *User Flow & IA*, *Affordance & Signifier*, *Visual Hierarchy*, *Accessibility (a11y/WCAG)*, *Optimistic UI*, *Skeleton/Empty State*, *SSR/CSR/Hydration*, *Core Web Vitals* |
| 05 | [Kolaborasi, Git, Testing & Produk](05-kolaborasi-git-testing-dan-produk.md) | *LGTM/Nit/Blocker*, *Merge/Rebase/Squash*, *Unit/Integration/E2E*, *Mock/Stub/Fake*, *Edge Case/Happy Path*, *Breaking Change & Deprecation*, *MVP/PoC/Spike*, *RFC/ADR*, *Blameless Postmortem*, *Scope Creep* |
| 06 | [AI & Agent Engineering](06-ai-dan-agent-engineering.md) | *Prompting*, *Context Engineering* (*Context Rot*, *Prompt Caching*), *RAG* (*Hybrid Search*, *Reranking*, *HyDE*), *Agents* (*MCP*, *ReAct*, *Subagents*), *Evals*, *AI Security* (*Lethal Trifecta*), *Cost/Latency*, *Training*, *Responsible AI* |
| 07 | [UI Craft, Visual Polish & Hukum UX](07-ui-craft-dan-hukum-ux.md) | *Layout/8pt Grid*, *Tipografi* (*Tabular Numerals*, *Measure*), *OKLCH*, *Concentric Radii*, *Complete State Coverage*, *Motion* (*Spring*, *Interruptible*), *Hukum UX* (*Fitts/Hick/Jakob/Doherty*, *Poka-Yoke*, *Pit of Success*), *Design QA* |
| 08 | [System Design Lanjut, Distributed Correctness & Formal Methods](08-system-design-distributed-dan-correctness.md) | *Service Discovery*, *Replication & Sharding*, *Cache-Aside/Write-Back*, *Saga/Bulkheads*, *CAP/Consensus*, *Liveness/Deadlock*, *Linearizability vs Serializability*, *Property-Based Testing/Fuzzing*, *Formal Methods & Concurrency Radar* |
| 09 | [Game Dev, Multiplayer Netcode & Real-Time Graphics](09-game-dev-dan-grafis.md) | *Game Feel* (*Coyote Time*, *Hitstop*, *Juice*), *Core Loop*, *Netcode* (*Client-Side Prediction*, *Rollback*), *Frame Budget*, *PBR & Global Illumination*, *Shadows/Materials/Camera*, *Spatial Audio*, *Game QA* |
| 10 | [Data Engineering, Database Internals, DSA & Runtime Systems](10-data-database-dan-runtime-systems.md) | *B-Tree vs LSM-Tree*, *WAL & Buffer Pool*, *MVCC/Bloat*, *Query Planner*, *Connection Pooling*, *OLTP/OLAP & Parquet*, *Star Schema & SCD2*, *CDC*, *Watermark/Lakehouse*, *Data Contract/WAP*, *Monotonic Stack/Knapsack/Sweep Line/Kadane*, *Cache Line/False Sharing*, *epoll/Backpressure*, *Fake vs Mock & Clock Injection* |

---

## Use Cases & Playbook Pemanfaatan

Untuk melihat contoh nyata penggunaan istilah di atas saat mengarahkan coding agent, melakukan *code/design review*, atau berdiskusi arsitektur (dan untuk menambah skenario baru secara terstruktur), buka folder **[Use Cases & Playbook](use-cases/README.md)**:

- [01. UI & Product Prompting](use-cases/01-ui-dan-product-prompting.md)
- [02. Backend & Arsitektur](use-cases/02-backend-dan-arsitektur.md)
- [03. AI & RAG Debugging](use-cases/03-ai-dan-rag-debugging.md)
- [04. Game Feel & Interaksi Real-Time](use-cases/04-game-feel-dan-interaksi.md)

---

## Panduan Menambah Istilah Baru

Glosarium ini dirancang untuk terus berkembang. Saat menemukan istilah baru di kantor, artikel, atau video, tambahkan ke file bidang yang sesuai (atau buat file `10-nama-bidang.md` jika bidangnya baru) dengan format berikut:

```markdown
## Nama Istilah

- **Inti Konsep:** Definisi singkat dalam 1–2 kalimat yang mudah dicerna.
- **Konteks di Dunia Kerja:** Kalimat atau situasi nyata saat istilah ini dipakai (mis. saat *PR review* atau diskusi arsitektur).
- **Contoh Nyata:** Ilustrasi konkret pada fitur atau kode sehari-hari.
- **Bedanya dengan Istilah Mirip:** *(Opsional)* Penjelasan pembeda jika istilah ini sering tertukar dengan istilah lain.
```
