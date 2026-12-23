---
type: Glossary Domain
title: 08. DevOps, Cloud, CI/CD & Observability
description: Istilah-istilah di domain ini membahas pipeline otomasi CI/CD, container & infrastruktur deklaratif, strategi rilis aman, health checks, observability, serta evaluasi insiden produksi.
tags:
  - glossary
status: active
generated:
  by: process:okf-bootstrap
  at: 2026-12-23T23:53:00+07:00
---

# 08. DevOps, Cloud, CI/CD & Observability

Istilah-istilah di domain ini membahas **pipeline otomasi CI/CD**, **container & infrastruktur deklaratif**, **strategi rilis aman**, **health checks**, **observability**, serta **evaluasi insiden produksi**.

> **Batas Domain:** Fokus pada pengiriman perangkat lunak, infrastruktur cloud, dan pemantauan produksi. Pola ketahanan terdistribusi (*Circuit Breaker*, *Bulkheads*, *Retry*, *Multi-Region*) ada di [06. Distributed Systems & System Design](06-distributed-systems-dan-system-design.md), pemindaian keamanan/lockfile di [07. Security & Supply Chain](07-security-dan-supply-chain.md), dan analisis statis lokal di [02. Static Analysis, Hygiene & Compiler Checks](02-static-analysis-dan-code-quality.md).

---

## CI/CD (Continuous Integration / Continuous Delivery & Deployment)

- **Inti Konsep:**
  - **CI:** Otomatisasi menjalankan *build*, *linter*, dan *test* setiap kali kode di-push atau dibuatkan Pull Request agar bug ketahuan sedini mungkin.
  - **CD:** Otomatisasi menyiapkan artefak rilis hingga siap tayang (*Continuous Delivery*) atau langsung merilisnya ke produksi secara otomatis (*Continuous Deployment*) setelah lolos CI.
- **Konteks di Dunia Kerja:** *"Jangan merge dulu sebelum pipeline CI-nya hijau semua."*

---

## CI Parity

- **Inti Konsep:** Menjalankan perintah pemeriksaan (`check`, lint, typecheck, test) yang sama persis di mesin lokal (misal pada hook `pre-push`) dan di server CI agar hasil lokal sesuai dengan hasil CI.
- **Konteks di Dunia Kerja:** *"Hindari beda flag antara `package.json` lokal dan workflow YAML di GitHub Actions—satu perintah `make check` harus jadi sumber kebenaran."*

---

## Offline-Deterministic Check

- **Inti Konsep:** Pemeriksaan lokal atau CI yang tidak bergantung pada jaringan internet atau API eksternal sehingga hasilnya selalu konsisten, cepat, dan tidak pernah gagal karena vendor sedang down.
- **Konteks di Dunia Kerja:** *"Test unit dan static gate wajib offline-deterministic; jangan panggil API payment asli di hook pre-commit."*

---

## Container, Docker Image, & Orchestration

- **Inti Konsep:**
  - **Docker Image:** Paket cetak biru (*blueprint*) berisi kode aplikasi beserta seluruh dependensi dan sistem operasinya agar berjalan identik di laptop developer maupun server produksi.
  - **Container:** Instance yang sedang berjalan dari sebuah *image* (terisolasi satu sama lain).
  - **Orchestration (misal Kubernetes):** Sistem yang mengatur ratusan *container* secara otomatis: menjadwalkan di server mana ia berjalan, me-restart yang mati, dan menambah/mengurangi jumlah replika sesuai beban.
- **Konteks di Dunia Kerja:** *"Di lokal jalan tapi di staging error—aneh, padahal sudah pakai container dengan image yang sama."*

---

## Reverse Proxy, API Gateway, & Load Balancer

- **Inti Konsep:**
  - **Reverse Proxy:** Server perantara di depan aplikasi (misal Nginx/Caddy) yang menerima request client, menangani SSL/TLS, kompresi, lalu meneruskannya ke server aplikasi di belakangnya.
  - **Load Balancer:** Membagi lalu lintas request secara merata ke beberapa instance server agar tidak ada satu server pun yang kelebihan beban, serta melewati server yang sedang mati (*health check*).
  - **API Gateway:** Pintu masuk tunggal untuk banyak layanan backend yang sekaligus menangani autentikasi, *rate limiting*, *routing*, dan pencatatan log terpusat.
- **Konteks di Dunia Kerja:** *"Validasi JWT dan rate limiting kita taruh di API Gateway saja biar tidak diulang di tiap service."*

---

## Infrastructure as Code (IaC) & Immutable Infrastructure

- **Inti Konsep:**
  - **IaC:** Mengelola server, jaringan, dan database melalui file konfigurasi berkode (seperti Terraform/OpenTofu) yang bisa di-review dan di-versioning di Git, bukan klik manual di dashboard cloud.
  - **Immutable Infrastructure:** Kebijakan bahwa server yang sudah berjalan tidak pernah diubah/di-SSH manual; setiap perubahan dilakukan dengan membangun image/server baru dan menggantikan yang lama.

---

## Blue-Green Deployment & Canary Release

- **Inti Konsep:** Dua strategi rilis tanpa *downtime* dan berisiko rendah:
  - **Blue-Green:** Menyiapkan dua lingkungan identik (*Blue* = versi lama yang sedang aktif, *Green* = versi baru). Setelah *Green* teruji, trafik dialihkan dari *Blue* ke *Green*. Jika ada masalah, trafik langsung dikembalikan ke *Blue*.
  - **Canary Release:** Mengalihkan sebagian kecil trafik terlebih dahulu (misal 1% atau 5% pengguna) ke versi baru untuk memantau error/metrik sebelum digulirkan ke 100% pengguna.
- **Konteks di Dunia Kerja:** *"Fitur checkout baru ini berisiko tinggi, kita rilis pakai canary 5% trafik dulu selama 2 jam."*

---

## Shadow Traffic & Traffic Replay

- **Inti Konsep:**
  - **Shadow Traffic (Dark Launching):** Menggandakan trafik produksi nyata ke layanan versi baru secara diam-diam tanpa mengirimkan responsnya ke pengguna, lalu membandingkan output dan error-nya terhadap versi lama (*differential check* di produksi).
  - **Traffic Replay:** Memutar ulang rekaman trafik produksi historis ke lingkungan uji/staging sebelum deploy untuk menguji perilaku refactor pada pola input dunia nyata.
- **Konteks di Dunia Kerja:** *"Sebelum migrasi kalkulator harga hasil refactor AI ke produksi, kita jalankan shadow traffic 24 jam dan bandingkan selisih nominalnya."*
- **Bedanya dengan Istilah Mirip:** *Shadow Mode* untuk prompt/model LLM dibahas di [13. AI & Agent Engineering](13-ai-dan-agent-engineering.md); *Shadow Traffic* di sini berlaku untuk memverifikasi kode layanan produksi secara umum.

---

## Feature Flag (Feature Toggle)

- **Inti Konsep:** Sakelar konfigurasi (biasanya di database atau layanan config) yang memungkinkan tim menyalakan, mematikan, atau mengarahkan fitur tertentu ke segmen pengguna tertentu **tanpa perlu deploy ulang kode**.
- **Konteks di Dunia Kerja:** *"Kode sudah bisa di-merge ke `main` sekarang, bungkus saja pakai feature flag supaya belum kelihatan oleh user sampai tim marketing siap."*
- **Bedanya dengan Istilah Mirip:** *Deployment* adalah memindahkan kode ke server; *Release* adalah membuka fitur ke pengguna. *Feature flag* memisahkan keduanya.

---

## Graceful Shutdown & Graceful Degradation

- **Inti Konsep:**
  - **Graceful Shutdown:** Saat server menerima sinyal berhenti (`SIGTERM` saat deploy), server menolak request baru tetapi **menyelesaikan terlebih dahulu** request atau transaksi yang sedang berjalan sebelum benar-benar mati.
  - **Graceful Degradation:** Ketika salah satu komponen pendukung mati (misal layanan rekomendasi AI error), aplikasi tetap berjalan dengan fungsi inti yang utuh sambil menyembunyikan bagian yang rusak alih-alih menampilkan halaman crash total (`500`).
- **Konteks di Dunia Kerja:** *"Kalau Redis rekomendasi down, jangan sampai halaman produk ikut 500—lakukan graceful degradation dengan menampilkan produk populer statis."*

---

## Health Checks: Liveness vs Readiness

- **Inti Konsep:**
  - **Liveness Probe:** Mengecek apakah proses aplikasi masih hidup dan tidak macet total (jika gagal, orchestrator me-*restart* container).
  - **Readiness Probe:** Mengecek apakah aplikasi siap menerima trafik (misal koneksi DB sudah siap; jika gagal, load balancer menghentikan pengiriman trafik sementara **tanpa** me-restart container).
- **Konteks di Dunia Kerja:** *"Jangan masukkan cek database pihak ketiga ke liveness probe, nanti DB kedip sebentar malah semua pod ikut restart massal."*

---

## Cold Start & Warm-up

- **Inti Konsep:**
  - **Cold Start:** Keterlambatan tambahan saat pertama kali menjalankan container atau fungsi *serverless* (misal AWS Lambda) yang sebelumnya sedang tidur, karena runtime dan kode harus dimuat ulang ke memori.
  - **Warm-up:** Memuat cache, koneksi pool database, atau instance lebih awal sebelum trafik puncak datang.

---

## Single Point of Failure (SPOF) & Blast Radius

- **Inti Konsep:**
  - **SPOF:** Satu komponen tunggal yang jika mati akan melumpuhkan seluruh sistem karena tidak punya cadangan (*redundancy*).
  - **Blast Radius:** Seberapa luas dampak kerusakan apabila satu komponen mengalami kegagalan.
- **Konteks di Dunia Kerja:** *"Menaruh seluruh service di satu zona ketersediaan itu SPOF"* atau *"Kita pisahkan database analytics dari database transaksi untuk memperkecil blast radius."*

---

## Chaos Engineering & Anomaly Detection

- **Inti Konsep:**
  - **Chaos Engineering:** Praktik sengaja menyuntikkan gangguan terkontrol (mematikan satu pod, menambah latensi jaringan) untuk membuktikan ketahanan sistem sebelum insiden nyata terjadi.
  - **Anomaly Detection:** Pendeteksian otomatis terhadap lonjakan error, latensi, atau pola trafik tak wajar di luar kebiasaan historis.

---

## Observability: Logs, Metrics, & Traces

- **Inti Konsep:** Kemampuan memahami kondisi internal sistem hanya dari output yang dipancarkannya melalui tiga pilar utama:
  - **Logs:** Catatan peristiwa terstruktur per kejadian (*"Order 123 gagal dibayar karena saldo kurang"*).
  - **Metrics:** Angka agregat dari waktu ke waktu (*latensi P95 = 240ms, error rate = 0.2%, CPU = 65%*).
  - **Distributed Tracing:** Melacak perjalanan satu request dari awal masuk hingga melewati berbagai service dan query database menggunakan `Trace ID`.
- **Konteks di Dunia Kerja:** *"Cek trace ID-nya di Jaeger/Grafana buat lihat request ini paling lama nyangkut di service mana."*

---

## SLA, SLO, SLI, & Error Budget

- **Inti Konsep:** Bahasa kontrak keandalan sistem:
  - **SLI (*Service Level Indicator*):** Metrik yang diukur nyata (misal persentase request sukses, atau latensi di bawah 300ms).
  - **SLO (*Service Level Objective*):** Target internal yang ditetapkan tim (misal *uptime 99.9%* per bulan).
  - **SLA (*Service Level Agreement*):** Kontrak resmi dengan pelanggan/klien beserta kompensasi/penalti jika target dilanggar (biasanya lebih longgar dari SLO).
  - **Error Budget:** Sisa "jatah gagal" yang diperbolehkan sebelum melanggar SLO (jika SLO 99.9%, *error budget* = 0.1% downtime/error dalam sebulan).
- **Konteks di Dunia Kerja:** *"Error budget bulan ini sudah habis gara-gara insiden kemarin, jadi kita freeze fitur baru dulu dan fokus perbaiki stabilitas."*

---

## Blameless Postmortem & Root Cause Analysis (RCA)

- **Inti Konsep:**
  - **RCA:** Proses menelusuri penyebab mendasar paling awal dari sebuah insiden produksi—bukan sekadar gejalanya.
  - **Blameless Postmortem:** Sesi dan dokumen evaluasi setelah insiden yang fokus memperbaiki **celah sistem, proses, dan pengaman (*guardrail*)**, bukan menyalahkan individu yang tidak sengaja menekan tombol salah.
- **Konteks di Dunia Kerja:** *"Kenapa junior bisa langsung drop tabel produksi? Di postmortem kita bahas cara pasang proteksi izin dan backup otomatis, bukan menyalahkan orangnya."*

---

## Single Telemetry Facade & Log-Once Error Boundary

- **Inti Konsep:**
  - **Single Telemetry Facade:** Satu modul wrapper internal yang menjadi satu-satunya pintu pencatatan log, metrik, dan trace di seluruh aplikasi—melarang `console.log`, `fmt.Println`, `print`, `dd()`, atau inisialisasi logger yang terpencar di berbagai file.
  - **Log-Once Error Boundary:** Aturan agar sebuah error hanya dicatat **satu kali** (lengkap dengan konteks dan stack/trace) di batas penanganan atas (*error boundary*), sementara lapisan bawah cukup membungkus dan meneruskannya ke atas agar log tidak berisik dan terduplikasi.
- **Konteks di Dunia Kerja:** *"Hapus `fmt.Println` di service layer dan kembalikan error dengan `%w`; pencatatan cukup satu kali lewat telemetry facade di HTTP error boundary."*

---

## W3C `traceparent` & OpenTelemetry Semantic Conventions

- **Inti Konsep:** Standar interoperabilitas *distributed tracing* dan penamaan atribut telemetri: header HTTP **`traceparent`** (standar W3C) meneruskan `trace_id` dan `span_id` lintas layanan/browser-ke-backend, sedangkan **OpenTelemetry (OTel) Semantic Conventions** menstandarkan nama atribut terkini seperti `service.version`, `deployment.environment.name`, dan `code.function.name` (menggantikan atribut lama yang sudah *deprecated*).
- **Konteks di Dunia Kerja:** *"Pastikan klien HTTP meneruskan header `traceparent` dan gunakan atribut `deployment.environment.name`, bukan atribut lama yang sudah deprecated."*

---

## State-Transition Lineage

- **Inti Konsep:** Pola logging terstruktur yang merekam jejak perubahan status bisnis secara eksplisit—minimal memuat `entity.type`, `entity.id`, `operation.step`, `state.previous -> state.current`, serta indikator `transaction.rollback` bila gagal—agar manusia maupun AI agent dapat langsung memahami kronologi kegagalan tanpa menebak.
- **Konteks di Dunia Kerja:** *"Tambahkan state-transition lineage pada alur pembayaran agar saat tiket nyangkut di status `menunggu_verifikasi`, kita langsung tahu langkah mana yang rollback."*

---

## RED/USE Metrics & Low-Cardinality Labels

- **Inti Konsep:**
  - **RED Method** *(untuk layanan/request)*: memantau **R**ate (RPS), **E**rrors (rasio gagal), dan **D**uration (latensi).
  - **USE Method** *(untuk infrastruktur/resource)*: memantau **U**tilization (% terpakai), **S**aturation (antrean menunggu), dan **E**rrors.
  - **Low-Cardinality Labels:** Membatasi label/tag metrik pada nilai berjumlah kecil dan terbatas (misal `http.route`, `status_class`, `method`)—dilarang menaruh ID unik (`user_id`, `order_id`, raw URL) ke label metrik karena memicu ledakan memori di backend time-series.
- **Konteks di Dunia Kerja:** *"Jangan pasang `order_id` sebagai label metrik Prometheus; simpan ID ber-kardinalitas tinggi di log/trace, bukan di metrik RED."*

---

## Zero-Trust PII Redaction, Operational Alerting, Retention, Sampling, & Private Source Maps

- **Inti Konsep:** Kelengkapan kesiapan produksi telemetri agar aman, hemat biaya, dan dapat ditindaklanjuti:
  - **Zero-Trust PII Redaction:** Menyensor field sensitif (password, token, NIK, email, payload kartu) secara default di *telemetry facade* sebelum data keluar ke collector atau console.
  - **Operational Alerting:** Alert yang lengkap memuat kondisi, ambang batas (*threshold*), pemilik (*owner*), tautan *runbook*, dan hasil uji nyala (*fire test*).
  - **Retention, Sampling, & Access Control:** Kebijakan berapa lama log/trace disimpan, berapa persen traffic normal yang dicatat (*sampling*), dan siapa yang berhak membacanya.
  - **Private Source Maps:** Mengunggah source map frontend ke error tracker privat saat build agar stack trace error produksi terbaca tanpa memublikasikan kode sumber ke browser pengguna.

---

## Least-Privilege Container & Pinned Image Digest

- **Inti Konsep:** Standar pengerasan container agar meminimalkan ruang gerak penyerang jika terjadi kompromi: menjalankan proses sebagai user non-root (`USER appuser`), mengunci versi base image ke tag spesifik atau digest SHA-256 (*pinned image digest*, bukan `:latest`), filesystem `read_only: true`, `cap_drop: [ALL]`, `.dockerignore` ketat tanpa secret, `HEALTHCHECK`, batas CPU/memori, dan rotasi log (`max-size`/`max-file`).
- **Konteks di Dunia Kerja:** *"Ganti `FROM node:alpine` ke tag ter-pin dan tambahkan user non-root serta `.dockerignore` agar `.env` tidak pernah ikut masuk ke layer Docker image."*

---

## Ingress Segmentation & Read-Only Live Triage

- **Inti Konsep:**
  - **Ingress Segmentation:** Memisahkan jaringan internal (database, Redis, metrics, panel admin) dari jaringan publik sehingga hanya reverse proxy/load balancer yang menerima trafik eksternal, bukan port `0.0.0.0` langsung dari service stateful.
  - **Read-Only Live Triage:** Aturan keselamatan operasi di server produksi/live: mulai diagnosis dengan perintah baca saja (`status`, `logs`, `inspect`, query read-only) dan wajib meminta konfirmasi eksplisit sebelum menjalankan perintah mutasi, restart, atau penghapusan.
- **Konteks di Dunia Kerja:** *"Saat investigasi lonjakan CPU di host produksi, lakukan read-only live triage dulu; jangan restart container sebelum mendapat persetujuan."*

---

## Off-Host Build, Zero Public Host Ports, & Zero-Downtime Deployment (ZDD)

- **Inti Konsep:** Pola rilis container hemat resource dan aman untuk VPS produksi tunggal:
  - **Off-Host Build:** Membangun Docker image di CI (misal GitHub Actions → **GHCR** dengan tag SHA 12 karakter, bukan `:latest`) lalu hanya menjalankan `docker compose pull` di server agar CPU/RAM produksi tidak terbebani proses kompilasi.
  - **Zero Public Host Ports:** Tidak memetakan `ports:` publik maupun `container_name:` statis pada service produksi; trafik masuk lewat reverse proxy (`expose:` + jaringan internal `proxy`/`data`/`obs`) dengan **network alias unik** per aplikasi agar DNS antar-stack tidak bertabrakan.
  - **Zero-Downtime Deployment (ZDD) & Anti-OOM:** Menjalankan dua replika berdampingan sementara saat pergantian (`docker rollout`), menyetel `AUTO_MIGRATE=false` saat runtime (migrasi dijalankan terpisah sebelum rollout), batas **anti-OOM** (`cpus`, `mem_limit`, `GOMEMLIMIT` / `max-old-space-size`), serta `/healthz` + `SIGTERM` graceful shutdown.
- **Konteks di Dunia Kerja:** *"Pada arsitektur VPS-3, hapus `build:`, `ports:`, dan `container_name:` dari `compose.yml` produksi agar `docker rollout` berjalan tanpa downtime."*
