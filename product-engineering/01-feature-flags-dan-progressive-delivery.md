---
type: Learning Lesson
title: "01 — Feature Flags & Progressive Delivery"
description: Memisahkan deployment kode dari release fitur menggunakan Feature Flags—deterministic user bucketing, kill switches, serta disiplin membersihkan stale flags agar tidak menjadi technical debt.
tags:
  - product-engineering
  - feature-flags
status: active
generated:
  by: process:expansion-v2
  at: 2027-01-02T10:20:00+07:00
---

# 01 — Feature Flags & Progressive Delivery

**Deploy != Release.** Dengan *Feature Flags*, Anda dapat menggabungkan kode ke `main` dan men-deploy ke produksi berkali-kali sehari tanpa langsung memaparkannya ke 100% pengguna.

---

## 1. Jenis Feature Flags & Umurnya

1. **Release Flags (Sementara — hapus dalam 1–2 minggu):** Membungkus fitur setengah jadi agar *trunk-based development* tetap lancar.
2. **Experiment / A/B Flags (Sementara):** Membagi trafik ke varian A dan B secara konsisten.
3. **Ops / Kill Switch (Permanen):** Mematikan fitur berat (mis. rekomendasi AI atau sinkronisasi eksternal) dalam 1 detik saat beban puncak atau insiden tanpa *redeploy*.
4. **Permission / Entitlement Flags (Permanen):** Mengatur akses paket berbayar (*Free vs Pro*).

---

## 2. Deterministic Bucketing (Sticky Assignment)

Jangan pakai `Math.random() < 0.1`! Jika pakai acak murni, pengguna yang me-refresh halaman akan melompat-lompat antara versi lama dan baru. Gunakan **hash deterministik** dari `flagKey + userId`:

```ts
import { createHash } from "node:crypto";

function isFeatureEnabled(flagKey: string, userId: string, rolloutPercent: number): boolean {
  if (rolloutPercent <= 0) return false;
  if (rolloutPercent >= 100) return true;
  const hash = createHash("sha256").update(`${flagKey}:${userId}`).digest();
  // Ambil 32-bit unsigned integer lalu modulo 10000 (presisi 0.01%)
  const bucket = hash.readUInt32BE(0) % 10_000;
  return bucket < rolloutPercent * 100;
}
```

> **Flag Hygiene:** *Stale flags* (flag lama yang sudah 100% *rolled out* tapi tidak pernah dihapus dari kode) adalah sumber *technical debt* berbahaya. Tetapkan tanggal kedaluwarsa di tiap flag dan buat *CI check* atau tiket otomatis untuk membersihkannya.
