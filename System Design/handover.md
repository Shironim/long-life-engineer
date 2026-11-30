# HANDOVER — System Design Roadmap & Case Study (TinyURL)

**Tanggal:** 2026-08-11 18:34 WIB  
**Status:** Fase 1–3 Selesai ➔ Praktik Fase 4: Studi Kasus TinyURL Shortener (Pertanyaan Diskusi Deep-Dive Aktif)

---

## Ringkasan Sesi Ini (Hasil Kompresi)
- **Materi Fase 2 — Building Blocks (Database Tier & Big-O Notation):**
  - Menyusun dokumen terstruktur di [`panduan-belajar/fase-2-database-tier.md`](file:///home/shironim/Project/System%20Design/panduan-belajar/fase-2-database-tier.md).
  - Menjelaskan kompleksitas algoritma (Big-O) pada aplikasi riil: $O(1)$ (Redis key lookup), $O(\log N)$ (Database B-Tree Indexing / Binary Search), $O(N)$ (Full Table Scan tanpa index), $O(N \log N)$ (Sorting data), dan $O(N^2)$ (Nested Loop / N+1 Query Problem).
  - Mengelaborasi B+ Tree vs LSM-Tree, Mode Replikasi (Async vs Sync vs Semi-Sync), Sharding (Range/Hash/Directory), Database Proxy (PgBouncer Transaction Pooling), dan Object Storage (AWS S3 Presigned URL).

- **Materi Fase 3 — System Design Framework (4-Step Blueprint):**
  - Menyusun dokumen terstruktur di [`panduan-belajar/fase-3-framework.md`](file:///home/shironim/Project/System%20Design/panduan-belajar/fase-3-framework.md).
  - Membahas 4 langkah universal: *1. Requirement Clarification ➔ 2. Back-of-the-Envelope Estimation ➔ 3. High-Level Design (HLD) ➔ 4. Deep Dive & Bottlenecks*.

- **Praktik Fase 4 — Studi Kasus Real-World (TinyURL Shortener):**
  - Menyusun dokumen terstruktur di [`studi-kasus/tinyurl-shortener.md`](file:///home/shironim/Project/System%20Design/studi-kasus/tinyurl-shortener.md).
  - Mengkalkulasi estimasi skala: **4.000 Read RPS**, **40 Write RPS**, **3 TB Storage 5 Tahun** (6 Miliar URLs).
  - Merancang skema Base62 Encoding ($62^7 = 3.5\text{ Triliun Kombinasi}$) & arsitektur Key Generation Service (KGS).
  - Mengajukan 2 pertanyaan diskusi Sokratis mengenai HTTP 301 vs 302 Redirect (Click Analytics) dan penanganan *Race Condition* pada KGS.

---

## Langkah Selanjutnya (Sesi Baru)
1. **Melanjutkan Diskusi Sokratis TinyURL:**
   - Membedah jawaban pengguna untuk 2 isu *Deep Dive* pada [`studi-kasus/tinyurl-shortener.md`](file:///home/shironim/Project/System%20Design/studi-kasus/tinyurl-shortener.md#langkah-4-deep-dive--pertanyaan-interaktif-diskusi) (HTTP 301 vs 302 Redirect Caching & Race Condition KGS Token Bucket/Range Pre-allocation).
2. **Studi Kasus Selanjutnya (Fase 4):**
   - Melanjutkan ke studi kasus tingkat dasar berikutnya: *Design Rate Limiter* (Redis Sliding Window / Leaky Bucket) atau *Design Notification System*.
