---
type: Learning Lesson
title: "02 — Prompt Engineering & Context Architecture"
description: Beralih dari sekadar menulis prompt ke merancang context architecture—layering system prompt, pola few-shot, Chain-of-Thought & ReAct, pengelolaan context budget, serta mitigasi context rot pada percakapan panjang.
tags:
  - ai-agent-engineering
status: active
generated:
  by: process:swarm-expansion
  at: 2026-12-29T12:45:00+07:00
---

# 02 — Prompt Engineering & Context Architecture

Di tahap prototipe, *prompt engineering* sering dianggap sekadar seni memilih kata-kata ajaib. Di sistem produksi, kualitas aplikasi AI jauh lebih ditentukan oleh **Context Architecture (Context Engineering)**: disiplin rekayasa dalam menyusun, memfilter, memampatkan, dan mengurutkan seluruh informasi yang masuk ke *context window* pada setiap panggilan LLM.

---

## 1. Teori & Cara Kerja

### A. Arsitektur System Prompt Berlapis (*Layered System Prompt*)
*System prompt* yang baik bukan satu paragraf panjang tanpa struktur, melainkan kontrak sistem dengan pemisahan tanggung jawab yang jelas serta memanfaatkan *prefix* statis (untuk memaksimalkan **Prompt Caching**):
1. **Static Prefix (Cacheable):** Peran & batasan sistem, aturan keamanan/eskalasi, definisi *tool*, skema output, dan *few-shot examples*. Bagian ini harus identik antar-*request* agar *KV-Cache* di sisi provider dapat digunakan ulang.
2. **Semi-Static Context:** Profil tenant/pengguna, kebijakan bisnis aktif, atau ringkasan memori jangka panjang.
3. **Dynamic Suffix (Per-Turn):** Hasil *retrieval* (RAG), riwayat percakapan terbaru (*sliding window*), hasil eksekusi *tool*, dan *query* pengguna terkini.

Gunakan *delimiter* yang eksplisit (seperti tag XML `<instructions>`, `<retrieved_context>`, `<user_input>`) untuk membantu mekanisme *attention* membedakan antara instruksi yang harus dipatuhi dan data mentah yang hanya boleh dianalisis.

### B. Teknik Prompting Utama: Few-Shot, CoT, dan ReAct
- **Few-Shot Prompting:** Menyertakan 2–5 contoh *input -> output* yang representatif—terutama **edge cases** (mis. saat data tidak lengkap atau ambigu). Contoh konkret jauh lebih efektif menyelaraskan gaya, format, dan batas keputusan daripada menambah 20 baris aturan abstrak.
- **Chain-of-Thought (CoT):** Meminta model menuliskan langkah penalaran (*reasoning*) sebelum keputusan akhir. Karena LLM melakukan komputasi per token, token *reasoning* bertindak sebagai *scratchpad* memori kerja. Pada model *reasoning* modern (dengan *thinking tokens* bawaan), hindari meminta CoT panjang secara manual di *prompt* karena justru menggandakan biaya token tanpa peningkatan akurasi.
- **ReAct (Reason + Act):** Pola iteratif di mana model bergantian menghasilkan *Thought* (analisis langkah berikutnya), *Action* (pemanggilan *tool*), dan menerima *Observation* (hasil *tool*) hingga tugas selesai. Pola ini menjadi fondasi *AI Agent* modern.

### C. Context Rot & Manajemen Context Budget
Memiliki *context window* 200K atau 1M token **tidak berarti** performa model tetap datar hingga penuh. Fenomena **Context Rot** terjadi ketika kualitas penalaran dan kepatuhan instruksi menurun drastis seiring bertambahnya token yang kurang relevan:
- **Attention Dilution:** Ribuan token hasil *tool* lama (mis. *dump* JSON 15KB dari panggilan API 6 *turn* lalu) mencuri bobot *attention* dari instruksi inti.
- **Context Poisoning:** Jika model sempat membuat asumsi salah di *turn* ke-3 dan asumsi itu tetap berada di riwayat percakapan, model cenderung mempertahankan kesalahan tersebut di *turn* berikutnya.
- **Strategi Compaction & Budgeting:** Alokasikan *token budget* eksplisit per komponen (mis. 15% *system*, 35% *RAG/tool results*, 30% *conversation history*, 20% *output reserve*) dan lakukan *sliding window* atau *structured summarization* saat riwayat melewati ambang batas.

```mermaid
flowchart TD
    A["Incoming User Turn"] --> B["Context Assembler"]
    S1["1. Static System & Tools (Cacheable Prefix)"] --> B
    S2["2. Few-Shot Examples (Edge Cases)"] --> B
    S3["3. Compacted History (Summary + Last N Turns)"] --> B
    S4["4. Fresh RAG / Tool Observations (Top-K Filtered)"] --> B
    B --> C{"Total Tokens <= Budget?"}
    C -- "Tidak" --> D["Trim Old Tool Outputs / Summarize History"]
    D --> C
    C -- "Ya" --> E["LLM Inference Call"]
```

### D. Perbandingan Strategi Manajemen Riwayat Percakapan

| Strategi Context | Akurasi Detail Lama | Biaya Token | Latensi Tambahan | Risiko Utama |
| :--- | :--- | :--- | :--- | :--- |
| **Full History Append** | Tinggi di awal, jatuh saat *context rot* | Tumbuh kuadratik per sesi | Tinggi (*prefill* membesar) | Meledaknya biaya & *attention dilution* |
| **Sliding Window (Last $K$ Turns)** | Rendah (lupa fakta awal) | Stabil & rendah | Nol | Kehilangan preferensi atau kendala awal user |
| **Rolling Summarization** | Sedang–Tinggi | Rendah & terkendali | Sedang (panggilan *summarizer* asinkron) | *Information loss* jika ringkasan terlalu generik |
| **Tool-Output Pruning + Structured State** | **Tinggi** | **Sangat efisien** | Rendah | Butuh desain skema *state* yang disiplin |

---

## 2. Contoh Implementasi: Context Assembler dengan Token Budget (TypeScript)

Contoh berikut mengimplementasikan *Context Assembler* yang menjaga *static prefix* tetap utuh untuk *prompt caching*, memangkas output *tool* lama yang terlalu besar, dan menegakkan *token budget* secara deterministik.

```ts
interface Message {
  role: "system" | "user" | "assistant" | "tool";
  content: string;
  pinned?: boolean; // pesan penting yang tidak boleh dibuang saat compaction
}

interface ContextBudgetConfig {
  maxInputTokens: number;
  maxToolObservationChars: number;
  recentTurnsToKeep: number;
}

const estimateTokens = (text: string) => Math.ceil(text.length / 3);

function pruneOldToolOutputs(
  history: Message[],
  recentCount: number,
  maxChars: number
): Message[] {
  const cutoffIndex = Math.max(0, history.length - recentCount);

  return history.map((msg, idx) => {
    // Pertahankan output tool terbaru secara penuh; kompres output tool lama
    if (idx < cutoffIndex && msg.role === "tool" && msg.content.length > maxChars) {
      const preview = msg.content.slice(0, maxChars);
      return {
        ...msg,
        content: `${preview}\n...[truncated ${msg.content.length - maxChars} chars from earlier turn]`,
      };
    }
    return msg;
  });
}

function assembleContext(
  staticSystemPrompt: string,
  rollingSummary: string | null,
  history: Message[],
  currentUserMessage: string,
  config: ContextBudgetConfig
): Message[] {
  // 1. Static prefix selalu di posisi paling awal (memaksimalkan KV/Prompt Cache hit)
  const assembled: Message[] = [{ role: "system", content: staticSystemPrompt }];

  if (rollingSummary) {
    assembled.push({
      role: "system",
      content: `<conversation_summary>\n${rollingSummary}\n</conversation_summary>`,
    });
  }

  const prunedHistory = pruneOldToolOutputs(
    history,
    config.recentTurnsToKeep * 2,
    config.maxToolObservationChars
  );

  // 2. Hitung sisa budget setelah prefix statis + ringkasan + pesan user saat ini
  const fixedTokens =
    assembled.reduce((sum, m) => sum + estimateTokens(m.content), 0) +
    estimateTokens(currentUserMessage);

  let remainingBudget = config.maxInputTokens - fixedTokens;
  const selectedHistory: Message[] = [];

  // 3. Ambil riwayat dari yang paling baru hingga budget habis
  for (let i = prunedHistory.length - 1; i >= 0; i--) {
    const msg = prunedHistory[i];
    const cost = estimateTokens(msg.content);
    if (cost <= remainingBudget || msg.pinned) {
      selectedHistory.unshift(msg);
      remainingBudget -= cost;
    } else {
      break;
    }
  }

  return [
    ...assembled,
    ...selectedHistory,
    { role: "user", content: `<user_input>\n${currentUserMessage}\n</user_input>` },
  ];
}
```

---

## 3. Mode Kegagalan Produksi (*Production Failure Modes*)

1. **Cache Busting karena Timestamp di System Prompt:** Meletakkan `Current time: 2026-12-29T12:45:03Z` pada baris pertama *system prompt* membuat *prefix* berubah setiap detik. Akibatnya **Prompt Cache Hit Rate jatuh ke 0%**, meningkatkan biaya dan TTFT secara drastis. **Mitigasi:** Pindahkan *timestamp* dinamis (dibulatkan ke menit/jam jika memungkinkan) ke bagian *dynamic suffix* atau pesan *user*.
2. **Instruction Contradiction (*Prompt Bloat*):** Seiring waktu, banyak engineer menambal *bug* dengan menambahkan baris *"PENTING: JANGAN PERNAH..."* di *system prompt*. Setelah mencapai 4.000 token, aturan saling bertentangan dan model mulai mengabaikan instruksi krusial. **Mitigasi:** Perlakukan *prompt* seperti kode—lakukan *versioning*, *code review*, dan hapus aturan usang setiap kali menambahkan aturan baru.
3. **Few-Shot Bias / Overfitting:** Memberikan 4 contoh *few-shot* yang semuanya berujung pada kelas `"APPROVE"` membuat model bias menjawab `"APPROVE"` bahkan untuk kasus yang seharusnya `"REJECT"`. **Mitigasi:** Seimbangkan distribusi label di *few-shot* dan sertakan minimal satu *negative/abstention example*.
4. **Silent Context Overflow dari Payload Tool:** Satu panggilan *tool* SQL atau API eksternal mengembalikan 500 baris JSON (80K token) langsung ke *context*, menggeser instruksi atau langsung melempar HTTP 400. **Mitigasi:** Selalu terapkan *pagination*, *field projection*, dan batas ukuran karakter keras (*hard cap*) pada setiap *tool response* sebelum masuk ke *context*.

---

## 4. Checklist Keputusan Arsitektur

- [ ] Apakah *system prompt* sudah dipisah jelas antara **Static Prefix** (cacheable) dan **Dynamic Suffix** (data per-*request*)?
- [ ] Apakah *prompt* disimpan dengan *version control* (mis. file terpisah/registry dengan ID versi) dan bukan *hardcoded string* tersebar di berbagai *service*?
- [ ] Apakah batas antara instruksi sistem dan data untrusted pengguna/dokumen dipisahkan dengan *delimiter* struktural (seperti tag XML)?
- [ ] Apakah ada *token budget* eksplisit dan mekanisme *compaction* (*tool output pruning* / *rolling summarization*) untuk mencegah *context rot*?
- [ ] Apakah *few-shot examples* sudah mencakup *edge cases* dan kasus *abstention* (kapan model harus menjawab "tidak tahu") secara seimbang?
- [ ] Apakah kita menghindari *manual Chain-of-Thought prompting* yang berlebihan pada model yang sudah memiliki *native reasoning/thinking tokens*?
