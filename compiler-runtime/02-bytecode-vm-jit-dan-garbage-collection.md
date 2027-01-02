---
type: Learning Lesson
title: "02 — Bytecode VM, JIT & Garbage Collection"
description: Memahami cara kerja Bytecode VM, Just-In-Time (JIT) compilation dan Inline Caching (V8/JVM), serta mekanisme Garbage Collection modern (Mark-Sweep, Generational Hypothesis, Tri-Color Concurrent Marking).
tags:
  - compiler-runtime
  - jit
  - garbage-collection
status: active
generated:
  by: process:expansion-v2
  at: 2027-01-02T10:20:00+07:00
---

# 02 — Bytecode VM, JIT & Garbage Collection

Mengapa JavaScript (V8) atau Java (JVM) bisa berjalan mendekati kecepatan C++ pada *hot loop*, namun tiba-tiba mengalami lonjakan latensi P99 (*latency spike*)? Jawabannya ada pada **Tiered JIT** dan **Garbage Collector**.

---

## 1. Bytecode VM vs Tiered JIT

- **Interpreter / Bytecode VM:** Mengompilasi AST menjadi *bytecode* ringkas (mis. V8 Ignition) dan mengeksekusinya dalam *dispatch loop*. *Startup* cepat, memori rendah, cocok untuk kode yang hanya jalan sekali.
- **JIT (Just-In-Time) Compiler:** Memantau fungsi yang sering dipanggil (*hot functions*). Jika dipanggil ribuan kali, *optimizing compiler* (V8 TurboFan/Maglev, JVM C2) mengompilasinya menjadi *native machine code* dengan asumsi tipe data yang diamati (*speculative optimization*).
  - **Inline Caching (IC) & Hidden Classes:** Jika sebuah fungsi selalu menerima objek dengan bentuk properti yang sama (`{ x, y }`), JIT menyimpan *offset* memori langsung (*monomorphic* = super cepat). Jika bentuk objek berubah-ubah (*megamorphic*), JIT terpaksa melakukan *deoptimization* dan kembali ke jalur lambat.

---

## 2. Garbage Collection (GC)

- **Reference Counting (Python, Swift):** Menghitung jumlah pointer ke tiap objek. Cepat dan deterministik, tetapi **gagal menangani siklus referensi** (`A -> B -> A`) tanpa *cycle detector* tambahan.
- **Tracing GC — Mark & Sweep:** Mulai dari *GC Roots* (stack lokal, variabel global), tandai semua objek yang terjangkau (*Mark*), lalu bersihkan sisanya (*Sweep*).
- **Generational Hypothesis:** *"Mayoritas objek mati muda"* (mis. objek JSON sementara di 1 HTTP request). Oleh karena itu GC modern membagi heap menjadi **Young Generation (Nursery)**—dikumpulkan sangat cepat dengan *Copying/Scavenge GC*—dan **Old Generation**—dikumpulkan lebih jarang.
- **Tri-Color Concurrent Marking (Go GC, JVM ZGC/G1):** Memakai warna Putih (belum dikunjungi), Abu-abu (dikunjungi, anak belum), dan Hitam (selesai) dengan *Write Barrier* agar GC berjalan **konkuren** bersama *thread* aplikasi sehingga *Stop-The-World (STW)* pause turun dari puluhan milidetik menjadi **sub-milidetik**.
