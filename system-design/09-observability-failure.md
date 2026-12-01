# 09 — Observability & Failure Handling

Di sistem terdistribusi, **kegagalan parsial adalah kondisi normal**: jaringan bisa lambat, API pihak ketiga bisa down, atau satu dependensi bisa timeout. **Observability** membuatmu tahu *apa yang terjadi dan di mana macetnya*, sedangkan **Failure Handling** mencegah satu komponen yang sakit menjatuhkan seluruh sistem (*cascading failure*).

---

## 1. Teori & Cara Kerja

### Tiga Pilar Observability
1. **Structured Logs (JSON):** Catat log dalam format terstruktur (bukan teks bebas), wajib menyertakan `request_id` / `trace_id`, `user_id` (bukan data sensitif/password!), `duration_ms`, dan `error_code`.
2. **Metrics (Angka Teragregasi):** Pantau **RED Metrics** di setiap layanan:
   - **R**ate (request per detik)
   - **E**rrors (persentase `4xx` / `5xx`)
   - **D**uration (latensi **p50, p95, p99**—jangan hanya rata-rata karena rata-rata menyembunyikan user yang menunggu 10 detik!).
3. **Distributed Tracing:** Melacak perjalanan satu `trace_id` melintasi Gateway → Order Service → Payment Service → PostgreSQL agar terlihat tepat di langkah mana latensi membengkak.

### Pola Pertahanan Terhadap Kegagalan (*Resilience Patterns*)
| Pola | Fungsi Utama | Masalah yang Dicegah |
| :--- | :--- | :--- |
| **Timeout** | Batas waktu tunggu maksimal tiap I/O call | Thread/koneksi habis menunggu layanan yang mati diam-diam |
| **Retry + Exponential Backoff + Jitter** | Coba ulang error sementara dengan jeda membesar + acak | *Retry storm* yang memperparah server yang baru pulih |
| **Circuit Breaker** | Jika error melewati ambang (misal >50% dalam 10 detik), hentikan panggilan sementara (*Open*) | Membuang resource menunggu layanan luar yang jelas-jelas sedang down |
| **Graceful Degradation** | Matikan fitur sekunder saat dependensi gagal | Layanan rekomendasi error tidak boleh membuat halaman produk ikut `500` |

---

## 2. Contoh Sederhana: *Structured Logging* dengan `request_id`

### Pseudocode

```text
middleware requestLogger(req, next):
    reqId = req.headers["X-Request-Id"] or generateUUID()
    start = now()

    res = next(req)

    logJSON({
        timestamp: now(),
        requestId: reqId,
        method: req.method,
        path: req.path,
        status: res.status,
        durationMs: now() - start
    })
    return res
```

---

## 3. Contoh Lebih Kompleks: *Circuit Breaker* Sederhana

**Masalah:** Layanan kurir eksternal sedang down total dan butuh 10 detik untuk timeout. Tanpa Circuit Breaker, 100 request/detik di server kita masing-masing akan menunggu 10 detik penuh → 1.000 koneksi menggantung bersamaan dan server kita ikut mati!

**Cara kerja Circuit Breaker (3 State):**
- **CLOSED:** Normal, semua request diteruskan. Hitung kegagalan berturut-turut.
- **OPEN:** Begitu kegagalan mencapai batas (misal 5x berturut-turut), sirkuit terbuka selama `cooldown` (misal 30 detik). Semua panggilan langsung ditolak dalam `< 1 ms` (*fail fast*) tanpa menyentuh layanan yang sedang sakit.
- **HALF-OPEN:** Setelah 30 detik, izinkan 1 request uji coba. Jika sukses → kembali **CLOSED**; jika gagal → kembali **OPEN**.

### Implementasi Kode Nyata (TypeScript)

```ts
type BreakerState = 'CLOSED' | 'OPEN' | 'HALF_OPEN'

class CircuitBreaker {
  private state: BreakerState = 'CLOSED'
  private failures = 0
  private nextAttemptAt = 0

  constructor(
    private readonly failureThreshold = 5,
    private readonly cooldownMs = 30_000,
  ) {}

  async execute<T>(fn: () => Promise<T>): Promise<T> {
    if (this.state === 'OPEN') {
      if (Date.now() < this.nextAttemptAt) {
        throw new Error('CircuitBreaker OPEN: layanan eksternal sedang tidak tersedia')
      }
      this.state = 'HALF_OPEN'
    }

    try {
      const result = await fn()
      this.failures = 0
      this.state = 'CLOSED'
      return result
    } catch (err) {
      this.failures += 1
      if (this.failures >= this.failureThreshold || this.state === 'HALF_OPEN') {
        this.state = 'OPEN'
        this.nextAttemptAt = Date.now() + this.cooldownMs
      }
      throw err
    }
  }
}
```

---

## 4. Studi Kasus Nyata: *Graceful Degradation* di Halaman Detail Produk

Sebuah halaman detail produk mengambil 3 hal:
1. **Data inti produk & harga** (PostgreSQL — *Kritis*).
2. **Rekomendasi "Produk Serupa"** (ML Recommendation Service — *Sekunder*).
3. **Ulasan terbaru** (Review Service — *Sekunder*).

Jika Recommendation Service mengalami *outage* atau timeout:
- **Tanpa Graceful Degradation:** Endpoint `GET /products/:id` melempar `500 Internal Server Error` → pembeli tidak bisa melihat produk maupun membeli!
- **Dengan Timeout + Circuit Breaker + Graceful Degradation:** Request ke Recommendation Service diberi timeout ketat `300 ms`. Jika timeout atau Circuit Breaker sedang `OPEN`, API tetap mengembalikan `200 OK` dengan daftar rekomendasi kosong `[]` (atau dari cache stale) sehingga **pembeli tetap bisa checkout**.

---

## 5. Cek Pemahaman

1. Mengapa memantau latensi **p95 / p99** jauh lebih jujur daripada hanya melihat **rata-rata (average)**?
2. Mengapa menambahkan **Jitter** (angka acak) pada *Exponential Backoff Retry* sangat penting saat terjadi gangguan jaringan?
3. Bagaimana *Circuit Breaker* melindungi server kita sendiri ketika layanan pihak ketiga sedang down?
