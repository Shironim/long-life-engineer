---
type: Learning Lesson
title: "09 — Studi Kasus: E-Commerce Flash Sale (High-Contention Inventory)"
description: Bedah arsitektur sistem flash sale e-commerce (Shopee/Tokopedia scale) menghadapi jutaan request serentak pada satu SKU—virtual queue, Redis atomic Lua decrement, anti-overselling, dan async order settlement.
tags:
  - study-case
  - system-design
  - concurrency
status: active
generated:
  by: process:expansion-v2
  at: 2027-01-02T10:10:00+07:00
---

# 09 — Studi Kasus: E-Commerce Flash Sale (High-Contention Inventory)

Flash sale (mis. 1.000 unit HP dijual serentak tepat pukul 12:00 ke 500.000 pengguna bersamaan) adalah skenario **extreme hot-key contention**. Jika langsung diarahkan ke database relasional dengan `UPDATE products SET stock = stock - 1 WHERE id = 123 AND stock > 0`, seluruh *row lock* akan macet dan database langsung tumbang.

---

## 1. Tantangan & Target Skala

- **Traffic Spike:** 500.000+ RPS pada 1–10 SKU yang sama dalam 3 detik pertama.
- **Invarian Keras:** **Zero Overselling** (stok terjual tidak boleh melebihi 1.000) dan **Zero Double-Deduction** saat pengguna menekan tombol *checkout* berkali-kali.
- **Beban Terbesar:** Mayoritas trafik adalah *bot/crawler* atau pengguna yang kehabisan stok (99.8% gagal beli), jadi kegagalan harus ditolak secepat mungkin di *edge*.

---

## 2. Arsitektur Solusi Berlapis

```mermaid
flowchart LR
    User["500K Users"] --> Edge["CDN + Edge Rate Limit / Bot Shield"]
    Edge --> VQ["Virtual Waiting Room / Token Gate"]
    VQ --> API["Checkout API (Idempotency Key)"]
    API --> Redis["Redis Atomic Lua<br/>DECR + Dedup Set"]
    Redis -- "Stok Habis (99.8%)" --> Fail["Fast Fail 410 Gone"]
    Redis -- "Dapat Slot (0.2%)" --> Kafka["Kafka / SQS Order Queue"]
    Kafka --> Worker["Order & Payment Worker (PostgreSQL ACID)"]
```

1. **Edge & Virtual Waiting Room:** Menyaring *bot* dan menahan lonjakan trafik di *edge* menggunakan *admission token* berumur pendek agar hanya sejumlah terukur yang masuk ke *checkout service*.
2. **Pre-warmed Inventory di Redis (Atomic Lua Script):**
   - Sebelum 12:00, stok 1.000 dipindahkan (*reserved*) ke Redis (`flash:stock:sku_123 = 1000`).
   - Eksekusi `Lua Script` atomik mengecek: apakah `user_id` sudah pernah klaim (`SISMEMBER`), jika belum dan `stock > 0`, lakukan `DECR` dan `SADD` dalam **satu operasi atomik single-threaded** tanpa *race condition*.
3. **Async Settlement + TTL Reservation:**
   - Pengguna yang lolos mendapat *reservation ticket* (berlaku 5–10 menit) yang dikirim ke Kafka untuk dibuatkan *order* dan *payment invoice* di PostgreSQL secara teratur (*backpressure*).
   - Jika pembayaran kedaluwarsa, *delayed job* mengembalikan stok ke Redis (`INCR`) agar dapat dibeli pengguna lain.

---

## 3. Trade-Off & Mode Kegagalan

- **Redis Crash di Tengah Flash Sale:** Mitigasi dengan *Write-Ahead Log* ke Kafka sebelum konfirmasi ke user, atau *sharding* stok ke 10 sub-key (`sku_123:shard_0..9` masing-masing 100 stok) agar tidak terpusat di 1 *single-thread shard*.
- **Ghost Stock (User Tidak Bayar):** Tanpa *reservation TTL* dan *reconciliation job*, stok tertahan di keranjang pengguna yang batal bayar.
