---
type: Learning Lesson
title: "06 — ADR, RFC, Technical Debt & Refactoring"
description: Mempelajari dokumentasi keputusan lewat Architecture Decision Records (ADR), budaya RFC, Technical Debt Quadrant, otomatisasi kualitas lewat Architectural Fitness Functions, serta strategi safe incremental refactoring.
tags:
  - software-architecture
status: active
generated:
  by: process:swarm-expansion
  at: 2026-12-29T12:45:00+07:00
---

# 06 — ADR, RFC, Technical Debt & Refactoring

Arsitektur perangkat lunak tidak pernah "selesai" pada hari peluncuran pertama. Tanpa tata kelola yang ringan dan terukur, sistem terbaik sekalipun akan mengalami **architectural drift** (kode perlahan menyimpang dari desain awal) dan **architectural erosion** (batas modul dilanggar demi mengejar tenggat waktu). Pelajaran ini membahas perangkat praktis agar arsitektur tetap sehat dan dapat berevolusi selama bertahun-tahun.

---

## 1. Budaya Keputusan: RFC vs ADR

Banyak tim mencampuradukkan **RFC (Request for Comments)** dan **ADR (Architecture Decision Record)**, padahal keduanya melayani fase berbeda dalam siklus keputusan:

```mermaid
flowchart LR
    PROB["Masalah / Kebutuhan\nArsitektur Muncul"]
    RFC["1. RFC (Request for Comments)\nEksplorasi opsi, trade-off,\ndiskusi terbuka lintas tim"]
    DEC{"Konsensus /\nKeputusan"}
    ADR["2. ADR (Decision Record)\nRingkasan final yang immutable\ndisimpan di repo (docs/adr/)"]
    FIT["3. Fitness Function\nTes otomatis di CI yang\nmenjaga keputusan tetap patuh"]

    PROB --> RFC --> DEC
    DEC -->|"Disetujui"| ADR --> FIT
    DEC -->|"Ditolak / Ditunda"| ADR
```

| Dimensi | RFC (Design Doc) | ADR (Architecture Decision Record) |
| :--- | :--- | :--- |
| **Tujuan Utama** | Mengumpulkan masukan & mendebatkan opsi **sebelum** kode ditulis | Mencatat **mengapa** sebuah keputusan diambil sebagai memori jangka panjang |
| **Panjang & Format** | Detail (konteks, beberapa alternatif, estimasi risiko, rencana migrasi) | Singkat (1–2 halaman): *Context → Decision → Consequences* |
| **Sifat Dokumen** | Hidup selama fase diskusi | **Immutable** setelah berstatus `Accepted` (jika berubah, buat ADR baru yang menandai ADR lama sebagai `Superseded by ADR-012`) |
| **Lokasi Penyimpanan** | Docs kolaboratif / PR Markdown | Langsung di dalam Git repo (`docs/adr/0001-*.md`) agar terikat dengan riwayat kode |

### Template Ringkas ADR
```markdown
# ADR-007: Menggunakan Transactional Outbox untuk Publikasi Order Events
- Status: Accepted (2026-12-29)
- Context: Publikasi langsung ke Kafka setelah commit PostgreSQL menyebabkan 0.2% event hilang saat pod restart.
- Decision: Menulis event ke tabel `outbox_events` dalam transaksi lokal yang sama, lalu relay via Debezium CDC.
- Consequences:
  - (+) Menghilangkan dual-write inconsistency secara deterministik.
  - (-) Menambah overhead operasional konektor Debezium dan membutuhkan tabel idempotensi di consumer.
```

---

## 2. Technical Debt Quadrant (Martin Fowler)

Tidak semua utang teknis itu buruk. Utang teknis adalah **instrumen finansial**: meminjam kecepatan hari ini dengan komitmen membayar bunga di masa depan. Kuncinya adalah membedakan kuadran mana yang sedang diambil tim:

| | **Deliberate (Sengaja)** | **Inadvertent (Tidak Sengaja)** |
| :--- | :--- | :--- |
| **Reckless (Ceroboh)** | *"Kita tidak punya waktu untuk desain/testing, langsung ship saja!"* (Berbahaya, memicu krisis) | *"Apa itu Dependency Inversion / Bounded Context?"* (Kurang kompetensi/mentoring) |
| **Prudent (Bijaksana)** | *"Kita ship versi monolitik sederhana dulu untuk mengejar peluncuran Q1, dan sudah menjadwalkan refactoring bulan depan."* (Strategis & sehat) | *"Setelah 6 bulan berjalan di produksi, baru kita sadar batas domain seharusnya dipisah seperti ini."* (Pembelajaran alami) |

> **Prinsip Pengelolaan:** Utang di kuadran **Prudent & Deliberate** harus dicatat eksplisit (beserta *trigger* pelunasannya, mis. *"Refactor ketika trafik mencapai 500 RPS atau sebelum fitur multi-currency masuk"*), bukan dilupakan di backlog selamanya.

---

## 3. Architectural Fitness Functions

Aturan arsitektur yang hanya ditulis di Confluence atau Wiki **pasti akan dilanggar** dalam 6 bulan. **Architectural Fitness Function** (Ford, Parsons & Kua — *Building Evolutionary Architectures*) mengubah aturan arsitektur menjadi **pengujian otomatis di pipeline CI/CD**:

- **Structural Fitness Function:** Memastikan modul `orders` tidak mengimpor `billing/internal/*`, atau lapisan `domain/` tidak mengimpor `express`/`prisma` (pakai `dependency-cruiser`, `ArchUnit`, `go-arch-lint`).
- **Operational Fitness Function:** Memastikan latensi p99 endpoint kritis `< 200ms`, ukuran *bundle* frontend `< 250 KB`, atau tidak ada *circular dependency*.
- **Security/Compliance Fitness Function:** Memastikan setiap endpoint publik memiliki *rate limiter* dan *schema validation*.

### Contoh Implementasi: Structural Fitness Function (TypeScript / Vitest)

Berikut contoh tes otomatis ringan yang langsung menggagalkan CI jika ada engineer yang melanggar *Dependency Rule* di lapisan Domain:

```ts
import fs from "node:fs";
import path from "node:path";

const FORBIDDEN_DOMAIN_IMPORTS = ["express", "fastify", "@prisma/client", "axios", "ioredis"];

function collectTsFiles(dir: string): string[] {
  const results: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...collectTsFiles(fullPath));
    } else if (entry.isFile() && entry.name.endsWith(".ts")) {
      results.push(fullPath);
    }
  }
  return results;
}

export function assertDomainPurity(domainDir: string): void {
  const violations: string[] = [];

  for (const file of collectTsFiles(domainDir)) {
    const content = fs.readFileSync(file, "utf8");
    for (const forbidden of FORBIDDEN_DOMAIN_IMPORTS) {
      const pattern = new RegExp(`from\\s+["']${forbidden}(?:["'/])`);
      if (pattern.test(content)) {
        violations.push(`${file} mengimpor dependency infrastruktur terlarang: "${forbidden}"`);
      }
    }
  }

  if (violations.length > 0) {
    throw new Error(`Architectural Fitness Function FAILED:\n- ${violations.join("\n- ")}`);
  }
}
```

---

## 4. Safe Incremental Refactoring

Refactoring besar yang mematikan pengembangan fitur selama 2 bulan (*"Feature Freeze"*) hampir selalu ditolak bisnis atau gagal di tengah jalan. Gunakan teknik inkremental yang aman di produksi:

1. **Characterization Tests (Golden Master):** Sebelum menyentuh kode *legacy* yang tidak punya tes, tulis tes yang merekam perilaku input/output aktual saat ini sebagai jaring pengaman (*safety net*).
2. **Branch by Abstraction:**
   - Buat *interface* abstraksi di depan implementasi lama.
   - Alihkan semua pemanggil ke *interface* tersebut (kode tetap bisa di-deploy kapan saja).
   - Bangun implementasi baru di balik *interface* yang sama.
   - Pindahkan trafik secara bertahap menggunakan **Feature Flag** dan **Shadow Verification** (jalankan implementasi lama & baru secara paralel, bandingkan hasilnya di log tanpa berdampak ke user).
   - Setelah 100% akurat, hapus implementasi lama dan abstraksi sementara jika tidak lagi diperlukan.
3. **Boy Scout Rule yang Terkendali:** Tinggalkan kode sedikit lebih bersih saat mengerjakan fitur di area tersebut, tetapi **pisahkan PR refactoring dari PR fitur bisnis** agar *code review* tetap tajam dan *rollback* tetap aman.

---

## 5. Failure Modes & Anti-Patterns

1. **Architecture Astronauts (Ivory Tower Architects):** Arsitek yang hanya menggambar diagram di slide dan menulis RFC panjang tanpa pernah menyentuh kode produksi atau merasakan sakitnya *on-call*. Keputusan arsitektur harus melibatkan engineer yang membangun dan mengoperasikannya.
2. **ADR Graveyard:** Tim membuat 40 ADR tetapi tidak pernah memperbarui status `Superseded` atau menegakkannya lewat *Fitness Function*, sehingga engineer baru kebingungan mana aturan yang masih berlaku.
3. **Big-Bang Refactoring di Branch Panjang:** Membuat *feature branch* refactoring selama 6 minggu terpisah dari `main`. Saat hendak di-merge, terjadi ratusan *merge conflict* dan regresi halus yang sulit dilacak.
4. **Refactoring Tanpa Bukti Metrik Bisnis/Teknis:** Melakukan refactoring hanya karena "kodenya terasa kurang rapi", bukan karena area tersebut benar-benar *hotspot* (sering diubah, sumber utama insiden, atau menghambat pengiriman fitur baru).

---

## 6. Decision Checklist

- [ ] Untuk keputusan arsitektur yang mahal dibalik, apakah kita sudah menulis **RFC** untuk diskusi dan **ADR** final di dalam repositori Git?
- [ ] Apakah setiap utang teknis yang diambil secara sadar (*Prudent & Deliberate*) sudah memiliki dokumentasi alasan dan **pemicu pelunasan** yang jelas?
- [ ] Apakah aturan batas modul dan *Dependency Rule* sudah ditegakkan lewat **Architectural Fitness Function** otomatis di CI?
- [ ] Sebelum melakukan refactoring pada kode *legacy*, apakah kita sudah memiliki **Characterization Tests** dan strategi **Branch by Abstraction** agar setiap perubahan kecil aman di-merge ke `main`?
- [ ] Apakah prioritas refactoring difokuskan pada **code hotspots** (file yang paling sering berubah dan paling sering memicu bug), bukan kode stabil yang jarang disentuh?

---

**Navigasi:** [← 05 — API Evolution, Versioning & Backward Compatibility](05-api-evolution-versioning-dan-backward-compatibility.md) | [Kembali ke Indeks Track](README.md)
