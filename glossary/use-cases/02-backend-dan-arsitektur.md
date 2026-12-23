---
type: Playbook
title: "02. Use Case: Backend & Arsitektur"
description: Skenario penggunaan istilah arsitektur kode, backend, dan sistem terdistribusi saat code review, diskusi RFC, atau merancang fitur produksi.
tags:
  - glossary
status: active
generated:
  by: process:okf-bootstrap
  at: 2026-12-23T23:53:00+07:00
---

# 02. Use Case: Backend & Arsitektur

Skenario penggunaan istilah arsitektur kode, backend, dan sistem terdistribusi saat *code review*, diskusi RFC, atau merancang fitur produksi.

---

## 1. Desain Endpoint Pembayaran & Webhook yang Aman
- **Situasi:** Mencegah saldo terpotong dua kali saat user klik ganda atau event pembayaran hilang saat message broker mati sesaat.
- **Tanpa Istilah (Kabur):**
  *"Jangan sampai kalau user klik dua kali atau server notifnya mati sebentar, event pembayaran kita hilang atau saldonya kepotong dua kali."*
- **Dengan Istilah Presisi:**
  *"Endpoint ini harus **idempotent** pakai `Idempotency-Key`. Untuk publish event ke queue setelah update status order, pakai **Outbox Pattern** di transaksi DB yang sama supaya aman dari kegagalan broker. Konsumennya pakai **at-least-once delivery** + **Dead Letter Queue** bila gagal setelah 3x **exponential backoff with jitter**."*
- **Istilah Kunci:** `Idempotency`, `Outbox Pattern`, `At-least-once delivery`, `Dead Letter Queue (DLQ)`, `Exponential backoff with jitter`.

---

## 2. Merapikan Controller Raksasa yang Sulit Diuji
- **Situasi:** Satu file handler HTTP berisi validasi input, aturan diskon kompleks, query SQL langsung, dan panggilan API vendor logistik.
- **Tanpa Istilah (Kabur):**
  *"Tolong rapikan file controller ini soalnya kepanjangan dan susah bikin unit test-nya."*
- **Dengan Istilah Presisi:**
  *"File ini melanggar **separation of concerns** dan **low cohesion**. Pisahkan mengikuti **Clean / Hexagonal Architecture**: handler HTTP hanya di lapisan luar, aturan diskon masuk ke **use case / domain**, akses DB lewat **port** `OrderRepository`, dan bungkus API vendor logistik yang field-nya berantakan dengan **Anti-Corruption Layer (ACL)** supaya domain tetap bersih dan bisa diuji dengan **fake repository**."*
- **Istilah Kunci:** `Separation of Concerns`, `Low cohesion`, `Clean / Hexagonal Architecture`, `Ports & Adapters`, `Anti-Corruption Layer (ACL)`, `Fake`.

---

## 3. Mengatasi Halaman Daftar Produk Lambat Saat Flash Sale
- **Situasi:** Database kewalahan ketika ribuan pengguna membuka halaman produk populer secara bersamaan.
- **Tanpa Istilah (Kabur):**
  *"Pas ramai, database kita sering spike CPU-nya waktu ambil daftar produk dan detail penjualnya."*
- **Dengan Istilah Presisi:**
  *"Pertama, cek apakah ada **N+1 query** saat mengambil nama toko dan selesaikan dengan **batching / eager loading**. Kedua, tambahkan **cache-aside** di Redis dengan proteksi **singleflight** agar tidak kena **cache stampede** saat **TTL** habis. Ketiga, ganti **offset pagination** ke **cursor pagination** dan pasang **bulkhead** supaya layanan rekomendasi yang lambat tidak menghabiskan **connection pool** utama."*
- **Istilah Kunci:** `N+1 query`, `Batching`, `Cache-aside`, `Cache stampede`, `TTL`, `Cursor pagination`, `Bulkhead`, `Connection pooling`.
