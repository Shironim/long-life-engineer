---
type: Learning Lesson
title: "03 — Type Systems, Type Inference & Generics"
description: Memahami perbedaan Structural vs Nominal typing, bagaimana compiler melakukan Type Inference, serta trade-off implementasi Generics (Monomorphization di Rust/C++ vs Type Erasure di Java/TS).
tags:
  - compiler-runtime
  - type-system
  - generics
status: active
generated:
  by: process:expansion-v2
  at: 2027-01-02T10:20:00+07:00
---

# 03 — Type Systems, Type Inference & Generics

Sistem tipe (*type system*) bukan sekadar fitur kenyamanan editor—ia menentukan seberapa banyak *bug* yang bisa ditangkap sebelum kode dijalankan dan bagaimana kode tersebut dikompilasi ke memori.

---

## 1. Structural vs Nominal Typing

- **Nominal Typing (Java, Go struct, Rust):** Dua tipe dianggap sama **hanya jika dideklarasikan dengan nama/identitas yang sama**. Aman mencegah tertukarnya `UserId` dan `OrderId` yang sama-sama `string`.
- **Structural Typing (TypeScript, Go interface):** Dua tipe dianggap kompatibel **jika bentuk/properti mereka cocok** (*duck typing* statis). Sangat fleksibel untuk *refactoring* dan komposisi API, namun butuh *Branded Types* (`type UserId = string & { __brand: "UserId" }`) jika ingin membedakan tipe primitif yang bentuknya sama.

---

## 2. Implementasi Generics: Monomorphization vs Type Erasure

| Strategi | Bahasa | Cara Kerja | Trade-Off |
| :--- | :--- | :--- | :--- |
| **Monomorphization** | Rust, C++ | Compiler membuat salinan kode mesin terpisah untuk setiap tipe konkret (`Vec<i32>`, `Vec<String>`) | **Runtime tercepat** (tanpa boxing/pointer indirection), tapi ukuran binary membengkak (*code bloat*) & waktu compile lebih lama |
| **Type Erasure** | Java, TypeScript | Informasi tipe generik dihapus saat compile/runtime; semua nilai diperlakukan seragam (`Object` / JS value) | Binary kecil & compile cepat, tapi di Java butuh *boxing* untuk tipe primitif |
| **GC Shape / Stenciling** | Go 1.18+ | Hibrida: berbagi kode untuk tipe dengan *GC shape* / ukuran pointer sama, pakai *dictionary* untuk dispatch | Menyeimbangkan ukuran binary dan performa runtime |
