# Fase 3: Kerangka Analisis & System Design Framework (4-Step Blueprint)

Fase 3 adalah **panduan metode kerja & mental model** seorang *System Architect*. Di fase ini, kamu belajar bagaimana mengubah kebutuhan bisnis yang abstrak menjadi rancangan sistem nyata yang *scalable*, *reliable*, dan *cost-effective*.

---

## 🧭 Roadmap 4 Langkah System Design Framework

```
┌────────────────────────────────────────────────────────────────────────┐
│ Langkah 1: Requirement Clarification (Functional & Non-Functional)     │
└───────────────────────────────────┬────────────────────────────────────┘
                                    │
                                    ▼
┌────────────────────────────────────────────────────────────────────────┐
│ Langkah 2: Back-of-the-Envelope Estimation (Math & Scaling Capacity)  │
└───────────────────────────────────┬────────────────────────────────────┘
                                    │
                                    ▼
┌────────────────────────────────────────────────────────────────────────┐
│ Langkah 3: High-Level Design / HLD (Core Components & Mermaid Flow)    │
└───────────────────────────────────┬────────────────────────────────────┘
                                    │
                                    ▼
┌────────────────────────────────────────────────────────────────────────┐
│ Langkah 4: Detailed Design & Bottleneck Resolution (DB, Cache, SPOF)   │
└────────────────────────────────────────────────────────────────────────┘
```

---

## Langkah 1: Requirement Clarification (Klarifikasi Persyaratan)

Jangan pernah melompat langsung menggambar diagram sebelum memperjelas batasan masalah!

### A. Functional Requirements (Apa yang dilakukan sistem?)
* Tentukan 2-4 fitur inti paling krusial. Abaikan fitur sekunder/pemanis.
* *Contoh (TinyURL):*
  1. User menginput URL panjang $\rightarrow$ sistem mengembalikan URL pendek (8 karakter).
  2. User mengakses URL pendek $\rightarrow$ sistem meng-redirect (302/301) ke URL asli.

### B. Non-Functional Requirements (Seberapa baik sistem harus berjalan?)
* **Scale & Throughput:** Berapa banyak pengguna aktif harian (DAU) & RPS (Request Per Second)?
* **Latency Target:** Berapa milidetik batas toleransi respon? (Misal: Redirect URL $< 50\text{ ms}$).
* **Availability vs Consistency (CAP Theorem):**
  - Apakah butuh *High Availability* (99.99% uptime / 4 nines)?
  - Ataukah butuh *Strong Consistency* (Data tidak boleh berbeda sedikit pun, contoh transaksi keuangan)?
* **Read-Heavy vs Write-Heavy:**
  - *Read-heavy:* Perbandingan Read:Write = 100:1 (Contoh: Instagram, TinyURL). **Solusi:** Perbanyak *Caching* & *Read Replicas*.
  - *Write-heavy:* Perbandingan Read:Write = 1:1 atau 1:10 (Contoh: IoT Sensor Logging, Uber Location Tracking). **Solusi:** Gunakan *LSM-Tree DB* & *Message Queue*.

---

## Langkah 2: Back-of-the-Envelope Estimation (Estimasi Kapasitas Matematis)

Hitungan matematis sederhana untuk memperkirakan kebutuhan **RPS**, **Bandwidth**, dan **Storage (Penyimpanan Disk)** selama 5 tahun.

### A. Angka Ajaib (*Power of 2 & Time Units*):
* $1\text{ Hari} = 86.400\text{ Detik} \approx \mathbf{100.000\text{ Detik}}$ (untuk mempermudah kalkulasi mental).
* $1\text{ Juta DAU}$ dengan rerata 10 request/user/hari = $\frac{10.000.000}{100.000} = \mathbf{100\text{ RPS}}$.
* **Peak RPS** (Lonjakan trafik puncak) $\approx \mathbf{2 \times \text{Average RPS}}$.

### B. Rumus Dasar Estimasi:

$$\text{Average RPS} = \frac{\text{Total Requests per Hari}}{86.400}$$

$$\text{Storage 5 Tahun} = \text{Data per Request} \times \text{Write Requests per Hari} \times 365 \times 5$$

$$\text{Bandwidth (Bps)} = \text{Average RPS} \times \text{Ukuran Payload (Bytes)}$$

---

## Langkah 3: High-Level Design / HLD (Rancangan Tingkat Tinggi)

Buat diagram balok sederhana yang menghubungkan aliran data antar komponen utama:

```mermaid
graph LR
    Client([Client / Browser]) --> CDN[CDN - Edge Cache]
    CDN --> LB[Load Balancer]
    LB --> API[Backend Services / API Gateway]
    API --> Cache[(In-Memory Cache Redis)]
    API --> DB[(Primary Database)]
```

* **Client:** HP / Web Browser.
* **CDN / Edge:** Menyimpan aset statis & hasil respon query populer.
* **Load Balancer:** Membagi beban trafik secara merata ke beberapa instance API.
* **Backend Service:** Application logic stateless.
* **Database & Cache:** Layer penyimpanan data persisten dan memori cepat.

---

## Langkah 4: Detailed Design & Bottleneck Resolution (Bedah Kemacetan)

Analisis komponen mana yang akan tumbang pertama kali ketika trafik melonjak 10x lipat dan tentukan solusinya:

| Potensi Bottleneck | Penyebab / Gejala | Solusi Arsitektur |
| :--- | :--- | :--- |
| **Database Read Bound** | Query SQL lambat, CPU DB 100% akibat pembacaan berulang. | Tambahkan **Redis Cache** (Cache-aside pattern) & **Read Replicas**. |
| **Database Write Bound** | Disk I/O Bottleneck, antrean query *write* menumpuk. | Gunakan **Message Queue (Kafka/RabbitMQ)** untuk pemrosesan async atau **DB Sharding**. |
| **Single Point of Failure (SPOF)** | Hanya ada 1 server Load Balancer atau 1 Master DB. | Terapkan **Active-Passive / Multi-AZ Deployment** dengan Auto-Failover. |
| **Connection Exhaustion** | Backend melempar error *Too many connections*. | Pasang **Database Proxy (PgBouncer)** untuk Transaction Pooling. |

---

## 💡 Mengapa Fase 3 Sangat Krusial?

Fase 3 adalah **kerangka berpikir universal**. Baik kamu sedang merancang aplikasi sederhana (seperti *TinyURL*) maupun aplikasi skala raksasa (seperti *Uber* atau *Netflix*), kamu selalu menggunakan **4 langkah yang sama** ini.

Di **Fase 4** nanti, kita akan langsung mempraktikkan kerangka Fase 3 ini untuk membedah studi kasus nyata step-by-step!
