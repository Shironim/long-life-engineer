---
type: Learning Lesson
title: "06 — Studi Kasus: Netflix (Video Streaming, Open Connect CDN & Chaos)"
description: "Bagaimana Netflix melayani ratusan juta penonton secara bersamaan tanpa buffering dan tetap hidup saat satu region AWS tumbang? Bedah Adaptive Bitrate Streaming (HLS/DASH), Open Connect CDN, transcoding DAG, dan Chaos Monkey."
tags:
  - study-case
  - video-streaming
  - cdn
  - chaos-engineering
status: active
generated:
  by: process:swarm-expansion
  at: 2026-12-29T12:45:00+07:00
---

# 06 — Studi Kasus: Netflix (Video Streaming, Open Connect CDN & Chaos)

Netflix menyumbang porsi masif trafik internet global pada jam sibuk malam hari. Tantangannya bukan sekadar menyimpan file film, melainkan **mengirimkan ratusan terabit video per detik ke ribuan jenis perangkat (TV 4K hingga ponsel 3G)** dengan latensi *startup* `< 2 detik`, nol *rebuffer*, serta tetap menyala meskipun satu *region* cloud mati total.

---

## 1. Fitur Inti & Persoalan Skala Besar

| Fitur | Persoalan Teknis pada Skala Besar |
| :--- | :--- |
| **Pemutaran Video Tanpa Buffering (ABR)** | Bandwidth jaringan seluler/Wi-Fi berfluktuasi liar; mengirim 1 file MP4 4K utuh langsung gagal di jaringan lambat atau memboroskan kuota. |
| **Distribusi Trafik Ratusan Tbps** | Menarik video dari cloud pusat (AWS S3) untuk jutaan penonton akan menghancurkan biaya *egress* dan membuat *backbone* internet macet. |
| **Transcoding Ribuan Varian Per Film** | Satu film master (ratusan GB) harus diubah ke 1.000+ kombinasi resolusi, codec (AV1/HEVC/H.264), HDR, audio, dan subtitle dalam hitungan jam. |
| **Ketahanan Kegagalan Regional** | Saat satu region AWS (`us-east-1`) mengalami gangguan besar, jutaan user yang sedang menonton atau menekan *Play* tidak boleh melihat layar error. |

---

## 2. Bedah 5 Pilar: Mengapa Pilihan Ini Dipakai?

### A. System Design: Pemisahan Control Plane (AWS) vs Data Plane (Open Connect)
```mermaid
flowchart LR
    subgraph Control["Control Plane (AWS Multi-Region)"]
        API["Zuul API Gateway<br/>(Adaptive Concurrency)"] --> Playback["Playback & Steering Service"]
        Master[("Studio Master S3")] --> DAG["Transcoding DAG<br/>(Split -> Encode -> VMAF -> Assemble)"]
        DAG --> S3Enc[("Encoded Chunks")]
    end

    subgraph Data["Data Plane (Open Connect CDN di dalam ISP)"]
        OCA1["OCA Edge Box<br/>(Di dalam Jaringan ISP)"]
        OCA2["OCA Storage Box<br/>(IXP Regional)"]
        S3Enc -.->|Proactive Overnight Fill| OCA2
        OCA2 -.->|Off-peak Sync| OCA1
    end

    Player["Netflix Player<br/>(HLS / DASH ABR)"] -->|1. Minta Manifest + URL OCA Terbaik| API
    Playback -->|2. Signed URLs OCA Terdekat| Player
    Player -->|3. HTTP Range / Chunk Fetch 2-4s| OCA1
```
- **Open Connect Appliance (OCA):** Netflix membangun server CDN sendiri (*custom FreeBSD + Nginx + NVMe/HDD*) dan **menaruhnya secara gratis langsung di dalam ruang server ISP lokal** (IndiHome, Comcast, dll.). Lebih dari 95% trafik video tidak pernah keluar dari jaringan ISP menuju internet publik!
- **Proactive Overnight Fill vs Pull Cache:** Alih-alih menunggu *cache miss* saat jam sibuk (jam 20.00), sistem analitik memprediksi judul populer di tiap wilayah lalu mendorong (*push*) file video ke OCA pada jam sepi (02.00–06.00 pagi).
- **Steering Service:** Saat user menekan *Play*, *Control Plane* mengembalikan daftar 3–5 URL OCA terbaik berdasarkan kesehatan server, beban BGP *anycast*, dan lokasi ASN ISP user.

### B. Data Structure
- **Directed Acyclic Graph (DAG):** Memodelkan pipeline *transcoding* (validasi master -> deteksi pergantian adegan *shot detection* -> ribuan tugas encode paralel per *shot* -> evaluasi kualitas VMAF -> pengemasan manifest).
- **Manifest Playlist (`.m3u8` HLS / `.mpd` DASH):** Indeks teks/XML ringan yang memetakan setiap segmen video 2–4 detik ke daftar bitrate (`240p` hingga `4K`).
- **Ring Buffer (Client Playback Buffer):** Menyimpan 30–120 detik segmen video yang sudah diunduh di RAM perangkat agar tahan terhadap *drop* sinyal sementara.

### C. Algorithm
- **Adaptive Bitrate Streaming (ABR — Throughput vs Buffer-Based / BOLA):**
  - *Throughput-based* memilih kualitas berdasarkan kecepatan unduh chunk terakhir (rentan osilasi jika sinyal naik-turun cepat).
  - *Buffer-based* (seperti algoritma **BOLA** yang dipopulerkan Netflix): keputusan menaikkan/menurunkan bitrate didasarkan pada **kepenuhan buffer saat ini** (mis. buffer `< 10s` -> paksa bitrate terendah; buffer `> 40s` -> naikkan ke 4K).
- **Per-Title & Shot-Based Encoding:** Film kartun/animasi jauh lebih mudah dikompresi dibanding film aksi berdebu. Netflix memecah film menjadi ratusan *shot* dan menghitung kurva **Bitrate vs VMAF** untuk menemukan *convex hull* (kualitas visual tertinggi dengan bitrate terkecil).

### D. Math
- **VMAF (*Video Multimethod Assessment Fusion*):** Skor perseptual `0–100` (berbasis *machine learning*) yang mendekati persepsi mata manusia; penghematan 20–50% bitrate pada VMAF yang sama langsung menghemat puluhan terabit/detik bandwidth global.
- **Little's Law & Buffer Drain:** Jika bitrate video $R$ lebih besar dari throughput jaringan $C$, waktu sampai *rebuffer* adalah $T_{\text{stall}} = \frac{B_{\text{current}} \cdot R}{R - C}$. Algoritma ABR menjaga agar $B_{\text{current}}$ tidak pernah menyentuh `0`.

### E. Design Pattern
- **Bulkhead & Circuit Breaker (Hystrix / Resilience4j + Zuul Adaptive Concurrency):** Jika layanan rekomendasi personal mati, halaman utama tetap tampil dengan daftar *fallback* populer regional (*graceful degradation*)—tombol *Play* tetap bekerja.
- **Chaos Engineering (Simian Army):**
  - **Chaos Monkey:** Mematikan instance VM/container secara acak di jam kerja untuk memaksa arsitektur *stateless* & *auto-healing*.
  - **Chaos Kong:** Mensimulasikan kematian **seluruh 1 region AWS** dan mengevakuasi jutaan user ke region lain secara rutin dalam hitungan menit!

---

## 3. Perbandingan Trade-Off Kunci

| Dimensi | Pull-Based CDN Umum | Proactive Push CDN (Open Connect) |
| :--- | :--- | :--- |
| **Kapan Konten Masuk Edge?** | Saat user pertama request (*cold cache miss*) | Dini hari sebelum jam sibuk (*pre-warmed*) |
| **Beban Origin saat Rilis Blockbuster** | Berisiko *Thundering Herd* ke origin | Hampir nol; semua ISP sudah punya salinan lokal |
| **Kompleksitas Prediksi & Storage** | Rendah (LRU/LFU otomatis) | Tinggi: butuh model prediksi popularitas per wilayah + manajemen kapasitas disk OCA |

| Pendekatan ABR | Kelebihan | Kelemahan |
| :--- | :--- | :--- |
| **Throughput-Based** | Responsif saat *startup* (buffer masih kosong) | Mudah *oscillate* (bolak-balik 480p-1080p) pada jaringan nirkabel fluktuatif |
| **Buffer-Based (BOLA)** | Sangat stabil, meminimalkan *rebuffer* | Lambat naik kualitas di awal (*cold start*); biasanya digabung *hybrid* dengan throughput saat startup |

---

## 4. Contoh Alur Kritis: HLS Master Manifest & Buffer-Based ABR Selector

```m3u8
#EXTM3U
#EXT-X-STREAM-INF:BANDWIDTH=800000,RESOLUTION=640x360,CODECS="avc1.4d401f"
360p/index.m3u8
#EXT-X-STREAM-INF:BANDWIDTH=2800000,RESOLUTION=1280x720,CODECS="avc1.64001f"
720p/index.m3u8
#EXT-X-STREAM-INF:BANDWIDTH=12000000,RESOLUTION=3840x2160,CODECS="av01.0.08M.08"
4k-av1/index.m3u8
```

```ts
interface Rendition { label: string; bitrateKbps: number }

// Simplified Buffer-Based ABR (Hybrid: throughput saat buffer tipis, buffer-level saat stabil)
export function pickNextBitrate(
  renditions: Rendition[], // terurut dari bitrate terendah ke tertinggi
  bufferSec: number,
  estimatedThroughputKbps: number
): Rendition {
  const safeMinBuffer = 8
  const richBuffer = 35

  // Fase bahaya: selamatkan dari rebuffer terlebih dahulu
  if (bufferSec < safeMinBuffer) {
    return renditions[0]
  }

  // Fase startup/tengah: batasi oleh 80% estimasi throughput agar tidak overshoot
  const capKbps = bufferSec >= richBuffer ? Infinity : estimatedThroughputKbps * 0.8
  let chosen = renditions[0]
  for (const r of renditions) {
    if (r.bitrateKbps <= capKbps) chosen = r
  }
  return chosen
}
```

---

## 5. Deep-Dive Masalah Tersembunyi di Produksi

1. **Thundering Herd Saat Rilis Serial Global (00:00 PST):** Jutaan user menekan *Play* bersamaan. Jika file baru belum ter-replicate ke seluruh OCA sebelum jam tayang, origin S3 akan kebanjiran. **Mitigasi:** Pre-positioning file terenkripsi ke OCA 24–48 jam sebelumnya; saat jam rilis tiba, cukup publikasikan kunci dekripsi DRM di Control Plane.
2. **Bitrate Oscillation yang Mengganggu Mata:** Naik-turun 1080p -> 480p -> 1080p setiap 4 detik terasa lebih buruk daripada stabil di 720p. **Mitigasi:** Tambahkan *hysteresis* (syarat naik kualitas lebih ketat daripada turun kualitas) dan batasi perubahan maksimal 1 tingkat per segmen.
3. **Regional Failover Tanpa Kapasitas Cadangan:** Evakuasi region AWS (*Chaos Kong*) gagal jika region tujuan tidak memiliki *warm headroom* dan *autoscaling* terlalu lambat. **Mitigasi:** Jalankan *active-active* di 3 region dengan *capacity headroom* terukur dan lakukan latihan failover bulanan.

---

## 6. Checklist & Pelajaran Arsitektural

- [ ] **Pisahkan Control Plane & Data Plane:** Metadata/auth/billing di layanan API terpusat, payload biner besar langsung dari Edge/CDN terdekat.
- [ ] **Pre-compute & Push untuk Trafik Terprediksi:** Jangan selalu mengandalkan *lazy pull cache* saat menghadapi lonjakan trafik terjadwal (*flash sale*, rilis konten).
- [ ] **Degradasi Anggun (*Graceful Degradation*):** Putuskan fitur mana yang *non-negotiable* (memutar video / checkout) dan pastikan kegagalan layanan sekunder (rekomendasi, review) tidak pernah menjatuhkannya.
- [ ] **Uji Kegagalan Secara Terjadwal:** Rencana *disaster recovery* yang tidak pernah dilatih adalah rencana yang gagal saat bencana sesungguhnya terjadi.
