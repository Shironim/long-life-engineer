---
type: Learning Lesson
title: "04 — Event-Driven Architecture, CQRS & Saga"
description: Membedah Event Notification vs Event-Carried State Transfer, pemisahan baca/tulis dengan CQRS, trade-off Event Sourcing, serta manajemen transaksi terdistribusi menggunakan Saga Choreography vs Orchestration dan compensating transactions.
tags:
  - software-architecture
status: active
generated:
  by: process:swarm-expansion
  at: 2026-12-29T12:45:00+07:00
---

# 04 — Event-Driven Architecture, CQRS & Saga

Ketika sistem melintasi batas beberapa layanan atau *Bounded Context*, komunikasi sinkron (`HTTP/gRPC` berantai) menciptakan *temporal coupling*: jika satu layanan hilir mati atau lambat, seluruh transaksi ikut gagal. **Event-Driven Architecture (EDA)** memutus ketergantungan waktu tersebut, namun menghadirkan tantangan baru: *eventual consistency*, urutan pesan, duplikasi (*at-least-once delivery*), dan transaksi lintas layanan tanpa 2-Phase Commit (2PC).

---

## 1. Pola Event: Event Notification vs Event-Carried State Transfer

Martin Fowler membedakan dua pola event utama yang sering tertukar:

1. **Event Notification (Thin Event):** Produsen hanya mengirim pemberitahuan ringkas berisi ID dan tipe kejadian (mis. `{ "event": "OrderPlaced", "orderId": "ord-99" }`). Jika konsumen butuh detail item/alamat, ia memanggil kembali (*callback*) ke API produsen.
   - *Kelebihan:* Skema event kecil, data yang diambil selalu paling mutakhir (*fresh*).
   - *Kelemahan:* Menciptakan ketergantungan ketersediaan balik ke API produsen (bisa memicu *thundering herd* ke API produsen saat ribuan event masuk).
2. **Event-Carried State Transfer (ECST / Fat Event):** Payload event membawa seluruh *snapshot* data relevan (mis. item order, alamat pengiriman, total harga). Konsumen menyimpan salinan lokal (*local read replica*) untuk bekerja secara otonom.
   - *Kelebihan:* Konsumen tetap beroperasi meski produsen sedang *down* (resiliensi tinggi, latensi baca sangat rendah).
   - *Kelemahan:* Duplikasi data, risiko data lokal tertinggal (*eventual consistency*), dan biaya migrasi skema event lebih tinggi.

---

## 2. CQRS & Event Sourcing: Jangan Campur Aduk Keduanya

### A. CQRS (Command Query Responsibility Segregation)
Memisahkan model **Write (Command)** yang dioptimalkan untuk validasi *invariant* dan konsistensi, dari model **Read (Query)** yang dioptimalkan untuk tampilan UI, agregasi, atau pencarian (mis. *denormalized view* di PostgreSQL atau *Elasticsearch*).
- **Penting:** CQRS **tidak wajib** menggunakan Event Sourcing! Anda bisa menerapkan CQRS sederhana dengan satu database (tabel normalisasi untuk tulis, *materialized view* untuk baca) atau dua database yang disinkronkan via event/CDC.

### B. Event Sourcing (ES)
Alih-alih menyimpan *state* terakhir (`balance = 150.000`), sistem menyimpan **seluruh urutan event yang tidak dapat diubah (*append-only*)** (`AccountOpened`, `MoneyDeposited(+200k)`, `MoneyWithdrawn(-50k)`). *State* saat ini dibangun dengan melakukan *replay* event (*fold/reduce*).

| Aspek | CRUD State-Based | CQRS (Tanpa ES) | CQRS + Event Sourcing |
| :--- | :--- | :--- | :--- |
| **Audit Trail & Time-Travel** | Harus bikin tabel audit terpisah | Terpisah | **Bawaan (100% akurat)** |
| **Skalabilitas Baca vs Tulis** | Terikat pada 1 model | **Sangat tinggi** | **Sangat tinggi** |
| **Kompleksitas Perubahan Skema** | Migrasi `ALTER TABLE` biasa | Sedang | **Tinggi** (butuh *event upcasting* untuk event lama) |
| **Konsistensi Tampilan (UI)** | *Strong consistency* | *Eventual consistency* | *Eventual consistency* |
| **Cocok Untuk** | Mayoritas aplikasi bisnis | Dashboard analitik, e-commerce *read-heavy* | *Financial ledger*, *booking/inventory audit*, sistem kepatuhan ketat |

---

## 3. Saga Pattern: Transaksi Terdistribusi Tanpa 2PC

Dalam sistem terdistribusi, *Two-Phase Commit (2PC)* antar microservice hampir selalu dihindari karena mengunci resource lintas jaringan dan rapuh terhadap kegagalan koordinator. Solusinya adalah **Saga**: serangkaian transaksi lokal yang masing-masing menerbitkan event/perintah ke langkah berikutnya. Jika langkah ke-$N$ gagal, Saga menjalankan **Compensating Transactions** (transaksi pembatalan semantik, mis. `RefundPayment` atau `ReleaseStock`) untuk langkah $N-1 \dots 1$.

### Choreography vs Orchestration

```mermaid
sequenceDiagram
    autonumber
    participant O as Order Orchestrator
    participant I as Inventory Service
    participant P as Payment Service

    O->>I: ReserveStock(orderId, items)
    I-->>O: StockReserved
    O->>P: ChargePayment(orderId, amount)
    P-->>O: PaymentDeclined (Gagal!)
    Note over O,I: Jalankan Compensating Transaction
    O->>I: ReleaseStock(orderId, items)
    I-->>O: StockReleased
    O->>O: MarkOrderFailed(orderId)
```

| Dimensi | Saga Choreography (Desentralisasi) | Saga Orchestration (Tersentralisasi) |
| :--- | :--- | :--- |
| **Cara Kerja** | Setiap layanan mendengarkan event dan memicu event berikutnya secara mandiri | Satu *Orchestrator* mengarahkan perintah (*command*) dan melacak *state machine* |
| **Visibilitas Alur** | Sulit dilacak jika lebih dari 3–4 langkah (*event pinball*) | **Sangat jelas** (alur bisnis & kompensasi terlihat di satu tempat) |
| **Coupling** | Rendah antar produsen/konsumen | Orchestrator mengenal semua layanan partisipan |
| **Cocok Untuk** | Alur sederhana (2–3 langkah) | Alur kompleks dengan banyak percabangan, *timeout*, dan kompensasi (mis. Checkout, Travel Booking) |

---

## 4. Contoh Implementasi: Saga Orchestrator dengan Kompensasi Idempoten (TypeScript)

```ts
interface SagaStep<TContext> {
  readonly name: string;
  execute(ctx: TContext): Promise<void>;
  compensate(ctx: TContext): Promise<void>; // WAJIB idempoten!
}

interface CheckoutContext {
  readonly orderId: string;
  readonly sku: string;
  readonly quantity: number;
  readonly amountIdr: number;
  reservationId?: string;
  paymentId?: string;
}

export class SagaOrchestrator<TContext> {
  constructor(private readonly steps: SagaStep<TContext>[]) {}

  async run(ctx: TContext): Promise<{ status: "COMPLETED" | "COMPENSATED"; error?: string }> {
    const completedSteps: SagaStep<TContext>[] = [];

    for (const step of this.steps) {
      try {
        await step.execute(ctx);
        completedSteps.push(step);
      } catch (err) {
        // Jalankan kompensasi secara terbalik (LIFO)
        for (const doneStep of completedSteps.reverse()) {
          await this.compensateWithRetry(doneStep, ctx);
        }
        return {
          status: "COMPENSATED",
          error: err instanceof Error ? err.message : String(err),
        };
      }
    }

    return { status: "COMPLETED" };
  }

  private async compensateWithRetry(step: SagaStep<TContext>, ctx: TContext): Promise<void> {
    const maxAttempts = 3;
    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      try {
        await step.compensate(ctx);
        return;
      } catch (err) {
        if (attempt === maxAttempts) {
          // Di produksi: kirim ke Dead Letter Queue (DLQ) & picu alert on-call!
          throw new Error(`Compensation failed permanently at ${step.name}: ${String(err)}`);
        }
      }
    }
  }
}
```

---

## 5. Failure Modes & Anti-Patterns di Produksi

1. **Dual-Write Problem (DB Commit + Publish Event Tanpa Outbox):** Layanan menyimpan order ke PostgreSQL lalu memanggil `kafka.publish(OrderPlaced)`. Jika pod crash tepat di antara keduanya, order tersimpan di DB tetapi event tidak pernah terkirim. **Solusi:** Gunakan **Transactional Outbox Pattern** (simpan event di tabel `outbox` dalam transaksi DB yang sama, lalu relay ke broker via *polling* atau CDC Debezium).
2. **Consumer Tidak Idempoten:** *Message broker* (Kafka/RabbitMQ/SQS) umumnya menjamin *at-least-once delivery*. Saat jaringan berkedip, event `ChargePayment` terkirim 2 kali dan saldo pelanggan terpotong ganda. **Solusi:** Simpan `processed_event_id` dalam tabel idempotensi pada transaksi yang sama dengan pembaruan state.
3. **Event Pinball (Choreography Tak Terkendali):** 8 layanan saling melempar event tanpa ada satu pun yang tahu kapan transaksi bisnis selesai atau mengapa sebuah order "nyangkut". Gunakan **Orchestration** begitu alur melampaui 3 langkah atau punya cabang gagal yang rumit.
4. **Melupakan *Lack of Isolation* di Saga (Dirty Read):** Karena setiap langkah Saga langsung melakukan *commit* lokal, pengguna lain bisa melihat state perantara (mis. stok sudah terpotong padahal pembayaran belum selesai). **Solusi:** Gunakan **Semantic Lock** (status `PENDING_PAYMENT` pada record) sampai Saga selesai.

---

## 6. Decision Checklist

- [ ] Apakah kita benar-benar butuh **Event Sourcing**, atau cukup **CRUD + Audit Log / CQRS sederhana**?
- [ ] Apakah setiap penulisan DB yang menerbitkan event sudah dilindungi **Transactional Outbox Pattern** untuk mencegah *dual-write*?
- [ ] Apakah semua *event consumer* dan *compensating transaction* sudah **idempoten** terhadap pengiriman ganda (*at-least-once*)?
- [ ] Apakah kita memilih **Orchestration** (bukan *Choreography*) untuk alur bisnis kompleks (>3 langkah) yang membutuhkan pelacakan status dan kompensasi jelas?
- [ ] Apakah sudah ada **Dead Letter Queue (DLQ)**, *correlation ID* untuk *tracing*, dan prosedur pemulihan jika kompensasi gagal berulang kali?

---

**Navigasi:** [← 03 — Modular Monolith vs Microservices](03-modular-monolith-vs-microservices.md) | [Indeks Track](README.md) | [Lanjut ke 05 — API Evolution, Versioning & Backward Compatibility →](05-api-evolution-versioning-dan-backward-compatibility.md)
