# Fase 1: Fundamen Komputer, Jaringan & Server (Ultra-Complete Material)

Dokumen ini berisi materi lengkap, mendalam, dan komprehensif untuk **Fase 1** pembelajaran System Design. Sebelum membangun sistem terdistribusi berskala besar (jutaan *Request Per Second*), pemahaman yang kokoh terhadap alur 1 *request* dari *client* ke *server*, resolusi DNS, IP routing, arsitektur *I/O concurrency*, serta batasan fisik jaringan adalah hal wajib.

---

## 🧭 Daftar Isi
1. [DNS & IP Routing Fundamentals](#1-dns--ip-routing-fundamentals)
   - [Siklus Resolusi DNS (Domain Name System)](#11-siklus-resolusi-dns-domain-name-system)
   - [Tipe Record DNS Penting (A, AAAA, CNAME, MX, TXT)](#12-tipe-record-dns-penting-a-aaaa-cname-mx-txt)
   - [IP Addressing (IPv4 vs IPv6) & NAT (Network Address Translation)](#13-ip-addressing-ipv4-vs-ipv6--nat-network-address-translation)
2. [HTTP/HTTPS & Protokol Komunikasi](#2-httphttps--protokol-komunikasi)
   - [Model Layer & Transport Protocols (TCP vs UDP)](#21-model-layer--transport-protocols-tcp-vs-udp)
   - [Siklus TLS/SSL Handshake (HTTPS Security)](#22-siklus-tlsssl-handshake-https-security)
   - [Perbandingan HTTP/1.1 vs HTTP/2 vs HTTP/3](#23-perbandingan-http11-vs-http2-vs-http3)
   - [Protocol Comparison: REST vs WebSockets vs gRPC](#24-protocol-comparison-rest-vs-websockets-vs-grpc)
3. [Arsitektur Client-Server & Model Concurrency Server](#3-arsitektur-client-server--model-concurrency-server)
   - [Anatomi Request-Response HTTP](#31-anatomi-request-response-http)
   - [Siklus Hidup Koneksi & Connection Pooling](#32-siklus-hidup-koneksi--connection-pooling)
   - [Statelessness vs Stateful Architecture](#33-statelessness-vs-stateful-architecture)
   - [Server Concurrency Models: Thread-per-request vs Non-blocking Async I/O (Event Loop)](#34-server-concurrency-models-thread-per-request-vs-non-blocking-async-io-event-loop)
4. [Latency vs Throughput & Performance Fundamentals](#4-latency-vs-throughput--performance-fundamentals)
   - [Definisi & Perbedaan Utama](#41-definisi--perbedaan-utama)
   - [Little's Law & Hubungan Latency-Throughput](#42-littles-law--hubungan-latency-throughput)
   - [Back-of-the-Envelope Estimation (Latihan Matematis Lengkap)](#43-back-of-the-envelope-estimation-latihan-matematis-lengkap)
5. [Ringkasan & Pertanyaan Diskusi Evaluasi](#5-ringkasan--pertanyaan-diskusi-evaluasi)

---

## 1. DNS & IP Routing Fundamentals

### 1.1 Siklus Resolusi DNS (Domain Name System)

Saat kamu mengetik `https://api.tokopedia.com` di browser, browser tidak paham string tersebut. Browser membutuhkan **IP Address** (misal `104.18.2.10`) untuk mengirim paket data ke server yang tepat.

```mermaid
sequenceDiagram
    autonumber
    participant Browser as Client Browser
    participant OS as OS / Local Resolver Cache
    participant Recursive as DNS Recursive Resolver (ISP/Cloudflare 1.1.1.1)
    participant Root as DNS Root Server (.)
    participant TLD as TLD Name Server (.com)
    participant Authoritative as Authoritative Name Server (tokopedia.com)

    Browser->>OS: 1. Berapa IP api.tokopedia.com?
    OS-->>Browser: (Jika ada di cache OS/hosts file, langsung return)
    OS->>Recursive: 2. Query IP api.tokopedia.com (Recursive Query)
    Recursive->>Root: 3. Tanya Root Server: Siapa yang pegang .com?
    Root-->>Recursive: 4. Ini IP TLD Server untuk .com
    Recursive->>TLD: 5. Tanya TLD Server: Siapa yang pegang tokopedia.com?
    TLD-->>Recursive: 6. Ini IP Authoritative Server tokopedia.com
    Recursive->>Authoritative: 7. Tanya Authoritative Server: Berapa IP api.tokopedia.com?
    Authoritative-->>Recursive: 8. IP-nya adalah 104.18.2.10 (TTL: 300s)
    Recursive-->>OS: 9. Return IP 104.18.2.10 & Simpan di Cache
    OS-->>Browser: 10. Return IP 104.18.2.10
```

> 💡 **System Design Relevance (GeoDNS & Anycast):**
> DNS bukan cuma penerjemah alamat. DNS modern menggunakan **GeoDNS** atau **Anycast DNS** untuk mengarahkan request user ke IP Data Center / CDN terdekat dari lokasi fisik user demi memangkas latensi awal.

---

### 1.2 Tipe Record DNS Penting

* **A Record:** Memetakan nama domain ke alamat **IPv4** (`example.com ➔ 93.184.216.34`).
* **AAAA Record:** Memetakan nama domain ke alamat **IPv6** (`example.com ➔ 2606:2800:220:1:248:1893:25c8:1946`).
* **CNAME (Canonical Name):** Alias dari satu domain ke domain lain (`api.mysite.com ➔ my-app.aws-elb.com`).
* **MX Record:** Mengarahkan trafik email ke Mail Server (`mysite.com ➔ mail.google.com`).
* **TXT Record:** Menyimpan teks arbitrari (sering dipakai untuk otentikasi domain seperti SPF, DKIM, DMARC).

---

### 1.3 IP Addressing (IPv4 vs IPv6) & NAT

#### A. Public vs Private IP
* **Public IP:** Alamat IP unik di seluruh internet global. Bisa diakses langsung dari mana saja.
* **Private IP:** Alamat IP internal dalam jaringan lokal (VPC / LAN), tidak bisa diakses dari internet publik (contoh blok: `10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16`).

#### B. NAT (Network Address Translation)
Perangkat seperti Router atau Cloud NAT mengubah alamat **Private IP** dari ratusan server backend menjadi 1 alamat **Public IP** saat berkomunikasi keluar internet, sekaligus bertindak sebagai benteng keamanan dasar.

---

## 2. HTTP/HTTPS & Protokol Komunikasi

### 2.1 Model Layer & Transport Protocols (TCP vs UDP)

Di lapisan transport (Layer 4 OSI Model / Transport Layer TCP/IP Model), ada dua protokol utama yang mengontrol pengiriman paket data:

#### A. TCP (Transmission Control Protocol) & TCP 3-Way Handshake Deep-Dive

TCP adalah protokol berorientasi koneksi (*connection-oriented*). Artinya, sebelum 1 byte data aplikasi (seperti HTTP Request) dikirim, Client dan Server **harus menyepakati variabel matematika awal** untuk menjamin data tidak hilang, tidak tertukar urutannya, dan tidak merusak memori.

Proses penyepakatan ini disebut **TCP 3-Way Handshake** (SYN $\rightarrow$ SYN-ACK $\rightarrow$ ACK).

---

##### 🛠️ Elemen Penting Header TCP
Di dalam setiap paket TCP (TCP Header), ada field khusus yang mengatur jalannya transaksi:
* **Flags (Bit Kontrol):** 
  * `SYN` (*Synchronize*): Minta inisialisasi urutan koneksi baru.
  * `ACK` (*Acknowledge*): Mengonfirmasi bahwa paket sebelumnya telah diterima dengan selamat.
  * `FIN` (*Finish*): Minta menutup koneksi secara normal.
  * `RST` (*Reset*): Memutus koneksi secara paksa/mendadak karena error.
* **Sequence Number (Seq #):** Nomor urut penanda byte data yang dikirim oleh pengirim.
* **Acknowledgment Number (Ack #):** Nomor urut byte berikutnya yang *diharapkan* pengirim untuk diterima.

---

##### 🔄 Alur Detail TCP 3-Way Handshake (Langkah demi Langkah)

```mermaid
sequenceDiagram
    autonumber
    actor Client
    participant Server

    Note over Client: State: CLOSED
    Note over Server: State: LISTEN (Port 80/443 Open)

    Client->>Server: 1. SYN (Flags: SYN=1, Seq=x)
    Note over Client: State: SYN_SENT
    Note over Server: Server alokasikan memori SYN Queue<br/>State: SYN_RCVD

    Server->>Client: 2. SYN-ACK (Flags: SYN=1, ACK=1, Seq=y, Ack=x+1)
    Note over Client: Client alokasikan memori koneksi<br/>State: ESTABLISHED

    Client->>Server: 3. ACK (Flags: ACK=1, Seq=x+1, Ack=y+1)
    Note over Server: State: ESTABLISHED

    Note over Client,Server: Koneksi Terbuka! Data HTTP Mulai Boleh Dikirim.
```

###### Langkah 1: `SYN` (Client $\rightarrow$ Server)
* **Tujuan:** Client meminta membuka koneksi dan mengirimkan **Initial Sequence Number (ISN)** acak ciptaannya sendiri (misal `Seq = x = 1000`).
* **Header:** `Flags: SYN=1`, `Seq: 1000`.
* **State:** Client berubah menjadi `SYN_SENT`. Server menerima paket dan mengubah state menjadi `SYN_RCVD`, lalu menyimpan request di **SYN Queue** di memori kernel OS.

###### Langkah 2: `SYN-ACK` (Server $\rightarrow$ Client)
* **Tujuan:** Server menjawab dua hal sekaligus:
  1. *Acknowledge (`ACK`):* Mengonfirmasi bahwa ia berhasil menerima paket SYN client (Server berkata: *"Saya sudah terima byte 1000 kamu, berikutnya saya tunggu byte `x + 1` yaitu 1001"* $\rightarrow$ `Ack = 1001`).
  2. *Synchronize (`SYN`):* Server membuat **Initial Sequence Number (ISN)** miliknya sendiri secara acak (misal `Seq = y = 5000`) untuk urutan data dari arah server ke client.
* **Header:** `Flags: SYN=1, ACK=1`, `Seq: 5000`, `Ack: 1001`.
* **State:** Client menerima ini dan statusnya resmi menjadi `ESTABLISHED`.

###### Langkah 3: `ACK` (Client $\rightarrow$ Server)
* **Tujuan:** Client mengonfirmasi balik bahwa ia sudah menerima ISN dari server.
* **Header:** `Flags: ACK=1`, `Seq: 1001`, `Ack: 5001` (`y + 1`).
* **State:** Server menerima paket ACK ini, memindahkan koneksi dari *SYN Queue* ke *Accept Queue*, dan mengubah status server menjadi `ESTABLISHED`.

---

##### ⚠️ Implikasi System Design & Keamanan (SYN Flood Attack)

```mermaid
graph TD
    Attacker[Attacker / Botnet] -->|1. Kirim Ribuan SYN dengan IP Palsu| Server[Target Server]
    Server -->|2. Balas SYN-ACK & Alokasikan Memori| Void[IP Palsu / Hang]
    Note1[Server SYN Queue Penuh Memori Habis] --> Server
    User[User Asli] -.->|3. Kirim SYN -> Ditolak / Timeout| Server
```

* **Serangan SYN Flood (DDoS Layer 4):** Penyerang mengirim jutaan paket `SYN` dengan IP pengirim palsu (*spoofed IP*). Server membalas `SYN-ACK` dan mengalokasikan memori di **SYN Queue**, namun tidak pernah menerima balasan `ACK` ke-3. Akibatnya, *SYN Queue* server penuh dan user asli tidak bisa terhubung.
* **Solusi Arsitektur (SYN Cookies):** Server tidak mengalokasikan memori *SYN Queue* saat langkah 1. Sebagai gantinya, ISN `y` dihitung secara matematis menggunakan *hash*. Memori baru dialokasikan saat paket `ACK` ke-3 yang valid tiba dari client.

#### B. UDP (User Datagram Protocol)
* **Karakteristik:** *Connectionless*, *unreliable* (tidak ada garansi paket sampai), tanpa pengurutan ulang (*no order guarantee*), namun sangat ringan dan memiliki *overhead* latensi terendah.
* **Penggunaan:** *Live video streaming*, *VoIP/online gaming*, *DNS Queries*, dan *QUIC (HTTP/3)*.

---

### 2.2 Siklus TLS/SSL Handshake (HTTPS Security)

HTTPS adalah HTTP di atas lapisan enkripsi **TLS (Transport Layer Security)**. Proses ini menambahkan *security layer* di atas TCP Handshake.

```mermaid
sequenceDiagram
    autonumber
    participant Client
    participant Server
    Note over Client,Server: 1. TCP 3-Way Handshake Selesai
    Client->>Server: TLS ClientHello (Versi TLS, Cipher Suites yang didukung, Random Bytes)
    Server->>Client: TLS ServerHello + Digital Certificate (Public Key) + Random Bytes
    Note over Client: Client memvalidasi Certificate via CA (Certificate Authority)
    Client->>Server: Client Key Exchange (Pre-Master Secret dienkripsi dengan Public Key Server)
    Note over Client,Server: Kedua pihak menurunkan Symmetric Session Key yang sama
    Client->>Server: Finished (Session Key Encrypted)
    Server->>Client: Finished (Session Key Encrypted)
    Note over Client,Server: Enkripsi Simetris Aktif (HTTPS Communication Ready)
```

> 💡 **Trade-off Arsitektur:** TLS Handshake menambah 1–2 *Round Trip Time (RTT)* ekstra saat koneksi pertama dibuat. Oleh karena itu, *session resumption* dan *HTTP Keep-Alive* sangat krusial untuk performa.

---

### 2.3 Perbandingan HTTP/1.1 vs HTTP/2 vs HTTP/3

| Fitur | HTTP/1.1 | HTTP/2 | HTTP/3 |
| :--- | :--- | :--- | :--- |
| **Transport Layer** | TCP | TCP | UDP (via QUIC Protocol) |
| **Format Header** | Plain Text (Human readable) | Binary Frame | Binary Frame |
| **Multiplexing** | ❌ Tidak Ada (Head-of-Line Blocking pada layer HTTP) | ✅ Ya (Banyak request dalam 1 koneksi TCP) | ✅ Ya (Multiplexing tanpa Head-of-Line Blocking TCP) |
| **Header Compression** | ❌ Tidak Ada | ✅ HPACK | ✅ QPACK |
| **Connection Setup** | TCP Handshake + TLS (2–3 RTT) | TCP Handshake + TLS (2 RTT) | QUIC Handshake + TLS 1.3 (0–1 RTT) |

---

### 2.4 Protocol Comparison: REST vs WebSockets vs gRPC

#### A. REST (Representational State Transfer)
* **Arsitektur:** Resource-centric (`/users/123`), menggunakan metode HTTP standar (`GET`, `POST`, `PUT`, `DELETE`).
* **Sifat:** Stateless.
* **Payload:** JSON / XML.
* **Kelebihan:** Sangat universal, *human-readable*, gampang di-cache di CDN/Browser.
* **Kekurangan:** Overhead header JSON/HTTP lumayan besar, poling berulang jika butuh data real-time.

#### B. WebSockets
* **Arsitektur:** *Bi-directional, Full-Duplex communication*.
* **Cara Kerja:** Diawali dengan HTTP Upgrade Request (`101 Switching Protocols`), lalu koneksi TCP dialihkan menjadi WebSocket channel persisten.
* **Sifat:** Stateful (Server menyimpan referensi socket *client*).
* **Payload:** Text / Raw Binary.
* **Kelebihan:** Latensi amat rendah untuk push data dari server ke client tanpa polling.
* **Kekurangan:** Sulit melakukan *horizontal scaling* (butuh pub/sub layer seperti Redis Pub/Sub untuk sinkronisasi antar server instance).

#### C. gRPC (Google Remote Procedure Call)
* **Arsitektur:** RPC (Remote Procedure Call) di atas HTTP/2.
* **Contract:** Interface Definition Language (IDL) menggunakan Protocol Buffers (`.proto`).
* **Payload:** Binary serialized data (jauh lebih kecil & cepat diparsing dibanding JSON).
* **Kelebihan:** Sangat kencang, mendukung *strongly-typed contracts*, streaming 2 arah natively.
* **Kekurangan:** Kurang cocok langsung dibuka ke *Public Web Browser Client* tanpa API Gateway/gRPC-Web.

---

## 3. Arsitektur Client-Server & Model Concurrency Server

### 3.1 Anatomi Request-Response HTTP

Setiap transaksi data HTTP membawa metadata dalam bentuk header dan body.

#### Request Structure:
```http
POST /api/v1/orders HTTP/1.1
Host: api.tokostore.com
Authorization: Bearer eyJhbGciOi...
Content-Type: application/json
User-Agent: Mozilla/5.0 ...

{
  "product_id": "PROD-9981",
  "quantity": 2
}
```

#### Response Structure:
```http
HTTP/1.1 201 Created
Content-Type: application/json
Cache-Control: no-cache
Date: Tue, 11 Aug 2026 00:30:00 GMT

{
  "order_id": "ORD-12345",
  "status": "PENDING_PAYMENT"
}
```

---

### 3.2 Siklus Hidup Koneksi & Connection Pooling

Saat dua komponen dalam sistem terdistribusi berkomunikasi (misal *Client-to-Server* atau *App Server-to-Database*), cara membuat dan mengelola koneksi TCP berdampak sangat besar terhadap performa, CPU, dan latensi sistem.

#### A. 3 Model Siklus Hidup Koneksi (Connection Lifecycle)

```mermaid
sequenceDiagram
    autonumber
    actor Client
    participant Server

    Note over Client,Server: Model 1: Short-lived Connection (Sangat Lambat)
    Client->>Server: TCP Handshake (SYN -> SYN-ACK -> ACK)
    Client->>Server: TLS Handshake (ClientHello -> ServerHello -> Key Exchange)
    Client->>Server: HTTP Request 1
    Server-->>Client: HTTP Response 1
    Client->>Server: FIN / ACK (Koneksi Ditutup)
    Note over Client,Server: Mengulang 3-Way Handshake + TLS lagi untuk Request 2!

    Note over Client,Server: Model 2: Persistent Connection / HTTP Keep-Alive
    Client->>Server: TCP & TLS Handshake (Hanya 1x di awal)
    Client->>Server: HTTP Request 1
    Server-->>Client: HTTP Response 1
    Client->>Server: HTTP Request 2 (Menggunakan Socket TCP yang Sama)
    Server-->>Client: HTTP Response 2
    Note over Client,Server: Koneksi tetap terbuka sampai Timeout / Idle Limit tercapai

    Note over Client,Server: Model 3: Connection Pooling (Server-to-Database / Microservices)
    Note over Client,Server: Pre-warmed Pool dari 10 Socket TCP siap pakai
    Client->>Server: Pinjam Koneksi dari Pool -> Kirim Query -> Kembalikan Koneksi ke Pool
```

1. **Short-lived Connection (Non-Persistent):**
   * Setiap request membuka socket TCP baru (`SYN` $\rightarrow$ `SYN-ACK` $\rightarrow$ `ACK`), melakukan TLS Handshake, mengirim request, menerima response, lalu menutup socket (`FIN` $\rightarrow$ `ACK`).
   * **Masalah:** Jika ada 1.000 request/detik, CPU habis hanya untuk mengurus handshake encryption. Selain itu, OS bisa kehabisan port ephemeris (terjebak di state `TIME_WAIT`).
2. **HTTP Keep-Alive (Persistent Connection):**
   * Socket TCP tetap terbuka (*reuse*) untuk beberapa request dari client yang sama sampai durasi *timeout* atau maksimum request tercapai.
   * **Manfaat:** Menghilangkan overhead RTT handshake TCP/TLS untuk request ke-2 dan seterusnya.
3. **Connection Pooling (Penyimpan Socket Terbuka):**
   * Dipakai di arsitektur backend/database (contoh: HikariCP untuk PostgreSQL/MySQL, Redis Connection Pool).
   * Aplikasi mempertahankan sejumlah koneksi TCP terbuka yang *idle* dan siap digunakan sewaktu-waktu.

---

#### B. Cara Kerja Internal Connection Pool

```mermaid
graph TD
    AppThread[Worker Thread Aplikasi] -->|1. Pinjam Koneksi| PoolManager[Connection Pool Manager]
    
    subgraph Connection Pool Structure
        ActiveConns[Active Connections in Use]
        IdleConns[Idle Available Connections]
        WaitQueue[Thread Waiting Queue]
    end

    PoolManager -->|Koneksi Ada| IdleConns
    IdleConns -->|Berikan Socket| AppThread
    PoolManager -->|Koneksi Penuh| WaitQueue
    AppThread -->|2. Selesai Query / Return| PoolManager
    PoolManager -->|3. Masukkan kembali ke Idle| IdleConns
```

* **Minimum Idle Connections:** Jumlah koneksi minimal yang selalu dijaga terbuka di memori.
* **Maximum Pool Size:** Batas tertinggi socket TCP yang boleh dibuka ke Database/Service tujuan.
* **Acquire Timeout:** Durasi maksimum thread aplikasi mau menunggu di antrean jika semua koneksi pool sedang sibuk. Jika batas waktu habis, aplikasi akan throw error `ConnectionPoolTimeoutException`.

---

#### C. Sizing Connection Pool (Rumus Ukuran Ideal Pool)

Kesalahan umum pemula adalah menganggap **"Semakin besar ukuran Connection Pool, semakin cepat database."** Ini adalah mitos salah.

Di database seperti PostgreSQL atau MySQL, setiap 1 koneksi aktif memakan OS Process/Thread tersendiri yang melakukan I/O disk. Jika jumlah pool melebihi kapasitas Core CPU & Disk I/O database, CPU akan kehabisan waktu karena terlalu banyak *Context Switching*.

Berdasarkan benchmark PostgreSQL (*HikariCP Formula*), rumus ideal ukuran pool adalah:

$$\text{Pool Size} = (\text{CPU Cores} \times 2) + \text{Effective Spindle Count (Disk Count)}$$

* **Contoh Kasus:** Jika Server Database kamu memiliki **8 CPU Cores** dan **1 SSD Disk**:

$$\text{Pool Size} = (8 \times 2) + 1 = 17 \text{ Connections}$$

> 💡 **Prinsip Arsitektur:** 
> Connection pool berukuran **17–20 koneksi** sering kali mampu menangani **ribuan request per detik** aplikasi secara simultan karena query DB diproses dalam hitungan milidetik dan koneksi langsung dikembalikan ke pool untuk digunakan thread lain.

---

#### D. Bahaya & Penanganan: Connection Exhaustion & Starvation

1. **Connection Exhaustion (Kehabisan Koneksi):**
   * Terjadi ketika semua koneksi di pool dipakai, dan thread aplikasi baru terus berdatangan hingga memenuhi `Wait Queue` dan throw `Timeout`.
   * **Penyebab Utama:** *Slow Queries* (Query DB tanpa index yang memakan waktu detik), atau *Connection Leak* (lupa menutup/mengembalikan koneksi di blok `finally` / `try-with-resources`).
2. **Mitigasi di System Design:**
   * Pasang **Database Proxy / Connection Pooler terpisah** (seperti **PgBouncer** untuk PostgreSQL) di depan database.
   * Tetapkan **Query Timeout** yang ketat (misal max 2 detik) agar koneksi lambat tidak menyandera pool.

---

### 3.3 Statelessness vs Stateful Architecture

```mermaid
graph TD
    subgraph Stateless System
        C1[Client 1] --> LB1[Load Balancer]
        C2[Client 2] --> LB1
        LB1 --> App1[App Server A]
        LB1 --> App2[App Server B]
        App1 --> SharedDB[(Central Redis / DB)]
        App2 --> SharedDB
    end
```

* **Stateless System:** Setiap request berdiri sendiri dan membawa otentikasi (JWT Token). Server tidak menyimpan memori sesi lokal. Jika `App Server A` mati, `App Server B` bisa menangani request selanjutnya tanpa kendala. **(Kunci Utama Horizontal Scaling)**.
* **Stateful System:** Server menyimpan state transaksi/sesi di memori lokal (contoh: WebSocket connection, In-memory Session). Membutuhkan *Sticky Sessions* di Load Balancer jika ingin discale.

---

### 3.4 Server Concurrency Models: Thread-per-request vs Event Loop (Async Non-blocking)

Bagaimana server backend memproses 10.000 koneksi bersamaan (*C10K Problem*)?

```mermaid
graph TD
    subgraph Model A: Thread-Per-Request (Traditional)
        R1[Request 1] --> T1[Thread 1: Blocked on DB I/O]
        R2[Request 2] --> T2[Thread 2: Blocked on DB I/O]
        R3[Request 3] --> T3[Thread 3: Waiting in Queue...]
    end

    subgraph Model B: Event Loop / Non-Blocking I/O
        E1[Request 1] --> EL[Event Loop Thread]
        E2[Request 2] --> EL
        EL --> Kernel[OS Epoll / Kqueue Async I/O]
        Kernel -- I/O Ready Callback --> EL
    end
```

#### A. Thread-per-request Model (contoh: Apache Tomcat, Traditional Java/PHP)
* Setiap request yang masuk dialokasikan ke 1 OS Thread terpisah.
* **Kelemahan:** Thread memakan memori RAM (misal 1 MB per thread). Jika ada 10.000 request bersamaan, server membutuhkan 10 GB RAM hanya untuk thread stack! Selain itu, *Context Switching* antar-thread yang terlalu banyak akan membuat CPU terkuras.

#### B. Event Loop & Non-Blocking Async I/O Model (contoh: Node.js, Nginx, Redis, Go Netpoller)
* Menggunakan 1 atau sedikit Worker Thread dengan sistem **Event Demultiplexer** (`epoll` di Linux, `kqueue` di macOS).
* Saat melakukan query ke Database, thread tidak berhenti (*non-blocking*). Thread langsung beralih menangani request lain. Ketika Database selesai mengembalikan data, OS memberi sinyal *callback* ke Event Loop.
* **Keunggulan:** Mampu menangani tens of thousands koneksi bersamaan hanya dengan footprint RAM yang sangat kecil.

---

## 4. Latency vs Throughput & Performance Fundamentals

### 4.1 Definisi & Perbedaan Utama

* **Latency (Latensi):** Waktu yang dibutuhkan oleh *satu request* untuk menyelesaikan siklus perjalanan dari client ke server hingga kembali ke client. (Diukur dalam milidetik: `ms`).
* **Throughput (Throughput / RPS):** Jumlah *request* atau volume data yang berhasil ditangani oleh sistem dalam satu satuan waktu. (Diukur dalam *Requests Per Second* `RPS` atau `TPS` / *Transactions Per Second*).

> 💡 **Analogi Jalan Raya:**
> * **Latency:** Waktu yang ditempuh 1 mobil dari Kota A ke Kota B (misal: 30 menit).
> * **Throughput:** Jumlah mobil yang dapat melewati gerbang tol per menit (misal: 100 mobil/menit).

---

### 4.2 Little's Law & Hubungan Latency-Throughput

Dalam teori antrean (*queuing theory*), sistem yang stabil mematuhi **Hukum Little (Little's Law)**:

$$L = \lambda \times W$$

Di mana:
* $L$ = Jumlah concurrent request dalam sistem (Concurrency / In-flight Requests)
* $\lambda$ = Throughput (Requests Per Second / RPS)
* $W$ = Average Latency per request (seconds)

Jika diatur ulang untuk mencari **Throughput ($\lambda$)**:

$$\text{Throughput (RPS)} = \frac{\text{Concurrency}}{\text{Average Latency (seconds)}}$$

#### Contoh Kasus:
Jika server backend kamu memiliki thread pool sebanyak **200 concurrent worker threads**, dan rata-rata latensi pengerjaan 1 request database adalah **50 ms (0.05 detik)**:

$$\text{Max Throughput} = \frac{200}{0.05} = 4,000 \text{ RPS}$$

Jika latensi membengkak menjadi **200 ms (0.2 detik)** karena query DB lambat:

$$\text{Max Throughput} = \frac{200}{0.2} = 1,000 \text{ RPS}$$

*Kesimpulan:* **Peningkatan Latency secara langsung menurunkan Throughput maksimal sistem!**

---

### 4.3 Back-of-the-Envelope Estimation (Latihan Matematis Lengkap)

Seorang System Architect harus bisa mengestimasi kebutuhan kapasitas sebelum menulis kode.

#### Skenario Kasus: Aplikasi Sosial Media
- **Active Users (DAU):** 10 Juta User / Hari.
- **Aktivitas:** Setiap user rata-rata membaca feed **20x / hari** dan membuat postingan **2x / hari**.

#### 1. Perhitungan Read vs Write RPS:
* **Total Read Request per hari:** $10.000.000 \times 20 = 200.000.000 \text{ reads/day}$
* **Total Write Request per hari:** $10.000.000 \times 2 = 20.000.000 \text{ writes/day}$

Ada **86,400 detik** dalam 1 hari ($\approx 100,000$ detik untuk mempermudah perhitungan cepat di kepala).

* **Average Read RPS:** $\frac{200.000.000}{100.000} = 2,000 \text{ RPS}$
* **Average Write RPS:** $\frac{20.000.000}{100.000} = 200 \text{ RPS}$
* **Peak RPS (Asumsi 2x Average):** Read Peak = $4,000 \text{ RPS}$, Write Peak = $400 \text{ RPS}$.

#### 2. Perhitungan Kebutuhan Storage (Kapasitas Penyimpanan):
* Misal 1 Postingan berisi teks + metadata berukuran **2 KB**.
* **Storage per hari:** $20.000.000 \text{ post} \times 2 \text{ KB} = 40.000.000 \text{ KB} = 40 \text{ GB / hari}$.
* **Storage per tahun:** $40 \text{ GB} \times 365 \approx 14.6 \text{ TB / tahun}$.

---

## 5. Ringkasan & Pertanyaan Diskusi Evaluasi

### Core Takeaways Fase 1:
1. Alur request diawali dari **DNS Resolution** (GeoDNS/Anycast) untuk mencari IP Address terdekat.
2. Pahami lapisan protokol dari TCP/UDP hingga HTTP/1-3, REST, WebSocket, dan gRPC beserta *trade-off* penggunaannya.
3. Arsitektur server modern beralih ke **Event Loop / Async Non-blocking I/O** untuk menangani concurrency tinggi tanpa menghabiskan RAM.
4. Latency dan Throughput terikat secara matematis (Hukum Little). Mengurangi latency adalah kunci menaikkan kapasitas throughput server.

---

### 📝 Tugas Mandiri & Pertanyaan Diskusi

Untuk menguji pemahamanmu tentang materi Fase 1 ini, coba jawab 3 skenario berikut:

1. **Kasus 1 (DNS & Latency):**
   Mengapa perusahaan skala besar seperti Netflix atau Cloudflare menggunakan GeoDNS dan Anycast DNS alih-alih DNS statis biasa? Apa efek langsungnya terhadap *latency* user di Indonesia vs di Amerika?

2. **Kasus 2 (Pilihan Protokol & Concurrency Model):**
   Kamu diminta membuat fitur **Real-time Live Chat Customer Service** dan fitur **Export PDF Laporan Keuangan Bulanan**. Protokol komunikasi apa (REST, WebSocket, gRPC) dan Concurrency Model server apa yang paling sesuai untuk fitur chat real-time? Jelaskan alasannya.

3. **Kasus 3 (Estimasi & Hukum Little):**
   Jika server kamu memiliki 100 thread pool (Thread-per-request), dan setiap request memakan waktu rata-rata **100 ms**, berapa throughput maksimum server tersebut? Apa yang terjadi jika latensi tiba-tiba naik menjadi **500 ms** karena database mengalami *lock*?

*(Tuliskan jawabanmu atau mari kita diskusikan per poin!)*
