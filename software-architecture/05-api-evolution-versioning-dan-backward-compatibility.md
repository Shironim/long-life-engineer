---
type: Learning Lesson
title: "05 — API Evolution, Versioning & Backward Compatibility"
description: Mempelajari pola Expand-and-Contract, perbandingan evolusi skema REST vs gRPC/Protobuf vs GraphQL, peran Schema Registry, serta strategi graceful deprecation agar perubahan kontrak API berjalan zero-downtime.
tags:
  - software-architecture
status: active
generated:
  by: process:swarm-expansion
  at: 2026-12-29T12:45:00+07:00
---

# 05 — API Evolution, Versioning & Backward Compatibility

Di sistem produksi, klien (aplikasi mobile iOS/Android yang jarang di-update pengguna, partner B2B, atau microservice lain) **tidak pernah ter-upgrade secara serentak** dengan server. Satu perubahan *breaking*—seperti mengganti nama *field* `price` menjadi `amount` atau mengubah tipe `string` menjadi `number`—dapat langsung melumpuhkan ribuan pengguna aktif. Disiplin **API Evolution** bertujuan meminimalkan kebutuhan *breaking version* (`v2`, `v3`) dan memastikan setiap perubahan berjalan *zero-downtime*.

---

## 1. Expand-and-Contract Pattern (Parallel Change)

Ketika harus mengubah struktur field atau tipe data pada API atau *event schema*, **jangan pernah mengubah secara langsung (*in-place breaking change*)**. Gunakan 3 fase **Expand-and-Contract**:

```mermaid
flowchart LR
    P1["Fase 1: EXPAND\nTambah field baru (price_detail)\nPertahankan field lama (price)\nServer tulis keduanya & baca keduanya"]
    P2["Fase 2: MIGRATE\nPantau telemetri konsumen\nMigrasikan semua klien/mobile\nke field baru (price_detail)"]
    P3["Fase 3: CONTRACT\nVerifikasi traffic field lama = 0%\nHapus field lama (price)\nsetelah masa sunset selesai"]

    P1 --> P2 --> P3
```

1. **Expand (Additive Only):** Tambahkan field baru yang bersifat *optional* (mis. `price_money: { amount: 50000, currency: "IDR" }`) sambil tetap mengisi dan menerima field lama (`price: 50000`).
2. **Migrate:** Ubah semua konsumen agar membaca dan menulis field baru. Pantau metrik penggunaan field lama di *API Gateway* atau *server logs*.
3. **Contract:** Hanya setelah penggunaan field lama benar-benar nol (atau melewati tanggal *sunset* resmi), hapus field lama dari kontrak dan kode.

---

## 2. Perbandingan Evolusi Skema: REST vs gRPC/Protobuf vs GraphQL

| Dimensi | REST (JSON / OpenAPI) | gRPC / Protocol Buffers | GraphQL |
| :--- | :--- | :--- | :--- |
| **Identitas Field** | Nama string JSON (`"total_price"`) | **Tag number integer** (`int64 total_price = 3;`) | Nama field di *Schema SDL* |
| **Strategi Versioning Umum** | URL path (`/v1/`, `/v2/`) atau Header (`Accept`) | Package version (`orders.v1`, `orders.v2`) + *additive evolution* | **Versionless evolution** (pakai `@deprecated(reason: "...")`) |
| **Perubahan Aman (*Backward Compatible*)** | Tambah field opsional di response; tambah parameter opsional di request | Tambah field dengan tag number baru; ganti nama field (tag tetap sama) | Tambah field/type baru; tambah argumen opsional |
| **Perubahan Berbahaya (*Breaking*)** | Hapus/rename field, ubah tipe data, perketat validasi request | **Reuse tag number lama**, ubah wire type (mis. `int32` → `string`) | Hapus field, ubah field nullable → non-null (`!`) di input |
| **Jebakan Khas** | Klien gagal parse jika tidak menerapkan *Tolerant Reader* | Lupa menandai tag lama dengan `reserved` sehingga tertimpa | Query klien *over-fetching* atau *deep nesting* setelah skema tumbuh |

### Catatan Khusus Protobuf (`reserved`)
Di Protobuf, jika field `2` dihapus pada fase *Contract*, **wajib** menandainya sebagai `reserved`:
```protobuf
message OrderPrice {
  reserved 2;
  reserved "legacy_price_idr";

  string order_id = 1;
  Money total_money = 3; // Field baru dari fase Expand
}
```
Jika tidak di-`reserved`, engineer lain 6 bulan kemudian bisa memakai nomor tag `2` untuk field baru dan menyebabkan **korupsi data biner diam-diam** pada pesan lama.

---

## 3. Schema Registry & Contract Testing

Untuk arsitektur berbasis event (Kafka) maupun API antar tim, pemeriksaan manual saat *code review* tidak cukup:
- **Schema Registry (Confluent / Buf Schema Registry):** Bertindak sebagai penjaga gerbang (*compatibility gate*) di CI/CD. Ia otomatis menolak pendaftaran skema baru yang melanggar aturan:
  - **Backward Compatible:** Konsumen baru dapat membaca data yang ditulis produsen lama (upgrade konsumen dulu).
  - **Forward Compatible:** Konsumen lama dapat membaca data yang ditulis produsen baru (upgrade produsen dulu).
  - **Full Compatible:** Keduanya aman—standar emas untuk sistem terdistribusi *rolling deployment*.
- **Consumer-Driven Contract Testing (mis. Pact) & OpenAPI Diff (`oasdiff` / `buf breaking`):** Jalankan pengecekan otomatis di PR untuk memblokir penghapusan atau perubahan tipe field yang masih dipakai konsumen aktif.

---

## 4. Contoh Implementasi: Dual-Field Adapter & Graceful Deprecation (TypeScript)

```ts
// Representasi respons pada fase EXPAND (mendukung klien lama & baru)
export interface ProductResponseV1 {
  readonly id: string;
  readonly name: string;
  /** @deprecated Gunakan `priceMoney`. Akan dihapus pada 2027-06-01. */
  readonly price: number;
  readonly priceMoney: {
    readonly amount: number;
    readonly currency: "IDR" | "USD";
  };
}

export interface HttpResponse<T> {
  readonly status: number;
  readonly headers: Record<string, string>;
  readonly body: T;
}

export function buildProductResponse(
  id: string,
  name: string,
  amount: number,
  currency: "IDR" | "USD",
  clientRequestedLegacyField: boolean
): HttpResponse<ProductResponseV1> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };

  // Standar RFC 8594 (Sunset) & RFC 9745 (Deprecation) untuk komunikasi terukur
  if (clientRequestedLegacyField) {
    headers["Deprecation"] = "true";
    headers["Sunset"] = "Tue, 01 Jun 2027 00:00:00 GMT";
    headers["Link"] = '<https://docs.example.com/migrations/price-money>; rel="deprecation"';
  }

  return {
    status: 200,
    headers,
    body: {
      id,
      name,
      price: amount, // Dipertahankan selama masa transisi Expand-and-Contract
      priceMoney: { amount, currency },
    },
  };
}
```

---

## 5. Graceful Deprecation Lifecycle

Mematikan endpoint atau field lama bukan sekadar menulis pengumuman di Slack. Prosedur standar produksi:
1. **Instrumentasi & Observabilitas:** Catat metrik per `client_id` / `app_version` yang masih memanggil endpoint/field usang.
2. **Sinyal Mesin (*Machine-Readable Headers*):** Kirim header HTTP `Deprecation`, `Sunset`, dan `Link` ke panduan migrasi (atau direktif `@deprecated` di GraphQL).
3. **Komunikasi Proaktif:** Kirim notifikasi langsung ke pemilik *client_id* yang masih aktif menggunakan versi lama (3–6 bulan sebelumnya untuk API publik/mobile).
4. **Scream Test / Brownout Terjadwal:** Sebelum penghapusan permanen, lakukan *brownout* singkat (mis. mengembalikan `410 Gone` selama 15 menit pada jam non-puncak yang sudah diumumkan) untuk mendeteksi konsumen "hantu" yang melewatkan email.
5. **Sunset & Cleanup:** Hapus kode lama dan tandai *field/tag* sebagai `reserved`.

---

## 6. Failure Modes & Anti-Patterns

1. **Hyrum's Law Diabaikan:** *"Dengan jumlah pengguna API yang cukup banyak, tidak peduli apa yang dijanjikan dalam kontrak—semua perilaku sistem yang dapat diamati akan menjadi ketergantungan seseorang."* Contoh: Mengubah urutan default list yang tidak didokumentasikan atau mengubah format pesan error teks yang ternyata di-`regex` oleh klien.
2. **Version Sprawl (`/v1`, `/v2`, `/v3`, `/v4` Hidup Bersamaan):** Setiap perubahan kecil memicu versi mayor baru sehingga tim harus memelihara 4 salinan *controller* dan *bugfix* yang sama. Utamakan evolusi aditif (*Expand-and-Contract*) sebelum membuat versi mayor baru.
3. **Strict Deserialization di Klien:** Klien melempar *exception* saat menerima *unknown JSON field* dari server. Klien wajib menerapkan pola **Tolerant Reader** (abaikan field baru yang belum dikenal) agar server bebas melakukan perubahan aditif.
4. **Perubahan Semantik Tanpa Perubahan Struktur:** Tipe field tetap `integer`, tetapi maknanya berubah diam-diam dari **Rupiah penuh** (`50000`) menjadi **sen/minor unit** (`5000000`). *Schema validator* tidak akan menangkapnya, tetapi transaksi keuangan langsung meleset 100x lipat! Selalu buat field baru untuk perubahan semantik.

---

## 7. Decision Checklist

- [ ] Apakah perubahan API ini dapat dilakukan secara **aditif (*Expand-and-Contract*)** tanpa memaksa versi mayor baru (`/v2`)?
- [ ] Apakah kita memastikan **tidak ada perubahan semantik** (satuan, zona waktu, makna `null` vs `0`) pada field yang sudah ada?
- [ ] Apakah CI sudah menjalankan pemeriksaan *breaking change* otomatis (`oasdiff`, `buf breaking`, atau Schema Registry compatibility check)?
- [ ] Apakah klien yang mengonsumsi API kita menerapkan **Tolerant Reader** (aman terhadap penambahan field baru)?
- [ ] Untuk fitur yang akan dihapus, apakah kita sudah memiliki telemetri konsumen, header `Deprecation`/`Sunset`, dan rencana *brownout* sebelum *contract*?

---

**Navigasi:** [← 04 — Event-Driven Architecture, CQRS & Saga](04-event-driven-architecture-cqrs-dan-saga.md) | [Indeks Track](README.md) | [Lanjut ke 06 — ADR, RFC, Technical Debt & Refactoring →](06-adr-rfc-technical-debt-dan-refactoring.md)
