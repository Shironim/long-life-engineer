---
type: Learning Lesson
title: 05 — Load Balancing & Scaling
description: Ketika satu server mencapai batas CPU, RAM, atau koneksi jaringannya—atau ketika kamu butuh sistem tetap online saat satu mesin mati atau sedang deploy—kamu membutuhkan Scaling dan Load Balancing.
tags:
  - system-design
status: active
generated:
  by: process:okf-bootstrap
  at: 2026-12-23T23:53:00+07:00
---

# 05 — Load Balancing & Scaling

Ketika satu server mencapai batas CPU, RAM, atau koneksi jaringannya—atau ketika kamu butuh sistem tetap online saat satu mesin mati atau sedang *deploy*—kamu membutuhkan **Scaling** dan **Load Balancing**.

---

## 1. Teori & Cara Kerja

Ada dua cara meningkatkan kapasitas sistem:
1. **Vertical Scaling (Scale Up):** Memperbesar spesifikasi satu mesin (misalnya dari 2 vCPU / 4 GB RAM ke 32 vCPU / 128 GB RAM). Paling sederhana dan nol perubahan kode, tetapi punya 3 keterbatasan mendasar:
   - **Hard Ceiling (Batas Fisik):** Ada batas maksimum CPU/RAM/NIC yang bisa dipasang pada satu server tunggal.
   - **Biaya Tidak Linear:** Mesin dengan spesifikasi 2x lebih tinggi di tier atas sering berharga jauh lebih mahal dari 2 mesin kecil yang digabung.
   - **Single Point of Failure (SPOF):** Satu mesin mati atau perlu reboot kernel → seluruh aplikasi downtime.
2. **Horizontal Scaling (Scale Out):** Menambah jumlah mesin/container yang menjalankan aplikasi yang sama (`App-1`, `App-2`, `App-3`) di belakang **Load Balancer**. Pendekatan ini menghilangkan SPOF di lapisan aplikasi dan kapasitasnya bisa tumbuh bertahap.

```mermaid
flowchart TD
    Users["Users"] --> LB["Load Balancer (L4 / L7)"]
    LB -->|/health OK| App1["App Instance 1"]
    LB -->|/health OK| App2["App Instance 2"]
    LB -->|Down - Dilewati| App3["App Instance 3"]
    App1 --> SharedState[("Shared DB & Redis & S3")]
    App2 --> SharedState
```

**Syarat Mutlak Horizontal Scaling — *Stateless Application*:**
- Jangan simpan session login, file upload lokal, atau jadwal cron di memori lokal satu instance (`App-1`)! Jika request berikutnya diarahkan Load Balancer ke `App-2`, data tersebut tidak ada.
- Pindahkan *state* ke penyimpanan bersama: **Redis** untuk session/cache, **PostgreSQL** untuk data persisten, dan **Object Storage (S3)** untuk file.

### Load Balancing: Layer 4 vs. Layer 7

Load Balancer dapat bekerja di dua lapisan model jaringan OSI yang berbeda:

| Aspek | Layer 4 (Transport Layer — TCP/UDP) | Layer 7 (Application Layer — HTTP/HTTPS) |
| :--- | :--- | :--- |
| **Dasar Routing** | Alamat **IP & Port** asal/tujuan (tanpa membaca isi payload HTTP) | Konten permintaan: **URL Path** (`/api/*` vs `/static/*`), **HTTP Headers**, **Host**, **Cookies** |
| **TLS Termination** | Umumnya diteruskan langsung (*TLS passthrough*) ke backend | Menghentikan TLS di Load Balancer lalu meneruskan HTTP/TLS internal |
| **Kecepatan & Overhead** | **Sangat cepat & throughput ekstrem** (hanya meneruskan paket TCP) | Lebih banyak memakan CPU karena harus mem-parsing HTTP & dekripsi TLS |
| **Fitur Cerdas** | Tidak bisa inspeksi/modifikasi HTTP | Bisa *path-based routing*, *rate limiting* per endpoint, *A/B canary header*, kompresi |
| **Contoh Nyata** | AWS Network Load Balancer (NLB), HAProxy TCP mode, LVS | Nginx, AWS ALB, Cloudflare, Envoy, Caddy |

| Algoritma Load Balancing | Cara Kerja | Kapan Dipakai |
| :--- | :--- | :--- |
| **Round Robin** | Membagi request bergiliran (1, 2, 3, 1, 2, 3) | Kapasitas server seragam & durasi request mirip |
| **Least Connections** | Mengirim ke server dengan koneksi aktif paling sedikit | Durasi request bervariasi (ada endpoint cepat & lambat) |
| **IP / Header Hash** | Request dari IP/user sama selalu ke server yang sama | Hanya jika butuh *sticky session* sementara (misal WebSocket/cache lokal—sebaiknya dihindari untuk REST API) |

---

## 2. Contoh Sederhana: Endpoint `/health` untuk Load Balancer

Load Balancer secara berkala memanggil endpoint `/health` (atau `/readyz`). Jika aplikasi mengembalikan `503 Service Unavailable` atau timeout, Load Balancer otomatis berhenti mengirim trafik ke instance tersebut.

### Implementasi Kode Nyata (TypeScript)

```ts
// Membedakan liveness (proses hidup) vs readiness (siap menerima trafik + DB terkoneksi)
async function healthCheckHandler(db: { ping: () => Promise<void> }) {
  try {
    await db.ping()
    return { status: 200, body: { ok: true, db: 'up' } }
  } catch {
    return { status: 503, body: { ok: false, db: 'down' } }
  }
}
```

---

## 3. Contoh Lebih Kompleks: *Zero-Downtime Rolling Deploy*

**Masalah:** Saat kamu melakukan deploy versi baru, jika server lama langsung dimatikan (`kill -9`), pengguna yang sedang di tengah proses checkout akan mendapat error `502 Bad Gateway`.

**Urutan Zero-Downtime Deployment yang benar:**
1. Jalankan container baru (`App-v2`) dan tunggu `/readyz` mengembalikan `200 OK`.
2. Load Balancer mulai mengarahkan request baru ke `App-v2` dan mencabut `App-v1` dari pool.
3. Kirim `SIGTERM` ke `App-v1`; `App-v1` berhenti menerima koneksi baru tetapi menyelesaikan request yang sedang berjalan (*connection draining*, misal maksimal 15 detik) sebelum menutup koneksi DB dan keluar.

---

## 4. Studi Kasus Nyata: Evolusi Arsitektur dari 1 Server Tunggal ke Klaster Terdistribusi

Banyak tim terlalu cepat membangun klaster Kubernetes multi-node padahal trafiknya baru 20 RPS, atau sebaliknya bertahan di 1 mesin saat trafik sudah butuh *High Availability*. Berikut peta evolusi arsitektur yang sehat beserta *trade-offs*-nya:

```mermaid
flowchart LR
    T1["Tahap 1: 1 VPS (App + DB)"] --> T2["Tahap 2: Pisah App & DB"]
    T2 --> T3["Tahap 3: L7 Load Balancer + Multi-App Stateless + Redis/S3"]
    T3 --> T4["Tahap 4: DB Primary + Read Replica + Async Queue"]
```

- **Tahap 1 — 1 VPS (Nginx + App + PostgreSQL):** Paling murah dan nol kompleksitas jaringan. Dengan index SQL yang tepat dan Redis lokal, 1 VPS (2–4 vCPU) sanggup melayani ratusan RPS. *Trade-off:* SPOF tunggal & DB berebut RAM/CPU dengan App.
- **Tahap 2 — Pisah App Server & Database Server:** App bisa di-*scale up* atau di-restart tanpa mengganggu DB; RAM DB bisa didedikasikan penuh untuk *buffer cache*. *Trade-off:* muncul latensi jaringan internal (~0.5–1 ms) dan biaya 2 mesin.
- **Tahap 3 — Layer 7 Load Balancer + Multi-Instance App *Stateless* + Redis/S3:** Wajib ketika butuh **High Availability (SLA > 99.9%)**, *zero-downtime deploy*, atau CPU aplikasi jenuh. *Trade-off:* session/file tidak boleh lagi disimpan di disk/RAM lokal; Load Balancer itu sendiri perlu redundant (*active-passive* atau managed cloud LB) agar tidak menjadi SPOF baru.
- **Tahap 4 — Database Primary + Read Replica + Caching/Queue:** Menambah 10 instance App Server tidak akan mempercepat sistem jika bottleneck-nya ada di **1 database utama** yang CPU-nya 100%. Di titik ini, pisahkan query baca berat ke *Read Replica*, pindahkan trafik baca berulang ke Redis ([Caching](04-caching.md)), dan buang kerja berat ke [Async Queue](06-async-queue-worker.md).

---

## Pendalaman — Kapasitas dan fondasi operasional

**Scale up** menambah sumber daya pada satu mesin. Pendekatan ini sederhana saat CPU, RAM, atau I/O mesin memang terbukti menjadi batas. **Scale out** menambah instance untuk membagi kerja. Jika semua instance tetap berebut koneksi atau lock di database yang sama, kapasitas seluruh sistem belum tentu ikut naik.

Load balancer L4 meneruskan koneksi berdasarkan informasi transport. Load balancer L7 memahami HTTP dan bisa merutekan berdasarkan host atau path. Round robin membagi giliran, least connections memperhitungkan koneksi aktif, dan hashing memungkinkan afinitas. Health check mengeluarkan instance yang gagal dari rotasi. Siapkan juga kapasitas saat satu instance dikeluarkan atau sedang deploy.

Aplikasi stateless membuat request pengguna bisa dilayani instance mana pun. Untuk sesi, gunakan penyimpanan bersama seperti database atau token yang dapat diverifikasi seluruh instance, dengan aturan expiry dan pencabutan yang sesuai. Gunakan object storage untuk file yang harus bertahan di luar disk sementara instance. Sticky session menghadirkan pilihan lain dengan konsekuensi distribusi beban dan kehilangan sesi saat instance mati.

| Siapkan sejak awal | Siapkan ketika kebutuhannya terbukti |
| --- | --- |
| Constraint untuk aturan bisnis, indeks untuk query yang diketahui, pemeriksaan N+1 query, batas ukuran request, timeout, dan batas pool koneksi. | Cache bersama saat pembacaan berulang membebani sumber data atau target latensi gagal tercapai. |
| Metrik latensi p95/p99, error rate, throughput, saturasi, serta backup yang diuji pemulihannya. | Load balancer dan beberapa instance ketika kebutuhan availability, deploy, atau kapasitas memerlukannya. |
| Jalur deploy dan rollback yang jelas. Hitung total maksimum koneksi dari semua instance dan worker terhadap anggaran database. | Replica atau shard ketika pengukuran menunjukkan batas baca, kapasitas data, laju tulis, atau pemulihan. |

## 5. Cek Pemahaman

1. Mengapa menyimpan file upload user di folder lokal `./uploads` pada App Server akan bermasalah ketika aplikasi di-*scale out* menjadi 3 instance?
2. Kapan kamu memilih **Load Balancer Layer 4** dibanding **Layer 7**, dan fitur apa yang hanya bisa dilakukan oleh Layer 7?
3. Apa perbedaan fungsi *Liveness Check* dan *Readiness Check* bagi Load Balancer?
4. Mengapa *Horizontal Scaling* pada App Server tidak menyelesaikan masalah jika bottleneck utamanya adalah *Slow Query* di satu Database Server?
