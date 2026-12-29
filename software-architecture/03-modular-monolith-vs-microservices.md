---
type: Learning Lesson
title: "03 — Modular Monolith vs Microservices"
description: Memahami Conway's Law, Inverse Conway Maneuver, batas tegas Modular Monolith, bahaya anti-pattern Distributed Monolith, serta strategi migrasi bertahap menggunakan Strangler Fig Pattern.
tags:
  - software-architecture
status: active
generated:
  by: process:swarm-expansion
  at: 2026-12-29T12:45:00+07:00
---

# 03 — Modular Monolith vs Microservices

Perdebatan "Monolith vs Microservices" sering salah bingkai karena menyamakan **Monolith** dengan *Big Ball of Mud* (kode berantakan). Faktanya, **modularitas adalah properti desain kode**, sedangkan **Microservices adalah keputusan topologi *deployment***. Jika sebuah tim tidak mampu menjaga batas modul di dalam satu repositori (*Modular Monolith*), memecahnya menjadi 20 layanan terpisah hanya akan menghasilkan **Distributed Monolith**—memiliki semua kerumitan jaringan terdistribusi tanpa manfaat independensi.

---

## 1. Conway's Law & Inverse Conway Maneuver

### A. Conway's Law (Melvin Conway, 1967)
> *"Organisasi yang merancang sistem akan menghasilkan desain yang strukturnya merupakan salinan dari struktur komunikasi organisasi tersebut."*

Jika perusahaan memiliki tim Frontend, tim Backend, dan tim DBA yang terpisah secara silo, arsitektur yang lahir hampir pasti berupa *3-tier monolith* di mana setiap fitur kecil harus melewati tiket lintas 3 tim.

### B. Inverse Conway Maneuver
Alih-alih melawan *Conway's Law*, arsitek yang matang **sengaja merancang struktur tim agar sesuai dengan arsitektur yang diinginkan** (*stream-aligned teams* yang selaras dengan *Bounded Context*):
- Ingin modul *Checkout*, *Inventory*, dan *Fulfillment* berjalan independen? Bentuk tim lintas fungsi (*cross-functional*) yang masing-masing memiliki kepemilikan penuh atas satu *Bounded Context* (dari API hingga database).

---

## 2. Modular Monolith vs Microservices

### A. Apa Itu Modular Monolith?
Satu *deployment unit* tunggal, tetapi di dalamnya dibagi menjadi modul-modul dengan **batas tegas**:
1. **Enkapsulasi API Publik:** Modul A hanya boleh memanggil *Public Facade/Interface* milik Modul B—dilarang mengimpor file internal atau *repository* Modul B (ditegakkan lewat *linter* seperti `dependency-cruiser` atau *Java/Go module visibility*).
2. **Isolasi Data (Logical Schema Separation):** Setiap modul memiliki tabel/skema database sendiri. Dilarang melakukan `SQL JOIN` lintas tabel antar modul; komunikasi data dilakukan lewat *in-process API* atau *in-process event*.

### B. Kapan Microservices Benar-Benar Diperlukan?
Microservices menyelesaikan masalah **skala organisasi dan beban operasional yang ekstrem**, bukan masalah kerapian kode:
- **Independensi Rilis Tim Besar:** Lebih dari ~30–50 engineer terus-menerus bertabrakan di *merge queue* dan siklus rilis tunggal.
- **Profil Skala & Isolasi Kegagalan Berbeda:** Layanan *Video Transcoding* butuh GPU dan *burst scaling* terpisah dari layanan *Auth* yang butuh latensi super rendah.
- **Kebutuhan Polyglot Nyata:** Satu modul mutlak membutuhkan Python/Rust untuk *ML inference*, sementara inti bisnis berjalan di Go/TypeScript.

| Dimensi | Modular Monolith | Microservices |
| :--- | :--- | :--- |
| **Komunikasi Antar Modul** | *In-process function call* (nanodetik, *type-safe*) | Jaringan (HTTP/gRPC/Broker: milidetik, bisa timeout) |
| **Transaksi Data** | ACID lokal sederhana | *Eventual consistency* (Saga / Outbox) |
| **Refactoring Batas Modul** | Murah (cukup pindahkan kode dalam 1 repo) | **Sangat mahal** (migrasi API, skema DB, koordinasi rilis) |
| **Kompleksitas Operasional** | Rendah (1 pipeline CI/CD, 1 artefak) | Tinggi (service discovery, distributed tracing, mesh, observability) |
| **Independensi Scaling & Deploy** | Skala & deploy serentak | Skala & deploy independen per layanan |

---

## 3. Strategi Migrasi: Strangler Fig Pattern

Jangan pernah melakukan **Big-Bang Rewrite** (membangun sistem baru dari nol selama 12 bulan lalu memindahkan semua trafik sekaligus)—tingkat kegagalannya sangat tinggi karena bisnis terus bergerak. Gunakan **Strangler Fig Pattern**: pindahkan kapabilitas satu per satu di balik *Routing Facade / API Gateway* hingga sistem *legacy* mengecil dan dapat dipensiunkan dengan aman.

```mermaid
flowchart LR
    CLIENT["Web / Mobile Client"]
    GW["API Gateway / Strangler Facade\n(Routing per Path / Feature Flag)"]

    subgraph NewWorld["New Extracted Services"]
        CHK["Checkout Service\n(Baru — 100% Trafik)"]
        INV["Inventory Service\n(Canary — 10% Trafik)"]
    end

    subgraph Legacy["Legacy Monolith (Menyusut Bertahap)"]
        LEG_INV["Legacy Inventory (90%)"]
        LEG_USR["Legacy User & Catalog"]
        LEG_DB[("Legacy DB")]
    end

    CDC["CDC / Sync Bridge\n(Sementara selama transisi)"]

    CLIENT --> GW
    GW -->|"/api/checkout/*"| CHK
    GW -->|"/api/inventory/* (10%)"| INV
    GW -->|"/api/inventory/* (90%) & lainnya"| Legacy
    CHK -.->|"Async Events"| CDC
    CDC -.-> LEG_DB
```

---

## 4. Contoh Batas Modul Tegas di Modular Monolith (TypeScript)

Berikut cara menegakkan batas modul di *Modular Monolith* agar kelak jika modul `billing` harus diekstrak menjadi microservice, perubahannya hanya mengganti implementasi *Facade* dari *in-process* ke HTTP/gRPC.

```ts
// =======================================================
// modules/billing/public-api.ts (SATU-SATUNYA pintu masuk)
// =======================================================
export interface InvoiceSummary {
  readonly invoiceId: string;
  readonly status: "UNPAID" | "PAID";
  readonly amountIdr: number;
}

export interface BillingModuleApi {
  issueInvoice(orderId: string, amountIdr: number): Promise<InvoiceSummary>;
}

// =======================================================
// modules/billing/internal/billing-service.ts (PRIVATE)
// Aturan ESLint / dependency-cruiser MELARANG modul lain
// mengimpor path `modules/*/internal/*` secara langsung!
// =======================================================
import { BillingModuleApi, InvoiceSummary } from "../public-api";

export class InternalBillingService implements BillingModuleApi {
  async issueInvoice(orderId: string, amountIdr: number): Promise<InvoiceSummary> {
    // Hanya mengakses tabel skema `billing.*`
    return { invoiceId: `INV-${orderId}`, status: "UNPAID", amountIdr };
  }
}

// =======================================================
// modules/orders/checkout-handler.ts
// Hanya bergantung pada kontrak `BillingModuleApi`
// =======================================================
import type { BillingModuleApi } from "../billing/public-api";

export class CheckoutHandler {
  constructor(private readonly billingApi: BillingModuleApi) {}

  async completeCheckout(orderId: string, totalIdr: number): Promise<string> {
    const invoice = await this.billingApi.issueInvoice(orderId, totalIdr);
    return invoice.invoiceId;
  }
}
```

---

## 5. Failure Modes & Anti-Patterns

1. **Distributed Monolith:** Layanan sudah dipecah menjadi 15 repo dan 15 container, tetapi:
   - Service A, B, dan C harus selalu di-deploy bersamaan (*lock-step deployment*) karena kontraknya rapuh.
   - Satu *request* pengguna memicu rantai panggilan sinkron `A → B → C → D → E` (jika satu lambat, seluruh sistem *cascading timeout*).
   - Beberapa microservice masih berbagi satu database bersama.
2. **Premature Microservices (Resume-Driven Development):** Startup dengan 6 engineer dan produk yang masih mencari *product-market fit* langsung membangun 12 microservice di Kubernetes. 60% waktu tim habis untuk *boilerplate* gRPC, CI/CD, dan debugging jaringan, bukan fitur bisnis.
3. **Nano-Services (Entity-Based Services):** Memecah layanan berdasarkan tabel database (`UserService`, `AddressService`, `PhoneService`) alih-alih *Bounded Context* atau kapabilitas bisnis. Hasilnya adalah lalu lintas jaringan yang sangat cerewet (*chatty network*).
4. **Strangler Fig Tanpa Akhir:** Sistem baru berjalan berdampingan dengan *legacy* selama 4 tahun tanpa rencana mematikan *legacy*, sehingga tim harus memelihara dua sistem dan jembatan sinkronisasi data selamanya.

---

## 6. Decision Checklist

- [ ] Apakah tim kita sudah cukup besar (atau memiliki kebutuhan *scaling*/isolasi yang jelas) sehingga *Modular Monolith* benar-benar menjadi penghambat?
- [ ] Jika masih di Monolith, apakah batas antar modul sudah ditegakkan secara otomatis di CI (mis. lewat *dependency-cruiser*, *ArchUnit*, atau *visibility rules*)?
- [ ] Apakah batas layanan yang diusulkan sudah selaras dengan kepemilikan tim (**Inverse Conway Maneuver**) dan bebas dari *shared database*?
- [ ] Jika mengekstrak layanan dari *legacy*, apakah kita sudah menyiapkan **Strangler Fig** (routing bertahap, *shadow traffic/canary*, dan tanggal pensiun kode lama)?
- [ ] Apakah kita sudah memiliki fondasi observability (*distributed tracing*, *centralized logging*, *metrics*) sebelum memecah sistem ke jaringan terdistribusi?

---

**Navigasi:** [← 02 — Clean, Hexagonal & Layered Architecture](02-clean-hexagonal-dan-layered-architecture.md) | [Indeks Track](README.md) | [Lanjut ke 04 — Event-Driven Architecture, CQRS & Saga →](04-event-driven-architecture-cqrs-dan-saga.md)
