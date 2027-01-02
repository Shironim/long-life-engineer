---
type: Learning Lesson
title: "09 — Fine-Tuning (SFT, LoRA & DPO) vs Prompting & RAG"
description: Memahami matriks keputusan kapan cukup memakai Prompting, kapan butuh RAG, dan kapan harus melakukan Fine-Tuning (SFT, LoRA/QLoRA, DPO) besertajebakan data kurasi dan evaluasi regresinya.
tags:
  - ai-agent-engineering
  - fine-tuning
  - lora
status: active
generated:
  by: process:expansion-v2
  at: 2027-01-02T10:15:00+07:00
---

# 09 — Fine-Tuning (SFT, LoRA & DPO) vs Prompting & RAG

Kesalahan klasik tim AI adalah langsung melakukan *fine-tuning* ketika model gagal menjawab fakta perusahaan (padahal itu tugas **RAG**), atau sebaliknya terus menjejalkan 50 *few-shot examples* di setiap *request* yang boros token (padahal lebih murah dan cepat diselesaikan dengan **LoRA Fine-Tuning**).

---

## 1. Matriks Keputusan: Prompting vs RAG vs Fine-Tuning

| Kebutuhan Utama | Solusi Tepat | Alasan |
| :--- | :--- | :--- |
| Mengubah aturan ringan atau format output | **Prompt Engineering + Structured Output** | Iterasi hitungan menit, tanpa biaya training. |
| Menjawab fakta dinamis / dokumen internal terbaru | **RAG (Retrieval-Augmented Generation)** | Pengetahuan mudah diperbarui tanpa *retraining*; meminimalkan halusinasi lewat sitasi. |
| Meniru gaya bahasa ketat, format domain khusus, atau **distilasi model besar (70B) ke model kecil (8B)** untuk menekan latensi/biaya | **Fine-Tuning (SFT / LoRA)** | Memangkas ribuan token *few-shot* di *system prompt* dan mengunci perilaku spesifik. |
| Mengajarkan preferensi ("jawaban A lebih baik dari B") | **DPO / RLHF (Alignment)** | Mengoptimalkan gaya/kesopanan/kepatuhan kebijakan di atas model SFT. |

---

## 2. SFT, LoRA & QLoRA secara Praktis

- **Full Fine-Tuning:** Memperbarui 100% parameter model. Mahal VRAM dan rawan *catastrophic forgetting* (model lupa kemampuan umum sebelumnya).
- **LoRA (Low-Rank Adaptation):** Membekukan bobot model dasar ($W$) dan hanya melatih dua matriks kecil berperingkat rendah ($A$ dan $B$, di mana $\Delta W = B \times A$). Ukuran *adapter* hanya puluhan MB—bahkan beberapa LoRA untuk *tenant* berbeda bisa dilayani di atas 1 model dasar yang sama (*Multi-LoRA serving* di vLLM/SGLang).
- **QLoRA:** Melatih adapter LoRA di atas model dasar yang dikuantisasi ke 4-bit (NF4), memungkinkan *fine-tuning* model 70B di 1–2 GPU saja.
- **Aturan Emas Data:** 500–2.000 contoh berkualitas tinggi hasil kurasi manusia jauh mengalahkan 50.000 contoh sintetis yang kotor. Selalu uji *general capabilities* setelah training agar tidak terjadi *regression* pada instruksi dasar.
