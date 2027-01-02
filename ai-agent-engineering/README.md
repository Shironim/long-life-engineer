---
type: Learning Track
title: AI & Agent Engineering (Production LLM Systems)
description: Membedah arsitektur sistem AI dan AI Agent skala produksi—mulai dari internal LLM, context engineering, hybrid RAG, tool use & MCP, evaluasi otomatis, guardrails keamanan, hingga optimasi latensi, biaya, dan observability.
tags:
  - ai-agent-engineering
status: active
generated:
  by: process:swarm-expansion
  at: 2026-12-29T12:45:00+07:00
---

# AI & Agent Engineering (Production LLM Systems)

AI & Agent Engineering membedah **cara membangun, mengevaluasi, mengamankan, dan mengoperasikan sistem berbasis LLM dan AI Agent di lingkungan produksi**—bukan sekadar demo *prompting* di notebook, melainkan rekayasa sistem *non-deterministic* dengan SLA latensi, anggaran token, keandalan eksekusi *tool*, dan mitigasi risiko keamanan nyata.

> **Prasyarat Arsitektur:** Untuk fondasi *distributed systems*, *caching*, *rate limiting*, *observability*, dan *vector database (HNSW)*, lihat [System Design](../system-design/README.md) serta [Specialized Database Engines](../database-engineering/06-specialized-engines.md).

## Peta Jalur Belajar (*Learning Path*)

| Urutan | Topik | Fokus Utama | Masalah Produksi yang Dipecahkan |
| :--- | :--- | :--- | :--- |
| 01 | [LLM Internals: Tokenization, Attention & Context](01-llm-internals-tokenization-context.md) | *BPE tokenization*, *self-attention*, *KV-cache*, *sampling*, *structured outputs* | Menghitung biaya/latensi secara akurat, mencegah *JSON parsing failure*, dan memahami batas memori *context window* |
| 02 | [Prompt Engineering & Context Architecture](02-prompt-engineering-dan-context-architecture.md) | *System prompt layering*, *context engineering*, *few-shot*, *CoT/ReAct*, *context rot* | Mencegah penurunan akurasi di percakapan panjang dan merancang *context budget* yang deterministik |
| 03 | [RAG Architecture: Chunking & Hybrid Search](03-rag-architecture-chunking-hybrid-search.md) | *Embeddings*, *chunking*, *BM25 + vector hybrid*, *RRF*, *cross-encoder reranking*, *metadata filtering* | Mengatasi *retrieval miss* pada kode error/SKU eksak dan meningkatkan presisi jawaban berbasis dokumen internal |
| 04 | [AI Agents: Tool Use, MCP & Memory](04-ai-agents-tool-use-dan-memory.md) | *Agent loop*, *function calling*, *MCP protocol*, *working/episodic/semantic memory*, *multi-agent patterns* | Mencegah *infinite tool loop*, mengelola state lintas sesi, dan merancang *handoff* antar-agen yang aman |
| 05 | [LLM Evaluation: Benchmarks, LLM-as-a-Judge & RAGAS](05-llm-evaluation-benchmarks-dan-ragas.md) | *Golden datasets*, *LLM-as-a-judge pitfalls*, *faithfulness*, *context recall/precision*, *CI eval gates* | Mencegah *prompt regression* diam-diam sebelum rilis ke produksi melalui *automated evaluation pipeline* |
| 06 | [Guardrails, Safety & Hallucination Mitigation](06-guardrails-safety-dan-hallucination-mitigation.md) | *Direct & indirect prompt injection*, *PII redaction*, *schema validation*, *grounding*, *least-privilege tools* | Melindungi data sensitif, memblokir eksekusi *tool* berbahaya, dan memverifikasi sitasi faktual |
| 07 | [Production AI: Latency, Cost & Observability](07-production-ai-latency-cost-observability.md) | *TTFT vs TPOT*, *streaming UX*, *semantic & prompt caching*, *model routing*, *OpenTelemetry LLM tracing* | Memangkas biaya token 50–80%, menjaga latensi persepsi tetap cepat, dan melacak *trace* eksekusi agen |
| 08 | [Evaluation-Driven Agent Skills & Judgment Architecture](08-evaluation-driven-agent-skills-dan-judgment-architecture.md) | *Judgment-level skills*, `/design-principles`, `/project-goals`, `/empirical-research`, *EDD maturity curve* | Menghilangkan *rework* agen, mengganti klaim subjektif "done" dengan bukti empiris, dan memisahkan arsitektur deterministik vs *agent loop* |
| 09 | [Fine-Tuning (SFT, LoRA & DPO) vs Prompting & RAG](09-fine-tuning-lora-vs-prompting-dan-rag.md) | *Decision matrix*, *LoRA/QLoRA*, *Multi-LoRA serving*, *DPO alignment* | Memilih antara *prompting*, RAG, atau *fine-tuning* serta memangkas biaya *few-shot* berulang |
| 10 | [Sandboxed Code Execution & Multimodal Agents](10-sandboxed-code-execution-dan-multimodal-agents.md) | *WASM*, *gVisor*, *Firecracker MicroVM*, *Vision/OCR routing*, *Realtime Voice* | Mengeksekusi kode dari LLM dengan aman dan menjaga latensi *pipeline* multimodal tetap rendah |

## Prinsip Utama Track Ini

1. **Perlakukan LLM sebagai komponen sistem probabilistik:** Bungkus setiap panggilan model dengan kontrak skema (*structured output*), *timeout*, *retry with fallback*, dan *observability trace*.
2. **Context adalah RAM baru:** Kualitas jawaban lebih sering dibatasi oleh apa yang masuk ke *context window* (*context engineering*) daripada seberapa besar ukuran modelnya.
3. **Evaluasi sebelum optimasi:** Tanpa *offline golden dataset* dan *CI eval gate*, setiap perubahan *prompt*, *chunk size*, atau versi model hanyalah tebak-tebakan (*vibe-based engineering*).
4. **Pertahanan berlapis (*defense in depth*):** Jangan pernah mengandalkan instruksi *system prompt* semata untuk keamanan; tegakkan *least-privilege* dan validasi deterministik di lapisan kode.
