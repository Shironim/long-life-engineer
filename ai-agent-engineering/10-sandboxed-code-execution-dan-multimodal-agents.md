---
type: Learning Lesson
title: "10 — Sandboxed Code Execution & Multimodal Agents"
description: Memahami arsitektur keamanan eksekusi kode yang dihasilkan AI Agent (gVisor, Firecracker, WASM) serta pola desain pipeline agen multimodal (Vision, Document OCR, dan Voice/Realtime).
tags:
  - ai-agent-engineering
  - sandbox
  - multimodal
status: active
generated:
  by: process:expansion-v2
  at: 2027-01-02T10:15:00+07:00
---

# 10 — Sandboxed Code Execution & Multimodal Agents

Agen modern tidak hanya memanggil API JSON—agen menulis dan mengeksekusi kode Python/SQL untuk analisis data (*Code Interpreter*) serta memproses gambar, PDF kompleks, hingga audio *real-time*.

---

## 1. Sandboxed Code Execution (Menjalankan Kode LLM dengan Aman)

Kode yang dihasilkan LLM harus **selalu diperlakukan sebagai kode tidak tepercaya (*untrusted code*)** karena bisa berisi *infinite loop*, *fork bomb*, atau kode berbahaya akibat *indirect prompt injection* dari dokumen yang dibaca agen.

- **Jangan pernah memakai `eval()` atau `exec()` di proses utama server!**
- **Lapisan Isolasi Produksi:**
  1. **WebAssembly (WASM / Pyodide):** Sangat cepat (*cold start* <10 ms), cocok untuk komputasi murni tanpa akses jaringan/OS penuh.
  2. **gVisor (User-space Kernel):** Mencegat *syscall* container sehingga jauh lebih aman dibanding Docker standar.
  3. **Firecracker MicroVM (E2B / Modal style):** Isolasi hardware virtualization penuh dengan *snapshot restore* <150 ms; standar emas untuk agen *coding* yang butuh akses shell/filesystem nyata.
- **Batasan Wajib:** Tetapkan `timeout` eksekusi (mis. 15–30 detik), batas CPU/RAM (`cgroups`), *egress network allowlist* (blokir akses ke metadata IP cloud `169.254.169.254`!), dan sistem file *ephemeral*.

---

## 2. Pola Desain Multimodal Agents

- **Vision & Document Parsing:** Untuk PDF dengan tabel padat, grafik, atau tulisan tangan, *VLM (Vision-Language Model)* sering lebih akurat daripada OCR klasik, namun biaya *image tokens* tinggi. Gunakan *routing*: ekstrak teks cepat dulu, lalu kirim hanya halaman bergambar/tabel kompleks ke VLM.
- **Voice / Realtime Agents:** Membutuhkan anggaran latensi ketat (`< 500–800 ms` *end-to-end*). Gunakan *streaming ASR* → *streaming LLM* → *streaming TTS* secara paralel (*sentence-level pipelining*) serta *Voice Activity Detection (VAD)* untuk mendukung interupsi pengguna (*barge-in*).
