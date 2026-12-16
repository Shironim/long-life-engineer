# 03. DevOps, Cloud & Reliabilitas

Istilah-istilah ini sering muncul saat membahas proses rilis kode ke produksi, infrastruktur server, ketahanan sistem saat terjadi gangguan, dan pemantauan performa.

---

## CI/CD (Continuous Integration / Continuous Delivery & Deployment)

- **Inti Konsep:**
  - **CI:** Otomatisasi menjalankan *build*, *linter*, dan *test* setiap kali kode di-push atau dibuatkan Pull Request agar bug ketahuan sedini mungkin.
  - **CD:** Otomatisasi menyiapkan artefak rilis hingga siap tayang (*Continuous Delivery*) atau langsung merilisnya ke produksi secara otomatis (*Continuous Deployment*) setelah lolos CI.
- **Konteks di Dunia Kerja:** *"Jangan merge dulu sebelum pipeline CI-nya hijau semua."*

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

## Blue-Green Deployment & Canary Release

- **Inti Konsep:** Dua strategi rilis tanpa *downtime* dan berisiko rendah:
  - **Blue-Green:** Menyiapkan dua lingkungan identik (*Blue* = versi lama yang sedang aktif, *Green* = versi baru). Setelah *Green* teruji, trafik dialihkan dari *Blue* ke *Green*. Jika ada masalah, trafik langsung dikembalikan ke *Blue*.
  - **Canary Release:** Mengalihkan sebagian kecil trafik terlebih dahulu (misal 1% atau 5% pengguna) ke versi baru untuk memantau error/metrik sebelum digulirkan ke 100% pengguna.
- **Konteks di Dunia Kerja:** *"Fitur checkout baru ini berisiko tinggi, kita rilis pakai canary 5% trafik dulu selama 2 jam."*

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

## Circuit Breaker, Retry with Exponential Backoff & Jitter

- **Inti Konsep:** Tiga pola ketahanan (*resilience*) saat memanggil layanan eksternal yang sedang bermasalah:
  - **Exponential Backoff:** Menjeda percobaan ulang (*retry*) dengan waktu tunggu yang makin lama secara eksponensial (1s, 2s, 4s, 8s) agar tidak membombardir server yang sedang sekarat.
  - **Jitter:** Menambahkan sedikit waktu acak pada jeda *backoff* supaya ribuan client tidak melakukan *retry* di detik yang sama persis.
  - **Circuit Breaker:** Seperti sekring listrik—jika persentase kegagalan ke layanan eksternal melewati ambang batas, "putuskan sirkuit" sementara dan langsung kembalikan error/fallback tanpa menunggu *timeout*, lalu coba lagi perlahan setelah beberapa saat.
- **Konteks di Dunia Kerja:** *"Jangan retry tanpa backoff dan jitter, nanti layanan vendornya makin tumbang kena thundering herd."*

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

## Single Point of Failure (SPOF) & Blast Radius

- **Inti Konsep:**
  - **SPOF:** Satu komponen tunggal yang jika mati akan melumpuhkan seluruh sistem karena tidak punya cadangan (*redundancy*).
  - **Blast Radius:** Seberapa luas dampak kerusakan apabila satu komponen mengalami kegagalan.
- **Konteks di Dunia Kerja:** *"Menaruh seluruh service di satu zona ketersediaan itu SPOF"* atau *"Kita pisahkan database analytics dari database transaksi untuk memperkecil blast radius."*

---

## Cold Start & Warm-up

- **Inti Konsep:**
  - **Cold Start:** Keterlambatan tambahan saat pertama kali menjalankan container atau fungsi *serverless* (misal AWS Lambda) yang sebelumnya sedang tidur, karena runtime dan kode harus dimuat ulang ke memori.
  - **Warm-up:** Memuat cache, koneksi pool database, atau instance lebih awal sebelum trafik puncak datang.

---

## Infrastructure as Code (IaC) & Immutable Infrastructure

- **Inti Konsep:**
  - **IaC:** Mengelola server, jaringan, dan database melalui file konfigurasi berkode (seperti Terraform/OpenTofu) yang bisa di-review dan di-versioning di Git, bukan klik manual di dashboard cloud.
  - **Immutable Infrastructure:** Kebijakan bahwa server yang sudah berjalan tidak pernah diubah/di-SSH manual; setiap perubahan dilakukan dengan membangun image/server baru dan menggantikan yang lama.
