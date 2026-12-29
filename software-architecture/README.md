---
type: Learning Track
title: Software Architecture & Evolutionary Design
description: Mempelajari perancangan arsitektur perangkat lunak skala produksi—mulai dari Domain-Driven Design, Clean & Hexagonal Architecture, Modular Monolith vs Microservices, Event-Driven Architecture (CQRS/Saga), evolusi kontrak API, hingga ADR, RFC, dan pengelolaan utang teknis.
tags:
  - software-architecture
status: active
generated:
  by: process:swarm-expansion
  at: 2026-12-29T12:45:00+07:00
---

# Software Architecture & Evolutionary Design

**Software Architecture** adalah disiplin membuat keputusan struktural yang **mahal untuk diubah di kemudian hari**—bagaimana batas modul ditetapkan, bagaimana ketergantungan (*dependency*) diarahkan, bagaimana data dan event mengalir antar batas tim, serta bagaimana sistem tetap dapat berevolusi tanpa melumpuhkan kecepatan rilis.

> **Keterkaitan Track Lain:** Track ini menjembatani implementasi tingkat kelas di [Design Pattern](../design-pattern/README.md) dengan arsitektur infrastruktur terdistribusi di [System Design](../system-design/README.md).

## Tujuan Pembelajaran

Setelah menyelesaikan track ini, seorang *software engineer* mampu:
1. Memodelkan domain bisnis kompleks dengan **Bounded Context**, **Aggregate**, dan **Context Mapping** yang jelas.
2. Menerapkan **Dependency Rule** secara pragmatis (Layered vs Hexagonal vs Clean Architecture) tanpa jatuh ke jebakan *over-engineering*.
3. Memutuskan kapan bertahan di **Modular Monolith** dan kapan memecah ke **Microservices** menggunakan *Conway's Law* dan *Strangler Fig*.
4. Merancang alur asinkron yang tangguh dengan **Event-Driven Architecture**, **CQRS**, **Event Sourcing**, dan **Saga Pattern**.
5. Mengelola evolusi kontrak API (*REST*, *gRPC/Protobuf*, *GraphQL*) secara *zero-downtime* menggunakan *Expand-and-Contract*.
6. Membangun budaya arsitektur yang berkelanjutan melalui **ADR**, **RFC**, **Fitness Functions**, dan *incremental refactoring*.

## Peta Topik (Learning Path)

| Urutan | Topik | Fokus Utama | Studi Kasus / Aplikasi Nyata |
| :--- | :--- | :--- | :--- |
| 01 | [Domain-Driven Design & Bounded Context](01-domain-driven-design-bounded-context.md) | *Ubiquitous Language*, *Bounded Context*, *Context Mapping (ACL/Shared Kernel)*, *Entity, Value Object, Aggregate & Invariants* | Memisahkan model `Product` & `Order` antara tim Katalog, Gudang, dan Pembayaran |
| 02 | [Clean, Hexagonal & Layered Architecture](02-clean-hexagonal-dan-layered-architecture.md) | *Layered vs Ports & Adapters vs Clean Architecture*, *Dependency Rule*, kapan sepadan vs jebakan *over-engineering* | Memisahkan logika pembayaran inti dari *payment gateway* & ORM |
| 03 | [Modular Monolith vs Microservices](03-modular-monolith-vs-microservices.md) | *Conway's Law*, *Inverse Conway Maneuver*, batas *Modular Monolith*, *Distributed Monolith anti-pattern*, *Strangler Fig* | Migrasi bertahap modul *Checkout* dari sistem *legacy* tanpa *big-bang rewrite* |
| 04 | [Event-Driven Architecture, CQRS & Saga](04-event-driven-architecture-cqrs-dan-saga.md) | *Event Notification vs ECST*, *CQRS*, *Event Sourcing trade-offs*, *Saga Choreography vs Orchestration* & *compensating transactions* | Alur *Order -> Reserve Inventory -> Charge Payment* dengan *rollback* aman |
| 05 | [API Evolution, Versioning & Backward Compatibility](05-api-evolution-versioning-dan-backward-compatibility.md) | *Expand-and-Contract*, evolusi skema *REST vs gRPC/Protobuf vs GraphQL*, *Schema Registry*, *graceful deprecation* | Mengubah struktur *field* harga & mata uang tanpa mematahkan *mobile app* versi lama |
| 06 | [ADR, RFC, Technical Debt & Refactoring](06-adr-rfc-technical-debt-dan-refactoring.md) | *Architecture Decision Records*, budaya *RFC*, *Technical Debt Quadrant*, *Architectural Fitness Functions*, *safe incremental refactoring* | Mencegah erosi arsitektur lewat tes otomatis & *Branch by Abstraction* |

## Cara Belajar yang Disarankan

1. **Baca berurutan (01 → 06):** Setiap pelajaran membangun fondasi untuk topik berikutnya—batas domain di `01` menentukan struktur kode di `02`, batas deployment di `03`, komunikasi asinkron di `04`, kontrak antar batas di `05`, dan tata kelola jangka panjang di `06`.
2. **Evaluasi sistem nyata:** Terapkan *Decision Checklist* di akhir setiap materi pada codebase yang sedang Anda kerjakan untuk mengidentifikasi *anti-pattern* yang tersembunyi.
