---
type: Section Index
title: OS, Concurrency & Testing
description: "Pilar ini melengkapi fondasi Software Engineering di level eksekusi kode dan runtime: bagaimana sistem operasi mengelola memori dan I/O, bagaimana menulis kode concurrent yang aman dari race condition dan deadlock, serta"
tags:
  - systems-concurrency-testing
status: active
generated:
  by: process:okf-bootstrap
  at: 2026-12-23T23:53:00+07:00
---

# OS, Concurrency & Testing

Pilar ini melengkapi fondasi **Software Engineering** di level eksekusi kode dan runtime: bagaimana sistem operasi mengelola memori dan I/O, bagaimana menulis kode *concurrent* yang aman dari *race condition* dan *deadlock*, serta bagaimana memverifikasi kebenaran kode secara deterministik.

## Peta Topik

| Urutan | Topik | Fokus Utama | Studi Kasus Nyata |
| :--- | :--- | :--- | :--- |
| 01 | [OS, Virtual Memory & CPU Cache](01-operating-systems-memory-io.md) | *Process vs Thread*, *User/Kernel Space*, *Page Fault*, *Cache Locality* | Mengapa array berurutan 10x lebih cepat daripada *pointer chasing* |
| 02 | [Non-Blocking I/O & Event Loop](02-non-blocking-io-event-loop.md) | *Blocking vs epoll/kqueue*, *C10K*, *Event Loop* vs *Netpoller* | Menangani 50.000 koneksi WebSocket dengan RAM minimal |
| 03 | [Concurrency, Mutex & Deadlock](03-concurrency-mutex-semaphore.md) | *Race Condition*, *Mutex*, *RWMutex*, *Semaphore*, *Deadlock* | Mencegah *race* pada saldo/stok in-memory & *lock ordering* |
| 04 | [Worker Pool & Bounded Backpressure](04-goroutine-worker-pool-backpressure.md) | *Thread vs Goroutine*, *Bounded Queue*, *Cancellation*, *Graceful Shutdown* | Mencegah server OOM saat ribuan job masuk bersamaan |
| 05 | [Testing Strategy & Test Doubles](05-testing-strategy-test-doubles.md) | *Unit/Integration/Contract/E2E*, *Stub vs Mock vs Fake* | Merancang *payment service* yang mudah diuji tanpa *over-mocking* |
| 06 | [Deterministic Testing & Flaky Mitigation](06-deterministic-testing-flaky-mitigation.md) | *Fake Clock*, *Race Detector*, *Table-Driven* & *Property Testing* | Menghilangkan *flaky test* yang memakai `sleep()` di CI/CD |
| 07 | [Distributed Tracing, Profiling & eBPF](07-distributed-tracing-profiling-dan-ebpf.md) | *OTel Context Propagation*, *Flame Graphs*, `perf`, *eBPF*, *Tail-Based Sampling* | Melacak lonjakan latensi P99 lintas microservice hingga syscall kernel |
| 08 | [Chaos Engineering, Property-Based & Fuzz Testing](08-chaos-engineering-property-based-dan-fuzz-testing.md) | *Steady-State & Blast Radius*, *Shrinking*, *Coverage-Guided Fuzzing*, *Fault Injection* | Membongkar *edge case* parser & menguji ketahanan failover sebelum insiden nyata |
