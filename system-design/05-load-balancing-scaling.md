# 05 — Load Balancing & Scaling

Ketika satu server mencapai batas CPU, RAM, atau koneksi jaringannya—atau ketika kamu butuh sistem tetap online saat satu mesin mati atau sedang *deploy*—kamu membutuhkan **Scaling** dan **Load Balancing**.

---

## 1. Teori & Cara Kerja

Ada dua cara meningkatkan kapasitas sistem:
1. **Vertical Scaling (Scale Up):** Memperbesar spesifikasi satu mesin (dari 2 vCPU / 4 GB RAM ke 16 vCPU / 64 GB RAM). Paling sederhana, nol perubahan kode, tetapi punya batas fisik dan tetap menjadi **Single Point of Failure (SPOF)**.
2. **Horizontal Scaling (Scale Out):** Menambah jumlah mesin/container yang menjalankan aplikasi yang sama (`App-1`, `App-2`, `App-3`) di belakang **Load Balancer**.

```mermaid
flowchart TD
    Users["Users"] --> LB["Load Balancer (Nginx / ALB / Cloudflare)"]
    LB -->|/health OK| App1["App Instance 1"]
    LB -->|/health OK| App2["App Instance 2"]
    LB -->|Down - Dilewati| App3["App Instance 3"]
    App1 --> SharedState[("Shared DB & Redis")]
    App2 --> SharedState
```

**Syarat Mutlak Horizontal Scaling — *Stateless Application*:**
- Jangan simpan session login, file upload lokal, atau jadwal cron di memori lokal satu instance (`App-1`)! Jika request berikutnya diarahkan Load Balancer ke `App-2`, data tersebut tidak ada.
- Pindahkan *state* ke penyimpanan bersama: **Redis** untuk session/cache, **PostgreSQL** untuk data persisten, dan **Object Storage (S3)** untuk file.

| Algoritma Load Balancing | Cara Kerja | Kapan Dipakai |
| :--- | :--- | :--- |
| **Round Robin** | Membagi request bergiliran (1, 2, 3, 1, 2, 3) | Kapasitas server seragam & durasi request mirip |
| **Least Connections** | Mengirim ke server dengan koneksi aktif paling sedikit | Durasi request bervariasi (ada endpoint cepat & lambat) |
| **IP / Header Hash** | Request dari IP/user sama selalu ke server yang sama | Hanya jika butuh *sticky session* sementara (sebaiknya dihindari) |

---

## 2. Contoh Sederhana: Endpoint `/health` untuk Load Balancer

Load Balancer secara berkala menembak endpoint `/health` (atau `/readyz`). Jika aplikasi mengembalikan `503 Service Unavailable` atau timeout, Load Balancer otomatis berhenti mengirim trafik ke instance tersebut.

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

## 4. Studi Kasus Nyata: Kapan *Scale Up* 1 VPS Sudah Cukup vs Kapan Harus *Scale Out*

Banyak tim terlalu cepat membangun klaster Kubernetes multi-node padahal trafiknya baru 20 RPS:
- **1 VPS (2–4 vCPU, 4–8 GB RAM)** dengan Nginx + App + PostgreSQL yang terindeks baik dan Redis cache sanggup melayani ratusan RPS dengan biaya rendah dan kompleksitas operasional nol.
- **Scale Out menjadi wajib ketika:**
  - Kamu butuh **High Availability (SLA > 99.9%)** dan *zero-downtime deploy* tanpa putus koneksi.
  - CPU aplikasi jenuh meskipun query DB dan cache sudah dioptimasi.
  - **Penting:** Menambah 10 instance App Server tidak akan mempercepat sistem jika bottleneck-nya ada di **1 database utama** yang CPU-nya 100%. Di titik itu, kamu butuh optimasi query/cache dulu, lalu *Read Replica* untuk memisahkan beban baca dari tulis.

---

## 5. Cek Pemahaman

1. Mengapa menyimpan file upload user di folder lokal `./uploads` pada App Server akan bermasalah ketika aplikasi di-*scale out* menjadi 3 instance?
2. Apa perbedaan fungsi *Liveness Check* dan *Readiness Check* bagi Load Balancer?
3. Mengapa *Horizontal Scaling* pada App Server tidak menyelesaikan masalah jika bottleneck utamanya adalah *Slow Query* di satu Database Server?
