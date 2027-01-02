---
type: Learning Lesson
title: "01 — Mobile Rendering, Lifecycle & Performa 60/120 FPS"
description: Memahami anggaran waktu frame 16.6ms (60fps) dan 8.3ms (120fps), mengapa blocking I/O di UI thread menyebabkan ANR/jank, serta manajemen lifecycle dan memori di iOS/Android.
tags:
  - mobile-engineering
  - performance
status: active
generated:
  by: process:expansion-v2
  at: 2027-01-02T10:25:00+07:00
---

# 01 — Mobile Rendering, Lifecycle & Performa 60/120 FPS

Pada layar 60 Hz, aplikasi hanya punya **16,6 ms** untuk menghitung layout, menggambar, dan mengirim *frame* ke GPU (dan hanya **8,3 ms** pada layar ProMotion/120 Hz!).

- **Main / UI Thread Hygiene:** Jangan pernah melakukan *JSON parsing* besar, dekode gambar, atau query SQLite sinkron di *UI thread*. Pindahkan ke *background worker/dispatcher* dan hanya kirim hasil siap tampil ke UI.
- **Virtualized Lists (`RecyclerView` / `FlatList` / `LazyColumn`):** Jangan merender 1.000 item sekaligus; daur ulang *view holder* hanya untuk item yang terlihat di *viewport*.
- **Lifecycle & Background Kill:** OS mobile (terutama iOS & Android modern) dapat membunuh proses aplikasi di *background* kapan saja untuk menghemat RAM/baterai. Simpan *navigation/form state* ke penyimpanan persisten sebelum berpindah ke *background*, bukan hanya di memori.
