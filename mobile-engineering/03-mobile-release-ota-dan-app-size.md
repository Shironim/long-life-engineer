---
type: Learning Lesson
title: "03 — Store Release, Versioning, Deep Linking & OTA"
description: Mengelola siklus rilis App Store/Play Store yang lambat dengan API backward compatibility, staged rollout, Universal Links/App Links, OTA updates, serta optimasi ukuran aplikasi.
tags:
  - mobile-engineering
  - release
  - deep-linking
status: active
generated:
  by: process:expansion-v2
  at: 2027-01-02T10:25:00+07:00
---

# 03 — Store Release, Versioning, Deep Linking & OTA

Berbeda dengan web, Anda **tidak bisa memaksa semua pengguna mobile memperbarui aplikasi seketika**. Versi aplikasi dari 6–12 bulan lalu mungkin masih aktif digunakan di produksi.

- **API Backward Compatibility:** Jangan pernah menghapus *field* atau mengubah tipe respons backend secara mendadak. Gunakan *additive changes* dan pantau metrik versi klien (`App-Version` header) sebelum melakukan *deprecation* atau *force-upgrade* untuk versi dengan bug keamanan kritis.
- **Staged Rollout & Crash-Free Users:** Rilis bertahap (1% → 5% → 25% → 100%) dan hentikan otomatis (*halt rollout*) jika *Crash-Free Sessions* turun di bawah ambang batas (mis. `99.5%`).
- **Deep Linking (Universal Links / App Links):** Verifikasi kepemilikan domain (`apple-app-site-association` & `assetlinks.json`) agar tautan HTTPS langsung membuka layar spesifik di aplikasi dan fallback mulus ke web jika aplikasi belum terpasang.
- **OTA Updates (CodePush / EAS Update):** Untuk aplikasi React Native/Expo, *patch* JS bundle bisa dikirim *over-the-air* untuk memperbaiki bug UI cepat—namun perubahan *native code* (SDK/permission baru) tetap wajib melewati *store review*.
