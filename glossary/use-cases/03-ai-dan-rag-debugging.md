---
type: Playbook
title: "03. Use Case: AI & RAG Debugging"
description: Skenario penggunaan istilah AI Engineering saat membangun sistem RAG, AI agent, keamanan, dan evaluasi kualitas.
tags:
  - glossary
status: active
generated:
  by: process:okf-bootstrap
  at: 2026-12-23T23:53:00+07:00
---

# 03. Use Case: AI & RAG Debugging

Skenario penggunaan istilah AI Engineering saat membangun sistem RAG, AI agent, keamanan, dan evaluasi kualitas.

---

## 1. Mengatasi Bot RAG yang Suka Mengarang & Lupa Instruksi
- **Situasi:** Bot CS gagal menemukan kode produk eksak dan kualitas jawabannya menurun saat percakapan sudah panjang.
- **Tanpa Istilah (Kabur):**
  *"Bot CS kita suka ngarang kalau ditanya kode produk, dan makin panjang chat-nya dia makin lupa aturan awal."*
- **Dengan Istilah Presisi:**
  *"Itu kena dua masalah: di retrieval kita butuh **hybrid search (BM25 + vector)** ditambah **reranking** supaya kode produk eksak ketangkap; di sisi konteks kita kena **context rot**—terapkan **sliding window** + **context compaction**, dan pasang **structured outputs** serta **abstention** supaya bot bilang tidak tahu daripada **hallucination**. Terakhir, buat **golden dataset** untuk **regression evals** sebelum ubah prompt lagi."*
- **Istilah Kunci:** `Hybrid search (BM25 + vector)`, `Reranking`, `Context rot`, `Sliding window`, `Context compaction`, `Structured outputs`, `Abstention`, `Hallucination`, `Golden dataset`, `Regression evals`.

---

## 2. Mengamankan AI Agent yang Bisa Membaca Email & Mengirim HTTP Request
- **Situasi:** Agent asisten kerja diberi akses membaca email masuk pengguna, membaca dokumen internal perusahaan, dan memanggil webhook eksternal.
- **Tanpa Istilah (Kabur):**
  *"Pastikan agent ini aman ya, jangan sampai ada orang luar ngirim email aneh terus data internal kita bocor."*
- **Dengan Istilah Presisi:**
  *"Arsitektur ini berpotensi kena **lethal trifecta** (akses data privat + memproses **untrusted content** dari email + kemampuan komunikasi keluar) yang membuka jalan **data exfiltration** lewat **indirect prompt injection**. Pasang **trust boundaries** tegas, terapkan **least privilege** pada **tool permissioning**, tambahkan **approval gate (human-in-the-loop)** sebelum panggilan eksternal, dan jalankan **red teaming** di **evals**."*
- **Istilah Kunci:** `Lethal trifecta`, `Untrusted content`, `Data exfiltration`, `Indirect prompt injection`, `Trust boundaries`, `Tool permissioning`, `Human-in-the-loop`, `Approval gate`, `Red teaming`.
