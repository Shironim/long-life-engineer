# Use Cases & Playbook Pemanfaatan Istilah

Kumpulan skenario nyata cara menggunakan istilah teknis dari glosarium untuk **mengarahkan coding agent**, **melakukan code/design review**, dan **berdiskusi arsitektur** dengan presisi tinggi.

## Peta Skenario

| Urutan | Bidang | Fokus Skenario |
| :--- | :--- | :--- |
| 01 | [UI/UX Design & Product Prompting](01-ui-dan-product-prompting.md) | Checkout UI/UX, tabel keuangan, dark mode & a11y, onboarding (FTUE), form & Poka-Yoke, IA & navigasi, tipografi/hierarki, mobile thumb zone, UX aksi berisiko & latensi |
| 02 | [Backend & Arsitektur](02-backend-dan-arsitektur.md) | Webhook & pembayaran idempotent, refactor menuju Clean/Modular Monolith, N+1 & Cache Stampede |
| 03 | [AI & RAG Debugging](03-ai-dan-rag-debugging.md) | Mengatasi halusinasi & context rot, mengamankan agent dari Lethal Trifecta, membangun Evals |
| 04 | [Game Feel & Interaksi Real-Time](04-game-feel-dan-interaksi.md) | Kontrol responsif & game feel, menyembunyikan lag di multiplayer netcode |
| 05 | [Static Gates, Hygiene & Security Audit](05-static-gates-dan-security-audit.md) | Legacy retrofit/baseline quarantine, review blocker PR, Boundary DAG & OpenAPI drift, audit SAST/SCA/supply-chain/IDOR |
| 06 | [Testing, Verification & Anti-Ilusi AI](06-testing-dan-verification-playbook.md) | Contract-first oracle & BVA, mutation testing vs test theater, reward hacking & test-modification gate, characterization/PBT, concurrency & saga |
| 07 | [Database, Data Pipeline & Operasional Produksi](07-database-data-dan-observability.md) | Zero-downtime migration & DDL lock lint, MVCC/bloat/PgBouncer, CDC/Lakehouse/WAP, liveness vs readiness, SLO & blameless postmortem |
| 08 | [Frontend Engineering](08-frontend-engineering-playbook.md) | SSR/CSR/SSG & hydration, Core Web Vitals (LCP/INP/CLS), debounce/throttle & `AbortController`, SWR/prefetch/optimistic UI, container queries & component variants |

---

## Template Menambah Use Case Baru

Saat menemukan situasi nyata baru di pekerjaan atau eksperimen, tambahkan ke file bidang yang sesuai dengan format berikut:

```markdown
## Judul Skenario

- **Situasi:** Masalah atau kebutuhan nyata yang sedang dihadapi.
- **Tanpa Istilah (Kabur):** Contoh kalimat umum yang sering menghasilkan output generik.
- **Dengan Istilah Presisi:** Kalimat/prompt terarah yang langsung mengunci standar desain.
- **Istilah Kunci yang Dipakai:** Daftar istilah yang dipakai beserta rujukannya.
```
