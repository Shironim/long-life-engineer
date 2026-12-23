---
type: Learning Lesson
title: 02 — Builder Pattern
description: Builder memisahkan proses konstruksi objek yang kompleks dari representasinya, sehingga objek dengan banyak opsi opsional dapat dirangkai langkah demi langkah secara terbaca dan aman.
tags:
  - design-pattern
status: active
generated:
  by: process:okf-bootstrap
  at: 2026-12-23T23:53:00+07:00
---

# 02 — Builder Pattern

**Builder** memisahkan proses konstruksi objek yang kompleks dari representasinya, sehingga objek dengan banyak opsi opsional dapat dirangkai langkah demi langkah secara terbaca dan aman.

---

## 1. Teori & Cara Kerja

Pernah melihat pemanggilan fungsi seperti ini?
`createReport("sales", "2026-01", "2026-02", true, false, null, "IDR", 100, true)`
Pola ini disebut *telescoping constructor*—sangat rawan salah urutan argumen dan sulit dibaca.

Builder mengatasinya dengan:
1. Menyediakan method berantai (*fluent chaining*) yang deskriptif: `.dateRange(...)`, `.currency("IDR")`, `.includeTax()`.
2. Menunda pembuatan/eksekusi objek final hingga method `.build()` dipanggil—di titik inilah validasi kombinasi opsi dilakukan sekaligus.

**Catatan per bahasa:**
- Di **TypeScript/Python**, untuk objek data sederhana dengan banyak properti opsional, *options object* (`createReport({ type: 'sales', currency: 'IDR' })`) atau *keyword arguments* sering sudah cukup tanpa class Builder.
- Builder sangat bersinar ketika **urutan penyusunan bertahap** atau **validasi lintas-field** penting (seperti *SQL Query Builder*, *HTTP Request Builder*, atau *Test Data Factory*).

---

## 2. Contoh Sederhana

**Masalah:** Susun konfigurasi HTTP Request dengan header, query params, dan timeout secara bertahap.

### Pseudocode

```text
class RequestBuilder:
    url = ""
    method = "GET"
    headers = {}
    timeoutMs = 5000

    function setUrl(u): this.url = u; return this
    function setMethod(m): this.method = m; return this
    function addHeader(k, v): this.headers[k] = v; return this
    function setTimeout(ms): this.timeoutMs = ms; return this

    function build():
        if url == "": throw Error("URL wajib diisi")
        return { url, method, headers, timeoutMs }
```

### Implementasi Kode Nyata (TypeScript)

```ts
class HttpRequestBuilder {
  private method: 'GET' | 'POST' = 'GET'
  private headers: Record<string, string> = {}
  private timeoutMs = 5000

  constructor(private readonly url: string) {}

  post(): this {
    this.method = 'POST'
    return this
  }

  withHeader(key: string, value: string): this {
    this.headers[key] = value
    return this
  }

  withTimeout(ms: number): this {
    if (ms <= 0) throw new Error('Timeout harus > 0 ms')
    this.timeoutMs = ms
    return this
  }

  build() {
    if (!this.url.startsWith('https://')) {
      throw new Error('URL wajib menggunakan HTTPS')
    }
    return {
      url: this.url,
      method: this.method,
      headers: { ...this.headers },
      timeoutMs: this.timeoutMs,
    }
  }
}

const req = new HttpRequestBuilder('https://api.example.com/orders')
  .post()
  .withHeader('Authorization', 'Bearer <TOKEN>')
  .withTimeout(3000)
  .build()
```

---

## 3. Contoh Lebih Kompleks: *Parameterized SQL Query Builder* (Anti SQL Injection)

**Masalah:** Endpoint pencarian produk punya filter opsional (`category`, `minPrice`, `maxPrice`, `search`). Merangkai string SQL manual dengan `+` berisiko SQL Injection dan salah tanda `AND`/`WHERE`.

Builder mengumpulkan klausa `WHERE` dan array `params` secara terpisah, lalu menghasilkan query berparameter (`$1, $2, ...`) yang aman saat `.build()` dipanggil.

### Pseudocode

```text
class QueryBuilder(table):
    conditions = []
    params = []
    limitVal = 20

    function whereEq(column, value):
        append value to params
        append (column + " = $" + length(params)) to conditions
        return this

    function build():
        sql = "SELECT * FROM " + table
        if conditions is not empty:
            sql += " WHERE " + join(conditions, " AND ")
        sql += " LIMIT " + limitVal
        return { sql, params }
```

### Implementasi Kode Nyata (Python)

```python
class ProductQueryBuilder:
    def __init__(self) -> None:
        self._clauses: list[str] = []
        self._params: list[object] = []
        self._limit = 20

    def filter_category(self, category: str | None) -> "ProductQueryBuilder":
        if category:
            self._params.append(category)
            self._clauses.append(f"category = ${len(self._params)}")
        return self

    def min_price(self, cents: int | None) -> "ProductQueryBuilder":
        if cents is not None:
            self._params.append(cents)
            self._clauses.append(f"price_cents >= ${len(self._params)}")
        return self

    def limit(self, n: int) -> "ProductQueryBuilder":
        if not 1 <= n <= 100:
            raise ValueError("limit harus di antara 1..100")
        self._limit = n
        return self

    def build(self) -> tuple[str, list[object]]:
        sql = "SELECT id, name, price_cents FROM products"
        if self._clauses:
            sql += " WHERE " + " AND ".join(self._clauses)
        sql += f" ORDER BY id DESC LIMIT {self._limit}"
        return sql, list(self._params)


sql, params = (
    ProductQueryBuilder()
    .filter_category("electronics")
    .min_price(100_000)
    .limit(10)
    .build()
)
```

---

## 4. Studi Kasus Nyata: *Test Data Builder* di Automated Testing

Dalam integration test, membuat objek `Order` yang valid sering membutuhkan puluhan field (`customer`, `items`, `shippingAddress`, `paymentStatus`, `timestamps`). Jika setiap test menulis objek literal 40 baris, test menjadi sulit dibaca dan rapuh setiap kali skema berubah.

Dengan **OrderTestBuilder**, setiap test hanya menimpa field yang relevan dengan skenario yang diuji (misalnya `new OrderBuilder().withStatus('EXPIRED').withTotal(0).build()`), sementara field lain diisi default yang konsisten dan valid di satu tempat.

**Case umum lainnya di SWE:**
- *Dynamic SQL / Elasticsearch Query Builder* (menambah filter `WHERE` secara kondisional).
- *HTTP Request / SDK Client Config Builder* (menambahkan header, timeout, retry policy bertahap).
- *PDF / Email / Notification Payload Builder* dengan banyak blok opsional.

---

## 5. Kombinasi dengan Pattern Lain

1. **Builder + [Decorator](05-decorator.md) *(Merakit Pipeline Client/Middleware)*:**
   - **Kenapa digabungkan:** Membungkus objek secara manual (`new Logging(new Retry(new Cache(new Client())))`) sulit dibaca. Builder menyediakan API fluent seperti `new HttpClientBuilder().withCache(60).withRetry(3).withLogging().build()` yang di dalamnya membungkus decorator sesuai urutan yang benar.
   - **Masalah yang diselesaikan:** Mencegah kesalahan urutan pembungkusan decorator dan menyembunyikan kompleksitas *nested constructor* dari developer lain.
2. **Builder + [Factory](01-factory.md) *(Preset + Kustomisasi)*:**
   - **Kenapa digabungkan:** Factory menyediakan titik awal preset yang sudah terkonfigurasi untuk skenario umum (misal `ReportBuilderFactory.monthlySales()`), lalu pemanggil memakai **Builder** untuk menyesuaikan filter tambahan (`.forRegion('ID').limit(50).build()`).
   - **Masalah yang diselesaikan:** Menghindari duplikasi setup default berulang sambil tetap memberi fleksibilitas penuh pada caller.

---

## 6. Cek Pemahaman

1. Kapan kamu cukup memakai *options object* (`fn({ a, b })`) dibanding membuat class Builder penuh?
2. Mengapa validasi lintas-field lebih aman ditaruh di method `.build()` daripada di setiap setter?
3. Bagaimana Builder pada contoh SQL di atas mencegah kerentanan SQL Injection?
