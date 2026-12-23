---
type: Learning Lesson
title: 00 — Prinsip Dasar Desain Kode (Composition & SOLID)
description: "Sebelum masuk ke masing-masing Design Pattern, hampir semua pattern bertumpu pada satu ide inti: isolasi bagian yang sering berubah dari bagian yang stabil, dan susun perilaku lewat komposisi (composition) bukan pohon pe"
tags:
  - design-pattern
status: active
generated:
  by: process:okf-bootstrap
  at: 2026-12-23T23:53:00+07:00
---

# 00 — Prinsip Dasar Desain Kode (Composition & SOLID)

Sebelum masuk ke masing-masing Design Pattern, hampir semua pattern bertumpu pada satu ide inti: **isolasi bagian yang sering berubah dari bagian yang stabil**, dan **susun perilaku lewat komposisi (*composition*) bukan pohon pewarisan (*inheritance*) yang kaku**.

---

## 1. Teori & Cara Kerja

Lima prinsip **SOLID** dalam bentuk praktis sehari-hari:

| Prinsip | Arti Praktis di Codebase | Tanda Pelanggaran |
| :--- | :--- | :--- |
| **S — Single Responsibility** | Satu modul/fungsi punya satu alasan untuk berubah | Satu file `OrderService` mengurus validasi HTTP, hitung pajak, SQL, sekaligus kirim email |
| **O — Open/Closed** | Mudah menambah varian baru tanpa mengedit logika inti berulang kali | Menambah kurir baru memaksa edit 6 blok `switch (courier)` di berbagai file |
| **L — Liskov Substitution** | Implementasi pengganti harus memenuhi kontrak yang sama tanpa kejutan | `ReadOnlyStorage` melempar `NotImplementedError` saat dipanggil `.save()` |
| **I — Interface Segregation** | Kontrak kecil dan spesifik lebih baik daripada satu interface raksasa | Interface `Repository` punya 20 method padahal pemanggil cuma butuh `findById` |
| **D — Dependency Inversion** | Logika bisnis bergantung pada **abstraksi/kontrak**, bukan detail library luar | Domain checkout langsung memanggil `new StripeClient()` sehingga tidak bisa di-unit-test |

### Composition over Inheritance
Pewarisan (`class Dog extends Animal`) cepat rusak ketika kombinasi fitur bertambah (misal `FlyingSwimmingRobotDog`). Dengan **Komposisi**, sebuah objek menerima kemampuan yang dibutuhkan sebagai komponen/fungsi terpisah.

---

## 2. Contoh Sederhana: Pewarisan Kaku vs Komposisi

### Pseudocode

```text
// Kaku (Inheritance): kombinasi Notifier + Retry + Logger jadi meledak jumlah kelasnya
// EmailNotifier, EmailWithRetryNotifier, EmailWithRetryAndLogNotifier...

// Lentur (Composition):
class NotificationService(sender, logger):
    function notify(user, message):
        logger.info("Sending to " + user.id)
        sender.send(user.contact, message)
```

### Implementasi Kode Nyata (TypeScript)

```ts
interface MessageSender {
  send(target: string, body: string): Promise<void>
}

class OrderNotifier {
  // Bergantung pada kontrak MessageSender, bukan langsung ke Nodemailer/Twilio
  constructor(private readonly sender: MessageSender) {}

  async notifyPaid(contact: string, orderId: string): Promise<void> {
    await this.sender.send(contact, `Pesanan ${orderId} sudah dibayar.`)
  }
}
```

---

## 3. Contoh Lebih Kompleks: Memisahkan *Pure Domain Logic* dari *I/O*

**Masalah:** Fungsi `processOrder` mencampur kalkulasi diskon dengan query database dan HTTP call ke payment gateway. Akibatnya, menguji rumus diskon butuh database aktif!

**Solusi:** Pisahkan perhitungan murni (*pure function*, mudah diuji tanpa mock) dari layer orkestrasi (*I/O boundary*).

```go
package main

import "errors"

// Pure domain logic: deterministik, nol I/O, nol mock saat unit test
func calculateTotalCents(subtotalCents int64, discountPercent int64) (int64, error) {
	if subtotalCents < 0 || discountPercent < 0 || discountPercent > 100 {
		return 0, errors.New("invalid pricing input")
	}
	discount := (subtotalCents * discountPercent) / 100
	return subtotalCents - discount, nil
}
```

---

## 4. Studi Kasus Nyata: Mengurai *God Service* pada Modul Checkout

Di banyak proyek yang tumbuh cepat, file `checkout.service.ts` membengkak hingga 1.500 baris karena semua fitur baru (promo, ongkir, pajak, notifikasi, audit log) langsung ditempel di fungsi yang sama.

Dengan menerapkan prinsip **Single Responsibility + Dependency Inversion**:
- **Domain Pricing** menghitung subtotal, diskon, dan pajak secara murni.
- **Integration Boundary** membungkus API kurir dan payment gateway di balik interface kecil.
- **Application Handler** hanya mengoordinasikan alur: validasi input → panggil domain → simpan DB dalam transaksi → kirim event notifikasi.

---

## 5. Cek Pemahaman

1. Mengapa *Composition* umumnya lebih fleksibel daripada *Inheritance* saat kombinasi perilaku bertambah?
2. Apa keuntungan praktis memisahkan *pure domain logic* dari operasi database/HTTP?
3. Kapan memaksakan interface untuk setiap satu kelas justru menjadi *over-engineering*?
