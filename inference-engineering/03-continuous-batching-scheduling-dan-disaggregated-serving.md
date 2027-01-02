---
type: Learning Lesson
title: "03 — Continuous Batching, Scheduling & Disaggregated Serving"
description: Memahami evolusi static batching ke continuous (iteration-level) batching, mitigasi prefill-decode interference melalui chunked prefill, arsitektur Prefill-Decode Disaggregation, serta manajemen SLA TTFT, TPOT, dan Goodput.
tags:
  - inference-engineering
  - scheduling
  - disaggregated-serving
status: active
generated:
  by: process:expansion-v2
  at: 2027-01-02T09:58:00+07:00
---

# 03 — Continuous Batching, Scheduling & Disaggregated Serving

Menggabungkan beberapa *request* dalam satu *batch* adalah kunci mengubah *decode* dari *memory-bandwidth-bound* menjadi efisien. Namun, cara menjadwalkan *batch* menentukan apakah pengguna mengalami *streaming* yang mulus atau justru macet total (*stutter*) setiap kali ada pengguna lain mengirim *prompt* 20.000 token.

---

## 1. Static Batching vs Continuous (Iteration-Level) Batching

### Static Batching (Batching Tradisional)
Server mengumpulkan $B$ permintaan, memproses *prefill*, lalu menjalankan *decode* bersama-sama hingga **permintaan dengan output terpanjang selesai** (mengeluarkan token EOS).
- **Masalah:** Jika Req A hanya butuh 20 token dan Req B butuh 1.000 token, slot GPU untuk Req A menganggur (*padded*) selama 980 iterasi sambil menunggu Req B selesai. Utilisasi GPU anjlok.

### Continuous Batching (Orca / vLLM)
Penjadwalan dilakukan di level **per-iterasi (per-token)**, bukan per-permintaan:
- Begitu Req A mengeluarkan token EOS pada iterasi ke-20, **pada iterasi ke-21 slotnya langsung diisi oleh Req C yang baru masuk dari antrean**.
- Hasilnya: throughput sistem naik **4x–10x** dibanding *static batching*.

---

## 2. Prefill–Decode Interference & Chunked Prefill

Meskipun *continuous batching* menyelesaikan masalah *padding*, muncul masalah baru: **Prefill–Decode Interference**.

Bayangkan 32 pengguna sedang melakukan *decode* (masing-masing butuh ~15 ms per token). Tiba-tiba masuk 1 permintaan baru dengan *prompt* 16.000 token. Jika server menjalankan seluruh *prefill* 16.000 token itu dalam satu iterasi, GPU sibuk selama ~800 ms. Akibatnya, ke-32 pengguna yang sedang *streaming* mengalami **lonjakan Inter-Token Latency (ITL)** mendadak dari 15 ms menjadi 800 ms!

### Solusi 1: Chunked Prefill (Sarathi-Serve)
*Prompt* panjang dipotong menjadi beberapa *chunk* kecil (mis. masing-masing 512 atau 1.024 token) dan digabungkan (*piggybacked*) ke dalam iterasi *decode* yang sedang berjalan:
- Setiap iterasi memiliki anggaran token tetap (`max_num_batched_tokens`, mis. 1.024 atau 2.048).
- 32 token *decode* + 1 *chunk prefill* (512 token) dijalankan bersama dalam satu *forward pass*.
- **Dampak:** *Tensor Cores* menjadi lebih terutilisasi selama *decode* tanpa menghentikan *streaming* pengguna lain terlalu lama.

### Solusi 2: Prefill–Decode (PD) Disaggregation
Untuk skala besar dengan SLA ketat, menggabungkan *prefill* (compute-bound) dan *decode* (memory-bandwidth-bound) di GPU yang sama tetap menciptakan kompromi konfigurasi paralelisme dan interferensi.

Arsitektur **PD Disaggregation** (digunakan oleh Splitwise, DistServe, Mooncake, Dynamo) memisahkan *cluster* menjadi dua kolam GPU independen:

```mermaid
flowchart LR
    GW["API Gateway / Router"] --> P["Prefill Pool (Compute-Optimized)<br/>TP tinggi, fokus TTFT"]
    P -- "Transfer KV-Cache via<br/>RDMA / NVLink / InfiniBand" --> D["Decode Pool (Bandwidth-Optimized)<br/>Batch besar, fokus TPOT"]
    D -- "Stream Tokens (SSE)" --> GW
```

- **Prefill Nodes:** Dioptimalkan untuk FLOPs, tidak terganggu oleh *decode* yang berjalan lama.
- **Decode Nodes:** Fokus menjaga *batch size* optimal dan bebas dari lonjakan latensi akibat *prefill* panjang.
- **Syarat Mutlak:** Membutuhkan *interconnect* berkecepatan sangat tinggi (**RDMA / RoCEv2 / InfiniBand**) untuk mengirim tensor KV-Cache dari *Prefill Node* ke *Decode Node* lebih cepat daripada waktu *prefill* ulang.

---

## 3. Kebijakan Preemption & Antrean

Apa yang terjadi jika 64 permintaan aktif secara bersamaan terus menghasilkan token hingga **KV-Cache VRAM penuh** sebelum selesai?
Scheduler harus melakukan **Preemption** terhadap permintaan berprioritas rendah atau yang paling akhir masuk:
1. **Recompute (vLLM default untuk latency rendah):** Hapus blok KV permintaan korban, kembalikan ke antrean tunggu. Saat VRAM tersedia lagi, *prefill* ulang seluruh token (prompt + output yang sudah terbit). Cepat jika *network/PCIe* lambat dan *context* pendek.
2. **Swap to CPU RAM:** Salin blok KV ke memori host melalui PCIe, lalu salin balik saat dilanjutkan. Lebih hemat komputasi jika *context* sangat panjang.

---

## 4. Metrik SLA Utama: TTFT, TPOT, dan Goodput

Jangan pernah hanya mengukur *average request latency*. Di *inference serving*, ada tiga metrik utama:
- **TTFT (Time to First Token):** Waktu dari permintaan dikirim hingga token pertama diterima. Dipengaruhi oleh waktu antre + *prefill* + transfer KV (pada PD disaggregated). Target umum chat interaktif: `< 300–500 ms`.
- **TPOT / ITL (Time per Output Token / Inter-Token Latency):** Rata-rata jeda antar token selama fase *decode*. Kecepatan baca manusia ~5–8 token/detik (`~125–200 ms/token`), sehingga target TPOT produksi umumnya `< 30–50 ms/token` (20–33 tok/s) agar terasa instan.
- **Goodput:** Jumlah permintaan per detik (**RPS**) yang **secara bersamaan memenuhi SLA TTFT dan TPOT** (mis. P95 TTFT < 500 ms DAN P95 TPOT < 50 ms). Throughput mentah tinggi tidak ada gunanya jika 40% permintaan melanggar SLA.

---

## 5. Simulasi Scheduler Iteration-Level & Chunked Prefill (TypeScript)

```ts
interface InferenceRequest {
  id: string;
  remainingPrefill: number;
  remainingDecode: number;
  isPrefillDone: boolean;
}

function simulateIterationScheduler(
  queue: InferenceRequest[],
  maxBatchedTokens: number,
  maxActiveRequests: number,
) {
  const active: InferenceRequest[] = [];
  let iteration = 0;

  while (queue.length > 0 || active.length > 0) {
    iteration += 1;
    while (active.length < maxActiveRequests && queue.length > 0) {
      active.push(queue.shift()!);
    }

    let tokenBudget = maxBatchedTokens;
    const stepLog: string[] = [];

    // 1. Prioritaskan decode request yang sudah selesai prefill agar ITL stabil
    for (const req of active) {
      if (req.isPrefillDone && tokenBudget >= 1) {
        req.remainingDecode -= 1;
        tokenBudget -= 1;
        stepLog.push(`${req.id}:decode(1)`);
      }
    }

    // 2. Gunakan sisa tokenBudget untuk chunked prefill
    for (const req of active) {
      if (!req.isPrefillDone && tokenBudget > 0) {
        const chunk = Math.min(req.remainingPrefill, tokenBudget);
        req.remainingPrefill -= chunk;
        tokenBudget -= chunk;
        if (req.remainingPrefill === 0) {
          req.isPrefillDone = true;
        }
        stepLog.push(`${req.id}:prefill(${chunk})`);
      }
    }

    // 3. Keluarkan request yang selesai (slot langsung kosong di iterasi berikutnya)
    for (let i = active.length - 1; i >= 0; i--) {
      if (active[i].isPrefillDone && active[i].remainingDecode === 0) {
        stepLog.push(`${active[i].id}:DONE`);
        active.splice(i, 1);
      }
    }

    console.log(`Iter ${iteration}: [${stepLog.join(", ")}]`);
  }
}

simulateIterationScheduler(
  [
    { id: "R1", remainingPrefill: 100, remainingDecode: 2, isPrefillDone: false },
    { id: "R2", remainingPrefill: 1200, remainingDecode: 2, isPrefillDone: false },
  ],
  512,
  4,
);
```
