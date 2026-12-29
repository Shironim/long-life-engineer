---
type: Learning Lesson
title: "07 — Studi Kasus: TikTok (Recommendation Feed & Real-Time Ranking)"
description: "Bagaimana TikTok menemukan 10 video paling relevan dari ratusan juta kandidat dalam < 150 ms dan langsung beradaptasi terhadap swipe user dalam hitungan detik? Bedah multi-stage ranking funnel, real-time feature streaming, cold-start bandit, dan latency budget."
tags:
  - study-case
  - recommendation-system
  - machine-learning-systems
  - streaming
status: active
generated:
  by: process:swarm-expansion
  at: 2026-12-29T12:45:00+07:00
---

# 07 — Studi Kasus: TikTok (Recommendation Feed & Real-Time Ranking)

Keunggulan utama *For You Page (FYP)* TikTok adalah **kecepatan adaptasinya**: Anda baru saja menonton 2 video kucing sampai habis dan menekan *like*—dalam 10 detik berikutnya, feed Anda langsung berubah. Secara rekayasa sistem, ini menuntut **pemilihan puluhan video terbaik dari ratusan juta video dalam anggaran latensi `< 150 ms`**, sekaligus memproses sinyal interaksi *real-time* tanpa membuat kreator baru tenggelam (*cold start*).

---

## 1. Fitur Inti & Persoalan Skala Besar

| Fitur | Persoalan Teknis pada Skala Besar |
| :--- | :--- |
| **Seleksi dari 100 Juta+ Video dalam < 150 ms** | Model *Deep Learning* berat tidak mungkin menilai 100 juta video untuk setiap *swipe* user (butuh jam, bukan milidetik). |
| **Adaptasi Real-Time (Detik, Bukan Besok)** | Pipeline *batch training* harian (MapReduce/Spark) terlalu lambat menangkap minat sesaat user (*in-session intent*). |
| **Cold Start Video & Kreator Baru** | Video baru dari kreator dengan 0 follower belum punya *watch-time* atau *like*—bagaimana ia bisa viral? |
| **Filter Bubble & Kejenuhan Konten** | Jika ranking murni memaksimalkan *watch time*, feed akan dipenuhi 10 video dari kreator atau topik yang sama berturut-turut. |

---

## 2. Bedah 5 Pilar: Mengapa Pilihan Ini Dipakai?

### A. System Design: Multi-Stage Funnel + Real-Time Feature Loop
```mermaid
flowchart LR
    User["User Swipe / Watch"] -->|1. Request Feed| Orch["Feed Orchestrator<br/>(Budget: 120ms P99)"]
    Orch --> Ret["Stage 1: Retrieval<br/>100M -> 2.000 Kandidat<br/>(ANN Vector + Trending + Follow)<br/>~20ms"]
    Ret --> Pre["Stage 2: Pre-Ranking<br/>2.000 -> 300 Kandidat<br/>(Lightweight Two-Tower)<br/>~15ms"]
    Pre --> Rank["Stage 3: Ranking<br/>300 -> 50 Kandidat<br/>(Heavy Multi-Task DNN + Feature Store)<br/>~50ms"]
    Rank --> ReRank["Stage 4: Re-Ranking<br/>50 -> 10 Video Final<br/>(Diversity, Dedup, Freshness, Safety)<br/>~15ms"]
    ReRank -->|Batch 10 Video| User

    User -.->|Watch/Like/Skip Events| Kafka["Kafka / Event Stream"]
    Kafka -.-> Flink["Flink Real-Time Aggregator"]
    Flink -.-> OnlineFS[("Online Feature Store<br/>(Redis / RocksDB)")]
    Flink -.-> Trainer["Online Model Trainer<br/>(Delta Weights tiap Menit)"]
    OnlineFS -.-> Rank
    Trainer -.-> Rank
```
- **Corong 4 Tahap (*Multi-Stage Funnel*):** Semakin ke kanan, jumlah kandidat menyusut drastis sementara kompleksitas model meningkat tajam:
  1. **Retrieval (Candidate Generation):** Memanggil beberapa generator paralel (ANN Vector Search berbasis *Two-Tower Embedding*, video trending regional, kreator yang diikuti, dan *exploration pool* video baru).
  2. **Pre-Ranking:** Model ringan menyaring 2.000 kandidat menjadi ~300 dengan fitur murah.
  3. **Ranking:** Model *Multi-Task Deep Neural Network* mengambil ratusan fitur *real-time* dari Online Feature Store untuk memprediksi probabilitas *finish watch*, *like*, *comment*, *share*, dan *skip*.
  4. **Re-Ranking:** Menerapkan aturan bisnis: dedup video yang sudah ditonton (Bloom Filter / seen-set), penyebaran topik (*diversity*), *brand safety*, dan penyisipan iklan/video *cold-start*.
- **Online Learning & Collisionless Embedding (Arsitektur Monolith ByteDance):** Alih-alih menunggu *retrain* harian, *parameter server* menerima pembaruan bobot *embedding* secara kontinu (tiap menit) untuk fitur ID ber-kardinalitas tinggi (video baru viral, tren audio hari ini).

### B. Data Structure
- **HNSW / IVF-PQ (Approximate Nearest Neighbor Index):** Mencari 500 video dengan vektor *embedding* terdekat terhadap vektor user dalam `< 15 ms` pada skala ratusan juta item.
- **Bloom Filter / Roaring Bitmap (Seen History):** Memeriksa apakah user sudah pernah melihat `video_id` tertentu dalam `O(1)` dengan memori sangat hemat per user.
- **Online Feature Store (Key-Value SSD/RAM):** Menyimpan fitur *real-time* per user (mis. 50 video terakhir yang ditonton, rata-rata *completion rate* 10 menit terakhir) dan per video (CTR 5 menit terakhir).

### C. Algorithm
- **Multi-Armed Bandit (Thompson Sampling / UCB) untuk Cold Start:** Video baru dimasukkan ke **kolam trafik awal** (~200–500 tayangan ke audiens yang cocok dengan tag/audio/visualnya). Jika metrik *completion rate* dan *rewatch* melampaui ambang batas, video dipromosikan ke kolam berikutnya (`5.000 -> 50.000 -> 1.000.000`).
- **Maximal Marginal Relevance (MMR) / Determinantal Point Processes (DPP):** Di tahap *Re-Ranking*, mengurangi skor video yang terlalu mirip dengan video yang sudah dipilih di posisi atas agar feed tetap segar dan bervariasi.

### D. Math
- **Multi-Task Weighted Scoring:** Model tidak memprediksi satu angka saja, melainkan beberapa probabilitas sekaligus lalu menggabungkannya:
  $$\text{Score}(u, v) = w_1 \cdot P(\text{finish}) + w_2 \cdot \mathbb{E}[\text{watch\_time}] + w_3 \cdot P(\text{share}) + w_4 \cdot P(\text{like}) - w_5 \cdot P(\text{fast\_skip})$$
  Bobot $w_i$ disetel lewat *A/B Testing* besar-besaran (mis. `share` dan `finish` biasanya jauh lebih bernilai daripada sekadar `like`).
- **Cosine Similarity / Inner Product:** Di tahap *Retrieval*, kecocokan vektor user $\mathbf{u}$ dan video $\mathbf{v}$ dihitung lewat $\mathbf{u} \cdot \mathbf{v}$ sehingga bisa dipercepat dengan SIMD/GPU dan indeks ANN.

### E. Design Pattern
- **Scatter-Gather dengan Strict Timeout Budget:** Orchestrator memanggil 6 *retriever* secara paralel dengan *deadline* 25ms. Jika 1 *retriever* lambat/timeout, hasil 5 *retriever* lain tetap dipakai (*partial results*), bukan menggagalkan seluruh feed!
- **Pipeline / Chain of Responsibility:** Setiap tahap (*Retrieval -> Pre-Rank -> Rank -> Re-Rank*) memiliki kontrak input/output kandidat yang seragam sehingga eksperimen model baru mudah disisipkan via *Feature Flag*.

---

## 3. Perbandingan Trade-Off Kunci

| Tahap Funnel | Jumlah Kandidat | Anggaran Latensi | Kompleksitas Fitur & Model |
| :--- | :--- | :--- | :--- |
| **1. Retrieval** | `100M -> 2.000` | `~20 ms` | Embedding terpisah (User & Item dihitung independen / ANN) |
| **2. Pre-Ranking** | `2.000 -> 300` | `~15 ms` | Model linear / DNN kecil + fitur ter-cache |
| **3. Ranking** | `300 -> 50` | `~50 ms` | *Cross-features* (interaksi User × Video × Konteks) + Multi-Task DNN |
| **4. Re-Ranking** | `50 -> 10` | `~15 ms` | *Listwise* (membandingkan antar video di batch yang sama: diversity, dedup) |

| Strategi Eksplorasi Cold-Start | Cara Kerja | Trade-Off |
| :--- | :--- | :--- |
| **Epsilon-Greedy** | Acak dengan peluang $\varepsilon$ (mis. 5%) | Sederhana, tetapi membuang impresi ke video yang jelas buruk |
| **UCB (*Upper Confidence Bound*)** | Memilih item dengan estimasi skor + bonus ketidakpastian | Deterministik & kuat, tetapi kurang responsif untuk *batch* paralel |
| **Thompson Sampling** | Sampling probabilistik dari distribusi posterior tiap video | Sangat cocok untuk sistem terdistribusi *real-time* dengan feedback tertunda |

---

## 4. Contoh Alur Kritis: Latency-Budget Orchestrator & Multi-Task Scoring

```ts
interface VideoCandidate {
  id: string
  authorId: string
  pFinish: number
  pShare: number
  pFastSkip: number
  expectedWatchSec: number
}

// 1. Multi-task scoring dengan penalti fast-skip
function computeRankScore(c: VideoCandidate): number {
  return (
    3.5 * c.pFinish +
    0.15 * Math.min(c.expectedWatchSec, 60) +
    5.0 * c.pShare -
    4.0 * c.pFastSkip
  )
}

// 2. Scatter-Gather Retrieval dengan deadline ketat & graceful partial result
async function retrieveWithBudget<T>(
  retrievers: Array<() => Promise<T[]>>,
  budgetMs: number
): Promise<T[]> {
  const timeout = new Promise<T[]>((resolve) => setTimeout(() => resolve([]), budgetMs))
  const settled = await Promise.all(
    retrievers.map((fn) => Promise.race([fn().catch(() => [] as T[]), timeout]))
  )
  return settled.flat()
}

// 3. Re-Ranking sederhana: batasi maksimal 1 video per kreator dalam 1 batch feed
function rerankWithAuthorDiversity(ranked: VideoCandidate[], limit: number): VideoCandidate[] {
  const seenAuthors = new Set<string>()
  const result: VideoCandidate[] = []
  for (const item of ranked.sort((a, b) => computeRankScore(b) - computeRankScore(a))) {
    if (seenAuthors.has(item.authorId)) continue
    seenAuthors.add(item.authorId)
    result.push(item)
    if (result.length === limit) break
  }
  return result
}
```

---

## 5. Deep-Dive Masalah Tersembunyi di Produksi

1. **Training-Serving Skew:** Fitur di pipeline training offline (Spark) dihitung sedikit berbeda (mis. pembulatan timezone, nilai default `null` menjadi `0` vs `-1`) dibandingkan saat serving online di C++/Go. Akibatnya metrik offline AUC naik, tetapi metrik bisnis online anjlok! **Mitigasi:** Log *feature vector* mentah langsung saat *serving time* lalu pakai log tersebut sebagai data training.
2. **Feedback Loop Delay & Position Bias:** User tidak langsung memberi *like*; mereka mungkin menonton 30 detik baru menyukai. Jika label negatif (*tidak di-like*) dikirim terlalu cepat, model belajar sinyal yang salah. Selain itu, video di posisi #1 lebih sering ditonton hanya karena posisinya. **Mitigasi:** Sertakan `position` sebagai fitur saat training lalu set ke konstanta saat serving, dan tunggu *attribution window* sebelum melabeli interaksi negatif.
3. **Hot-Key Contention pada Video Viral:** Saat satu video ditonton 200.000 orang bersamaan, jutaan baca/tulis fitur `video_stats:v123` menghantam 1 shard Redis Feature Store. **Mitigasi:** Replikasi lokal (*in-process LRU cache* 5 detik di server ranking) untuk fitur item populer dan *write-aggregation* di Flink sebelum menulis ke Redis.

---

## 6. Checklist & Pelajaran Arsitektural

- [ ] **Selalu Pakai Arsitektur Funnel untuk Pencarian/Ranking Skala Besar:** Jangan taruh model mahal di depan jutaan item; saring bertahap dari murah ke mahal.
- [ ] **Anggaran Latensi (*Latency Budget*) Harus Ditegakkan dengan Timeout + Fallback:** Lebih baik mengembalikan 8 video bagus dalam 100ms daripada 10 video sempurna dalam 2 detik.
- [ ] **Catat Fitur Saat Serving untuk Mencegah Training-Serving Skew:** Satu sumber kebenaran definisi fitur menghemat berbulan-bulan debugging ML.
- [ ] **Optimasi Metrik Tunggal Itu Berbahaya:** Selalu kombinasikan metrik *engagement* dengan guardrail jangka panjang (retensi 7-hari, *diversity*, *creator cold-start fairness*, dan keamanan konten).
