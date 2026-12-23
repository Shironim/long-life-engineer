---
type: Learning Lesson
title: 05 — Decorator Pattern
description: Decorator membungkus sebuah objek/fungsi dengan objek/fungsi lain yang memiliki kontrak yang sama, untuk menambahkan perilaku baru (logging, caching, retry, metrics, auth) secara berlapis saat runtime tanpa mengubah kode
tags:
  - design-pattern
status: active
generated:
  by: process:okf-bootstrap
  at: 2026-12-23T23:53:00+07:00
---

# 05 — Decorator Pattern

**Decorator** membungkus sebuah objek/fungsi dengan objek/fungsi lain yang memiliki **kontrak yang sama**, untuk menambahkan perilaku baru (*logging, caching, retry, metrics, auth*) secara berlapis saat *runtime* tanpa mengubah kode aslinya.

---

## 1. Teori & Cara Kerja

Bayangkan HTTP Middleware di Express, Gin, atau FastAPI—atau fungsi pembungkus `withLogging(withRetry(httpClient))`. Itulah bentuk paling populer dari Decorator.

Cara kerjanya:
1. Ada kontrak dasar (misal `HttpClient` dengan method `get(url)`).
2. Implementasi inti menjalankan tugas sebenarnya (`FetchHttpClient`).
3. Setiap Decorator juga mengimplementasikan `HttpClient`, menyimpan referensi ke `inner: HttpClient`, menjalankan logika tambahan sebelum/sesudah memanggil `inner.get(url)`, lalu mengembalikan hasilnya.

| Aspek | Decorator | Subclassing / Inheritance |
| :--- | :--- | :--- |
| Kombinasi fitur (*Retry + Cache + Log*) | Tinggal bungkus berlapis secara dinamis | Harus membuat kelas baru tiap kombinasi |
| Mengubah kode asli | Tidak perlu | Tidak, tapi terikat kuat ke parent class |
| Urutan eksekusi | Fleksibel (misal `Cache(Retry(Client))` vs `Retry(Cache(Client))`) | Kaku |

**Kapan dipakai:**
- Menambahkan *cross-cutting concerns* (caching, logging, metrics, rate limiting, retry) ke service atau HTTP client.

**Kapan dihindari:**
- Terlalu banyak lapisan decorator (7–10 lapis) membuat *stack trace* dan alur eksekusi sulit dilacak saat debugging.

---

## 2. Contoh Sederhana

**Masalah:** Tambahkan pencatatan durasi eksekusi (*timing log*) di sekitar `ProductRepository.findById` tanpa mengedit class `PostgresProductRepo`.

### Pseudocode

```text
interface ProductRepo:
    function findById(id)

class TimedProductRepo implements ProductRepo:
    constructor(innerRepo, logger): ...

    function findById(id):
        start = now()
        result = this.innerRepo.findById(id)
        this.logger.info("findById took " + (now() - start) + "ms")
        return result
```

### Implementasi Kode Nyata (Go)

```go
package main

import (
	"fmt"
	"time"
)

type ProductFinder interface {
	FindByID(id string) (string, error)
}

type DBProductFinder struct{}
func (d DBProductFinder) FindByID(id string) (string, error) {
	time.Sleep(15 * time.Millisecond) // simulasi query DB
	return "Sepatu Lari", nil
}

// Decorator yang membungkus ProductFinder
type TimedProductFinder struct {
	inner ProductFinder
}

func (t TimedProductFinder) FindByID(id string) (string, error) {
	start := time.Now()
	res, err := t.inner.FindByID(id)
	fmt.Printf("FindByID(%s) took %v\n", id, time.Since(start))
	return res, err
}

func main() {
	var finder ProductFinder = TimedProductFinder{inner: DBProductFinder{}}
	_, _ = finder.FindByID("SKU-1")
}
```

---

## 3. Contoh Lebih Kompleks: Menyusun *Retry* + *Caching* Decorator

**Masalah:** Kamu punya `ExchangeRateClient` yang memanggil API kurs eksternal. Kita ingin:
1. Cek cache dulu (jika ada, langsung kembalikan).
2. Jika cache miss, panggil API dengan retry maksimal 3 kali jika error jaringan sementara.

**Perhatikan urutan pembungkusannya:** `CachedClient(RetryingClient(RealClient))`. Jika urutannya terbalik (`RetryingClient(CachedClient)`), cache miss tidak akan di-retry dengan benar atau cache hit tetap melewati layer retry.

### Implementasi Kode Nyata (TypeScript)

```ts
interface RateClient {
  getUsdToIdr(): Promise<number>
}

class RetryingRateClient implements RateClient {
  constructor(private readonly inner: RateClient, private readonly maxRetries = 3) {}

  async getUsdToIdr(): Promise<number> {
    let lastErr: unknown
    for (let attempt = 1; attempt <= this.maxRetries; attempt++) {
      try {
        return await this.inner.getUsdToIdr()
      } catch (err) {
        lastErr = err
      }
    }
    throw lastErr
  }
}

class CachedRateClient implements RateClient {
  private cached: { value: number; expiresAt: number } | null = null

  constructor(private readonly inner: RateClient, private readonly ttlMs = 60_000) {}

  async getUsdToIdr(): Promise<number> {
    if (this.cached && Date.now() < this.cached.expiresAt) {
      return this.cached.value
    }
    const fresh = await this.inner.getUsdToIdr()
    this.cached = { value: fresh, expiresAt: Date.now() + this.ttlMs }
    return fresh
  }
}
```

---

## 4. Studi Kasus Nyata: *HTTP Middleware Pipeline* pada API Server

Di hampir semua web framework (Express, Hono, Go `net/http`, FastAPI), setiap HTTP handler dibungkus oleh serangkaian Decorator (*middleware*):
`RequestID -> StructuredLogger -> RateLimiter -> AuthGuard -> BusinessHandler`.

Setiap lapisan memiliki kontrak yang sama (`(req, next) => res`), tidak tahu apa yang dilakukan lapisan di dalamnya, dan bisa dipasang atau dilepas per-route tanpa mengubah kode bisnis handler sama sekali.

**Case umum lainnya di SWE:**
- Menambahkan *Caching*, *Retry + Exponential Backoff*, *Circuit Breaker*, atau *Metrics Timing* pada Repository / External HTTP Client.
- Membungkus *Stream I/O* (misal `BufferedReader(GzipReader(FileReader))`).

---

## 5. Kombinasi dengan Pattern Lain

1. **Decorator + [Adapter](04-adapter-facade.md) *(Resilient External Integration)*:**
   - **Kenapa digabungkan:** **Adapter** menerjemahkan kontrak API luar menjadi interface internal (misal `ShippingQuote`), lalu **Decorator** membungkus Adapter tersebut untuk menambahkan *timeout*, *retry*, dan *caching* tanpa mengotori kode penerjemahan API di dalam Adapter.
   - **Masalah yang diselesaikan:** Kode translasi SDK tetap bersih (Single Responsibility), dan kebijakan resiliensi (retry/cache) bisa dipakai ulang untuk semua Adapter vendor yang berbeda.
2. **Decorator + [Dependency Injection](03-singleton-dependency-injection.md) / [Builder](02-builder.md) *(Perakitan Lapisan Terpusat)*:**
   - **Kenapa digabungkan:** Di Composition Root (atau via `ClientBuilder`), objek dasar dibungkus berlapis dengan Decorator sebelum disuntikkan ke service.
   - **Masalah yang diselesaikan:** Service pemanggil tetap hanya melihat interface `ProductRepo` dan tidak pernah tahu atau peduli apakah caching/logging sedang aktif di lingkungan tersebut.

---

## 6. Cek Pemahaman

1. Mengapa Decorator wajib mengimplementasikan interface/kontrak yang sama dengan objek yang dibungkusnya?
2. Mengapa urutan pembungkusan `Cached(Retrying(Client))` berbeda perilakunya dengan `Retrying(Cached(Client))`?
3. Apa analogi paling umum dari Decorator di pengembangan backend web?
