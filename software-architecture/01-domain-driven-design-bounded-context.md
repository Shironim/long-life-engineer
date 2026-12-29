---
type: Learning Lesson
title: "01 — Domain-Driven Design & Bounded Context"
description: Membedah Strategic DDD (Ubiquitous Language, Bounded Context, Context Mapping seperti ACL dan Shared Kernel) serta Tactical DDD (Entity, Value Object, Aggregate, dan Invariants) untuk menjaga model bisnis tetap bersih di skala produksi.
tags:
  - software-architecture
status: active
generated:
  by: process:swarm-expansion
  at: 2026-12-29T12:45:00+07:00
---

# 01 — Domain-Driven Design & Bounded Context

Banyak sistem berskala besar gagal bukan karena teknologi database atau *framework* yang salah, melainkan karena **model kode tidak lagi mencerminkan realitas bisnis**. Satu kelas `User` atau `Order` berkembang menjadi *God Object* dengan 80 kolom yang dipakai bersama oleh tim *Billing*, *Shipping*, *Marketing*, dan *Customer Support*. **Domain-Driven Design (DDD)** memberi kerangka strategis dan taktis untuk memecah kompleksitas domain secara disiplin.

---

## 1. Strategic DDD: Menetapkan Batas Makna

### A. Ubiquitous Language
**Ubiquitous Language** adalah kosakata bersama yang dipakai secara konsisten oleh *domain expert* (tim produk/bisnis) dan *engineer*—baik dalam percakapan, dokumentasi, maupun nama kelas, *method*, dan event di dalam kode.
- Jika bisnis menyebut *"Pembatalan Pengiriman sebelum kurir pick-up"*, jangan menulis `updateStatus(3)` atau `setFlagCancel(true)`. Tulis `shipment.cancelBeforePickup(reason)`.
- Setiap kali istilah di kode berbeda dengan istilah di ruang rapat, tim membayar "pajak translasi" yang memicu bug logika bisnis.

### B. Bounded Context
Satu kata bisa bermakna berbeda di bagian bisnis yang berbeda. Kata **`Product`** di e-commerce:
- Di konteks **Catalog**: punya deskripsi HTML, foto, kategori SEO, varian warna.
- Di konteks **Inventory**: hanyalah `SKU`, lokasi rak gudang, stok fisik, dan stok terpesan (*reserved*).
- Di konteks **Billing**: hanyalah `itemId`, harga satuan saat checkout, dan tarif pajak.

**Bounded Context** adalah batas eksplisit di mana satu model domain dan *Ubiquitous Language*-nya berlaku secara konsisten. Memaksakan satu model `Product` global di seluruh perusahaan adalah akar dari ketergantungan silang yang melumpuhkan rilis.

### C. Context Mapping Patterns
Saat dua *Bounded Context* harus berinteraksi, hubungan integrasinya harus dipetakan secara sadar:

```mermaid
flowchart LR
    CAT["Catalog Context\n(Upstream / Open Host Service)"]
    ORD["Order Context\n(Core Domain)"]
    PAY["Legacy Payment Gateway\n(External Upstream)"]
    ACL["Anti-Corruption Layer\n(Adapter + Translator)"]
    SHIP["Shipping Context\n(Downstream)"]
    SK["Shared Kernel\n(Money, Currency, CountryCode)"]

    CAT -->|"Published Language (JSON/Protobuf)"| ORD
    PAY -->|"XML/SOAP Legacy"| ACL
    ACL -->|"Clean Domain Interface"| ORD
    ORD -->|"OrderPlaced Event"| SHIP
    ORD --- SK
    SHIP --- SK
```

| Pola Context Mapping | Kapan Digunakan | Keunggulan | Risiko / Biaya |
| :--- | :--- | :--- | :--- |
| **Anti-Corruption Layer (ACL)** | Mengintegrasikan sistem *legacy* atau pihak ketiga dengan model yang kotor/tidak cocok | Melindungi kemurnian model domain internal; perubahan *vendor* terisolasi di satu lapisan | Biaya menulis & memelihara lapisan translasi (*mapper*) |
| **Shared Kernel** | Dua tim sangat dekat berbagi tipe fundamental kecil (mis. `Money`, `TenantId`) | Menghindari duplikasi logika dasar yang identik | **Coupling tinggi**: perubahan di kernel memaksa semua tim koordinasi rilis |
| **Open Host Service + Published Language** | Satu konteks melayani banyak konsumen (mis. Catalog API atau Event Schema standar) | Konsumen tidak bergantung pada model internal penyedia | Penyedia wajib menjaga *backward compatibility* skema publik |
| **Customer / Supplier** | Tim *downstream* bisa memengaruhi *roadmap* tim *upstream* | Integrasi sesuai kebutuhan konsumen | Membutuhkan komunikasi organisasi yang kuat antar tim |
| **Conformist** | Tim *downstream* tidak punya kuasa mengubah *upstream* (mis. API pemerintah/pajak) | Nol biaya translasi di awal | Model internal "tercemar" struktur pihak luar |
| **Separate Ways** | Biaya integrasi lebih mahal daripada manfaatnya | Independensi total antar tim | Duplikasi data atau proses manual di sisi operasional |

---

## 2. Tactical DDD: Building Blocks di Dalam Kode

Setelah batas *Bounded Context* ditetapkan, **Tactical DDD** mengatur struktur model di dalamnya:

1. **Value Object:** Diidentifikasi dari **nilainya**, bukan ID. Wajib **immutable** dan memvalidasi dirinya sendiri saat konstruksi (mis. `Money`, `EmailAddress`, `DateRange`). Dua objek `Money(50000, "IDR")` dianggap identik.
2. **Entity:** Diidentifikasi dari **identitas unik** yang bertahan sepanjang siklus hidupnya meski atributnya berubah (mis. `Order` dengan `OrderId`, `Customer` dengan `CustomerId`).
3. **Aggregate & Aggregate Root:** Sekelompok *Entity* dan *Value Object* yang diperlakukan sebagai **satu unit konsistensi transaksional**.
   - Semua modifikasi dari luar **wajib** masuk melalui **Aggregate Root** (tidak boleh langsung mengubah *child entity* di dalamnya).
   - **Invariants** (aturan bisnis yang harus selalu benar, mis. *"Total nilai order tidak boleh melebihi batas kredit dan minimal memiliki 1 item"*) dijaga ketat di dalam Aggregate Root.
   - **Aturan Emas:** Satu transaksi database idealnya hanya mengubah **satu Aggregate**. Konsistensi antar Aggregate diselesaikan secara *eventual* lewat **Domain Events**.

---

## 3. Contoh Arsitektur Nyata (TypeScript)

Berikut implementasi **Value Object (`Money`)**, **Aggregate Root (`Order`)** yang menjaga *invariants*, dan **Anti-Corruption Layer** untuk melindungi domain dari format *payment gateway* eksternal.

```ts
// --- Value Object: Immutable & Self-Validating ---
export class Money {
  private constructor(
    public readonly amount: number,
    public readonly currency: "IDR" | "USD"
  ) {}

  static of(amount: number, currency: "IDR" | "USD"): Money {
    if (!Number.isInteger(amount) || amount < 0) {
      throw new Error("Money amount must be a non-negative integer (minor units)");
    }
    return new Money(amount, currency);
  }

  add(other: Money): Money {
    if (this.currency !== other.currency) {
      throw new Error(`Currency mismatch: ${this.currency} vs ${other.currency}`);
    }
    return new Money(this.amount + other.amount, this.currency);
  }
}

// --- Child Entity (Hanya boleh diakses/diubah melalui Aggregate Root) ---
interface OrderLine {
  readonly sku: string;
  readonly quantity: number;
  readonly unitPrice: Money;
}

// --- Aggregate Root: Menjaga Invariants & Emit Domain Event ---
export type OrderStatus = "DRAFT" | "CONFIRMED" | "CANCELLED";

export interface OrderConfirmedEvent {
  readonly type: "OrderConfirmed";
  readonly orderId: string;
  readonly totalAmount: Money;
  readonly occurredAt: Date;
}

export class Order {
  private lines: OrderLine[] = [];
  private status: OrderStatus = "DRAFT";
  private domainEvents: OrderConfirmedEvent[] = [];

  constructor(
    public readonly id: string,
    public readonly customerId: string,
    private readonly maxOrderLimit: Money
  ) {}

  addItem(sku: string, quantity: number, unitPrice: Money): void {
    if (this.status !== "DRAFT") {
      throw new Error("Invariant violation: cannot modify non-draft order");
    }
    if (quantity <= 0) {
      throw new Error("Invariant violation: quantity must be positive");
    }

    const lineTotal = Money.of(unitPrice.amount * quantity, unitPrice.currency);
    const projectedTotal = this.calculateTotal().add(lineTotal);
    if (projectedTotal.amount > this.maxOrderLimit.amount) {
      throw new Error("Invariant violation: order exceeds maximum credit limit");
    }

    this.lines.push({ sku, quantity, unitPrice });
  }

  confirm(): void {
    if (this.status !== "DRAFT") {
      throw new Error("Invariant violation: only DRAFT order can be confirmed");
    }
    if (this.lines.length === 0) {
      throw new Error("Invariant violation: cannot confirm an empty order");
    }
    this.status = "CONFIRMED";
    this.domainEvents.push({
      type: "OrderConfirmed",
      orderId: this.id,
      totalAmount: this.calculateTotal(),
      occurredAt: new Date(),
    });
  }

  calculateTotal(): Money {
    return this.lines.reduce(
      (acc, line) => acc.add(Money.of(line.unitPrice.amount * line.quantity, line.unitPrice.currency)),
      Money.of(0, this.maxOrderLimit.currency)
    );
  }

  pullDomainEvents(): OrderConfirmedEvent[] {
    const events = [...this.domainEvents];
    this.domainEvents = [];
    return events;
  }
}

// --- Anti-Corruption Layer (ACL) terhadap Legacy Gateway ---
interface LegacyGatewayResponse {
  trx_stat_cd: "00" | "05" | "99";
  amt_str: string;
}

export interface PaymentVerificationResult {
  approved: boolean;
  settledAmount: Money;
}

export class LegacyPaymentACL {
  translate(raw: LegacyGatewayResponse): PaymentVerificationResult {
    return {
      approved: raw.trx_stat_cd === "00",
      settledAmount: Money.of(Number.parseInt(raw.amt_str, 10), "IDR"),
    };
  }
}
```

---

## 4. Failure Modes & Anti-Patterns di Produksi

1. **Anemic Domain Model:** Semua *Entity* hanyalah *data bag* (`getter`/`setter` kosong) tanpa perilaku, sementara seluruh validasi dan *invariant* tersebar di 15 kelas `OrderService`. Akibatnya, satu endpoint lupa mengecek aturan bisnis dan data di database menjadi korup secara diam-diam.
2. **Oversized Aggregate ("God Aggregate"):** Memasukkan `Customer` beserta seluruh riwayat `Order` (puluhan ribu baris) dalam satu Aggregate. Dampaknya: setiap kali pelanggan membuat satu order baru, seluruh grafik objek di-load ke memori dan terjadi *optimistic locking contention* yang parah. **Solusi:** Referensikan Aggregate lain hanya lewat **ID** (`customerId`), bukan objek langsung.
3. **Shared Database sebagai "Integration Layer":** Dua *Bounded Context* membaca dan menulis tabel yang sama secara langsung. Satu migrasi kolom dari tim A langsung menjatuhkan layanan tim B di produksi.
4. **Menerapkan Tactical DDD pada CRUD Sederhana:** Membuat *Aggregate*, *Factory*, *Value Object*, dan *Domain Event* untuk fitur halaman "Pengaturan FAQ" atau admin CRUD standar hanya menambah *boilerplate* tanpa nilai bisnis. Gunakan DDD penuh pada **Core Domain**, bukan *Generic/Supporting Subdomain*.

---

## 5. Decision Checklist

Sebelum merancang atau merefaktor model domain, jawab pertanyaan berikut:
- [ ] Apakah kita sedang membangun **Core Domain** (keunggulan kompetitif bisnis dengan aturan kompleks) atau sekadar CRUD sederhana?
- [ ] Apakah istilah yang dipakai di kelas, *method*, dan event sudah 100% selaras dengan **Ubiquitous Language** tim bisnis?
- [ ] Apakah batas **Bounded Context** sudah memisahkan makna ganda (mis. `Product` di Catalog vs Inventory) agar tidak berbagi tabel database yang sama?
- [ ] Apakah setiap **Aggregate** berukuran sekecil mungkin yang dibutuhkan untuk menjaga *invariants* transaksional, dan hanya mereferensikan Aggregate lain lewat ID?
- [ ] Untuk integrasi ke sistem *legacy* atau pihak ketiga, apakah kita sudah memasang **Anti-Corruption Layer (ACL)** agar perubahan API eksternal tidak merusak model inti?

---

**Navigasi:** [← Kembali ke Indeks Track](README.md) | [Lanjut ke 02 — Clean, Hexagonal & Layered Architecture →](02-clean-hexagonal-dan-layered-architecture.md)
