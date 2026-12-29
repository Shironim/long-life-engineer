---
type: Learning Lesson
title: "02 — Clean, Hexagonal & Layered Architecture"
description: Membandingkan Layered Architecture, Hexagonal Architecture (Ports & Adapters), dan Clean Architecture, membedah Dependency Rule, serta panduan pragmatis kapan arsitektur berlapis sepadan dan kapan menjadi jebakan over-engineering.
tags:
  - software-architecture
status: active
generated:
  by: process:swarm-expansion
  at: 2026-12-29T12:45:00+07:00
---

# 02 — Clean, Hexagonal & Layered Architecture

Saat aplikasi bertumbuh, masalah terbesar jarang terletak pada algoritma, melainkan pada **arah ketergantungan (*dependency direction*)**. Jika aturan bisnis utama terikat langsung pada ORM, HTTP *framework*, atau SDK vendor pembayaran, maka setiap kali *framework* di-upgrade atau vendor diganti, logika inti ikut pecah dan sulit diuji tanpa menyalakan database sungguhan.

---

## 1. Perbandingan Tiga Gaya Arsitektur

### A. Traditional Layered Architecture (N-Tier)
Kode dibagi secara horizontal: **Presentation (Controller) → Business Logic (Service) → Data Access (Repository/ORM) → Database**.
- **Ciri khas:** Ketergantungan mengalir **dari atas ke bawah**. Lapisan bisnis bergantung langsung pada lapisan database/ORM.
- **Kelebihan:** Sangat familiar, cepat dibangun, minim *boilerplate*.
- **Kelemahan:** Cenderung memicu *Database-Driven Design*. Perubahan skema ORM sering bocor sampai ke *Service* dan *Controller*.

### B. Hexagonal Architecture (Ports & Adapters)
Diperkenalkan oleh Alistair Cockburn. Memisahkan aplikasi menjadi **Inside (Domain + Application Core)** dan **Outside (Dunia Eksternal: HTTP, CLI, DB, Message Broker, Third-Party API)**.
- **Port:** Antarmuka (*interface*) yang didefinisikan oleh *Core*:
  - **Driving / Primary Port:** Bagaimana dunia luar memanggil aplikasi (mis. `TransferMoneyUseCase`).
  - **Driven / Secondary Port:** Apa yang dibutuhkan aplikasi dari dunia luar (mis. `AccountRepository`, `NotificationGateway`).
- **Adapter:** Implementasi konkret di luar *Core* (mis. `ExpressTransferController` sebagai *driving adapter*, `PostgresAccountRepository` sebagai *driven adapter*).

### C. Clean Architecture (Onion / Concentric Rings)
Dipopulerkan oleh Robert C. Martin. Merinci bagian dalam *Hexagonal* menjadi lingkaran konsentris: **Entities (Enterprise Business Rules) → Use Cases (Application Business Rules) → Interface Adapters (Controllers, Presenters, Gateways) → Frameworks & Drivers**.

### D. The Dependency Rule (Aturan Emas)
Baik Hexagonal maupun Clean Architecture bertumpu pada satu hukum yang sama:
> **Ketergantungan kode sumber (*source-code dependency*) hanya boleh mengarah ke dalam (menuju Domain/Core).** Lapisan dalam tidak boleh tahu-menahu tentang nama *framework*, ORM, atau format HTTP di lapisan luar.

```mermaid
flowchart LR
    subgraph Driving["Driving Adapters (Primary)"]
        HTTP["HTTP REST Controller"]
        CLI["CLI / Cron Worker"]
    end

    subgraph Core["Application Core (Zero Framework Imports)"]
        IN["Inbound Port\n(UseCase Interface)"]
        UC["Use Case / Service"]
        DOM["Domain Entities & Rules"]
        OUT["Outbound Port\n(Repository / Gateway Interface)"]
    end

    subgraph Driven["Driven Adapters (Secondary)"]
        PG["PostgreSQL Adapter"]
        MID["Midtrans / Stripe Adapter"]
    end

    HTTP --> IN
    CLI --> IN
    IN --> UC
    UC --> DOM
    UC --> OUT
    PG -. "implements" .-> OUT
    MID -. "implements" .-> OUT
```

| Dimensi | Layered Architecture | Hexagonal (Ports & Adapters) | Clean Architecture |
| :--- | :--- | :--- | :--- |
| **Arah Dependency** | Atas ke bawah (ke arah DB) | Dari luar ke dalam (*Dependency Inversion*) | Dari luar ke dalam (konsentris ketat) |
| **Testability Core Logic** | Sulit tanpa *mock* ORM atau DB asli | **Sangat tinggi** (cukup *in-memory fake* untuk Port) | **Sangat tinggi** |
| **Jumlah Abstraksi & File** | Rendah | Sedang | Tinggi (DTO, Presenter, Interactor, Mapper) |
| **Cocok Untuk** | CRUD, *prototype*, *back-office* internal | Layanan bisnis dengan banyak integrasi eksternal | Domain kompleks berumur panjang (>3–5 tahun) |
| **Risiko Utama** | *Coupling* kuat ke ORM/DB | *Indirection* berlebih jika semua hal dijadikan Port | *Over-engineering* & *boilerplate explosion* |

---

## 2. Contoh Implementasi: Hexagonal Architecture (TypeScript)

Perhatikan bagaimana `ProcessPayoutUseCase` **tidak mengimpor** `express`, `prisma`, atau SDK bank mana pun. Ia hanya bergantung pada *Port* yang dimilikinya sendiri.

```ts
// ==========================================
// 1. DOMAIN & PORTS (Application Core)
// ==========================================
export interface PayoutRequest {
  readonly merchantId: string;
  readonly amountIdr: number;
  readonly idempotencyKey: string;
}

export interface PayoutReceipt {
  readonly referenceId: string;
  readonly status: "SETTLED" | "QUEUED";
}

// Driven Port (Secondary): Kontrak yang dibutuhkan Core
export interface MerchantLedgerPort {
  getAvailableBalance(merchantId: string): Promise<number>;
  debitBalance(merchantId: string, amountIdr: number, refId: string): Promise<void>;
}

export interface BankDisbursementPort {
  disburse(merchantId: string, amountIdr: number, idempotencyKey: string): Promise<PayoutReceipt>;
}

// Driving Port (Primary) + Implementasi Use Case
export class ProcessPayoutUseCase {
  constructor(
    private readonly ledger: MerchantLedgerPort,
    private readonly bank: BankDisbursementPort
  ) {}

  async execute(req: PayoutRequest): Promise<PayoutReceipt> {
    if (req.amountIdr < 10_000) {
      throw new Error("Minimum payout is Rp 10.000");
    }

    const balance = await this.ledger.getAvailableBalance(req.merchantId);
    if (balance < req.amountIdr) {
      throw new Error("Insufficient merchant balance");
    }

    const receipt = await this.bank.disburse(
      req.merchantId,
      req.amountIdr,
      req.idempotencyKey
    );

    await this.ledger.debitBalance(req.merchantId, req.amountIdr, receipt.referenceId);
    return receipt;
  }
}

// ==========================================
// 2. DRIVEN ADAPTERS (Infrastructure)
// ==========================================
export class InMemoryLedgerAdapter implements MerchantLedgerPort {
  private balances = new Map<string, number>([["m-01", 500_000]]);

  async getAvailableBalance(merchantId: string): Promise<number> {
    return this.balances.get(merchantId) ?? 0;
  }

  async debitBalance(merchantId: string, amountIdr: number): Promise<void> {
    const current = await this.getAvailableBalance(merchantId);
    this.balances.set(merchantId, current - amountIdr);
  }
}

// ==========================================
// 3. COMPOSITION ROOT (Dependency Wiring)
// ==========================================
// Di produksi, InMemoryLedgerAdapter diganti PostgresLedgerAdapter
// tanpa mengubah satu baris pun di dalam ProcessPayoutUseCase.
```

---

## 3. Kapan Sepadan vs Jebakan *Over-Engineering*

Arsitektur bukan tujuan akhir—ia adalah **alat manajemen risiko**.

### Kapan Hexagonal / Clean Architecture Benar-Benar Sepadan:
- **Logika bisnis kompleks dan sering berubah:** Mesin *pricing*, *underwriting* pinjaman, *ledger* keuangan, atau aturan pajak.
- **Banyak integrasi eksternal yang tidak stabil:** Harus mendukung 3 *payment gateway* berbeda atau bermigrasi dari *vendor* lama ke baru.
- **Butuh *fast feedback loop* saat testing:** Pengujian aturan bisnis harus berjalan dalam milidetik tanpa *Docker Compose* atau *staging DB*.

### Kapan Itu Menjadi Jebakan *Over-Engineering*:
- **Aplikasi *pure CRUD*:** Endpoint hanya memvalidasi payload lalu menulis ke satu tabel. Menambahkan `Controller → RequestDTO → InputPort → Interactor → DomainEntity → RepositoryPort → EntityMapper → PrismaModel` membuat penambahan 1 kolom baru memerlukan edit di **8 file berbeda**.
- **Abstraksi spekulatif ("Siapa tahu nanti kita ganti PostgreSQL ke MongoDB"):** Faktanya, 95% sistem produksi tidak pernah mengganti engine database utamanya. Jangan membuat abstraksi untuk perubahan yang probabilitasnya mendekati nol.

> **Pendekatan Pragmatis:** Gunakan **Vertical Slice** atau **Layered sederhana** untuk modul CRUD biasa, dan terapkan **Hexagonal (Ports & Adapters)** secara selektif hanya pada modul *Core Domain* yang berisiko tinggi.

---

## 4. Failure Modes & Anti-Patterns

1. **Leaky Abstractions di Port:** *Interface* `OrderRepository` mengembalikan tipe `PrismaOrder` atau menerima parameter `SequelizeTransaction`. Jika tipe *framework* masuk ke *signature* Port, *Dependency Inversion* menjadi sia-sia.
2. **Anemic Pass-Through Layers (Lasagna Architecture):** `Controller` memanggil `Service`, yang hanya meneruskan ke `UseCase`, yang hanya meneruskan ke `Repository` tanpa logika apa pun. Menambah lapisan tanpa nilai hanya memperlambat *onboarding* dan menyulitkan *debugging*.
3. **Transaction Boundary Hilang di Hexagonal:** Karena *Use Case* tidak tahu soal ORM, pengembang memanggil `repoA.save()` dan `repoB.save()` di dua transaksi terpisah sehingga terjadi inkonsistensi parsial saat crash. **Solusi:** Gunakan pola **Unit of Work** atau `TransactionManager` Port.
4. **Mengorganisasi Folder berdasarkan Jenis File, Bukan Fitur (*Screaming Architecture*):** Folder tingkat atas berisi `/controllers`, `/services`, `/repositories` dengan 200 file campur aduk, alih-alih `/billing`, `/inventory`, `/shipping` yang langsung "meneriakkan" domain bisnis sistem.

---

## 5. Decision Checklist

- [ ] Apakah modul ini memiliki aturan bisnis yang cukup kompleks sehingga perlu diuji secara terisolasi dari HTTP dan database?
- [ ] Apakah *Core/Domain* benar-benar bebas dari `import` *framework* web, ORM, dan SDK pihak ketiga?
- [ ] Apakah setiap lapisan abstraksi (*Port*, *DTO*, *Mapper*) benar-benar melindungimu dari risiko perubahan nyata, atau sekadar *boilerplate* dogma?
- [ ] Bagaimana batas transaksi database (*atomic commit*) dikelola jika satu *Use Case* menyentuh beberapa operasi tulis?
- [ ] Apakah struktur folder sudah dikelompokkan berdasarkan **kapabilitas bisnis/modul** (*package by feature*) daripada sekadar tipe teknis?

---

**Navigasi:** [← 01 — Domain-Driven Design & Bounded Context](01-domain-driven-design-bounded-context.md) | [Indeks Track](README.md) | [Lanjut ke 03 — Modular Monolith vs Microservices →](03-modular-monolith-vs-microservices.md)
