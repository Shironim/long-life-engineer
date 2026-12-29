---
type: Learning Lesson
title: "05 — LLM Evaluation: Benchmarks, LLM-as-a-Judge & RAGAS"
description: Membangun disiplin evaluasi sistem AI yang terukur—merancang offline golden datasets, menghindari bias LLM-as-a-judge, membedah metrik RAGAS (faithfulness, context recall, context precision), serta memasang CI eval gates.
tags:
  - ai-agent-engineering
status: active
generated:
  by: process:swarm-expansion
  at: 2026-12-29T12:45:00+07:00
---

# 05 — LLM Evaluation: Benchmarks, LLM-as-a-Judge & RAGAS

Di rekayasa perangkat lunak klasik, kita memiliki *unit test* deterministik (`assert add(2, 2) == 4`). Di rekayasa sistem LLM, output bersifat probabilistik dan terbuka. Tanpa kerangka **Evaluasi (Evals)** yang disiplin, setiap kali tim mengubah *system prompt*, memperbarui *chunk size*, atau bermigrasi ke versi model baru, tim berjalan buta—memperbaiki 1 keluhan pengguna sambil diam-diam merusak 15 skenario lain di produksi (*silent regression*).

---

## 1. Teori & Cara Kerja

### A. Piramida Evaluasi & Offline Golden Datasets
Jangan langsung mengandalkan *LLM-as-a-judge* untuk segalanya. Terapkan lapisan evaluasi dari yang paling murah dan deterministik ke yang paling bernuansa:
1. **Deterministic / Code-Based Assertions (Cepat & Gratis):** Validasi JSON Schema, kepatuhan *regex*, keberadaan sitasi `[doc_id]`, apakah *tool* yang benar dipanggil, serta batas latensi & jumlah token.
2. **Offline Golden Dataset:** Kumpulan 50–300 kasus uji terkurasi yang mencerminkan distribusi trafik produksi nyata—bukan hanya *happy path*, tetapi juga:
   - *Edge cases* (pertanyaan ambigu, bahasa campuran ID/EN, typo).
   - *Negative / Abstention cases* (pertanyaan di luar cakupan dokumen yang **wajib** dijawab *"Informasi tidak tersedia"*).
   - *Adversarial cases* (percobaan *prompt injection* dan ekstraksi *system prompt*).
3. **Online / Production Evals:** Mengambil sampel *trace* produksi nyata (mis. 5–10% trafik), memantau sinyal implisit pengguna (*thumbs down*, *retry/regenerate*, *copy rate*, eskalasi ke manusia), dan terus mempromosikan kegagalan produksi baru ke dalam *golden dataset* (*data flywheel*).

### B. Metrik Evaluasi RAG (Kerangka RAGAS)
Saat sistem RAG memberi jawaban salah, Anda harus tahu apakah kesalahannya ada di **Retriever** (dokumen yang tepat tidak ditemukan) atau **Generator** (dokumennya sudah benar, tetapi LLM berhalusinasi). Kerangka **RAGAS** memisahkan keduanya melalui empat metrik inti:
- **Context Precision (Retriever):** Apakah *chunk* yang benar-benar relevan berada di peringkat teratas (*top-K*) dan tidak tenggelam di antara *noise*?
- **Context Recall (Retriever):** Apakah seluruh fakta yang dibutuhkan untuk menjawab pertanyaan (dibandingkan dengan *ground truth*) berhasil diambil oleh *retriever*?
- **Faithfulness / Groundedness (Generator):** Apakah setiap klaim dalam jawaban LLM didukung sepenuhnya oleh *retrieved context*? Skor rendah menandakan **halusinasi**.
- **Answer Relevance (Generator):** Apakah jawaban benar-benar menjawab inti pertanyaan pengguna, bukan melantur atau terlalu generik?

### C. LLM-as-a-Judge & Jebakan Biasnya
Menggunakan model kuat sebagai penilai otomatis (*LLM-as-a-Judge*) memungkinkan evaluasi kualitas semantik pada skala ratusan kasus dalam hitungan menit. Namun, *LLM judge* memiliki bias sistematis yang wajib dimitigasi:
- **Position Bias:** Pada perbandingan berpasangan (*pairwise A vs B*), juri cenderung memilih jawaban yang muncul di posisi pertama. *Mitigasi:* Jalankan evaluasi dua kali dengan menukar urutan `(A, B)` dan `(B, A)`, lalu hanya hitung konsistensi.
- **Verbosity Bias:** Juri cenderung memberi skor lebih tinggi pada jawaban yang lebih panjang dan berformat rapi meski substansinya dangkal. *Mitigasi:* Gunakan rubrik berbasis *checklist* biner (*Pass/Fail* per kriteria), bukan skala abstrak 1–10.
- **Self-Preference Bias:** Model cenderung menilai output dari keluarga modelnya sendiri lebih tinggi. *Mitigasi:* Kalibrasi *judge* dengan **human-labeled validation set** (ukur korelasi *Cohen's Kappa* atau *Spearman* terhadap penilai manusia).

### D. CI/CD Eval Gates
Integrasikan *eval suite* ke dalam *Pull Request pipeline*: setiap perubahan pada *prompt*, konfigurasi *retriever*, atau versi model menjalankan *golden dataset* dan memblokir *merge* jika metrik kritikal (*faithfulness*, *tool accuracy*, atau *safety pass rate*) turun melewati ambang batas toleransi.

```mermaid
flowchart LR
    PR["PR: Update Prompt / Chunking / Model"] --> D["Deterministic Checks (Schema, Tool Calls, Latency)"]
    D --> R["RAG & Quality Evals (Golden Dataset: 150 Cases)"]
    R --> M["Compute Metrics (Faithfulness, Recall, Pass Rate)"]
    M --> G{"Regression Gate: Pass >= Threshold?"}
    G -- "Gagal" --> B["Block Merge + Diff Report Kasus Gagal"]
    G -- "Lulus" --> DEP["Deploy Canary (5% Traffic) + Online Eval"]
    DEP --> FLY["Sample Production Failures -> Add to Golden Dataset"]
```

### E. Perbandingan Metode Evaluasi

| Metode Evaluasi | Biaya & Kecepatan | Konsistensi | Apa yang Diukur Terbaik | Keterbatasan |
| :--- | :--- | :--- | :--- | :--- |
| **Deterministic Assertions** | Gratis, milidetik | 100% | Format JSON, nama *tool*, sitasi, panjang, latensi | Tidak memahami kebenaran semantik |
| **Binary LLM-as-a-Judge** | Murah–Sedang, detik | Tinggi (dengan rubrik ketat) | *Faithfulness*, nada bahasa, kepatuhan kebijakan | Perlu kalibrasi berkala terhadap label manusia |
| **Pairwise A/B LLM Judge** | Sedang (2x *swap*) | Sedang–Tinggi | Membandingkan Prompt v1 vs v2 secara relatif | Tidak memberi skor absolut; rawan *position bias* |
| **Human Expert Review** | Mahal, lambat | Standar emas (*ground truth*) | Kalibrasi *judge*, *domain nuance*, kasus hukum/medis | Tidak dapat dijalankan di setiap *CI commit* |

---

## 2. Contoh Implementasi: CI Eval Runner dengan Deterministic + Faithfulness Gate (Python)

Contoh berikut memperlihatkan *eval runner* sederhana yang memisahkan pengecekan deterministik, *Context Recall*, dan *Faithfulness* berbasis rubrik biner, lalu mengembalikan *exit code* non-nol untuk memblokir CI saat terjadi regresi.

```python
import sys
from dataclasses import dataclass
from typing import Callable, List

@dataclass
class EvalCase:
    case_id: str
    query: str
    expected_doc_ids: List[str]
    must_abstain: bool

@dataclass
class SystemOutput:
    answer: str
    retrieved_doc_ids: List[str]
    retrieved_texts: List[str]
    cited_doc_ids: List[str]

def compute_context_recall(expected: List[str], retrieved: List[str]) -> float:
    if not expected:
        return 1.0
    hits = len(set(expected).intersection(set(retrieved)))
    return hits / len(set(expected))

def run_ci_eval_gate(
    dataset: List[EvalCase],
    run_rag_system: Callable[[str], SystemOutput],
    judge_faithful_binary: Callable[[str, List[str]], bool],
    min_recall: float = 0.85,
    min_faithfulness: float = 0.92,
) -> int:
    recalls: List[float] = []
    faithful_passes = 0
    citation_passes = 0

    for case in dataset:
        out = run_rag_system(case.query)

        # 1. Deterministic Check: semua sitasi yang disebut harus benar-benar ada di hasil retrieval
        valid_citations = set(out.cited_doc_ids).issubset(set(out.retrieved_doc_ids))
        if valid_citations:
            citation_passes += 1

        # 2. Retriever Metric: Context Recall
        recalls.append(compute_context_recall(case.expected_doc_ids, out.retrieved_doc_ids))

        # 3. Generator Metric: Binary Faithfulness Judge (Pass/Fail)
        is_faithful = judge_faithful_binary(out.answer, out.retrieved_texts)
        if is_faithful:
            faithful_passes += 1

    avg_recall = sum(recalls) / len(recalls)
    faithfulness_rate = faithful_passes / len(dataset)
    citation_rate = citation_passes / len(dataset)

    print(f"Context Recall   : {avg_recall:.2%} (min {min_recall:.2%})")
    print(f"Faithfulness     : {faithfulness_rate:.2%} (min {min_faithfulness:.2%})")
    print(f"Citation Validity: {citation_rate:.2%} (min 100.00%)")

    if avg_recall < min_recall or faithfulness_rate < min_faithfulness or citation_rate < 1.0:
        print("CI EVAL GATE FAILED: Terjadi regresi kualitas.")
        return 1

    print("CI EVAL GATE PASSED.")
    return 0
```

---

## 3. Mode Kegagalan Produksi (*Production Failure Modes*)

1. **Public Benchmark Trap:** Memilih model hanya karena skor MMLU atau SWE-Bench tertinggi, padahal pada korpus domain internal berbahasa Indonesia model tersebut lebih lambat dan kalah akurat dibanding model lebih kecil yang di-evaluasi pada *golden dataset* sendiri. **Mitigasi:** Jadikan *public benchmark* hanya untuk *shortlisting* awal; keputusan akhir wajib berbasis *eval* pada data domain Anda.
2. **Data Contamination / Overfitting pada Golden Set:** Engineer mengintip seluruh 50 soal *golden dataset* lalu menyalin pola jawabannya ke dalam *few-shot prompt*. Skor CI mencapai 99%, tetapi performa di produksi tetap buruk. **Mitigasi:** Pisahkan *dev set* (untuk iterasi *prompt*) dan *held-out test set* (dikunci untuk rilis/validasi akhir).
3. **Skala Likert 1–5 yang Tidak Konsisten:** Juri LLM diminta memberi skor 1–5 tanpa rubrik tegas. Hari ini jawaban yang sama mendapat skor 4, besok mendapat 3, sehingga CI *flaky*. **Mitigasi:** Pecah kriteria menjadi pertanyaan biner **Pass/Fail** spesifik (*"Apakah ada angka di jawaban yang tidak muncul di konteks?"*), setel `temperature=0`, dan hitung rata-rata agregat.
4. **Hanya Mengukur Rata-Rata (*Mean Masking*):** Rata-rata *faithfulness* naik dari 91% ke 93%, tetapi seluruh kasus *abstention* (pertanyaan tanpa jawaban di dokumen) gagal 100% dan berhalusinasi. **Mitigasi:** Selalu tampilkan metrik **per irisan (*sliced metrics*)**: *happy path*, *abstention*, *multi-hop*, dan *adversarial*.

---

## 4. Checklist Keputusan Arsitektur

- [ ] Apakah kita memiliki **Offline Golden Dataset** (minimal 50–100 kasus berlabel) yang mencakup *happy path*, *edge cases*, *abstention*, dan *adversarial inputs*?
- [ ] Apakah kita memisahkan evaluasi **Retriever** (*Context Recall/Precision*) dari **Generator** (*Faithfulness/Relevance*) agar *root cause* kesalahan langsung terlihat?
- [ ] Apakah *LLM-as-a-Judge* menggunakan rubrik **biner (Pass/Fail)** dan sudah dikalibrasi kesesuaiannya terhadap penilaian manusia?
- [ ] Apakah metrik evaluasi dipecah per kategori (*sliced evaluation*) agar regresi pada kasus kritis tidak tertutup oleh nilai rata-rata?
- [ ] Apakah *CI Eval Gate* otomatis berjalan pada setiap perubahan *prompt*, *retriever*, atau versi model?
- [ ] Apakah ada *data flywheel* untuk secara rutin mempromosikan kegagalan nyata dari log produksi menjadi kasus uji baru?
