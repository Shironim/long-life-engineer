---
type: Learning Lesson
title: "02 — Offline-First Sync, SQLite & Push Notifications"
description: Merancang aplikasi mobile yang tetap responsif saat offline menggunakan SQLite lokal, local mutation outbox, strategi resolusi konflik, dan arsitektur push notification (APNs/FCM) yang andal.
tags:
  - mobile-engineering
  - offline-first
  - sqlite
status: active
generated:
  by: process:expansion-v2
  at: 2027-01-02T10:25:00+07:00
---

# 02 — Offline-First Sync, SQLite & Push Notifications

Pengguna membuka aplikasi di lift, kereta bawah tanah, atau area sinyal lemah. Aplikasi yang memblokir layar dengan *spinner* menunggu API selesai terasa lambat dan rapuh.

- **Local Source of Truth (SQLite / Realm):** UI membaca langsung dari database lokal (*instant render*), sementara *sync engine* di latar belakang menyinkronkan perubahan dengan server.
- **Mutation Outbox Queue:** Setiap aksi tulis pengguna (mis. buat catatan atau kirim pesan) ditulis ke tabel `outbox` lokal dengan `client_mutation_id` (UUID) untuk *idempotency*, lalu diunggah berurutan ketika jaringan tersedia.
- **Conflict Resolution:** Pilih strategi sesuai domain—*Last-Write-Wins (LWW)* dengan *server timestamp* untuk profil/preferensi, *server-authoritative* untuk saldo/stok, atau *CRDT/merge* untuk catatan kolaboratif.
- **Push Notifications (APNs / FCM):** Perlakukan push sebagai **"sinyal bangun"**, bukan *channel* pengiriman data utama yang dijamin 100% sampai. Kirim payload ringkas (`data-only` atau `notification` + `entity_id`), lalu biarkan aplikasi mengambil data lengkap saat dibuka atau di *background fetch*.
