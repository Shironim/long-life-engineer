---
type: Learning Lesson
title: 01 — Factory Pattern
description: Factory memusatkan logika pembuatan objek atau pemilihan implementasi di satu tempat, sehingga kode pemanggil tidak perlu tahu kelas konkret apa yang dibuat atau bagaimana detail konfigurasinya disusun.
tags:
  - design-pattern
status: active
generated:
  by: process:okf-bootstrap
  at: 2026-12-23T23:53:00+07:00
---

# 01 — Factory Pattern

**Factory** memusatkan logika pembuatan objek atau pemilihan implementasi di satu tempat, sehingga kode pemanggil tidak perlu tahu kelas konkret apa yang dibuat atau bagaimana detail konfigurasinya disusun.

---

## 1. Teori & Cara Kerja

Tanpa Factory, kode yang butuh membuat objek berdasarkan kondisi (`if type == "s3" ... else if type == "local" ...`) akan tersebar di banyak file. Setiap kali ada varian baru (misalnya `"gcs"`), kamu harus mencari dan mengedit semua `if/switch` tersebut.

Dengan Factory:
- Pemanggil cukup memanggil `createStorage(config)` dan menerima interface `Storage`.
- Detail konstruksi, validasi config, dan pemilihan kelas konkret terkumpul di satu fungsi/pabrik.

| Varian | Bentuk | Kapan Dipakai |
| :--- | :--- | :--- |
| **Simple Factory** | Satu fungsi/method `create(type)` | Paling umum di TS/Go/Python; cukup untuk 90% kasus |
| **Factory Method** | Subclass atau provider meng-override cara pembuatan objek | Framework/library yang memberi ekstensi ke pengguna |
| **Abstract Factory** | Membuat satu *keluarga* objek yang saling terkait (misal UI Light vs Dark theme) | Saat beberapa komponen harus konsisten satu tema/provider |

**Kapan dipakai:**
- Tipe objek baru ditentukan saat *runtime* (dari env var, database config, atau payload user yang tervalidasi).
- Pembuatan objek butuh logika setup atau validasi awal yang tidak boleh diduplikasi.

**Kapan dihindari:**
- Hanya ada 1 implementasi dan tidak ada variasi konstruksi—cukup panggil constructor/fungsi biasa.

---

## 2. Contoh Sederhana

**Masalah:** Buat instance `StorageClient` (lokal disk untuk dev, S3 untuk produksi) berdasarkan `env.STORAGE_DRIVER`.

### Pseudocode

```text
interface Storage:
    function upload(key, bytes)

function createStorage(config):
    if config.driver == "local":
        return new LocalStorage(config.baseDir)
    else if config.driver == "s3":
        return new S3Storage(config.bucket, config.region)
    else:
        throw Error("Unsupported storage driver: " + config.driver)
```

### Implementasi Kode Nyata (Go)

```go
package main

import (
	"fmt"
	"os"
)

type Storage interface {
	Save(name string, data []byte) error
}

type LocalStorage struct{ Dir string }
func (l LocalStorage) Save(name string, data []byte) error {
	fmt.Println("Saved locally:", l.Dir+"/"+name)
	return nil
}

type S3Storage struct{ Bucket string }
func (s S3Storage) Save(name string, data []byte) error {
	fmt.Println("Uploaded to S3 bucket:", s.Bucket, name)
	return nil
}

func NewStorage(driver string) (Storage, error) {
	switch driver {
	case "local":
		return LocalStorage{Dir: "./uploads"}, nil
	case "s3":
		return S3Storage{Bucket: os.Getenv("S3_BUCKET")}, nil
	default:
		return nil, fmt.Errorf("unknown storage driver: %s", driver)
	}
}
```

---

## 3. Contoh Lebih Kompleks: *Registry-Based Factory* (Tanpa `switch` yang Membengkak)

**Masalah:** Aplikasi mendukung banyak *webhook parser* (Stripe, Midtrans, Xendit, GitHub, Slack). Daripada membuat blok `switch` sepanjang 100 baris, gunakan **Map Registry** agar setiap parser mendaftarkan dirinya atau dipetakan secara deklaratif.

### Pseudocode

```text
registry = Map<ProviderName, ParserConstructor>()

function registerParser(name, constructorFn):
    registry.set(name, constructorFn)

function createParser(name, secret):
    constructorFn = registry.get(name)
    if constructorFn == null:
        throw Error("Unknown provider")
    return constructorFn(secret)
```

### Implementasi Kode Nyata (TypeScript)

```ts
interface WebhookParser {
  parse(rawBody: string, signature: string): { eventId: string; type: string }
}

type ParserFactoryFn = (secret: string) => WebhookParser

const parserRegistry = new Map<string, ParserFactoryFn>([
  ['stripe', secret => ({
    parse: (body) => ({ eventId: 'evt_stripe', type: `verified:${secret.slice(0, 2)}:${body.length}` }),
  })],
  ['midtrans', secret => ({
    parse: (body) => ({ eventId: 'evt_midtrans', type: `verified:${secret.slice(0, 2)}:${body.length}` }),
  })],
])

function createWebhookParser(provider: string, secret: string): WebhookParser {
  const factory = parserRegistry.get(provider)
  if (!factory) {
    throw new Error(`Unsupported webhook provider: ${provider}`)
  }
  return factory(secret)
}
```

---

## 4. Studi Kasus Nyata: *Multi-Tenant Notification Channel Factory*

Di aplikasi SaaS B2B, setiap tenant bisa memilih kanal notifikasi insiden yang berbeda (`email`, `slack`, `webhook`, `sms`) yang tersimpan di database konfigurasi tenant.

Saat alert terjadi, worker cukup memanggil `NotificationFactory.create(tenant.channelConfig)`. Worker utama tidak pernah peduli cara otentikasi Slack OAuth maupun SMTP pooling—semua kompleksitas inisialisasi dan validasi kredensial terenkapsulasi di dalam Factory, dan penambahan kanal baru (misal `discord`) tidak menyentuh logika pengiriman worker sama sekali.

**Case umum lainnya di SWE:**
- Memilih driver penyimpanan (`LocalStorage` di dev vs `S3Storage` di produksi).
- Membuat parser file impor berdasarkan ekstensi (`.csv`, `.xlsx`, `.json`).
- Memilih *database dialect* atau *queue client* berdasarkan environment config.

---

## 5. Kombinasi dengan Pattern Lain

Factory hampir jarang berdiri sendirian di sistem produksi; ia biasanya menjadi "pintu masuk" bagi pattern lain:

1. **Factory + [Strategy](06-strategy.md) *(Memilih Aturan Bisnis Saat Runtime)*:**
   - **Kenapa digabungkan:** Strategy memisahkan tiap algoritma (misal aturan ongkir atau diskon), tetapi *tetap harus ada yang memutuskan strategi mana yang dipakai* berdasarkan input/config. Factory memegang keputusan itu di satu tempat.
   - **Masalah yang diselesaikan:** Mencegah blok `if/switch (channel)` tersebar di puluhan controller/service. Pemanggil cukup meminta ke `DiscountFactory.get(channel)` lalu mengeksekusi strateginya.
2. **Factory + [Adapter](04-adapter-facade.md) *(Multi-Vendor Integration)*:**
   - **Kenapa digabungkan:** Ketika aplikasi mendukung beberapa penyedia eksternal (Stripe, Midtrans, Xendit), masing-masing dibungkus dengan **Adapter** agar kontraknya seragam (`PaymentProvider`), lalu **Factory** memilih Adapter mana yang diinstansiasi sesuai metode pembayaran atau negara user.
   - **Masalah yang diselesaikan:** Modul checkout terbebas dari ketergantungan vendor (*vendor lock-in*) sekaligus terbebas dari logika pemilihan kredensial tiap vendor.
3. **Factory + [Dependency Injection](03-singleton-dependency-injection.md) *(Per-Request / Dynamic Dependency)*:**
   - **Kenapa digabungkan:** DI container menyuntikkan resource jangka panjang (seperti DB pool) ke dalam Factory, lalu service menerima Factory tersebut untuk membuat objek baru yang butuh parameter dinamis per-request (misal `TenantClientFactory.forTenant(tenantId)`).

---

## 6. Cek Pemahaman

1. Masalah apa yang diselesaikan Factory dibanding langsung memanggil `new S3Storage()` di mana-mana?
2. Kapan *Registry-Based Factory* (`Map<string, Constructor>`) lebih bersih daripada blok `switch/case`?
3. Mengapa Factory tetap harus melempar error eksplisit (*fail fast*) jika menerima tipe yang tidak dikenal?
