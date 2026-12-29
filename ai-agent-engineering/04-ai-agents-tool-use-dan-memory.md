---
type: Learning Lesson
title: "04 — AI Agents: Tool Use, MCP & Memory"
description: Membedah arsitektur AI Agent skala produksi—siklus agent loop, function calling, protokol Model Context Protocol (MCP), manajemen working/episodic/semantic memory, pola multi-agent, serta pencegahan failure loops.
tags:
  - ai-agent-engineering
status: active
generated:
  by: process:swarm-expansion
  at: 2026-12-29T12:45:00+07:00
---

# 04 — AI Agents: Tool Use, MCP & Memory

Perbedaan mendasar antara **workflow berbasis LLM** dan **AI Agent** terletak pada kendali aliran eksekusi (*control flow*). Pada *workflow*, urutan langkah ditentukan secara statis oleh kode. Pada **AI Agent**, LLM bertindak sebagai *reasoning engine* yang secara dinamis memilih *tool*, membaca hasilnya, memperbarui rencana, dan mengulang siklus hingga tujuan tercapai—atau mencapai batas anggaran (*budget/step limit*).

---

## 1. Teori & Cara Kerja

### A. Agent Loop & Tool / Function Calling
Inti setiap agen modern adalah sebuah *while loop* yang terikat (*bounded loop*):
1. **Plan / Reason:** LLM menerima tujuan, memori, dan daftar skema *tool* (nama, deskripsi, *JSON Schema* parameter).
2. **Act (Tool Call):** Alih-alih langsung membalas pengguna, model mengeluarkan objek `tool_calls` terstruktur (mis. `get_order_status(order_id="ORD-882")`).
3. **Execute & Observe:** Aplikasi (*host runtime*) memvalidasi argumen, memeriksa izin, mengeksekusi *tool*, dan mengembalikan hasil (atau pesan error yang dapat ditindaklanjuti) sebagai pesan `role: "tool"`.
4. **Terminate:** Loop berhenti saat model mengeluarkan jawaban akhir tanpa `tool_calls`, mencapai `max_steps`, atau melampaui *token/cost budget*.

### B. Model Context Protocol (MCP)
Sebelum adanya standar terbuka, menghubungkan $M$ aplikasi AI ke $N$ sumber data/layanan (GitHub, Postgres, Slack, Jira) membutuhkan $M \times N$ integrasi khusus.
- **MCP (Model Context Protocol)** menstandarkan komunikasi antara **MCP Host/Client** (aplikasi agen) dan **MCP Server** (penyedia kapabilitas) menggunakan protokol **JSON-RPC 2.0** (melalui `stdio` lokal atau `Streamable HTTP` jarak jauh).
- Tiga primitif utama MCP:
  1. **Tools** (*Model-controlled*): Fungsi yang dapat dipanggil agen untuk membaca atau mengubah state eksternal.
  2. **Resources** (*Application-controlled*): Data baca-saja ber-URI (file, baris DB, log) yang dapat dilampirkan ke *context*.
  3. **Prompts** (*User-controlled*): Template alur kerja standar yang diekspos oleh server.
- **Perhatian Produksi:** Jangan memuat 80 *tool* MCP sekaligus ke dalam satu *system prompt*—hal ini membakar ribuan token dan menurunkan akurasi pemilihan *tool*. Gunakan *tool discovery* dinamis atau kelompokkan *tool* per *sub-agent*.

### C. Arsitektur Memori Agen (Working, Episodic, Semantic)
Agar agen dapat belajar dari interaksi masa lalu tanpa memenuhi *context window*, memori dipisah menjadi tiga lapisan:
- **Working Memory (Short-Term):** *Context window* aktif saat ini—berisi *system prompt*, rencana kerja (*scratchpad*), dan riwayat *turn* terkini. Bersifat sementara (*ephemeral*) dan dibatasi *token budget*.
- **Episodic Memory:** Catatan terstruktur tentang pengalaman/interaksi spesifik di masa lalu (*"Pada 12 Des, user meminta format laporan tanpa ringkasan eksekutif; eksekusi query X gagal karena timeout"*). Berguna agar agen tidak mengulangi kesalahan yang sama.
- **Semantic Memory:** Fakta dan preferensi jangka panjang tentang pengguna atau domain (*"User adalah Staff SRE; tim memakai PostgreSQL 16 dan Go"*), disimpan dalam *key-value / graph / vector store* dan disuntikkan secara selektif saat relevan.

### D. Pola Multi-Agent & Kapan Harus Menghindarinya
Aturan emas produksi: **mulai dari satu agen dengan *tool* yang terdefinisi baik**. Pecah menjadi *multi-agent* hanya jika satu agen mulai gagal karena terlalu banyak *tool* (>15–20), *context* antar-tugas saling mencemari (*context isolation*), atau tugas dapat dieksekusi paralel.

```mermaid
sequenceDiagram
    participant U as User
    participant O as Orchestrator Agent
    participant M as Memory Store
    participant T as MCP Tool Server
    participant S as Specialist Sub-Agent

    U->>O: "Audit error checkout 1 jam terakhir & buat draft RCA"
    O->>M: Fetch Semantic & Episodic Memory
    M-->>O: Service topology & past incident patterns
    O->>T: call_tool("query_logs", service="checkout", window="1h")
    T-->>O: 42 timeout errors on payment-gateway
    O->>S: Delegate("Analyze stack traces & draft RCA", scoped_context)
    S-->>O: Structured RCA Draft (isolated context discarded)
    O->>M: Store Episodic Memory (incident summary)
    O-->>U: Final RCA Report + Citations
```

| Pola Arsitektur Agen | Keunggulan | Kelemahan / Risiko | Kapan Dipakai |
| :--- | :--- | :--- | :--- |
| **Single Agent + Tools** | Latensi rendah, mudah di-*debug*, biaya minimal | *Tool selection* memburuk jika >15 *tool* | 80% kasus penggunaan awal |
| **Router / Handoff** | Spesialisasi *prompt* & model per domain (*billing* vs *tech support*) | Salah *routing* memicu pengalaman buruk | *Customer support* multi-divisi |
| **Orchestrator-Workers** | Isolasi *context* per sub-tugas, mendukung eksekusi paralel | Biaya token lebih tinggi, koordinasi state kompleks | Riset mendalam, *code review* multi-file, analisis insiden |
| **Autonomous Debate / Swarm** | Eksplorasi sudut pandang beragam | Sulit diprediksi, rawan *infinite loop* & biaya tak terkendali | Riset offline non-real-time dengan anggaran ketat |

---

## 2. Contoh Implementasi: Bounded Agent Loop dengan Circuit Breaker (TypeScript)

Contoh berikut memperlihatkan *agent loop* produksi dengan proteksi batas iterasi, deteksi pengulangan *tool call* identik (*loop detector*), serta *human-in-the-loop gate* untuk aksi destruktif.

```ts
interface ToolCall {
  id: string;
  name: string;
  args: Record<string, unknown>;
}

interface AgentBudget {
  maxSteps: number;
  maxRepeatedCalls: number;
}

const DESTRUCTIVE_TOOLS = new Set(["refund_payment", "delete_record", "deploy_prod"]);

async function runBoundedAgentLoop(
  messages: Array<{ role: string; content: string }>,
  callLLM: (msgs: Array<{ role: string; content: string }>) => Promise<{ text?: string; toolCalls?: ToolCall[] }>,
  executeTool: (name: string, args: Record<string, unknown>) => Promise<string>,
  budget: AgentBudget = { maxSteps: 8, maxRepeatedCalls: 2 }
): Promise<{ status: "completed" | "needs_approval" | "aborted"; output: string }> {
  const callSignatureCounts = new Map<string, number>();

  for (let step = 1; step <= budget.maxSteps; step++) {
    const response = await callLLM(messages);

    // Selesai jika model tidak meminta eksekusi tool lagi
    if (!response.toolCalls || response.toolCalls.length === 0) {
      return { status: "completed", output: response.text ?? "" };
    }

    for (const tc of response.toolCalls) {
      // 1. Human-in-the-loop gate untuk aksi yang mengubah state kritikal
      if (DESTRUCTIVE_TOOLS.has(tc.name)) {
        return {
          status: "needs_approval",
          output: `Menunggu persetujuan manusia untuk menjalankan ${tc.name} dengan argumen ${JSON.stringify(tc.args)}`,
        };
      }

      // 2. Deteksi infinite loop (memanggil tool & argumen identik berulang kali)
      const signature = `${tc.name}:${JSON.stringify(tc.args)}`;
      const count = (callSignatureCounts.get(signature) ?? 0) + 1;
      callSignatureCounts.set(signature, count);

      if (count > budget.maxRepeatedCalls) {
        return {
          status: "aborted",
          output: `Loop terdeteksi: ${tc.name} dipanggil berulang dengan argumen identik.`,
        };
      }

      // 3. Eksekusi tool dengan error handling yang informatif bagi model
      try {
        const result = await executeTool(tc.name, tc.args);
        messages.push({ role: "tool", content: `[${tc.name}] ${result.slice(0, 4000)}` });
      } catch (err) {
        const errMsg = err instanceof Error ? err.message : "Unknown tool error";
        messages.push({
          role: "tool",
          content: `[${tc.name} ERROR] ${errMsg}. Perbaiki parameter atau gunakan pendekatan lain.`,
        });
      }
    }
  }

  return { status: "aborted", output: "Batas maksimum langkah agen (maxSteps) tercapai." };
}
```

---

## 3. Mode Kegagalan Produksi (*Production Failure Modes*)

1. **Infinite Retry Loop pada Tool Error:** *Tool* mengembalikan `HTTP 500` atau `{"error": "invalid date format"}` tanpa instruksi perbaikan. Agen terus mencoba panggilan yang sama persis 25 kali hingga menghabiskan seluruh kuota API. **Mitigasi:** Pasang `maxSteps`, detektor tanda tangan panggilan berulang (*call-signature circuit breaker*), dan buat pesan error *tool* selalu menyertakan petunjuk perbaikan (*actionable error messages*).
2. **Non-Idempotent Tool Duplication:** Karena *network timeout* saat agen memanggil `create_refund`, *orchestrator* melakukan *retry* dan mengeksekusi pengembalian dana dua kali. **Mitigasi:** Wajibkan `idempotency_key` pada setiap *write tool* dan simpan *checkpoint state* setiap langkah agen (*durable execution*).
3. **Tool Schema Bloat & Ambiguity:** Dua *tool* bernama `search_docs` dan `find_knowledge` memiliki deskripsi tumpang tindih. Model bingung memilih, memanggil keduanya, atau mengisi argumen secara salah. **Mitigasi:** Rancang *tool* seperti mendesain API publik—nama tegas, deskripsi menjelaskan *kapan memakai dan kapan tidak memakai*, serta contoh format parameter di dalam deskripsi *schema*.
4. **Memory Poisoning / Stale Preferences:** Agen menyimpan kesimpulan sementara yang keliru ke *semantic memory* (mis. *"User menggunakan mata uang USD"* padahal hanya bertanya tentang satu transaksi USD), lalu terus menggunakannya di semua sesi berikutnya. **Mitigasi:** Pisahkan fakta eksplisit vs inferensi, beri TTL/skor kepercayaan pada entri memori, dan sediakan mekanisme koreksi/penghapusan memori.

---

## 4. Checklist Keputusan Arsitektur

- [ ] Apakah tugas ini benar-benar membutuhkan **AI Agent** dinamis, atau cukup *deterministic workflow* dengan 1–2 panggilan LLM?
- [ ] Apakah setiap *agent loop* memiliki batas keras (`maxSteps`, *timeout*, *max total tokens*) dan detektor pengulangan panggilan *tool*?
- [ ] Apakah semua *write/destructive tools* bersifat **idempotent** dan dilindungi *Human-in-the-Loop (HITL) approval*?
- [ ] Apakah jumlah *tool* yang diekspos ke satu agen dijaga ramping (idealnya $\le 12$ *tool*) dengan deskripsi dan *JSON Schema* yang tidak ambigu?
- [ ] Apakah *tool error* dikembalikan dalam format terstruktur yang membantu model melakukan *self-correction* (bukan *raw stack trace*)?
- [ ] Apakah *working*, *episodic*, dan *semantic memory* dipisahkan secara jelas dengan aturan retensi dan isolasi *per-user/tenant*?
