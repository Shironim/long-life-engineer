---
type: Learning Lesson
title: "01 — LLM Internals: Tokenization, Attention & Context"
description: Memahami cara kerja internal LLM dari perspektif production engineer—BPE tokenization, intuisi self-attention, mekanisme KV-cache pada prefill vs decode, parameter sampling, serta jaminan format melalui structured outputs.
tags:
  - ai-agent-engineering
status: active
generated:
  by: process:swarm-expansion
  at: 2026-12-29T12:45:00+07:00
---

# 01 — LLM Internals: Tokenization, Attention & Context

Banyak *bug* di aplikasi AI produksi—mulai dari biaya API yang membengkak untuk teks berbahasa Indonesia, latensi yang tiba-tiba melambat di *turn* ke-15, hingga *JSON parser* yang gagal di 2% *request*—berakar dari ketidakpahaman terhadap cara kerja internal **Large Language Model (LLM)**. Anda tidak perlu melatih model dari nol untuk membangun sistem AI yang andal, tetapi Anda wajib memahami mekanisme *tokenization*, *attention*, *KV-cache*, *sampling*, dan *constrained decoding*.

---

## 1. Teori & Cara Kerja

### A. Tokenization & Byte Pair Encoding (BPE)
LLM tidak membaca karakter maupun kata secara langsung; LLM memproses deretan integer bernama **token**.
- **BPE (Byte Pair Encoding):** Algoritma kompresi sub-kata yang menggabungkan pasangan byte/karakter yang paling sering muncul di korpus pelatihan menjadi satu token dalam *vocabulary* (biasanya 50.000–200.000 token).
- **Implikasi Produksi (Token Fertility):** Kata bahasa Inggris umum seperti `"authentication"` sering menjadi 1–2 token, sedangkan kata bahasa Indonesia atau istilah domain khusus seperti `"otentikasi"` atau `"pengembalian"` bisa terpecah menjadi 3–5 token. Akibatnya, teks bahasa Indonesia sering memakan **1.5x–2.5x lebih banyak token** (lebih mahal dan lebih lambat) dibanding teks bahasa Inggris dengan makna setara.
- **Blind Spot Tokenisasi:** Karena model melihat ID token dan bukan huruf individual, tugas level karakter seperti menghitung jumlah huruf `'r'` dalam kata, membalik string, atau operasi aritmetika digit panjang secara inheren rawan salah tanpa *tool* kalkulator/kode.

### B. Intuisi Transformer Self-Attention & Context Window
Pada arsitektur *decoder-only Transformer*, setiap token baru memprediksi probabilitas token berikutnya dengan "melihat" seluruh token sebelumnya melalui mekanisme **Self-Attention** menggunakan proyeksi **Query ($Q$)**, **Key ($K$)**, dan **Value ($V$)**:
- Setiap token menanyakan (*Query*): "Informasi apa yang relevan bagi saya?" lalu mencocokkannya dengan *Key* semua token sebelumnya untuk memberi bobot pada *Value* mereka.
- **Biaya Komputasi:** Secara naif, *self-attention* memiliki kompleksitas $O(N^2)$ terhadap panjang *context* $N$ pada fase *prefill*. Meskipun optimasi seperti *FlashAttention* dan *Grouped-Query Attention (GQA)* menekan jejak memori, semakin panjang *context window* yang diisi, semakin besar beban komputasi dan semakin tinggi risiko **Lost in the Middle** (informasi di tengah *prompt* panjang mendapat bobot perhatian lebih rendah dibanding awal dan akhir).

### C. Prefill vs Decode & KV-Cache
Inferensi LLM terbagi menjadi dua fase dengan karakteristik *hardware bottleneck* yang sangat berbeda:
1. **Prefill (Prompt Processing):** Seluruh *input token* diproses secara paralel. Fase ini bersifat **compute-bound** (dibatasi kekuatan hitung GPU). Di sinilah tensor $K$ dan $V$ untuk setiap token input dihitung dan disimpan ke dalam **KV-Cache** di VRAM GPU.
2. **Decode (Token Generation):** Model menghasilkan output satu token demi satu token secara *autoregressive*. Berkat **KV-Cache**, model tidak perlu menghitung ulang $K$ dan $V$ dari seluruh *prompt* sebelumnya—cukup menghitung untuk token terbaru dan menempelkannya ke *cache*. Fase ini bersifat **memory-bandwidth-bound** karena GPU harus membaca seluruh bobot model dan *KV-Cache* dari VRAM pada setiap satu token yang dihasilkan.

```mermaid
flowchart LR
    A["Input Text (Prompt)"] --> B["BPE Tokenizer (Token IDs)"]
    B --> C["Prefill Phase (Parallel, Compute-Bound)"]
    C --> D["Populate KV-Cache (VRAM)"]
    D --> E["Decode Loop (1 Token/Step, Memory-Bound)"]
    E --> F["Logits -> Sampling / Constrained Mask"]
    F --> G{"Stop Token / Max Tokens?"}
    G -- "Tidak (Append K,V)" --> E
    G -- "Ya" --> H["Detokenizer -> Output Text"]
```

### D. Sampling: Temperature, Top-P, dan Logits
Pada setiap langkah *decode*, model menghasilkan vektor skor mentah (**logits**) untuk seluruh *vocabulary*, lalu mengubahnya menjadi distribusi probabilitas via *softmax*.
- **Temperature ($T$):** Mengatur "ketajaman" distribusi probabilitas. $T = 0$ (*greedy decoding*) selalu memilih token dengan probabilitas tertinggi (paling mendekati deterministik, meski tetap ada variasi kecil akibat *floating-point non-determinism* di GPU). $T > 1$ meratakan distribusi sehingga output lebih kreatif namun lebih rawan halusinasi.
- **Top-P (Nucleus Sampling):** Membatasi pilihan hanya pada himpunan terkecil token yang jumlah probabilitas kumulatifnya mencapai $p$ (mis. `0.9`), memangkas *long-tail* token aneh.
- **Aturan Praktis:** Ubah *temperature* **atau** *top-p*, jangan ubah keduanya secara ekstrem bersamaan. Untuk ekstraksi data, klasifikasi, dan *tool calling*, gunakan `temperature: 0` hingga `0.2`.

### E. Structured Outputs (Constrained Decoding)
Meminta model *"Balas HANYA dalam JSON valid tanpa markdown"* lewat *prompt* saja tidak pernah menjamin 100% kepatuhan skema.
- **Constrained Decoding / Grammar-Guided Generation:** Pada level *inference engine*, JSON Schema dikompilasi menjadi *Finite State Machine (FSM)*. Pada setiap langkah *decode*, token yang melanggar tata bahasa skema (mis. tanda kutip tak tertutup atau *field* ilegal) di-*mask* probabilitasnya menjadi $-\infty$ sebelum *sampling*.
- Hasilnya adalah jaminan **100% valid secara sintaksis dan skema** (tipe data, *enum*, *required fields*), meskipun validitas *semantik* (apakah nilainya benar secara faktual) tetap harus diverifikasi terpisah.

| Teknik Kontrol Output | Jaminan Validitas JSON | Overhead Latensi | Risiko Kegagalan | Kapan Dipakai |
| :--- | :--- | :--- | :--- | :--- |
| **Prompt-only JSON** | Rendah (~92–97%) | Nol | Markdown fence ```` ```json ````, koma ekstra, key salah | Prototipe cepat, tidak disarankan untuk produksi |
| **JSON Mode (Unconstrained Schema)** | Tinggi (JSON valid) | Sangat rendah | JSON valid tetapi *field* wajib hilang atau tipe salah | Output fleksibel tanpa skema ketat |
| **Structured Outputs (Constrained FSM)** | **100% sesuai skema** | Sedikit di *first-request compile* (di-*cache*) | Nilai kosong/halusinasi jika skema memaksa *field* tanpa opsi `null` | **Standar produksi** untuk ekstraksi, klasifikasi, dan integrasi API |

---

## 2. Contoh Implementasi: Token Budget Estimator & Structured Output (TypeScript)

Contoh berikut memperlihatkan bagaimana *service* produksi memvalidasi *token budget* sebelum mengirim *request* dan menggunakan *Structured Outputs* dengan skema ketat (menggunakan *nullable fields* agar model tidak terpaksa berhalusinasi ketika informasi tidak ada).

```ts
import { z } from "zod";

// 1. Definisikan skema output ketat dengan opsi nullable untuk mencegah halusinasi paksa
const InvoiceExtractionSchema = z.object({
  invoiceNumber: z.string().nullable(),
  currency: z.enum(["IDR", "USD", "SGD"]).nullable(),
  totalAmount: z.number().nullable(),
  confidence: z.enum(["high", "medium", "low"]),
  missingFields: z.array(z.string()),
});

type InvoiceExtraction = z.infer<typeof InvoiceExtractionSchema>;

// 2. Estimator konservatif untuk teks multibahasa (ID/EN campuran)
// Gunakan tokenizer resmi (mis. tiktoken / model countTokens API) di produksi
function estimateTokensConservative(text: string, isIndonesianHeavy = true): number {
  const charsPerToken = isIndonesianHeavy ? 2.8 : 4.0;
  return Math.ceil(text.length / charsPerToken);
}

interface BudgetCheck {
  allowed: boolean;
  estimatedInputTokens: number;
  remainingForOutput: number;
}

function checkContextBudget(
  systemPrompt: string,
  userContent: string,
  modelContextWindow: number,
  reservedOutputTokens: number
): BudgetCheck {
  const estimatedInputTokens =
    estimateTokensConservative(systemPrompt) +
    estimateTokensConservative(userContent);

  // Sisakan margin keamanan 10% untuk overhead special tokens & framing JSON
  const safeLimit = Math.floor(modelContextWindow * 0.9) - reservedOutputTokens;

  return {
    allowed: estimatedInputTokens <= safeLimit,
    estimatedInputTokens,
    remainingForOutput: Math.max(0, safeLimit - estimatedInputTokens),
  };
}

// 3. Validasi defensif di sisi aplikasi meskipun model memakai Structured Outputs
function parseStrictInvoice(rawJson: string): InvoiceExtraction {
  const parsed = JSON.parse(rawJson);
  return InvoiceExtractionSchema.parse(parsed);
}
```

---

## 3. Mode Kegagalan Produksi (*Production Failure Modes*)

1. **Silent Output Truncation (`finish_reason: "length"`):** Aplikasi langsung melakukan `JSON.parse()` tanpa memeriksa `finish_reason`. Saat jawaban terpotong karena `max_tokens` terlalu kecil, *JSON* menjadi rusak dan memicu *unhandled exception* di *worker*. **Mitigasi:** Selalu cek `finish_reason === "stop"` sebelum *parsing*, dan pasang *alert* jika rasio `length` melebihi 0.5%.
2. **Forced Hallucination via Strict Schema:** Engineer membuat field `phoneNumber: z.string()` wajib terisi pada *Structured Outputs* tanpa `.nullable()`. Ketika dokumen sumber tidak memiliki nomor telepon, *constrained decoding* memaksa model mengarang nomor palsu agar memenuhi FSM. **Mitigasi:** Buat semua *field* ekstraksi bersifat `nullable` dan sediakan nilai `unknown` pada setiap `enum`.
3. **KV-Cache OOM pada Self-Hosted Serving (vLLM / TGI):** Tim hanya menghitung ukuran bobot model (mis. 14 GB untuk model 7B FP16) tetapi melupakan pertumbuhan *KV-Cache* linear terhadap `batch_size * context_length`. Saat trafik melonjak dengan *prompt* 32k token, GPU mengalami *Out-of-Memory* atau antrean *eviction* parah. **Mitigasi:** Gunakan *PagedAttention* (vLLM), aktifkan *prefix caching*, dan batasi `max_model_len` sesuai kebutuhan nyata.
4. **Asumsi 1 Kata = 1 Token pada Bahasa Indonesia & JSON:** Estimasi naif berbasis jumlah kata menyebabkan *context overflow* pada teks bahasa Indonesia, tabel CSV, atau JSON bersarang yang kaya tanda baca. **Mitigasi:** Gunakan API penghitung token resmi model atau *tokenizer* lokal yang identik dengan model target.

---

## 4. Checklist Keputusan Arsitektur

- [ ] Apakah kita telah mengukur *token fertility* menggunakan korpus bahasa nyata (mis. bahasa Indonesia/campuran) dengan *tokenizer* resmi model target?
- [ ] Apakah setiap *endpoint* yang mengonsumsi hasil LLM secara terprogram menggunakan **Structured Outputs (Constrained Decoding)** plus validasi skema di sisi aplikasi (Zod/Pydantic)?
- [ ] Apakah setiap *field* ekstraksi di skema memiliki opsi `nullable` atau `enum: "unknown"` untuk mencegah halusinasi paksa?
- [ ] Apakah aplikasi memeriksa `finish_reason` (`stop` vs `length` vs `content_filter`) sebelum memproses output?
- [ ] Apakah `temperature` sudah dikunci rendah (`0.0–0.2`) untuk tugas analitis/ekstraksi, dan `max_tokens` disetel eksplisit agar biaya & latensi *worst-case* terikat?
- [ ] Apakah *context budget* disisakan dengan margin keamanan agar tidak memicu error *context length exceeded* saat *input* pengguna panjang?
