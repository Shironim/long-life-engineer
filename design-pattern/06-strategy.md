---
type: Learning Lesson
title: 06 — Strategy Pattern
description: Strategy memisahkan algoritma atau aturan bisnis yang bervariasi ke dalam unit-unit terpisah yang memiliki kontrak sama, sehingga perilakunya dapat ditukar dengan bersih tanpa menumpuk if/else atau switch raksasa.
tags:
  - design-pattern
status: active
generated:
  by: process:okf-bootstrap
  at: 2026-12-23T23:53:00+07:00
---

# 06 — Strategy Pattern

**Strategy** memisahkan **algoritma atau aturan bisnis yang bervariasi** ke dalam unit-unit terpisah yang memiliki kontrak sama, sehingga perilakunya dapat ditukar dengan bersih tanpa menumpuk `if/else` atau `switch` raksasa.

---

## 1. Teori & Cara Kerja

Di aplikasi nyata, aturan bisnis sering punya beberapa varian:
- Cara menghitung diskon (member, grosir, flash sale).
- Cara menghitung ongkos kirim (reguler, instan, kargo).
- Strategi penentuan harga (*dynamic pricing* vs *flat*).

Tanpa Strategy, fungsi `checkout()` dipenuhi `if (type === 'A') ... else if (type === 'B') ...`. Setiap kali ada aturan baru, fungsi inti `checkout()` harus diedit dan berisiko merusak varian lain.

Dengan Strategy:
- Definisikan satu kontrak (interface atau tipe fungsi), misalnya `DiscountStrategy(subtotal) -> discountAmount`.
- Setiap aturan menjadi fungsi/kelas kecil yang berdiri sendiri dan mudah diuji secara terpisah.
- Fungsi `checkout()` hanya menerima strategi yang sudah dipilih dan memanggilnya.

**Di bahasa modern (TS/Go/Python):** Karena fungsi adalah *first-class citizen*, Strategy sering kali cukup berupa **tipe fungsi + Map pemetaan**, tidak selalu butuh class dan interface OOP yang berat.

---

## 2. Contoh Sederhana

**Masalah:** Hitung total harga pesanan berdasarkan kanal penjualan: `regular` (diskon 10%) atau `wholesale` (potongan tetap Rp15.000, minimum total 0).

### Pseudocode

```text
type DiscountFn = function(subtotal) -> totalAfterDiscount

regularDiscount(subtotal) = round(subtotal * 0.9)
wholesaleDiscount(subtotal) = max(0, subtotal - 15000)

function checkout(subtotal, discountFn):
    if subtotal < 0: throw Error("Subtotal tidak valid")
    return discountFn(subtotal)
```

### Implementasi Kode Nyata (TypeScript)

```ts
type DiscountStrategy = (subtotalRupiah: number) => number

const regularDiscount: DiscountStrategy = (subtotal) => Math.round(subtotal * 0.9)
const wholesaleDiscount: DiscountStrategy = (subtotal) => Math.max(0, subtotal - 15_000)
const promoCapDiscount: DiscountStrategy = (subtotal) =>
  subtotal - Math.min(20_000, Math.round(subtotal * 0.2))

const STRATEGIES: Record<string, DiscountStrategy> = {
  regular: regularDiscount,
  wholesale: wholesaleDiscount,
  promo20: promoCapDiscount,
}

function calculateCheckoutTotal(subtotalRupiah: number, channel: string): number {
  if (!Number.isInteger(subtotalRupiah) || subtotalRupiah < 0) {
    throw new Error('Subtotal harus bilangan bulat non-negatif')
  }
  const strategy = STRATEGIES[channel]
  if (!strategy) {
    throw new Error(`Kanal diskon tidak dikenal: ${channel}`)
  }
  return strategy(subtotalRupiah)
}
```

---

## 3. Contoh Lebih Kompleks: *Multi-Provider Export Format* dengan Kontrak OOP

**Masalah:** Fitur "Export Laporan" harus mendukung format `CSV`, `JSON`, dan `Markdown Table` dengan streaming/header yang berbeda-beda.

### Implementasi Kode Nyata (Python)

```python
from typing import Protocol


class ExportStrategy(Protocol):
    def serialize(self, rows: list[dict[str, object]]) -> str: ...


class CsvExporter:
    def serialize(self, rows: list[dict[str, object]]) -> str:
        if not rows:
            return ""
        headers = list(rows[0].keys())
        lines = [",".join(headers)]
        for row in rows:
            lines.append(",".join(str(row[h]) for h in headers))
        return "\n".join(lines)


class MarkdownTableExporter:
    def serialize(self, rows: list[dict[str, object]]) -> str:
        if not rows:
            return ""
        headers = list(rows[0].keys())
        lines = [
            "| " + " | ".join(headers) + " |",
            "| " + " | ".join("---" for _ in headers) + " |",
        ]
        for row in rows:
            lines.append("| " + " | ".join(str(row[h]) for h in headers) + " |")
        return "\n".join(lines)


def generate_report(rows: list[dict[str, object]], exporter: ExportStrategy) -> str:
    return exporter.serialize(rows)
```

---

## 4. Studi Kasus Nyata: *Routing & Fee Calculation* di Payment Aggregator

Sebuah sistem kasir/e-commerce menghitung biaya admin (*payment fee*) dan memilih aturan validasi berbeda tergantung metode pembayaran (`qris`: 0.7%, `va_bank`: flat Rp4.000, `credit_card`: 2.9% + Rp2.000).

Dengan **Strategy Pattern**:
- Setiap metode pembayaran punya `FeeCalculator` masing-masing yang bisa diuji dengan *edge case* pembulatan mata uangnya sendiri.
- Ketika regulasi biaya QRIS berubah, developer hanya menyentuh `QrisFeeStrategy` tanpa risiko merusak perhitungan Virtual Account atau Kartu Kredit.

**Case umum lainnya di SWE:**
- Aturan diskon/promo (*percentage, fixed, tiered*), aturan ongkir, atau *tax engine* per negara.
- Algoritma kompresi, format ekspor laporan (`CSV/JSON/PDF`), atau strategi autentikasi (`JWT/APIKey/OAuth`).

---

## 5. Kombinasi dengan Pattern Lain

1. **Strategy + [Factory](01-factory.md) *(Pemilihan & Eksekusi Aturan Bersih)*:**
   - **Kenapa digabungkan:** Strategy memisahkan berbagai varian algoritma, tetapi pemanggil tetap butuh cara memilih strategi yang tepat dari kode kanal/negara/tipe input. **Factory** memetakan key tersebut (`channel -> Strategy`) di satu tempat.
   - **Masalah yang diselesaikan:** Menghilangkan duplikasi blok `if/switch` pemilihan algoritma di banyak endpoint, sekaligus menjaga setiap algoritma terisolasi untuk unit test.
2. **Strategy + [State Machine](08-state.md) *(Perilaku Berbeda di Setiap Status)*:**
   - **Kenapa digabungkan:** **State Machine** menentukan transisi status apa yang sah (`PENDING -> PAID -> SHIPPED`), sedangkan **Strategy** menentukan aturan perhitungan/aksi yang dijalankan pada fase tertentu (misal strategi perhitungan *refund penalty* berbeda saat status masih `PENDING` vs sudah `SHIPPED`).
   - **Masalah yang diselesaikan:** Mencegah class State membengkak dengan logika kalkulasi bisnis yang sering berubah.

---

## 6. Cek Pemahaman

1. Kapan kamu **tidak** perlu memakai Strategy Pattern? (Saat hanya ada 1 aturan dan belum ada indikasi variasi).
2. Bagaimana cara menghindari penyebaran `if/switch` pemilihan Strategy di banyak file? (Pusatkan di satu registry/map atau Factory).
3. Mengapa Strategy sangat cocok ditulis sebagai fungsi biasa (*higher-order function*) di TypeScript/Go/Python jika strateginya hanya punya satu operasi?
