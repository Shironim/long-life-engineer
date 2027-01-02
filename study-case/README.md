---
type: Case Study
title: Study Case (Bedah Arsitektur Skala Industri)
description: Di dunia nyata, masalah teknik jarang hanya memakai satu struktur data atau satu pattern saja. Bagian ini membedah sistem skala besar yang sudah teruji di industri untuk melihat bagaimana 5 pilar fundamental (Data Struct
tags:
  - study-case
status: active
generated:
  by: process:okf-bootstrap
  at: 2026-12-23T23:53:00+07:00
---

# Study Case (Bedah Arsitektur Skala Industri)

Di dunia nyata, masalah teknik jarang hanya memakai satu struktur data atau satu pattern saja. Bagian ini membedah sistem skala besar yang sudah teruji di industri untuk melihat **bagaimana 5 pilar fundamental** ([Data Structure](../data-structure/README.md), [Algorithm](../algorithm/README.md), [Math](../math/README.md), [Design Pattern](../design-pattern/README.md), dan [System Design](../system-design/README.md)) **bekerja bersama** memecahkan persoalan skala ekstrem.

## Daftar Studi Kasus

| Urutan | Sistem | Fokus Persoalan Skala Besar | Pilar Kunci yang Disorot |
| :--- | :--- | :--- | :--- |
| 01 | [WhatsApp](01-whatsapp-realtime-messaging.md) | Jutaan koneksi real-time, pesan offline, E2EE, presence | WebSocket, Queue ACK, Consistent Hashing, Curve25519, State Machine |
| 02 | [Discord](02-discord-massive-chat-guilds.md) | Triliunan pesan permanen, guild 100k+ user, RBAC cepat | Snowflake ID (Bitwise), ScyllaDB Time Bucket, Bitmask RBAC, Pub/Sub |
| 03 | [Gmail](03-gmail-search-inbox-sync.md) | Pencarian instan di jutaan email, threading, Undo Send, spam | Inverted Index, Two Pointers, Bayes Log-Prob, Delayed Queue, Pipeline |
| 04 | [Uber / Gojek](04-uber-gojek-geospatial-dispatch.md) | 250k GPS ping/detik, driver terdekat, anti double-book | H3 Hex Grid, Haversine, A\*, Atomic Lock, State Machine, Surge Clamp |
| 05 | [Stripe / Payment Ledger](05-stripe-payment-gateway-ledger.md) | Anti double-charge, pembukuan akurat, webhook reliabel | Integer Minor Units, Double-Entry ACID, Outbox, Idempotency, Adapter |
| 06 | [Netflix](06-netflix-video-streaming-cdn-dan-chaos.md) | Streaming 4K tanpa *rebuffer*, ratusan Tbps CDN, *regional failover* | ABR (HLS/DASH, BOLA), Open Connect CDN, Transcoding DAG, VMAF, Chaos Kong |
| 07 | [TikTok](07-tiktok-recommendation-feed-ranking.md) | Seleksi 100M+ video dalam `< 150 ms`, adaptasi *real-time*, *cold start* | Multi-Stage Funnel, HNSW ANN, Online Feature Store, Bandit, Latency Budget |
| 08 | [Figma](08-figma-realtime-multiplayer-crdt.md) | Multiplayer kanvas tanpa konflik, *undo* kolaboratif, 100k+ objek 60 FPS | Property-Level LWW, Fractional Indexing, Authoritative WS, WebGL/Wasm, BVH |
| 09 | [E-Commerce Flash Sale](09-ecommerce-flash-sale-high-contention.md) | 500K RPS pada 1 SKU, anti-overselling, *ghost stock* | Virtual Queue, Redis Atomic Lua, Sharded Counters, Async Settlement |
| 10 | [GitHub / GitLab](10-github-git-storage-dan-ci-runner-isolation.md) | Deduplikasi ribuan *fork*, eksekusi CI kode tidak tepercaya | Git Object Pool, Packfiles, Firecracker MicroVM, Ephemeral OIDC |
| 11 | [LLM Inference Platform](11-llm-inference-platform-streaming-scale.md) | *Streaming* jutaan pengguna, *TTFT* < 400 ms, efisiensi GPU | KV-Cache-Aware Router, Disaggregated Prefill-Decode, TPM Rate Limit |
