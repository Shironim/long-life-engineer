---
type: Learning Lesson
title: 08 — State Pattern & State Machine
description: State Machine memodelkan secara eksplisit daftar status yang sah, event yang memicu perpindahan, dan transisi mana yang diizinkan—mencegah objek masuk ke status mustahil (misalnya pesanan yang sudah CANCELLED tiba-tiba b
tags:
  - design-pattern
status: active
generated:
  by: process:okf-bootstrap
  at: 2026-12-23T23:53:00+07:00
---

# 08 — State Pattern & State Machine

**State Machine** memodelkan secara eksplisit **daftar status yang sah**, **event yang memicu perpindahan**, dan **transisi mana yang diizinkan**—mencegah objek masuk ke status mustahil (misalnya pesanan yang sudah `CANCELLED` tiba-tiba berubah menjadi `SHIPPED`).

---

## 1. Teori & Cara Kerja

Di banyak codebase, status entitas (Order, Payment, Background Job, KYC Verification) hanya berupa kolom `status: string`, dan aturan perpindahannya tersebar dalam puluhan `if` di berbagai controller:
`if (order.status === 'PENDING' || order.status === 'PAID' && !order.isCancelled) ...`

Akibatnya:
- Sulit melihat seluruh siklus hidup sebuah pesanan dari satu tempat.
- Mudah terjadi bug transisi ilegal saat ada fitur baru atau *race condition* (dua request datang bersamaan).

Dua cara menerapkannya:
1. **Transition Table (Finite State Machine / FSM):** Tabel/Map deklaratif `(currentState, event) -> nextState`. Sangat ringkas, mudah diaudit, dan ideal untuk backend TypeScript/Go/Python.
2. **State Pattern (OOP):** Setiap status adalah class terpisah yang mengimplementasikan perilaku berbeda untuk aksi yang sama (cocok jika perilaku per status sangat kompleks).

---

## 2. Contoh Sederhana (*Transition Table*)

**Masalah:** Atur siklus hidup pesanan: `DRAFT -> PENDING_PAYMENT -> PAID -> SHIPPED`, serta `CANCELLED` (hanya boleh dari `DRAFT` atau `PENDING_PAYMENT`).

### Pseudocode

```text
transitions = {
    DRAFT:           { SUBMIT: PENDING_PAYMENT, CANCEL: CANCELLED },
    PENDING_PAYMENT: { PAY: PAID,               CANCEL: CANCELLED },
    PAID:            { SHIP: SHIPPED },
    SHIPPED:         {},
    CANCELLED:       {}
}

function transition(currentState, event):
    allowed = transitions[currentState]
    if event not in allowed:
        throw Error("Transisi tidak sah: " + currentState + " + " + event)
    return allowed[event]
```

### Implementasi Kode Nyata (TypeScript)

```ts
type OrderState = 'DRAFT' | 'PENDING_PAYMENT' | 'PAID' | 'SHIPPED' | 'CANCELLED'
type OrderEvent = 'SUBMIT' | 'PAY' | 'SHIP' | 'CANCEL'

const TRANSITIONS: Record<OrderState, Partial<Record<OrderEvent, OrderState>>> = {
  DRAFT: { SUBMIT: 'PENDING_PAYMENT', CANCEL: 'CANCELLED' },
  PENDING_PAYMENT: { PAY: 'PAID', CANCEL: 'CANCELLED' },
  PAID: { SHIP: 'SHIPPED' },
  SHIPPED: {},
  CANCELLED: {},
}

function nextOrderState(current: OrderState, event: OrderEvent): OrderState {
  const next = TRANSITIONS[current][event]
  if (!next) {
    throw new Error(`Transisi ilegal: tidak bisa menjalankan ${event} saat status ${current}`)
  }
  return next
}

console.log(nextOrderState('PENDING_PAYMENT', 'PAY')) // 'PAID'
// nextOrderState('CANCELLED', 'SHIP') -> throws Error!
```

---

## 3. Contoh Lebih Kompleks: *Guard Condition* + *Optimistic Locking* Saat Transisi

**Masalah:** Di dunia nyata, transisi status tidak hanya cek tabel—kadang butuh syarat tambahan (*guard*), dan di database dua request bisa mencoba mengubah status bersamaan (*race condition*: user menekan "Cancel" tepat saat webhook payment "PAY" masuk).

**Solusi:**
1. Validasi transisi + guard di domain logic.
2. Di database, lakukan **Atomic Conditional Update** (`WHERE id = $1 AND status = $2`) agar hanya satu pemenang yang berhasil mengubah status!

### Implementasi Kode Nyata (Go)

```go
package main

import (
	"errors"
	"fmt"
)

type Status string
const (
	StatusPending   Status = "PENDING"
	StatusPaid      Status = "PAID"
	StatusCancelled Status = "CANCELLED"
)

type Order struct {
	ID         string
	Status     Status
	TotalCents int64
}

func (o *Order) MarkPaid(paidCents int64) error {
	if o.Status != StatusPending {
		return fmt.Errorf("cannot pay order in status %s", o.Status)
	}
	if paidCents != o.TotalCents {
		return errors.New("paid amount does not match order total")
	}
	o.Status = StatusPaid
	return nil
}
```

> **Di lapisan SQL:**
> `UPDATE orders SET status = 'PAID' WHERE id = $1 AND status = 'PENDING' RETURNING id;`
> Jika `rowsAffected == 0`, artinya status sudah berubah oleh request lain—jangan lanjutkan efek samping (seperti mengirim barang).

---

## 4. Studi Kasus Nyata: *Payment & Settlement State Machine*

Di sistem fintech atau e-commerce, sebuah transaksi pembayaran melewati status:
`INITIATED -> AUTHORIZED -> CAPTURED -> SETTLED` (atau `FAILED`, `EXPIRED`, `REFUNDED`).

Tanpa **State Machine** yang ketat di domain + *conditional update* di database:
- Webhook `payment.expired` yang datang terlambat (setelah user berhasil membayar) bisa menimpa status `PAID` menjadi `EXPIRED`!
- Dengan State Machine, transisi `PAID + EXPIRE` **ditolak secara eksplisit**, dicatat sebagai anomali di log, dan status `PAID` tetap aman.

**Case umum lainnya di SWE:**
- Siklus hidup *Order / Invoice*, *Background Job / Retry*, *KYC / Document Approval Workflow*, dan *UI Multi-Step Form / Checkout Wizard*.

---

## 5. Kombinasi dengan Pattern Lain

1. **State Machine + [Observer](07-observer-pubsub.md) *(Reaksi Otomatis Saat Status Berubah)*:**
   - **Kenapa digabungkan:** Setelah State Machine memvalidasi dan menyimpan transisi (misal `SHIPPED`), ia mengeluarkan event `order.shipped` ke **Observer / Event Bus** agar modul email, tracking kurir, dan analitik bereaksi secara terpisah.
   - **Masalah yang diselesaikan:** Kode transisi status tetap murni dan deterministik, sementara efek samping tidak mengotori tabel transisi.
2. **State Machine + [Strategy](06-strategy.md) *(Aturan Aksi Dinamis per Status)*:**
   - **Kenapa digabungkan:** Pada status tertentu, aksi yang sama (misal `cancel()`) punya aturan berbeda (gratis jika `DRAFT`, potong biaya admin jika `PAID`, dilarang jika `SHIPPED`). Tiap aturan pembatalan bisa dimodelkan sebagai **Strategy**.
   - **Masalah yang diselesaikan:** Menghindari `switch (order.status)` berulang-ulang di berbagai method layanan domain.

---

## 6. Cek Pemahaman

1. Mengapa menyimpan aturan transisi dalam satu *Transition Table* lebih aman daripada menyebar `if (status === ...)` di banyak controller?
2. Bagaimana cara mencegah dua request bersamaan (misal `CANCEL` dan `PAY`) sama-sama menganggap status masih `PENDING` dan menimpa satu sama lain?
3. Apa yang harus dilakukan jika webhook eksternal mengirim event yang transisinya ilegal menurut State Machine kita?
