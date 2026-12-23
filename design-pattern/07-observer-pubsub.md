---
type: Learning Lesson
title: 07 — Observer / Event-Driven Pattern
description: Observer (atau Publish-Subscribe di level komponen) memungkinkan satu sumber kejadian (Subject / Publisher) memberi tahu banyak pendengar (Observers / Subscribers) secara otomatis ketika sebuah peristiwa terjadi, tanpa s
tags:
  - design-pattern
status: active
generated:
  by: process:okf-bootstrap
  at: 2026-12-23T23:53:00+07:00
---

# 07 — Observer / Event-Driven Pattern

**Observer** (atau *Publish-Subscribe* di level komponen) memungkinkan satu sumber kejadian (*Subject / Publisher*) memberi tahu banyak pendengar (*Observers / Subscribers*) secara otomatis ketika sebuah peristiwa terjadi, **tanpa** sumber kejadian perlu tahu siapa saja pendengarnya.

---

## 1. Teori & Cara Kerja

Bayangkan ketika sebuah pesanan berhasil dibayar (`OrderPaid`):
1. Email kwitansi harus dikirim.
2. Poin loyalitas user harus ditambah.
3. Analitik penjualan harus dicatat.
4. Notifikasi push harus dikirim ke penjual.

Jika `PaymentService` memanggil ke-4 service itu secara langsung, `PaymentService` menjadi sangat gemuk dan rapuh: setiap kali ada fitur baru setelah pembayaran (misal "kirim ke webhook partner"), kode pembayaran inti harus diubah.

Dengan **Observer / Event Bus**:
- `PaymentService` cukup menerbitkan event: `events.emit('order.paid', { orderId, userId, amount })`.
- Modul email, poin, dan analitik mendaftarkan handler-nya masing-masing (`events.on('order.paid', ...)`).

**Peringatan kritis di produksi:**
- **In-process Observer tidak transaksional!** Jika `events.emit` dijalankan sinkron dan salah satu listener gagal, atau dijalankan fire-and-forget lalu server crash, event bisa hilang. Untuk pekerjaan penting (*kirim email, potong saldo, webhook*), terbitkan ke **Persistent Message Queue** atau pakai pola **Transactional Outbox** (lihat [Async Queue & Worker](../system-design/06-async-queue-worker.md)).

---

## 2. Contoh Sederhana

**Masalah:** Buat *Typed Event Bus* sederhana di memori agar modul pendaftaran user terpisah dari modul pengirim email sambutan dan pencatat metrik.

### Pseudocode

```text
class EventBus:
    listeners = Map<EventName, List<Handler>>()

    function subscribe(eventName, handler):
        append handler to listeners[eventName]

    function publish(eventName, payload):
        for each handler in listeners[eventName]:
            handler(payload)
```

### Implementasi Kode Nyata (TypeScript)

```ts
type EventMap = {
  'user.registered': { userId: string; email: string }
  'order.paid': { orderId: string; amountIdr: number }
}

class TypedEventBus {
  private listeners = new Map<keyof EventMap, Array<(payload: any) => void>>()

  on<K extends keyof EventMap>(event: K, handler: (payload: EventMap[K]) => void): () => void {
    const list = this.listeners.get(event) ?? []
    list.push(handler)
    this.listeners.set(event, list)

    // Kembalikan fungsi unsubscribe untuk mencegah memory leak
    return () => {
      const current = this.listeners.get(event) ?? []
      this.listeners.set(event, current.filter(h => h !== handler))
    }
  }

  emit<K extends keyof EventMap>(event: K, payload: EventMap[K]): void {
    for (const handler of this.listeners.get(event) ?? []) {
      handler(payload)
    }
  }
}
```

---

## 3. Contoh Lebih Kompleks: Isolasi Kegagalan Listener (*Error Isolation*)

**Masalah:** Pada Event Bus di atas, jika listener pertama (`AnalyticsHandler`) melempar error, loop berhenti dan listener kedua (`EmailHandler`) **tidak pernah dipanggil**! Di sistem nyata, kegagalan satu subscriber non-kritis tidak boleh menggagalkan subscriber lainnya.

### Implementasi Kode Nyata (Python)

```python
import logging
from collections import defaultdict
from typing import Any, Callable


class SafeEventBus:
    def __init__(self) -> None:
        self._subscribers: dict[str, list[Callable[[Any], None]]] = defaultdict(list)

    def subscribe(self, event_name: str, handler: Callable[[Any], None]) -> None:
        self._subscribers[event_name].append(handler)

    def publish(self, event_name: str, payload: Any) -> list[Exception]:
        errors: list[Exception] = []
        for handler in list(self._subscribers.get(event_name, [])):
            try:
                handler(payload)
            except Exception as exc:
                logging.exception("Subscriber failed for event=%s", event_name)
                errors.append(exc)
        return errors
```

---

## 4. Studi Kasus Nyata: *Reactive State & Audit Trail* di Aplikasi Web / Backend

1. **Audit Log Otomatis di Backend:** Setiap aksi domain penting (`invoice.approved`, `role.changed`) menerbitkan event ke bus internal. Satu `AuditTrailSubscriber` mendengarkan semua event relevan dan mencatat `actor`, `timestamp`, dan `diff` secara terpusat tanpa mengotori kode bisnis tiap modul.
2. **UI State / Store Reactivity:** Di frontend (seperti `ref`/`watch` di Vue atau Store subscription), perubahan satu sumber data otomatis memperbarui banyak komponen UI yang berlangganan tanpa komponen-komponen tersebut saling mengenal.

**Case umum lainnya di SWE:**
- Memicu email, push notification, atau webhook saat event bisnis terjadi (`order.paid`, `user.registered`).
- *Cache invalidation listener* saat entitas master di-update.

---

## 5. Kombinasi dengan Pattern Lain

1. **Observer + [State Machine](08-state.md) *(Event-Driven Lifecycle)*:**
   - **Kenapa digabungkan:** **State Machine** memastikan hanya transisi status yang sah yang terjadi (`PENDING -> PAID`), dan tepat saat transisi sukses, ia menerbitkan event (`order.paid`) lewat **Observer**.
   - **Masalah yang diselesaikan:** Menjamin notifikasi atau efek samping hilir **tidak pernah terkirim** untuk transisi yang gagal/ilegal, sekaligus memisahkan logika validasi status dari modul pengirim notifikasi.
2. **Observer + [Facade](04-adapter-facade.md) *(Batas Transaksi vs Efek Samping)*:**
   - **Kenapa digabungkan:** `CheckoutFacade` menjalankan langkah inti yang harus atomik (simpan order & potong stok), lalu menerbitkan event domain melalui **Observer** untuk hal-hal yang bisa berjalan terpisah (analitik, email, loyalty points).
   - **Masalah yang diselesaikan:** Mengurangi coupling dan mencegah kegagalan layanan analitik menggagalkan transaksi utama.

---

## 6. Cek Pemahaman

1. Apa bahayanya jika sebuah event memiliki listener yang gagal di tengah loop `emit` tanpa `try/catch` per listener?
2. Mengapa lupa memanggil `unsubscribe()` pada komponen UI atau objek berumur pendek bisa menyebabkan *memory leak*?
3. Kapan *in-memory Observer* tidak cukup dan kamu harus memindahkannya ke *Message Queue* (seperti RabbitMQ/Redis/SQS)?
