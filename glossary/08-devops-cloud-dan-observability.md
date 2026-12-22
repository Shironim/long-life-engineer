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
