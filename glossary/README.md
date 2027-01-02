---
type: Glossary Domain
title: Glosarium Istilah Software Engineering & Produk
description: Kumpulan istilah teknis yang sering muncul di code review, diskusi arsitektur, standup, dokumen RFC, verification gate, hingga kolaborasi dengan tim UI/UX, AI, Data, dan Produk. Setiap file dibatasi ketat pada satu domai
tags:
  - glossary
status: active
generated:
  by: process:okf-bootstrap
  at: 2026-12-23T23:53:00+07:00
---

# Glosarium Istilah Software Engineering & Produk

Kumpulan istilah teknis yang sering muncul di *code review*, diskusi arsitektur, *standup*, dokumen RFC, *verification gate*, hingga kolaborasi dengan tim UI/UX, AI, Data, dan Produk. Setiap file dibatasi ketat pada **satu domain** agar istilah antar-bidang tidak saling bercampur atau terduplikasi.

> **Cara membaca glosarium ini:** Setiap istilah disusun ringkas dengan empat bagian (bila relevan): **Inti Konsep** (definisi satu napas), **Konteks di Dunia Kerja** (kapan istilah ini diucapkan), **Contoh Nyata**, dan **Bedanya dengan Istilah Mirip** (bila sering tertukar). Di bagian atas tiap file terdapat catatan **Batas Domain** beserta tautan silang ke domain tetangga.

## Peta Domain

| Urutan | Domain | Batas & Topik Utama |
| :--- | :--- | :--- |
| 01 | [Arsitektur & Desain Kode](01-arsitektur-dan-desain-kode.md) | *SoC*, *SOLID (SRP/OCP/LSP/ISP/DIP)*, *Encapsulation*, *Law of Demeter*, *Tell Don't Ask*, *Business Rules vs Application Logic*, *Modular Monolith*, *Layered/Clean/Hexagonal*, *Inward Boundaries*, *Boundary DAG & Fitness Functions*, *Circular Dependency*, *Consumer-Defined Interface*, *DDD*, *Explicit State Machine*, *Coupling/Cohesion (Physical/Semantic)*, *Service/Decorator Pattern*, *Pure Data Container*, *DI*, *DRY/KISS/YAGNI*, *ACL*, *Anti-Corruption Invariant*, *Event Sourcing*, *Parse Don't Validate*, *DbC / TigerStyle* |
| 02 | [Static Analysis, Hygiene & Compiler Checks](02-static-analysis-dan-code-quality.md) | *Formatter*, *Linter*, *Strict Typechecking*, *Dead Code*, *Cyclomatic Complexity*, *LCOM4 & Graph Analysis*, *CBO*, *Exhaustiveness*, *Type Escape*, *Resource Leak*, *Context Propagation*, *Shadowing*, *Blind vs Unused Suppression*, *Boolean Trap*, *Naive Datetime*, *Baseline Quarantine*, *Static Ceiling*, *Promotion Hierarchy* + peta tool |
| 03 | [Backend & API Design](03-backend-dan-api-design.md) | *Stateless/Stateful*, *Control vs Data Plane*, *REST/GraphQL/gRPC*, *Webhook/Polling/WS/SSE*, *Webhook Replay & Signature*, *RFC 9457*, *Idempotency-Key*, *Tenant Isolation*, *Offset vs Cursor Pagination*, *Rate Limiting/Throttling*, *Caching App-Level*, *Breaking Change*, *CDC / Pact*, *Schema Evolution*, *OpenAPI Lint & Codegen Drift* |
| 04 | [Database Engineering & Internals](04-database-engineering-dan-internals.md) | *B-Tree vs LSM-Tree*, *WAL & Buffer Pool*, *ACID vs Eventual*, *Atomic Transaction, Rollback & Lock Ordering*, *MVCC/Bloat/Vacuum*, *Isolation Levels & Lost Updates*, *Locking*, *Query Planner, Join, & Seq vs Index Scan (`EXPLAIN ANALYZE`)*, *N+1 & Batching*, *ORM/Raw SQL*, *Normalization*, *Connection Pooling*, *Expand-Contract*, *DDL Lock Linting*, *PITR*, *Orphan Record* |
| 05 | [Data Engineering & Analytics](05-data-engineering-dan-analytics.md) | *OLTP vs OLAP & Parquet*, *Star Schema & SCD Type 2*, *ETL vs ELT & Idempotent Backfill*, *CDC*, *Watermark/Windowing/Late Data*, *Data Lakehouse & Time Travel*, *Data Contract & WAP* |
| 06 | [Distributed Systems & System Design](06-distributed-systems-dan-system-design.md) | *Service Discovery*, *L4/L7 LB*, *Affinity & Consistent Hashing*, *Object/Block/File Storage*, *Replication & Sharding*, *Hot Partition*, *Delivery Guarantees*, *DLQ & Outbox*, *2PC & Saga*, *CAP/Consensus/Clock Skew*, *Causal Consistency*, *Linearizability vs Serializability*, *Partial Failure/Split Brain/Gossip*, *Circuit Breaker/Retry/Bulkheads*, *RPO/RTO* |
| 07 | [Security & Supply Chain](07-security-dan-supply-chain.md) | *AuthN vs AuthZ*, *IDOR*, *Deny-by-Default & Trust Boundary*, *Risk-Tiered Baseline*, *Business-Logic Abuse*, *Parameterized Query & Output Encoding*, *SSRF*, *Vulnerability Triage (`confirmed` / `needs_validation` / Coverage Ledger)*, *Least Privilege*, *SSL/TLS/JWT/OAuth*, *Secrets Management & Scanning*, *SAST*, *SCA*, *IaC Scan*, *Frozen Lockfile*, *Checksum*, *CNSA 2.0*, *UI Security* |
| 08 | [DevOps, Cloud, CI/CD & Observability](08-devops-cloud-dan-observability.md) | *CI/CD*, *CI Parity*, *Offline-Deterministic Check*, *Container/Orchestration*, *Least-Privilege & Pinned Digest*, *Ingress Segmentation & Read-Only Live Triage*, *Off-Host Build & ZDD (`docker rollout`)*, *Reverse Proxy/API Gateway*, *IaC*, *Blue-Green/Canary*, *Shadow Traffic / Replay*, *Feature Flag*, *Graceful Shutdown/Degradation*, *Liveness/Readiness*, *Cold Start*, *SPOF/Blast Radius*, *Chaos Engineering*, *Single Telemetry Facade*, *W3C `traceparent` & OTel*, *State-Transition Lineage*, *RED/USE & Low-Cardinality*, *Zero-Trust PII Redaction & Alerting*, *SLA/SLO/SLI*, *Blameless Postmortem & RCA* |
| 09 | [OS, Concurrency & Runtime Systems](09-os-concurrency-dan-runtime-systems.md) | *I/O vs Compute Bound*, *Multithreading & Immutability*, *Race Condition*, *Goroutine Lifecycle & `-race`*, *Go Memory/Type Gotchas*, *Liveness/Deadlock/Livelock/Starvation*, *Cache Line/False Sharing/Page Fault*, *Non-Blocking I/O (`epoll`/`kqueue`) & Bounded Backpressure* |
| 10 | [Testing & Verification Engineering](10-testing-dan-verification-engineering.md) | *Unit/Integration/E2E/Regression*, *Production-Parity & Red-Then-Green*, *Real Boundary vs Over-Mocking*, *Test Doubles*, *Clock Injection*, *Equivalence/BVA/Corner*, *Blast-Radius Tiering*, *Invariant & Vacuously True*, *Dual-Tenant IDOR*, *State-Machine Matrix*, *Concurrency Harness*, *Test Oracle & External Oracle*, *Zero Partial Writes & Backward Dataflow*, *Dual-Boundary*, *Characterization/Differential/Snapshot/Round-Trip*, *Metamorphic*, *Stateful PBT*, *DST*, *Fuzzing/Mutation*, *Open-Arrival Rate & Load/Spike/Soak*, *Diff Coverage*, *Flake Quarantine & Fixture Flake*, *Short-Circuit Funnel (White-Box)*, *Circular Verification & 3-Pass*, *Holdout Scenarios*, *Test Theater*, *Reward Hacking*, *Test-Modification Gate*, *JUnit XML Reconciliation*, *Evidence Scorecard & Mental Model Summary* |
| 11 | [Frontend Engineering](11-frontend-engineering.md) | *SSR/CSR/SSG & Hydration*, *State Ownership*, *Non-Happy Route States & Runtime Payload Narrowing*, *Core Web Vitals (LCP/INP/CLS)*, *Optimistic vs Pessimistic UI*, *SWR & Prefetch*, *Debounce vs Throttle*, *Frontend Race Condition (`AbortController`)*, *Vue 3 Reactivity & Lifecycle (`toRefs`/Pinia)*, *`shadcn-vue` (`components.json`/Preset/Headless)*, *Soft Wrap / Line Wrapping (`pre-wrap`)*, *Responsive vs Adaptive*, *Container Queries*, *Component Variants*, *Viewport Units (`svh/lvh/dvh`)*, *Sticky Hover*, *Overscroll/Scroll Snap/Scrollbar Gutter*, *Subgrid & `object-fit`*, *FOUT/FOIT & FOUC Dark Mode*, *LQIP/BlurHash*, *CSS & Runtime Anti-Patterns* |
| 12 | [UI/UX Design, Visual Craft & Hukum UX](12-ui-ux-design-dan-hukum-ux.md) | *Design System & Token*, *Wireframe/Mockup/Prototype*, *User Flow & IA*, *Affordance/Signifier*, *Grid/8pt/Optical & Two-Edge Alignment*, *Proximity Rhythm (`2×`)*, *Dissolving Nested Cards*, *Bento/Masonry/Floating Nav*, *Full-Bleed vs Contained*, *Typography (Eyebrow/Subhead/Balanced Text/Line Clamp)*, *OKLCH & `90/8/2` / Tonal Tint*, *Elevation/Concentric Radii/Dot Grid/Edge Fade*, *Overlays & Components (Breadcrumbs/Chip vs Badge/Kebab Menu/Split Button)*, *Complete State Coverage & Inline Lead Capture*, *Hukum UX & Dark Patterns*, *Microcopy & Terminology Consistency*, *UX Research*, *Design Handoff/QA*, *UI/UX Anti-Patterns* |
| 13 | [AI & Agent Engineering](13-ai-dan-agent-engineering.md) | *Prompting & Probabilistic Output*, *Context Engineering* (*Context Rot*, *Prompt Caching*, *Mental Model Loss*), *RAG* (*Hybrid Search*, *Reranking*, *HyDE*), *Agents* (*MCP*, *ReAct*, *Subagents*, *Harness / Compound Loop*), *Evals*, *First-Principles (`Fact vs Assumption`/`Falsifiable Test`)*, *Deep Research (`Sub-Question`/`Primary Source`)*, *AI Security* (*Lethal Trifecta*), *Cost/Latency*, *Training*, *Responsible AI* |
| 14 | [Kolaborasi, Git & Produk](14-kolaborasi-git-dan-produk.md) | *LGTM/Nit/Blocker*, *Merge/Squash/Rebase*, *Git Hooks*, *Risk-Based Merge Gates / `CODEOWNERS`*, *Conventional Commits*, *Atomic Commit & Build-Safe Staging*, *RFC/ADR/Runbook*, *MVP/PoC/Spike*, *Scope Cutting, UX Friction, North Star & Guardrail Metrics*, *Scope Creep & Trade-off* |
| 15 | [Algoritma & Struktur Data (DSA)](15-algoritma-dan-struktur-data.md) | *Monotonic Stack/Queue*, *Knapsack (0/1 & Unbounded)*, *Sweep Line*, *Kadane's Algorithm*, *Big-O, Empirical Benchmark, & Lower Bound `Ω(·)`* |
| 16 | [Formal Methods, Compilers & PLT (Radar Teori)](16-formal-methods-compilers-dan-plt.md) | *FLP Impossibility*, *Quorum Intersection*, *Hazard Pointers*, *DPOR*, *Automata & CEGAR*, *Bounded Model Checkers / SMT / LLM-Assisted Proofs*, *Compiler IR*, *Algebraic Effects*, *Abstract Interpretation* |
| 17 | [Game Dev, Multiplayer Netcode & Real-Time Graphics](17-game-dev-dan-grafis.md) | *Game Feel* (*Coyote Time*, *Hitstop*, *Juice*), *Core/Meta Loop*, *Netcode* (*Prediction*, *Rollback*), *Frame Budget*, *PBR & Global Illumination*, *Shadows/Materials/Camera*, *Spatial Audio*, *Game QA* |
| 18 | [Art Direction, Komposisi & Design Taste](18-art-direction-dan-design-taste.md) | *Macrostructure*, *Split Layout, Alternating Split (Zigzag) & Before/After Panel*, *Asymmetrical Balance*, *Rule of Thirds/Golden Ratio*, *Figure–Ground*, *Baseline Grid*, *Macro/Micro Whitespace*, *Color Harmony/Value vs Hue*, *Display vs Text Font*, *Two-Tone Headline*, *Text Rag/Rivers/Ligatures*, *UI Design Styles (Flat 2.0, Glassmorphism, Neumorphism, Neo-Brutalism, Swiss)*, *Restraint*, *Scale Drama*, *Rhythm/Pacing*, *Visual Proof*, *Ornament vs Craft*, *Generic Template Look*, *Tactile Polish* |
| 19 | [Agentic SEO & Web Discoverability](19-agentic-seo-dan-discoverability.md) | *SEO/AEO/GEO*, *Agentic Discoverability*, *`llms.txt` & Markdown Mirrors*, *`Accept: text/markdown` Content Negotiation*, *Crawler Governance (Search vs Training Bot)*, *Schema.org `@graph` & JSON-LD*, *Canonical, Sitemap & `dist/` Verification* |
| 20 | [Mobile Design, Touch Ergonomics & Pola Native](20-mobile-design-dan-ergonomics.md) | *Thumb Zone & Safe Areas (Notch/Dynamic Island/Home Indicator)*, *Hit Target vs Hit Slop*, *Bottom Nav / Rail / FAB*, *Native Bottom Sheet & Snap Points vs Modal*, *Pull-to-Refresh & Swipe Gestures*, *Edge-Swipe Back*, *Virtual Keyboard Avoidance*, *Shrinking Header*, *Permission Priming*, *iOS vs Android Conventions*, *Mobile Anti-Patterns* |
| 21 | [Accessibility (a11y) & WCAG](21-accessibility-dan-wcag.md) | *WCAG A/AA/AAA*, *Semantic HTML/ARIA*, *Contrast Ratio (`4.5:1` / `3:1`)*, *`:focus-visible` & Focus Trap*, *Live Regions (`aria-live`)*, *Roving Tabindex*, *`inert`*, *Forced Colors Mode*, *Photosensitivity Limit*, *Keyboard/Gesture/Screen-Reader Anti-Patterns* |
| 22 | [Motion, Animation Patterns & Interaction Physics](22-motion-dan-interaction-physics.md) | *Easing Curves & Spring Physics*, *Duration Scale & Choreography*, *Shared Element & Interruptible Transition*, *Frequency-Gated Motion*, *Perceived Latency*, *Micro- vs Macro-Animation*, *FLIP / View Transitions / Scroll-Driven & Scroll Reveal / Marquee / Parallax / Crossfade*, *Compositor-Only vs Layout Thrashing* |
| 23 | [Inference Engineering & GPU Serving](23-inference-engineering.md) | *Arithmetic Intensity & Ridge Point*, *HBM vs SRAM*, *MFU/MBU*, *KV-Cache (GQA/MLA)*, *PagedAttention & RadixAttention*, *Continuous Batching, Chunked Prefill & PD Disaggregation*, *TTFT/TPOT/Goodput*, *PTQ/QAT/FP8/AWQ*, *Speculative Decoding*, *FlashAttention & CUDA Graphs*, *Tensor/Pipeline/Expert Parallelism* |

---

## Use Cases & Playbook Pemanfaatan

Untuk melihat contoh nyata penggunaan istilah di atas saat mengarahkan coding agent, melakukan *code/design review*, atau berdiskusi arsitektur (dan untuk menambah skenario baru secara terstruktur), buka folder **[Use Cases & Playbook](use-cases/README.md)**:

- [01. UI/UX Design & Product Prompting](use-cases/01-ui-dan-product-prompting.md)
- [02. Backend & Arsitektur](use-cases/02-backend-dan-arsitektur.md)
- [03. AI & RAG Debugging](use-cases/03-ai-dan-rag-debugging.md)
- [04. Game Feel & Interaksi Real-Time](use-cases/04-game-feel-dan-interaksi.md)
- [05. Static Gates, Hygiene & Security Audit](use-cases/05-static-gates-dan-security-audit.md)
- [06. Testing, Verification & Anti-Ilusi AI](use-cases/06-testing-dan-verification-playbook.md)
- [07. Database, Data Pipeline & Operasional Produksi](use-cases/07-database-data-dan-observability.md)
- [08. Frontend Engineering](use-cases/08-frontend-engineering-playbook.md)
- [09. Art Direction & Design Taste](use-cases/09-art-direction-dan-design-taste-playbook.md)
- [10. Studi Kasus: Bedah Website Modern](use-cases/10-studi-kasus-bedah-website-modern.md)
- [11. Studi Kasus: Marketplace & SaaS Toko Online](use-cases/11-studi-kasus-marketplace-dan-saas-toko-online.md)
- [12. Studi Kasus: Website Company Profile](use-cases/12-studi-kasus-company-profile.md)

---

## Panduan Menambah Istilah Baru

Glosarium ini dirancang untuk terus berkembang. Sebelum menambah istilah, pastikan domainnya tepat (lihat catatan **Batas Domain** di bagian atas tiap file; buat file bernomor baru `20-nama-domain.md` jika domainnya benar-benar baru) dan gunakan format berikut:

```markdown
## Nama Istilah

- **Inti Konsep:** Definisi singkat dalam 1–2 kalimat yang mudah dicerna.
- **Konteks di Dunia Kerja:** Kalimat atau situasi nyata saat istilah ini dipakai (mis. saat *PR review* atau diskusi arsitektur).
- **Contoh Nyata:** Ilustrasi konkret pada fitur atau kode sehari-hari.
- **Bedanya dengan Istilah Mirip:** *(Opsional)* Penjelasan pembeda jika istilah ini sering tertukar dengan istilah lain.
```
