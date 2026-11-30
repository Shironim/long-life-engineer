# Panduan Arsitektur & Optimasi Sistem: VPS Resource Terbatas (2 vCPU / 2GB RAM / 20 Mbps)

Dokumen ini disusun sebagai **studi kasus arsitektur terstruktur**. Tujuannya adalah membantu memahami perancangan sistem layer demi layer dari tingkat fundamental, mengapa setiap layer dibutuhkan, pilihan tool untuk tiap layer beserta perbandingan & *trade-off*-nya, hingga estimasi performa akhirnya.

---

## 🧭 Bab 1: Batasan Spesifikasi (Hardware Constraints & Math Baseline)

Sebelum memilih teknologi atau menulis baris kode, seorang *System Architect* selalu memulai dari batasan fisik (*physical constraints*).

### A. Spesifikasi Hardware VPS (Tencent Cloud)
* **CPU:** 2 vCPU (Mampu memproses 2 instruksi thread fisik secara bersamaan).
* **RAM (Memori):** 2 GB / 2048 MB (Total kapasitas ruang kerja memori).
* **Network Egress (Bandwidth Out):** Batas Kecepatan Max **20 Mbps** ($\approx 2.5 \text{ MB/detik}$) dan Kuota Transfer **512 GB/bulan**.

---

### B. Anggaran Memori Fisik (RAM Budgeting Breakdown)
RAM sebesar 2048 MB harus dibagi secara ketat agar server tidak mengalami **OOM Crash (Out of Memory)**:

```
+-------------------------------------------------------------+
| Total RAM VPS: 2048 MB                                      |
+-------------------------------------------------------------+
| [1] OS Linux & System Services   : ~300 MB                  |
| [2] Sisa RAM Maksimal untuk Apps : ~1748 MB                 |
|     - Porsi Database (Lokal)     : ~400 MB - 500 MB         |
|     - Porsi Web App (Laravel)    : ~1000 MB - 1200 MB       |
+-------------------------------------------------------------+
```

---

## 🏗️ Bab 2: Memahami 5 Layer Arsitektur Web (Mengapa Setiap Layer Dibutuhkan?)

Sistem web modern tidak pernah hanya terdiri dari "Laravel dan Database". Sistem dibagi menjadi **5 Layer Utama** yang saling bekerja sama:

```mermaid
graph TD
    User[User Browser / HP] -->|Layer 1| Edge[Layer 1: Edge & Network Security]
    Edge -->|Layer 2| LB[Layer 2: Load Balancer & Web Server]
    LB -->|Layer 3| App[Layer 3: Application Runtime Laravel]
    App -->|Layer 4| Cache[Layer 4: Fast Data / Cache Layer]
    App -->|Layer 5| DB[Layer 5: Database & Storage Tier]
```

| Layer | Nama Layer | Mengapa Layer Ini Dibutuhkan? (Problem Statement) |
| :--- | :--- | :--- |
| **Layer 1** | **Edge & Network** | Menangkal serangan jaringan (DDoS), menghemat bandwidth VPS 20Mbps, dan mengirimkan file statis dari lokasi terdekat user. |
| **Layer 2** | **Web Server / Reverse Proxy** | Menerima koneksi HTTP dari internet, menangani TLS/SSL Handshake, dan meneruskan request ke aplikasi backend secara efisien. |
| **Layer 3** | **Application Runtime** | Tempat mengeksekusi logika bisnis aplikasi (*Business Logic / Laravel*). |
| **Layer 4** | **Fast Data / Cache** | Menyimpan data sementara di RAM agar request yang sama tidak perlu membaca ke disk database. |
| **Layer 5** | **Database Tier** | Tempat menyimpan data transaksi secara permanen (*Persistence*). |

---

## Bab 3: Evaluasi & Perbandingan Tooling Per Layer (Dengan Trade-Off Lengkap)

Mari kita bedah pilihan teknologi untuk setiap layer di atas satu per satu:

---

### 🌐 Layer 1: Edge & Network Tier

* **Tujuan Layer:** Melindungi VPS dari kemacetan Egress 20 Mbps dan serangan DDoS.

#### 📊 Perbandingan Pilihan Solusi:

| Pilihan Solusi | Cara Kerja | Kelebihan | Kekurangan / Trade-off | Rekomendasi |
| :--- | :--- | :--- | :--- | :--- |
| **A. VPS Standar (Tanpa CDN)** | Semua request gambar/JS/CSS dan API langsung menghantam VPS Tencent. | Sangat simpel, tidak perlu setting DNS eksternal. | Bandwidth 20 Mbps cepat habis/macet. VPS rentan tumbang jika diserang bot. | ❌ Tidak Disarankan |
| **B. Cloudflare CDN (Free Tier)** | Cloudflare menjadi tameng di depan VPS. Gambar/CSS/JS di-cache di Edge Cloudflare. | Bandwidth 20 Mbps hemat hingga 80%. Proteksi DDoS Layer 7 gratis. | Ada delay propagation saat ubah DNS. | ✅ **Sangat Direkomendasikan** |

---

### 🌐 Layer 2 & 3: Web Server & Application Runtime Tier (Dapur Utama Laravel)

* **Tujuan Layer:** Menjalankan script PHP Laravel dengan memori 1.2 GB yang tersisa.

#### 📊 Perbandingan 3 Kombinasi Arsitektur Runtime:

```mermaid
graph TD
    subgraph Opsi A: Traditional Nginx + PHP-FPM
        Req1[Request] --> Ng[Nginx] --> FPM[PHP-FPM Worker] --> Boot1[Boot Framework] --> Exit1[Destroy Mem & Exit]
    end

    subgraph Opsi B: Modern High-Perf FrankenPHP + Octane
        Req2[Request] --> Frank[FrankenPHP Caddy Engine] --> Oct[Laravel Octane Worker] --> Exec2[Exec Route in RAM]
    end
```

| Parameter | Opsi A: Nginx + PHP-FPM (Tradisional) | Opsi B: FrankenPHP + Laravel Octane (Stateful) | Opsi C: Nginx + Swoole + Octane |
| :--- | :--- | :--- | :--- |
| **Cara Kerja** | **Ephemeral:** Setiap request mem-booting ulang Laravel dari disk lalu menghancurkannya setelah respon selesai. | **Persistent:** Laravel di-boot 1x saat server nyala. Aplikasi *stay alive* di RAM Caddy/Go runtime. | **Persistent:** Mirip FrankenPHP tetapi menggunakan ekstensi C Swoole di Nginx. |
| **Performa (RPS)** | $\approx 150 - 300 \text{ RPS}$ | $\mathbf{\approx 800 - 2,000+ \text{ RPS}}$ (Sangat Cepat!) | $\approx 700 - 1,800 \text{ RPS}$ |
| **Penggunaan RAM** | ~1000 MB (Membuka 25 `max_children` @ 40MB) | **~400 - 600 MB** (Sangat Hemat RAM!) | ~500 - 700 MB |
| **Tingkat Kesulitan Kode** | **Sangat Mudah & Toleran:** Memory leak dibersihkan otomatis oleh OS per request. | **Tinggi (Butuh Kedisiplinan):** Rawan *State Pollution* (variabel static tidak di-reset). | **Tinggi:** Butuh kompilasi C extension `swoole.so`. |
| **Rekomendasi** | ✅ Terbaik untuk App standar / Pemula | ✅ **Terbaik untuk Performa Maksimal di VPS 2GB** | 🟡 Baik, namun installasi lebih rumit dibanding FrankenPHP |

---

### 🗄️ Layer 5: Database & Storage Tier (Tempat Menyimpan Data)

* **Tujuan Layer:** Mengelola data transaksi dengan batas RAM tersisa ~400-500 MB.

#### 📊 Perbandingan 3 Pilihan Strategi Database:

| Parameter | Opsi 1: Local PostgreSQL | Opsi 2: Local MySQL / MariaDB | Opsi 3: External DB (Supabase / Managed DB) |
| :--- | :--- | :--- | :--- |
| **Cara Kerja & Tuning** | Instal di VPS. Set `shared_buffers = 256M` & `max_connections = 40`. | Instal di VPS. Set `innodb_buffer_pool_size = 384M` & `max_connections = 40`. | DB dipisah ke server luar. Dipanggil via Network Connection. |
| **Penggunaan RAM VPS** | Memakan ~400-500 MB RAM VPS | Memakan ~400-500 MB RAM VPS | **0 MB RAM VPS** (RAM VPS 100% Bebas untuk Laravel!) |
| **Latensi Query** | **< 0.5 ms** (Super Cepat via Local Socket) | **< 0.5 ms** (Super Cepat via Local Socket) | **5 ms - 20 ms** (Terpengaruh Jaringan Internet) |
| **Trade-Off Utama** | RAM VPS terbagi dengan Laravel. | Rawan OOM jika `innodb_buffer` salah diset. | Perlu jaringan stabil & wajib pakai **PgBouncer Port 6543** agar tidak kehabisan koneksi. |
| **Kapan Dipilih?** | Jika ingin latensi query ultra cepat tanpa biaya DB terpisah. | Jika sudah terbiasa dengan ekosistem MySQL. | **Jika ingin kapasitas Laravel naik 2x lipat di VPS 2GB.** |

---

## Bab 4: Blueprint Arsitektur Terbaik (The Recommended Blueprint)

Berdasarkan analisis perbandingan di atas, berikut **3 Rekomendasi Blueprint Terbaik** untuk VPS 2 vCPU / 2GB RAM kamu:

---

### 🏆 Blueprint A: Performa Maksimal Lokal (Ultra-High Local Performance Setup)
* **Layer 1 (Edge):** Cloudflare CDN (Free).
* **Layer 2 & 3 (Server & App):** **FrankenPHP + Laravel Octane** (6 Workers, `max-requests=500`).
* **Layer 5 (Database):** **Local PostgreSQL** (`shared_buffers=256M`, `max_connections=40`).
* **Hasil Performa:** Latensi **3-10 ms**, Throughput **~1.200 RPS**, Penggunaan RAM sangat stabil di **~1.4 GB**.

```mermaid
graph TD
    User -->|Edge Cache| CF[Cloudflare CDN]
    CF -->|API Traffic| Frank[FrankenPHP + Laravel Octane Engine]
    Frank -->|Local Unix Socket < 0.5ms| PG[(PostgreSQL Local)]
```

---

### 🚀 Blueprint C: Performa High-Scale & RAM Lega (Octane + External Managed DB Setup)
* **Layer 1 (Edge):** Cloudflare CDN (Free).
* **Layer 2 & 3 (Server & App):** **FrankenPHP + Laravel Octane** (**12 - 16 Workers**, `max-requests=1000`).
* **Layer 5 (Database):** **External Managed DB / Supabase** (Wajib via **PgBouncer Port 6543**).
* **Hasil Performa:** Latensi **15-30 ms**, Throughput **~2.500+ RPS**, Penggunaan RAM VPS hanya **~600 MB** (RAM sangat lega!).
* **Syarat Wajib:** Region Managed DB dan VPS Tencent **wajib se-lokasi** (misal sama-sama Singapore), serta kode aplikasi harus bebas dari masalah query *N+1*.

```mermaid
graph TD
    User -->|Edge Cache| CF[Cloudflare CDN]
    CF -->|API Traffic| Frank[FrankenPHP + Octane Engine 16 Workers]
    Frank -->|Internet Connection 10ms| Supabase[(External Managed DB / Supabase PgBouncer)]
```

---

### 🛡️ Blueprint B: Paling Aman & Stabil bagi Pemula (Fail-Safe Traditional Setup)
* **Layer 1 (Edge):** Cloudflare CDN (Free).
* **Layer 2 & 3 (Server & App):** **Nginx + PHP-FPM** (`pm = static`, `pm.max_children = 25`).
* **Layer 5 (Database):** **External Supabase PostgreSQL** (via **PgBouncer Port 6543**).
* **Hasil Performa:** Latensi **40-80 ms**, Throughput **~350 RPS**, RAM VPS super aman (bebas risiko OOM).

```mermaid
graph TD
    User -->|Edge Cache| CF[Cloudflare CDN]
    CF -->|API Traffic| Nginx[Nginx + PHP-FPM Static Pool 25 Workers]
    Nginx -->|Internet Query 10ms| Supabase[(Supabase PgBouncer Port 6543)]
```

---

## 👥 Bab 4.1: Estimasi Kapasitas User Per Detik (User Capacity Breakdown)

Banyak pemula bingung antara **RPS (Request Per Second)** dan **Active User Per Second**. 
* **1 User Aktif** di aplikasi web/mobile biasanya melakukan **3 hingga 5 request per detik** (misal: 1 request halaman HTML/JSON, 1 request data profil, 1 request notifikasi, 1 request assets).

Berikut estimasi daya tampung user aktif per detik untuk masing-masing blueprint:

| Parameter Kapasitas | Blueprint A (FrankenPHP + Local DB) | Blueprint B (Nginx + PHP-FPM + External DB) | Blueprint C (FrankenPHP + External DB) |
| :--- | :--- | :--- | :--- |
| **Max Throughput (RPS API)** | $\approx 1.200 \text{ RPS}$ | $\approx 350 \text{ RPS}$ | **$\approx 2.500+ \text{ RPS}$** |
| **Estimasi Concurrent Active Users/Detik** | **$\approx 240 - 400 \text{ User / detik}$** | **$\approx 70 - 110 \text{ User / detik}$** | **$\approx 500 - 800+ \text{ User / detik}$** |
| **Batas DAU (Daily Active Users)** | $\approx 100.000 - 300.000 \text{ DAU}$ | $\approx 30.000 - 80.000 \text{ DAU}$ | **$\approx 300.000 - 700.000+ \text{ DAU}$** |
| **Faktor Pengunci Utama (Bottleneck)** | Limit CPU 2 vCPU saat query lokal tinggi | Limit jumlah worker PHP-FPM (`pm.max_children = 25`) | Latensi jaringan Internet ke External DB |

---

## ⚡ Bab 4.2: Dampak Penggunaan Redis vs Tanpa Redis di 3 Blueprint Arsitektur

Redis adalah **In-Memory Data Store** yang beroperasi di RAM. Di VPS 2GB RAM, Redis hanya membutuhkan sekitar **64 MB – 128 MB RAM** (`maxmemory 128mb`).

Berikut analisis dampak teknis jika kamu **Menambahkan Redis** vs **Tanpa Redis**:

```mermaid
graph TD
    subgraph Tanpa Redis (Direct DB Queries)
        Req1[User Request] --> App1[Laravel Node]
        App1 -->|Setiap Request Hantam DB| DB1[(PostgreSQL / MySQL)]
        Note1[Latensi Query Tergantung Kecepatan Disk/Network DB]
    end

    subgraph Dengan Redis (Fast Cache & Session)
        Req2[User Request] --> App2[Laravel Node]
        App2 -->|1. Cek Data di RAM < 1ms| Redis[(Redis Local RAM)]
        Redis -- Cache Hit --> App2
        App2 -.->|2. Cache Miss Only| DB2[(PostgreSQL / Supabase)]
        Note2[Memotong 70-90% Beban Query Database!]
    end
```

### 📊 Tabel Komparasi Dampak Redis di Ketiga Blueprint:

| Blueprint Arsitektur | TANPA Redis (Direct to DB) | DENGAN Redis (Local Redis Cache @ 128MB RAM) | Peningkatan Performa |
| :--- | :--- | :--- | :--- |
| **Blueprint A**<br>*(FrankenPHP + Local DB)* | DB PostgreSQL lokal di-query terus menerus. CPU VPS mudah tersita 100% jika ada query berat. | Query DB memotong **80%**. CPU VPS menjadi sangat adem. Latensi rata-rata turun dari 8ms menjadi **2ms**. | **~2x Lipat Throughput** (~2.200 RPS) |
| **Blueprint B**<br>*(Nginx + PHP-FPM + External DB)* | Setiap request harus terbang melewati internet ke Supabase (Latensi 15-30ms per request). Worker PHP-FPM cepat menumpuk. | Data statis dibaca dari Redis lokal (`< 0.5ms`). Worker PHP-FPM selesai melayani request **5x lebih cepat**. | **~3x Lipat Throughput** (~1.000 RPS) |
| **Blueprint C**<br>*(FrankenPHP + External DB)* | Throughput tinggi, namun sangat bergantung pada kestabilan rute internet ke Supabase. | **Kombinasi Emas!** Memangkas ketergantungan jaringan internet. Aplikasi tetap super cepat meski Supabase sedang spike. | **~1.5x - 2x Throughput** (**~4.000+ RPS**) |

---

### 💡 4 Peran Utama Redis dalam Arsitektur VPS 2GB:

1. **Application Cache (`Cache::remember`):**
   Memuat data yang sering dibaca berulang (seperti Banner, Config, Profil User, List Kategori) langsung dari RAM Redis (`< 1ms`).
2. **Session Storage (`SESSION_DRIVER=redis`):**
   Mencegah Laravel membaca/menulis file session ke Disk VPS (file I/O lambat) atau ke Database di setiap request.
3. **Queue Driver (`QUEUE_CONNECTION=redis`):**
   Menjalankan *background job* (seperti kirim email, generate notifikasi) secara *asynchronous* menggunakan Laravel Horizon/Worker.
4. **Rate Limiting Engine:**
   Menghitung batas request user secara presisi tanpa membebankan database SQL.

---

## ⚠️ Bab 5: Edge Cases, Common Problems & Strategi Mitigasi

Dalam pengoperasian nyata (*production*), setiap blueprint akan menghadapi skenario batas (*edge cases*) dan masalah umum berikut:

### 1. Masalah Umum Pada Blueprint A (FrankenPHP + Local DB)

* 🔴 **Edge Case / Problem:** **State Pollution & Data Leak (Data User A Terbaca User B)**
  - *Sebab:* Karena Laravel tidak mati antar-request, variabel `static` atau objek singleton di-cache di memori Go runtime.
  - 🛡️ *Mitigasi:* Hindari penggunaan `public static $property` di controller/service. Manfaatkan event `RequestReceived` di Laravel Octane untuk membalikkan (*reset*) state transient.
* 🔴 **Edge Case / Problem:** **Disk Full Akibat PostgreSQL WAL Logs & Temp Files**
  - *Sebab:* Log transaksi PostgreSQL (WAL) terus membengkak jika disk VPS kecil (misal 20GB-40GB).
  - 🛡️ *Mitigasi:* Atur `max_wal_size = 1GB` di `postgresql.conf` dan aktifkan *cronjob logrotate*.
* 🔴 **Edge Case / Problem:** **CPU Spike (100% Usage) Akibat Query Lambat**
  - *Sebab:* 1 query SQL tanpa indeks yang memakan waktu 2 detik akan menyita 1 Core CPU secara penuh.
  - 🛡️ *Mitigasi:* Pasang `statement_timeout = 2000` (2 detik) di PostgreSQL agar query membatu langsung dibatalkan otomatis.

---

### 2. Masalah Umum Pada Blueprint B (Nginx + PHP-FPM + External DB)

* 🟡 **Edge Case / Problem:** **Error `502 Bad Gateway` / `504 Gateway Timeout` Saat Traffic Spike**
  - *Sebab:* 25 worker PHP-FPM semuanya sibuk (*busy*). Request ke-26 dan seterusnya menumpuk di antrean backlog Nginx hingga batas timeout habis.
  - 🛡️ *Mitigasi:* Pasang **Rate Limiting** di Nginx (`limit_req_zone`) untuk menolak trafik berlebih dengan respon `429 Too Many Requests` sebelum membebankan PHP-FPM.
* 🟡 **Edge Case / Problem:** **Kehabisan Ephemeral Ports di Linux (State `TIME_WAIT`)**
  - *Sebab:* Penguatan request dari Nginx ke External DB membuka-tutup socket jaringan terlalu cepat.
  - 🛡️ *Mitigasi:* Aktifkan `net.ipv4.tcp_tw_reuse = 1` di sysctl OS Linux.

---

### 3. Masalah Umum Pada Blueprint C (FrankenPHP + External Managed DB)

* 🟠 **Edge Case / Problem:** **Network Disconnection / Intermittent Latency Spike**
  - *Sebab:* Jaringan internet antara VPS Tencent dan Supabase mengalami gangguan rute (*packet loss / RTT naik*).
  - 🛡️ *Mitigasi:* Aktifkan **Redis Cache Lokal** di VPS Tencent untuk data yang jarang berubah (seperti setting aplikasi, data produk) sehingga 70% request tidak perlu memanggil Supabase via internet.
* 🟠 **Edge Case / Problem:** **Error `FATAL: remaining connection slots are reserved for non-replication superuser connections` di Supabase**
  - *Sebab:* Aplikasi terhubung langsung ke Port Direct 5432 Supabase, melampaui limit max koneksi DB.
  - 🛡️ *Mitigasi:* **Wajib** ubah port koneksi di file `.env` Laravel dari `DB_PORT=5432` menjadi **`DB_PORT=6543`** (Transaction Pooler PgBouncer).

---

## 📝 Ringkasan Kesimpulan untuk Pemula

1. **Kenali Limit Hardware-mu:** VPS 2GB RAM hanya punya porsi ~1.2 GB untuk Laravel jika DB diinstal lokal.
2. **Jangan Biarkan Setting Default:** PHP-FPM default & MySQL default akan membuat VPS kamu langsung **OOM Crash** saat diserbu user.
3. **Pilih Trade-off yang Tepat:**
   - Ingin kecepatan lokal ultra tinggi? Pakai **Blueprint A** (FrankenPHP + Local DB).
   - Ingin RAM VPS super lega & Throughput tertinggi? Pakai **Blueprint C** (FrankenPHP + External Managed DB).
   - Ingin setup mudah & bebas risiko OOM/State Leak? Pakai **Blueprint B** (Nginx + PHP-FPM + External DB).
