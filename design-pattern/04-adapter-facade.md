---
type: Learning Lesson
title: 04 — Adapter & Facade
description: "Keduanya adalah Structural Pattern yang membungkus kode lain, tetapi tujuannya berbeda: - Adapter menerjemahkan antarmuka (interface) luar yang tidak cocok agar sesuai dengan kontrak domain kita. - Facade menyederhanakan"
tags:
  - design-pattern
status: active
generated:
  by: process:okf-bootstrap
  at: 2026-12-23T23:53:00+07:00
---

# 04 — Adapter & Facade

Keduanya adalah *Structural Pattern* yang membungkus kode lain, tetapi tujuannya berbeda:
- **Adapter** menerjemahkan antarmuka (*interface*) luar yang tidak cocok agar sesuai dengan kontrak domain kita.
- **Facade** menyederhanakan banyak langkah/subsistem yang rumit menjadi satu antarmuka ringkas.

---

## 1. Teori & Cara Kerja

| Pattern | Masalah yang Diselesaikan | Analogi |
| :--- | :--- | :--- |
| **Adapter** | Kamu sudah punya kontrak standar di aplikasimu, tetapi library/API baru punya nama method, satuan, atau format data berbeda | Colokan converter listrik (kaki 3 ke kaki 2) |
| **Facade** | Untuk menyelesaikan satu tugas bisnis, kamu harus memanggil 4–5 class/API berbeda dengan urutan ketat | Tombol "Mulai Rapat" yang menyalakan proyektor, meredupkan lampu, dan menurunkan layar sekaligus |

**Kapan Adapter dipakai:**
- Integrasi dengan SDK eksternal (payment gateway, kurir, email provider) agar tipe data/konvensi SDK luar tidak bocor ke logika bisnis inti.

**Kapan Facade dipakai:**
- Menyatukan alur kompleks lintas beberapa modul (misal `CheckoutFacade` atau `MediaUploadFacade`) sehingga caller cukup memanggil satu method bersih.

---

## 2. Contoh Sederhana (*Adapter*)

**Masalah:** Aplikasi kita menggunakan kontrak `quote(destination, weightGrams): Promise<number>` (berat dalam **gram**, harga dalam **rupiah**). Kurir baru (`KurirB`) hanya menyediakan SDK dengan berat dalam **kilogram** dan harga dalam **sen**.

### Pseudocode

```text
interface ShippingQuote:
    function quote(destination, weightGrams) -> rupiah

class KurirBAdapter implements ShippingQuote:
    constructor(kurirBApi): this.api = kurirBApi

    function quote(destination, weightGrams):
        res = this.api.getPrice({ city: destination, kg: weightGrams / 1000 })
        return res.cents / 100
```

### Implementasi Kode Nyata (TypeScript)

```ts
interface ShippingQuote {
  quote(destination: string, weightGrams: number): Promise<number> // rupiah
}

// SDK pihak ketiga yang bentuknya tidak cocok dengan domain kita
interface ExternalKurirBApi {
  getPrice(req: { cityCode: string; weightKg: number }): Promise<{ cents: number }>
}

class KurirBAdapter implements ShippingQuote {
  constructor(private readonly api: ExternalKurirBApi) {}

  async quote(destination: string, weightGrams: number): Promise<number> {
    if (!Number.isInteger(weightGrams) || weightGrams <= 0) {
      throw new Error('Berat harus bilangan bulat positif (gram)')
    }
    const res = await this.api.getPrice({
      cityCode: destination,
      weightKg: weightGrams / 1000,
    })
    return Math.round(res.cents / 100)
  }
}
```

---

## 3. Contoh Lebih Kompleks (*Facade*): Pipeline Pemrosesan Video/Gambar

**Masalah:** Setiap kali user mengunggah avatar, backend harus: (1) validasi MIME type & ukuran, (2) resize ke 3 ukuran, (3) hapus metadata EXIF (privasi lokasi GPS), (4) upload ke Object Storage, dan (5) kembalikan URL publiknya. Jika setiap controller memanggil 5 service itu langsung, duplikasi dan bug urutan pasti terjadi.

### Pseudocode

```text
class AvatarUploadFacade:
    constructor(validator, imageProcessor, storage): ...

    function uploadUserAvatar(userId, rawBytes, mimeType):
        validator.ensureValidImage(rawBytes, mimeType)
        stripped = imageProcessor.stripExif(rawBytes)
        thumbnail = imageProcessor.resize(stripped, 256, 256)
        url = storage.put("avatars/" + userId + ".webp", thumbnail)
        return url
```

### Implementasi Kode Nyata (Python)

```python
class AvatarUploadFacade:
    def __init__(self, validator, processor, storage) -> None:
        self._validator = validator
        self._processor = processor
        self._storage = storage

    def upload(self, user_id: str, raw_bytes: bytes, mime_type: str) -> str:
        self._validator.ensure_valid_image(raw_bytes, mime_type)
        clean_bytes = self._processor.strip_exif(raw_bytes)
        resized = self._processor.resize_webp(clean_bytes, size=256)
        key = f"avatars/{user_id}.webp"
        return self._storage.put_public(key, resized)
```

---

## 4. Studi Kasus Nyata: Migrasi Payment Gateway Tanpa Mengubah Kode Checkout

Sebuah startup awalnya hanya memakai `GatewayA`. Karena biaya transaksi atau kebutuhan metode pembayaran lokal baru, bisnis memutuskan menambah/beralih ke `GatewayB`.

- Jika di awal tim langsung memanggil `gatewayASdk.charge(...)` dan membaca `gatewayASdk.status_code` di puluhan tempat, migrasi akan menyakitkan dan berisiko tinggi.
- Dengan **Adapter**, seluruh modul checkout hanya mengenal interface internal `PaymentProvider.charge(amountIDR, orderId)` dan enum status internal (`PAID | PENDING | FAILED`). Menambah `GatewayB` cukup membuat `GatewayBAdapter` baru tanpa menyentuh logika checkout.

**Case umum lainnya di SWE:**
- **Adapter:** Menyatukan berbagai *storage provider* (S3, GCS, MinIO), *email provider* (SES, Resend, Postmark), atau *legacy SOAP/XML API* ke format JSON modern.
- **Facade:** `CheckoutFacade` (validasi stok + hitung ongkir + buat invoice + catat order), `AuthFacade` (verify password + buat JWT + catat login session).

---

## 5. Kombinasi dengan Pattern Lain

1. **Adapter + [Factory](01-factory.md) + [Strategy](06-strategy.md) *(Multi-Provider Routing Engine)*:**
   - **Kenapa digabungkan:** Di aplikasi pengiriman/pembayaran nyata, kamu punya banyak vendor (**Adapter** menyeragamkan API mereka), butuh memilih vendor berdasarkan aturan bisnis seperti ongkir termurah atau wilayah (**Strategy**), dan butuh membuat instance vendornya berdasarkan config (**Factory**).
   - **Masalah yang diselesaikan:** Memisahkan 3 tanggung jawab yang sering tercampur: *cara memilih vendor*, *cara menginstansiasi kredensial vendor*, dan *cara menerjemahkan format API vendor*.
2. **Facade + [Observer](07-observer-pubsub.md) *(Orkestrasi Sinkron + Efek Samping Asinkron)*:**
   - **Kenapa digabungkan:** `OrderPlacementFacade` mengoordinasikan langkah kritis yang harus sukses dalam transaksi (validasi stok, hitung total, simpan order), lalu mem-publish event ke **Observer/EventBus** untuk efek samping non-kritis (email, poin, analitik).
   - **Masalah yang diselesaikan:** Facade tetap ringkas sebagai koordinator alur utama tanpa membengkak menampung puluhan integrasi hilir.

---

## 6. Cek Pemahaman

1. Apa perbedaan utama antara *Adapter* dan *Facade*?
2. Mengapa menerjemahkan error & tipe data SDK luar di dalam Adapter melindungi domain dari *vendor lock-in*?
3. Kapan sebuah Facade justru berubah menjadi *God Class* yang terlalu besar? (Ketika ia mulai menampung logika bisnis baru, bukan sekadar mengorkestrasi subsistem).
