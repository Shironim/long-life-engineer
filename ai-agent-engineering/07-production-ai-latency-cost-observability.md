---
type: Learning Lesson
title: "07 — Production AI: Latency, Cost & Observability"
description: Mengoperasikan sistem AI dan agen pada skala produksi yang efisien—memahami TTFT vs TPOT, streaming UX, prompt & semantic caching, model routing, pemodelan biaya token, serta OpenTelemetry LLM tracing.
tags:
  - ai-agent-engineering
status: active
generated:
  by: process:swarm-expansion
  at: 2026-12-29T12:45:00+07:00
---

# 07 — Production AI: Latency, Cost & Observability

Prototipe AI yang memukau sering kali gagal saat masuk produksi karena tiga alasan operasional: **terlalu lambat** (pengguna menunggu 12 detik menatap *spinner* kosong), **terlalu mahal** (biaya token melebihi nilai bisnis per transaksi), dan **tidak dapat di-debug** (saat agen gagal di langkah ke-6, tim tidak tahu *prompt*, *chunk*, atau argumen *tool* mana yang memicu kegagalan).

---

## 1. Teori & Cara Kerja

### A. Metrik Latensi LLM: TTFT vs TPOT & Streaming UX
Latensi pada sistem LLM tidak cukup diukur dengan total durasi *request* saja:
- **TTFT (Time To First Token):** Waktu sejak *request* dikirim hingga token pertama diterima klien. Didominasi oleh *network latency*, antrean *batching*, dan fase **prefill** (panjang *input prompt*).
- **TPOT (Time Per Output Token) / Inter-Token Latency (ITL):** Rata-rata waktu antar-token selama fase **decode**.
- **Total Latency:** $\text{Total} = \text{TTFT} + (\text{TPOT} \times N_{\text{output\_tokens}})$.
- **Streaming UX (SSE / WebSocket):** Manusia membaca sekitar 4–6 token/detik. Selama TTFT dijaga rendah (< 800ms–1.5s) dan *streaming* mengalir lancar di atas kecepatan baca manusia, *perceived latency* terasa instan meskipun total generasi memakan 8 detik. Untuk *agent loop*, *stream* pula status progres (*"Mencari dokumen kebijakan..."*, *"Memeriksa status pesanan..."*) agar pengguna tidak mengira aplikasi macet.

### B. Strategi Optimasi Biaya & Latensi
1. **Prompt Caching (KV-Cache Reuse):** *Provider* modern dan *self-hosted engine* (vLLM/SGLang) dapat menyimpan *KV-Cache* dari *prefix* input yang identik (mis. *system prompt* + definisi *tool* + dokumen referensi besar). *Cache hit* memangkas biaya *input token* hingga **50–90%** dan mempercepat TTFT secara drastis. Syarat mutlaknya: **jaga *prefix* 100% deterministik dan statis** di awal *prompt*.
2. **Semantic Caching:** Untuk pertanyaan yang berulang dengan kata berbeda (*"bagaimana cara refund?"* vs *"prosedur pengembalian dana"*), simpan *embedding* pertanyaan + jawaban di *cache* (Redis/Valkey Vector). Jika *cosine similarity* > ambang sangat ketat (mis. `0.95+`) dalam lingkup *tenant* dan versi dokumen yang sama, kembalikan jawaban langsung dalam < 30ms tanpa memanggil LLM.
3. **Model Routing & Cascading:** Tidak semua tugas membutuhkan model *frontier* termahal.
   - **Router:** *Classifier* ringan (atau model kecil) mengarahkan tugas sederhana (*intent extraction*, *FAQ*, *summarization*) ke model kecil/cepat (**Flash/Mini/Haiku**), dan hanya mengirim penalaran kompleks atau *coding* ke model besar (**Pro/Sonnet/Opus**).
   - **Output Token Economy:** Harga *output token* biasanya **3x–5x lebih mahal** daripada *input token* dan langsung menambah total latensi. Hindari meminta penjelasan bertele-tele saat sistem hanya butuh objek JSON ringkas.

### C. Token Cost Modeling
Sebelum meluncurkan fitur AI ke seluruh pengguna, hitung *unit economics* per sesi/transaksi:
$$\text{Cost}_{\text{req}} = \left(\frac{T_{\text{in,uncached}} \cdot P_{\text{in}} + T_{\text{in,cached}} \cdot P_{\text{cache}} + T_{\text{out}} \cdot P_{\text{out}}}{10^6}\right)$$
Untuk **AI Agent multi-step**, ingat bahwa biaya tumbuh secara **super-linear** per langkah karena seluruh riwayat percakapan dan hasil *tool* dari langkah $1 \dots k-1$ dikirim ulang sebagai *input* pada langkah $k$ (meskipun *prompt caching* sangat meredamnya).

### D. Observability & OpenTelemetry LLM Tracing
Log teks biasa tidak cukup untuk menelusuri eksekusi RAG atau *multi-step agent*. Gunakan standar **OpenTelemetry (OTel) GenAI Semantic Conventions** dengan hierarki **Trace -> Span**:
- **Root Trace (`agent.run`):** Mencatat `user_id` (di-hash), `session_id`, total biaya USD, total token, status akhir, dan skor evaluasi *online*.
- **Child Spans:**
  - `rag.retrieve` (query, jumlah kandidat, latensi BM25/vector/reranker, ID *chunk* terpilih).
  - `llm.generate` (model, `prompt_version`, `input_tokens`, `cached_tokens`, `output_tokens`, `ttft_ms`, `finish_reason`).
  - `tool.execute` (nama *tool*, latensi, status sukses/error, ukuran payload).

```mermaid
flowchart TD
    REQ["Incoming Request"] --> SC{"Semantic Cache Hit? (Tenant-Scoped, Sim >= 0.96)"}
    SC -- "Hit (<30ms)" --> RESP["Stream / Return Response"]
    SC -- "Miss" --> RT["Complexity Router"]
    RT -- "Simple Task" --> SMALL["Small Fast Model (Low Cost + Prompt Cache)"]
    RT -- "Complex Reasoning" --> LARGE["Frontier Model (High Capability + Prompt Cache)"]
    SMALL --> FB{"Error / Rate Limit / Timeout?"}
    LARGE --> FB
    FB -- "Yes" --> FALL["Fallback Model / Provider"]
    FB -- "No" --> RESP
    FALL --> RESP
    RESP -. "Async Telemetry" .-> OTEL["OpenTelemetry Trace (Spans: Tokens, TTFT, Cost, Version)"]
```

### E. Perbandingan Teknik Optimasi Produksi

| Teknik Optimasi | Dampak ke Biaya | Dampak ke Latensi | Risiko / Trade-off | Kapan Wajib Dipakai |
| :--- | :--- | :--- | :--- | :--- |
| **Prompt Caching** | Turun 50–90% (*input*) | TTFT turun signifikan | Gagal *hit* jika ada data dinamis di *prefix* | Sistem dengan *system prompt* panjang, banyak *tool*, atau *agent loop* |
| **Semantic Caching** | Turun 100% pada *cache hit* | Total < 30 ms | *False cache hit* (menjawab pertanyaan beda makna tipis) atau data basi | FAQ, *customer support* berulang dengan *TTL* & *invalidation* jelas |
| **Model Routing** | Turun 40–75% | Lebih cepat untuk trafik mayoritas | Salah *routing* menurunkan kualitas pada kasus kompleks | Trafik heterogen (campuran kueri mudah dan berat) |
| **Batch API (Async)** | Turun ~50% | SLA jam (bukan real-time) | Tidak cocok untuk interaksi *chat* langsung | *Offline indexing*, pelabelan data, *nightly summarization*, *evals* |

---

## 2. Contoh Implementasi: Model Router + Fallback + OTel Span Instrumentation (TypeScript)

Contoh berikut memperlihatkan *LLM Gateway wrapper* yang melakukan *model routing*, *fallback* otomatis saat *provider* mengalami *rate limit/timeout*, serta pencatatan metrik TTFT, biaya, dan atribut OpenTelemetry.

```ts
interface LLMRequest {
  promptVersion: string;
  taskTier: "simple" | "complex";
  messages: Array<{ role: string; content: string }>;
  maxTokens: number;
}

interface LLMTelemetry {
  model: string;
  promptVersion: string;
  ttftMs: number;
  totalMs: number;
  inputTokens: number;
  cachedInputTokens: number;
  outputTokens: number;
  estimatedCostUsd: number;
  fallbackUsed: boolean;
}

// Tarif per 1 juta token (ilustratif)
const PRICING_PER_1M: Record<string, { in: number; cachedIn: number; out: number }> = {
  "model-fast": { in: 0.15, cachedIn: 0.04, out: 0.60 },
  "model-frontier": { in: 3.00, cachedIn: 0.30, out: 15.00 },
};

function calculateCostUsd(
  model: string,
  inputTokens: number,
  cachedTokens: number,
  outputTokens: number
): number {
  const price = PRICING_PER_1M[model] ?? PRICING_PER_1M["model-frontier"];
  const uncached = Math.max(0, inputTokens - cachedTokens);
  return (
    (uncached * price.in + cachedTokens * price.cachedIn + outputTokens * price.out) /
    1_000_000
  );
}

async function callWithRoutingAndTracing(
  req: LLMRequest,
  invokeModel: (model: string, req: LLMRequest) => Promise<{
    text: string;
    ttftMs: number;
    inputTokens: number;
    cachedInputTokens: number;
    outputTokens: number;
  }>,
  recordOtelSpan: (spanName: string, attrs: LLMTelemetry) => void
): Promise<string> {
  const primaryModel = req.taskTier === "simple" ? "model-fast" : "model-frontier";
  const fallbackModel = req.taskTier === "simple" ? "model-frontier" : "model-fast";

  const startedAt = Date.now();
  let selectedModel = primaryModel;
  let fallbackUsed = false;
  let res;

  try {
    res = await invokeModel(primaryModel, req);
  } catch (err) {
    // Fallback otomatis saat HTTP 429 / 503 / timeout pada primary model
    selectedModel = fallbackModel;
    fallbackUsed = true;
    res = await invokeModel(fallbackModel, req);
  }

  const telemetry: LLMTelemetry = {
    model: selectedModel,
    promptVersion: req.promptVersion,
    ttftMs: res.ttftMs,
    totalMs: Date.now() - startedAt,
    inputTokens: res.inputTokens,
    cachedInputTokens: res.cachedInputTokens,
    outputTokens: res.outputTokens,
    estimatedCostUsd: calculateCostUsd(
      selectedModel,
      res.inputTokens,
      res.cachedInputTokens,
      res.outputTokens
    ),
    fallbackUsed,
  };

  recordOtelSpan("gen_ai.client.inference", telemetry);
  return res.text;
}
```

---

## 3. Mode Kegagalan Produksi (*Production Failure Modes*)

1. **Runaway Agent Cost Spike:** Satu *bug* pada *prompt* atau *webhook retry* membuat agen mengeksekusi ratusan panggilan model *frontier* per menit, membakar anggaran bulanan dalam satu akhir pekan. **Mitigasi:** Pasang *hard rate limit* dan *daily spend cap* per *tenant* & global di lapisan *LLM Gateway*, lengkap dengan *circuit breaker* otomatis.
2. **Semantic Cache Cross-Tenant Leakage / False Hit:** *Semantic cache* tidak menyertakan `tenant_id` atau ambang batas kemiripannya terlalu longgar (`0.85`). Pertanyaan *"Berapa harga paket Enterprise?"* dan *"Berapa harga paket Starter?"* dianggap sama sehingga mengembalikan jawaban salah atau membocorkan data *tenant* lain. **Mitigasi:** Wajib partisi *cache key* berdasarkan `tenant_id` + `acl_scope` + `doc_version`, dan setel ambang batas sangat ketat (`>= 0.96`).
3. **Logging Raw Prompts Penuh PII:** Tim menyalakan *full trace payload logging* di platform *observability* pihak ketiga tanpa *redaction*, menyebabkan data sensitif pelanggan tersimpan permanen di log. **Mitigasi:** Jalankan *PII scrubber* sebelum mengirim *span attributes* ke *collector* OTel, dan terapkan kebijakan retensi log singkat.
4. **Provider Rate-Limit Cascading Failure (HTTP 429):** Saat trafik puncak, *provider* utama mengembalikan 429 dan aplikasi melakukan *retry* agresif tanpa *jitter*, memperparah antrean hingga seluruh *worker* habis. **Mitigasi:** Gunakan *exponential backoff with jitter*, *fallback* lintas-*region/provider*, dan *priority queue* (pisahkan trafik *real-time* dari *batch background job*).

---

## 4. Checklist Keputusan Arsitektur

- [ ] Apakah kita memantau **TTFT p50/p95/p99**, **TPOT**, **token usage**, **cache hit rate**, dan **cost per request** secara terpisah di dashboard?
- [ ] Apakah UI menggunakan **Streaming (SSE/WebSocket)** termasuk *progress events* saat agen menjalankan *tool* lama?
- [ ] Apakah *static prefix* telah ditata untuk memaksimalkan **Prompt Caching** dan dimonitor rasio `cached_input_tokens / input_tokens`?
- [ ] Apakah *Model Routing* digunakan agar tugas ringan tidak membakar kuota model *frontier*?
- [ ] Apakah setiap panggilan LLM dan eksekusi *tool* tercatat dalam **OpenTelemetry Trace** dengan `prompt_version` dan *PII scrubbing*?
- [ ] Apakah ada **spend cap**, *per-tenant rate limit*, dan *fallback provider* untuk menjaga ketersediaan saat terjadi *HTTP 429/5xx*?
