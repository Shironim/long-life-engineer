---
type: Learning Lesson
title: 07 — Distributed Tracing, Profiling & eBPF Observability
description: "Log dan metrik saja sering tidak cukup untuk melacak lonjakan latensi P99 di arsitektur microservices. Pelajari OpenTelemetry context propagation, CPU/heap flame graphs, Linux perf, eBPF zero-code observability, dan tail-based sampling."
tags:
  - systems-concurrency-testing
  - observability
  - ebpf
  - profiling
status: active
generated:
  by: process:swarm-expansion
  at: 2026-12-29T12:45:00+07:00
---

# 07 — Distributed Tracing, Profiling & eBPF Observability

Ketika satu request user melompat melewati API Gateway, 6 *microservice*, Redis, Kafka, dan PostgreSQL lalu tiba-tiba mengalami latensi P99 sebesar 4 detik, **log** hanya memberi potongan cerita terpisah dan **metrik** hanya memberi tahu *bahwa* sistem lambat—bukan *di baris kode mana* atau *di syscall kernel mana* waktu terbuang. Di sinilah **Distributed Tracing**, **Continuous Profiling**, dan **eBPF** bekerja bersama.

---

## 1. Teori & Arsitektur Observability Modern

```mermaid
flowchart LR
    Client["Client Request"] -->|W3C traceparent| GW["API Gateway"]
    GW -->|gRPC/HTTP + traceparent| SvcA["Order Service<br/>(OTel SDK + pprof)"]
    SvcA -->|Kafka Header + traceparent| SvcB["Payment Service"]
    Kernel["Linux Kernel (eBPF)<br/>kprobes / uprobes / tracepoints"] -.->|Zero-code Socket & CPU Telemetry| Collector
    SvcA -->|OTLP Spans| Collector["OTel Collector<br/>(Tail-Based Sampling)"]
    SvcB -->|OTLP Spans| Collector
    Collector -->|Error / P99 > 500ms / 1% Normal| TraceDB[("Tempo / Jaeger")]
    SvcA -.->|Continuous Profiles| ProfDB[("Pyroscope / Parca")]
```

### A. OpenTelemetry Context Propagation (W3C Trace Context)
Agar seluruh *span* dari berbagai layanan tersambung menjadi satu *trace tree*, setiap panggilan jaringan wajib meneruskan header standar **W3C Trace Context**:
- **`traceparent`**: `00-4bf92f3577b34da6a3ce929d0e0e4736-00f067aa0ba902b7-01`
  - `00` = versi protokol.
  - `4bf9...` = **Trace ID** (128-bit, sama di seluruh hop).
  - `00f0...` = **Parent Span ID** (64-bit, berubah di tiap hop).
  - `01` = **Trace Flags** (bit `01` artinya *sampled*).
- **`baggage`**: pasangan key-value ringan (mis. `tenant_id=enterprise-a`) yang ikut merambat lintas layanan. **Peringatan:** jangan pernah memasukkan data sensitif/PII atau payload besar ke *baggage* karena dikirim di setiap hop HTTP/gRPC.
- **Propagasi Asinkron:** Untuk message broker (Kafka/RabbitMQ), *trace context* disuntikkan ke *message header* oleh producer lalu diekstrak oleh consumer sebagai **Span Link** (karena 1 batch consumer bisa memproses banyak *trace* berbeda).

### B. Profiling: CPU, Heap, Off-CPU & Flame Graphs
*Tracing* memberi tahu **layanan/operasi mana** yang lambat; *profiling* memberi tahu **fungsi dan baris kode mana** yang membakar CPU atau mengalokasikan memori.
1. **Sampling Profiler vs Instrumentation Profiler:**
   - *Sampling profiler* (`pprof`, `async-profiler`, `perf`) menginterupsi thread secara periodik (mis. 99 Hz—sengaja ganjil agar tidak sinkron dengan timer 100 Hz sistem!) dan merekam *call stack*. Overhead-nya sangat rendah (`< 1–2%` CPU), aman di produksi.
   - *Instrumentation profiler* menyisipkan hook di setiap masuk/keluar fungsi—akurat tapi overhead-nya bisa 10–50% dan mendistorsi fungsi-fungsi kecil.
2. **Membaca Flame Graph:**
   - **Sumbu Y** = kedalaman *call stack* (bawah = `main`/entry point, atas = fungsi leaf yang sedang dieksekusi CPU).
   - **Sumbu X** = proporsi total sampel (diurutkan alfabetis, **bukan urutan waktu**!).
   - **Aturan emas:** cari "dataran tinggi" (*plateau*) yang lebar di bagian atas—itulah fungsi yang paling banyak menghabiskan CPU (*self time*).
3. **Jenis Profile Penting:**
   - **CPU Profile (On-CPU):** mencari *hot loop*, regex *backtracking*, serialisasi JSON berlebihan.
   - **Heap / Alloc Profile:** membedakan `inuse_space` (memory leak / objek tertahan lama) vs `alloc_space` (tekanan GC tinggi akibat alokasi sementara masif).
   - **Off-CPU / Mutex / Block Profile:** melacak waktu thread tertidur menunggu lock, disk I/O, atau *network socket*.

### C. Linux `perf` & Hardware PMU
Di level sistem operasi, `perf` memanfaatkan **PMU (*Performance Monitoring Unit*)** di CPU untuk membaca hardware counter tanpa mengubah kode aplikasi:
- `perf stat`: mengukur *IPC (Instructions Per Cycle)*, *L1/LLC cache-misses*, *branch-misses*, dan *context-switches*. IPC rendah (`< 1.0`) sering menandakan CPU macet menunggu RAM (*memory-bound*), bukan komputasi murni.
- `perf record -F 99 -g --pid <PID> -- sleep 30`: mengambil sampel stack kernel + user space (butuh *frame pointers* `-fno-omit-frame-pointer` atau DWARF/ORC unwind info agar stack trace tidak terputus).

### D. eBPF Observability Tanpa Instrumentasi Aplikasi
**eBPF (*extended Berkeley Packet Filter*)** memungkinkan kita menjalankan program mini yang aman (*sandboxed*) langsung di dalam **Linux Kernel** setelah lolos verifikasi statis (**eBPF Verifier**: menjamin tidak ada *infinite loop*, akses memori ilegal, atau *kernel panic*).
- **Titik Pasang (*Hooks*):**
  - `kprobes` / `tracepoints`: menyadap fungsi/event kernel (mis. `tcp_sendmsg`, `sched_switch`, `vfs_read`).
  - `uprobes`: menyadap fungsi *user-space* (mis. `SSL_read` / `SSL_write` di OpenSSL/Go `crypto/tls` untuk membaca HTTP/gRPC terenkripsi tanpa menyentuh kode aplikasi).
- **Kegunaan Nyata (Cilium Hubble, Grafana Beyla, Pixie, Parca):**
  - Otomatis menghasilkan *golden signals* (RED: Rate, Errors, Duration) untuk layanan *legacy* atau biner pihak ketiga yang tidak memiliki OTel SDK.
  - Continuous profiling seluruh node dengan overhead `< 1%` langsung dari kernel.

### E. Head-Based vs Tail-Based Sampling

| Dimensi | Head-Based Sampling | Tail-Based Sampling |
| :--- | :--- | :--- |
| **Kapan Keputusan Diambil?** | Di hop pertama (*root span*) sebelum request selesai | Di OTel Collector setelah seluruh *span* dalam 1 trace terkumpul |
| **Akurasi Menangkap Anomali** | Rendah: jika sampling 1%, 99% error langka dan P99 terbuang | **Sangat Tinggi:** bisa menyimpan 100% error + 100% latensi > 1s + 1% traffic normal |
| **Kompleksitas & Biaya Infra** | Sangat murah & *stateless* | Mahal: Collector harus *stateful*, butuh RAM besar untuk buffer + **Trace-ID aware load balancing** |
| **Risiko Utama** | Kehilangan jejak bug produksi yang jarang terjadi | Collector OOM saat lonjakan trafik, atau *trace* terpecah jika masuk ke collector berbeda |

---

## 2. Contoh Konkret: OTel Context Propagation & Perintah Profiling/eBPF

### A. Propagasi Konteks OpenTelemetry di Go (Menghindari Context Terputus)
```go
package main

import (
	"context"
	"net/http"

	"go.opentelemetry.io/otel"
	"go.opentelemetry.io/otel/attribute"
	"go.opentelemetry.io/otel/codes"
	"go.opentelemetry.io/otel/propagation"
)

func handleCheckout(w http.ResponseWriter, r *http.Request) {
	// 1. Ekstrak traceparent & baggage dari header HTTP masuk
	ctx := otel.GetTextMapPropagator().Extract(r.Context(), propagation.HeaderCarrier(r.Header))

	tracer := otel.Tracer("checkout-service")
	ctx, span := tracer.Start(ctx, "checkout.process")
	defer span.End()

	// Hindari high-cardinality attribute seperti user_id mentah di metrik,
	// tetapi di span attribute aman selama indeks trace backend mendukungnya.
	span.SetAttributes(attribute.String("payment.method", "qris"))

	// 2. Teruskan ctx yang sama ke panggilan downstream
	if err := callPaymentService(ctx); err != nil {
		span.RecordError(err)
		span.SetStatus(codes.Error, err.Error())
		http.Error(w, "payment failed", http.StatusBadGateway)
		return
	}
	w.WriteHeader(http.StatusOK)
}

func callPaymentService(ctx context.Context) error {
	req, err := http.NewRequestWithContext(ctx, http.MethodPost, "http://payment.internal/charge", nil)
	if err != nil {
		return err
	}
	// 3. Suntikkan traceparent ke outgoing HTTP header
	otel.GetTextMapPropagator().Inject(ctx, propagation.HeaderCarrier(req.Header))
	resp, err := http.DefaultClient.Do(req)
	if err != nil {
		return err
	}
	defer resp.Body.Close()
	return nil
}
```

### B. Alur Diagnosis Produksi dengan `perf` dan `bpftrace` (eBPF)
```bash
# 1. Cek apakah CPU lambat karena cache miss atau context switch (hardware PMU)
perf stat -p $(pgrep -f order-service) -- sleep 10

# 2. Rekam CPU stack trace 99 Hz selama 30 detik untuk membuat Flame Graph
perf record -F 99 -g --call-graph fp -p $(pgrep -f order-service) -- sleep 30
perf script > out.perf

# 3. eBPF one-liner dengan bpftrace: histogram latensi syscall read() dalam mikrodetik
sudo bpftrace -e '
  tracepoint:syscalls:sys_enter_read /comm == "order-service"/ { @start[tid] = nsecs; }
  tracepoint:syscalls:sys_exit_read  /@start[tid]/ {
    @lat_us = hist((nsecs - @start[tid]) / 1000);
    delete(@start[tid]);
  }
'
```

---

## 3. Production Failure Modes & Mitigasinya

1. **Trace Terputus (*Orphan Spans*) di Goroutine / Worker Pool:**
   - *Penyebab:* Developer memakai `context.Background()` di goroutine baru atau lupa menyuntikkan header ke Kafka/SQS.
   - *Mitigasi:* Wajibkan linter/code review untuk meneruskan `ctx`, gunakan `trace.WithLinks()` untuk *async job* yang hidup lebih lama dari request HTTP.
2. **OOM pada OTel Collector akibat Tail-Based Sampling:**
   - *Penyebab:* Trafik naik 10x, Collector menahan jutaan *span* di RAM selama `decision_wait` (mis. 30 detik) dan tidak memakai *load-balancing exporter* berbasis `traceID`.
   - *Mitigasi:* Gunakan arsitektur 2-tier Collector (Tier-1 routing berdasarkan hash `traceID` -> Tier-2 tail-sampling), pasang `memory_limiter` processor, dan perkecil `decision_wait` ke 5–10 detik.
3. **Span Explosion (1 Trace = 50.000 Span):**
   - *Penyebab:* Membuat span di dalam loop N+1 query atau setiap iterasi pemrosesan item array.
   - *Mitigasi:* Buat span hanya di batas I/O atau operasi makro; gunakan *span events* atau atribut agregat (`db.batch_size=500`) untuk operasi berulang.
4. **Flame Graph "Patah" (*Broken Stacks*):**
   - *Penyebab:* Biner dikompilasi tanpa *frame pointers* (`-fomit-frame-pointer` default di banyak build C/C++/Rust) atau stripped symbols di container produksi.
   - *Mitigasi:* Aktifkan `-fno-omit-frame-pointer` (overhead ~1%) atau gunakan DWARF/eh_frame unwinding di profiler eBPF modern (seperti Parca/Pyroscope eBPF).
5. **Cardinality Bomb pada Label Metrik dari Trace:**
   - *Penyebab:* Mengubah `span` menjadi metrik RED (*spanmetrics*) sambil memasukkan atribut ber-kardinalitas tak terbatas (`order_id`, `raw_url` dengan UUID) ke label Prometheus.
   - *Mitigasi:* Selalu normalisasi rute (`http.route=/orders/:id`) sebelum membuat metrik turunan.

---

## 4. Checklist Praktis Sebelum ke Produksi

- [ ] Semua HTTP/gRPC client dan message queue memakai propagasi standar **W3C `traceparent`**.
- [ ] Endpoint `pprof` / profiler **tidak** terekspos ke internet publik (ikat hanya ke `127.0.0.1` atau port admin internal).
- [ ] Sampling produksi memakai **Tail-Based Sampling** (atau kombinasi *parent-based* + *tail-based*) agar 100% error & slow trace tertangkap.
- [ ] Log terstruktur (JSON) menyertakan `trace_id` dan `span_id` agar bisa klik langsung dari log ke trace (*log-trace correlation*).
- [ ] Continuous profiling aktif dengan overhead terukur (`< 2%` CPU) dan symbol table tersedia untuk build rilis.

---

## 5. Cek Pemahaman

1. Mengapa *sampling profiler* umumnya memakai frekuensi **99 Hz** atau **49 Hz**, bukan angka bulat seperti **100 Hz**?
2. Jika arsitektur Anda menjalankan 5 replika OTel Collector di belakang Round-Robin Load Balancer biasa, mengapa **Tail-Based Sampling** akan gagal menghasilkan trace yang utuh?
3. Kapan Anda memilih **eBPF** dibandingkan menambahkan **OpenTelemetry SDK** langsung di dalam kode aplikasi—dan informasi apa yang tetap hanya bisa didapat dari SDK di dalam aplikasi?
