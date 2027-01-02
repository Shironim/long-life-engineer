---
type: Section Index
title: Design Pattern (Pola Desain Perangkat Lunak)
description: Design Pattern adalah solusi arsitektural tingkat kode yang sudah teruji untuk masalah desain yang sering berulang—seperti bagaimana mengganti algoritma bisnis tanpa merusak pemanggil, membungkus API pihak ketiga yang be
tags:
  - design-pattern
status: active
generated:
  by: process:okf-bootstrap
  at: 2026-12-23T23:53:00+07:00
---

# Design Pattern (Pola Desain Perangkat Lunak)

Design Pattern adalah **solusi arsitektural tingkat kode** yang sudah teruji untuk masalah desain yang sering berulang—seperti bagaimana mengganti algoritma bisnis tanpa merusak pemanggil, membungkus API pihak ketiga yang berantakan, atau mengelola transisi status agar tidak menjadi `if/else` raksasa.

> **Aturan emas:** Jangan pernah memaksakan pattern sebelum masalahnya muncul. Mulai dari fungsi atau struktur sederhana, lalu terapkan pattern ketika kode mulai sulit diuji, sering berubah di satu titik, atau bocor antar-lapisan.

## Peta Topik

| Urutan | Topik | Kategori | Masalah yang Diselesaikan |
| :--- | :--- | :--- | :--- |
| 00 | [Prinsip OOP & SOLID](00-oop-solid-principles.md) | Fondasi | *Composition over inheritance*, batasan tanggung jawab |
| 01 | [Factory](01-factory.md) | Creational | Memilih & membuat objek/implementasi berdasarkan tipe/config |
| 02 | [Builder](02-builder.md) | Creational | Menyusun objek/query kompleks bertahap tanpa parameter bertumpuk |
| 03 | [Singleton vs Dependency Injection](03-singleton-dependency-injection.md) | Creational / Lifecycle | Berbagi resource (*DB pool*) tanpa merusak *testability* |
| 04 | [Adapter & Facade](04-adapter-facade.md) | Structural | Melindungi domain dari API luar & menyederhanakan subsistem rumit |
| 05 | [Decorator](05-decorator.md) | Structural | Menambah perilaku (*retry, logging, cache*) secara berlapis |
| 06 | [Strategy](06-strategy.md) | Behavioral | Menukar aturan bisnis/algoritma secara dinamis tanpa `if/switch` panjang |
| 07 | [Observer / Event-Driven](07-observer-pubsub.md) | Behavioral | Memisahkan pemicu kejadian dari banyak reaksi (*decoupling*) |
| 08 | [State Pattern & State Machine](08-state.md) | Behavioral | Mengatur transisi status yang sah (*Order, Payment, Job*) |
| 10 | [Resilience Patterns: Circuit Breaker, Retry & Bulkhead](10-resilience-patterns-circuit-breaker-retry-bulkhead.md) | Reliability / Behavioral | Mencegah *cascading failure* saat dependensi eksternal lambat/gagal |
| 11 | [Chain of Responsibility, Middleware & Specification](11-chain-of-responsibility-middleware-dan-specification.md) | Behavioral | Menyusun pipeline HTTP/RPC & aturan bisnis *composable* |
| 12 | [Repository, Unit of Work & Anti-Patterns](12-repository-unit-of-work-dan-anti-patterns.md) | Persistence / Hygiene | Menjaga batas domain vs DB & menghindari *over-abstraction* |
