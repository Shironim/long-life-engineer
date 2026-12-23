---
type: Learning Lesson
title: 09 — Observability & Failure Handling
description: "Di sistem terdistribusi, kegagalan parsial adalah kondisi normal: jaringan bisa lambat, API pihak ketiga bisa down, atau satu dependensi bisa timeout. Observability membuatmu tahu apa yang terjadi dan di mana macetnya, s"
tags:
  - system-design
status: active
generated:
  by: process:okf-bootstrap
  at: 2026-12-23T23:53:00+07:00
---

# 09 — Observability & Failure Handling

Di sistem terdistribusi, **kegagalan parsial adalah kondisi normal**: jaringan bisa lambat, API pihak ketiga bisa down, atau satu dependensi bisa timeout. **Observability** membuatmu tahu *apa yang terjadi dan di mana macetnya*, sedangkan **Failure Handling** mencegah satu komponen yang sakit menjatuhkan seluruh sistem (*cascading failure*).

---

## 1. Teori & Cara Kerja

### A. Tiga Metrik Kinerja Utama Sistem Produksi

Sebelum mengoptimasi sistem, kamu harus mengukur tiga metrik inti ini secara terus-menerus:

1. **Latency (Waktu Respons):** Durasi total untuk memproses satu permintaan dari masuk hingga keluar (termasuk waktu tunggu antrian, jaringan, aplikasi, dan DB).
   - **Jangan tertipu rata-rata (*Average/Mean*):** Jika 99 request selesai dalam `20 ms` dan 1 request macet `10.000 ms`, rata-ratanya terlihat "hanya `120 ms`", padahal 1% pengguna tersiksa 10 detik!
   - Gunakan persentil (**p50** = median, **p95**, dan **p99 / *Tail Latency***). Pada aplikasi modern, satu halaman web bisa memanggil 10 API paralel; jika p99 tiap API lambat, peluang satu pengguna terkena *tail latency* menjadi sangat tinggi.
2. **Throughput (Kapasitas Aliran):** Jumlah permintaan atau operasi yang berhasil diproses sistem per satuan waktu—diukur sebagai **RPS (*Requests Per Second*)** atau **QPS (*Queries Per Second*)**.
3. **Availability (Ketersediaan / *"Nines"*):** Persentase waktu sistem beroperasi sehat dan siap melayani permintaan yang valid (`Uptime / (Uptime + Downtime)`). Biasanya dinyatakan dalam jumlah angka sembilan (*nines*):

| Target Availability (*Nines*) | Maksimal *Downtime* per Bulan (30 hari) | Maksimal *Downtime* per Tahun | Implikasi Arsitektur |
| :--- | :--- | :--- | :--- |
| **99% (*Two Nines*)** | ~7,2 jam | ~3,65 hari | 1 VPS cukup jika reboot singkat saat malam bisa ditoleransi |
| **99.9% (*Three Nines*)** | ~43,2 menit | ~8,76 jam | Wajib *zero-downtime deploy*, health check, dan backup cepat |
| **99.95%** | ~21,6 menit | ~4,38 jam | Butuh multi-node aplikasi + DB *automatic failover* |
| **99.99% (*Four Nines*)** | ~4,32 menit | ~52,6 menit | Multi-AZ aktif, tanpa SPOF, *automated rollback* & *circuit breaker* |

> **Perangkap Dependensi Seri:** Jika layanan A harus memanggil layanan B dan C secara berurutan agar satu request berhasil (ketiganya masing-masing memiliki availability `99.9%`), kegagalan salah satu layanan saja sudah menggagalkan seluruh alur. Peluang ketiganya hidup bersamaan turun menjadi `0.999 × 0.999 × 0.999 = 99.7%`—artinya batas downtime bulanan membengkak tiga kali lipat dari ~43 menit menjadi ~2,1 jam. Sebaliknya, menjalankan dua node secara paralel (*redundancy*) masing-masing `99%` menurunkan peluang keduanya mati bersamaan menjadi `0.01 × 0.01 = 0.01%`, sehingga availability naik ke `99.99%`.

### B. Hubungan Sebab-Akibat Antar-Metrik & Tuas Optimasi

```mermaid
flowchart LR
    Load["Lonjakan Throughput Mendekati Kapasitas"] --> Queue["Antrian CPU / DB Pool Menumpuk"]
    Queue --> Tail["Latency p95 & p99 Meroket"]
    Tail --> Timeout["Client/Proxy Timeout -> Error 504/503"]
    Timeout --> Avail["Availability Turun"]
```

- **Throughput berlebih merusak Latency:** Selama utilisasi CPU/DB masih di bawah ~70%, menaikkan throughput nyaris tidak mengubah latency. Namun begitu mendekati titik saturasi (100% koneksi pool terpakai), antrian tumbuh eksponensial dan **p99 latency langsung meledak**.
- **Tuas Optimasi Konkret:**
  - **Menurunkan Latency:** Tambah [B-Tree Index](02-database-sql-indexing.md), pasang [Caching (Redis)](04-caching.md), pindahkan kerja lambat (email/PDF) ke [Async Queue](06-async-queue-worker.md), kompresi payload & CDN.
  - **Menaikkan Throughput:** *Horizontal scaling* ([Load Balancing](05-load-balancing-scaling.md)), *DB Connection Pooling*, *batching* query (hindari N+1), dan *Rate Limiting* ([07](07-rate-limiting.md)) untuk menolak trafik sampah sebelum menyentuh DB.
  - **Menaikkan Availability:** Hilangkan SPOF dengan redundansi multi-instance/multi-AZ, pasang *Health Check*, *Failover* database, serta pola *Resilience* di bawah.

### C. Tiga Pilar Observability

1. **Structured Logs (JSON):** Catat log dalam format terstruktur (bukan teks bebas), wajib menyertakan `request_id` / `trace_id`, `user_id` (bukan data sensitif/password!), `duration_ms`, dan `error_code`.
2. **Metrics (Angka Teragregasi):** Pantau **RED Metrics** di setiap layanan:
   - **R**ate (request per detik / throughput)
   - **E**rrors (persentase `4xx` / `5xx`)
   - **D**uration (latensi **p50, p95, p99**)
3. **Distributed Tracing:** Melacak perjalanan satu `trace_id` melintasi Gateway → Order Service → Payment Service → PostgreSQL agar terlihat tepat di langkah mana latensi membengkak.

### D. Pola Pertahanan Terhadap Kegagalan (*Resilience Patterns*)

| Pola | Fungsi Utama | Masalah yang Dicegah |
| :--- | :--- | :--- |
| **Timeout** | Batas waktu tunggu maksimal tiap I/O call | Thread/koneksi habis menunggu layanan yang mati diam-diam |
| **Retry + Exponential Backoff + Jitter** | Coba ulang error sementara dengan jeda membesar + acak | *Retry storm* yang memperparah server yang baru pulih |
| **Circuit Breaker** | Jika error melewati ambang (misal >50% dalam 10 detik), hentikan panggilan sementara (*Open*) | Membuang resource menunggu layanan luar yang jelas-jelas sedang down |
| **Graceful Degradation** | Matikan fitur sekunder saat dependensi gagal | Layanan rekomendasi error tidak boleh membuat halaman produk ikut `500` |

### E. Panduan Diagnosis Masalah Performa (Playbook Anomali)

| Gejala Anomali | Kemungkinan Akar Masalah | Langkah Investigasi & Perbaikan |
| :--- | :--- | :--- |
| **p50 normal (`20ms`), tapi p99 melonjak (`3s+`)** | *Cache miss* berjamaah, *lock contention* di DB, GC pause, atau query khusus user berdata besar (*N+1 / OFFSET*) | Cek *slow query log* & *distributed trace* pada request p99; pasang *index*, *cursor pagination*, atau *singleflight cache* |
| **Throughput mentok & CPU App rendah (~15%)** | Bottleneck I/O eksternal atau *DB Connection Pool* penuh/habis menunggu | Cek metrik *pool wait time* & latensi API pihak ketiga; pasang timeout + periksa transaksi menggantung |
| **Throughput naik sedikit → Latency & Error `503/504` meledak** | Sistem sudah lewat titik saturasi (*queue buildup* / *cascading failure*) | Aktifkan *rate limiting* / *backpressure*, matikan fitur non-kritis, dan scale out kapasitas |
| **Availability turun berkala saat jam deploy** | Server lama dimatikan paksa sebelum request aktif selesai (*no graceful shutdown*) | Implementasikan `/readyz` check + *connection draining* pada `SIGTERM` |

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
2. Berapa batas *downtime* per bulan untuk SLA **99.9%** vs **99.99%**, dan mengapa memiliki 3 layanan yang saling bergantung secara seri (`0.999³`) menurunkan availability keseluruhan?
3. Jika grafik metrik menunjukkan **throughput mentok, CPU App Server hanya 15%, tetapi latensi p99 melonjak ke 5 detik**, di mana kemungkinan besar letak masalahnya dan apa langkah diagnosis pertama?
4. Mengapa menambahkan **Jitter** (angka acak) pada *Exponential Backoff Retry* sangat penting saat terjadi gangguan jaringan?
5. Bagaimana *Circuit Breaker* melindungi server kita sendiri ketika layanan pihak ketiga sedang down?
