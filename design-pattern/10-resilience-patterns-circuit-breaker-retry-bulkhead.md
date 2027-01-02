---
type: Learning Lesson
title: "10 — Resilience Patterns: Circuit Breaker, Retry & Bulkhead"
description: Memahami pola ketahanan sistem produksi untuk mencegah cascading failure—Circuit Breaker (Closed/Open/Half-Open), Exponential Backoff with Full Jitter, serta Bulkhead isolation.
tags:
  - design-pattern
  - resilience
  - reliability
status: active
generated:
  by: process:expansion-v2
  at: 2027-01-02T10:05:00+07:00
---

# 10 — Resilience Patterns: Circuit Breaker, Retry & Bulkhead

Di sistem terdistribusi, dependensi eksternal (payment gateway, database replika, API LLM) pasti sesekali lambat atau gagal. Tanpa pola ketahanan (*resilience patterns*), satu layanan yang lambat akan menghabiskan seluruh *thread/connection pool* pemanggilnya dan memicu **cascading failure** di seluruh aplikasi.

---

## 1. Tiga Pola Ketahanan Utama

### A. Retry with Exponential Backoff & Full Jitter
- **Masalah Retry Naif:** Jika 1.000 klien langsung me-retry pada detik yang sama (`t + 1s`), terjadi **Thundering Herd** yang menghantam layanan yang baru pulih.
- **Solusi:** Naikkan jeda secara eksponensial ($t = \text{base} \times 2^{\text{attempt}}$) dan kalikan dengan angka acak (**Full Jitter**: `random(0, min(cap, base * 2^attempt))`) agar beban *retry* menyebar merata.
- **Aturan Wajib:** Hanya *retry* operasi yang **idempoten** (atau dilindungi *Idempotency-Key*) dan hanya pada error transien (`429`, `502`, `503`, `504`, *network timeout*)—jangan pernah *retry* `400 Bad Request` atau `401 Unauthorized`.

### B. Circuit Breaker
Terinspirasi pemutus arus listrik: jika dependensi terus gagal, **berhentilah memanggilnya sementara** (*fail fast*) agar tidak menumpuk *timeout* dan memberi waktu dependensi pulih.

```mermaid
stateDiagram-v2
    [*] --> CLOSED
    CLOSED --> OPEN : Error rate / consecutive failures >= threshold
    OPEN --> HALF_OPEN : Cooldown timeout habis
    HALF_OPEN --> CLOSED : Probe request sukses beruntun
    HALF_OPEN --> OPEN : Probe request gagal
```

### C. Bulkhead Pattern
Terinspirasi sekat kedap air kapal laut: pisahkan *thread pool*, *connection pool*, atau *semaphore* per dependensi hilir. Jika API vendor A macet (menghabiskan 20 slot bulkhead-nya), API vendor B dan endpoint kesehatan (`/healthz`) tetap memiliki kolam koneksi sendiri dan tidak ikut lumpuh.

---

## 2. Contoh Implementasi Circuit Breaker (TypeScript)

```ts
type CircuitState = "CLOSED" | "OPEN" | "HALF_OPEN";

export class CircuitBreaker {
  private state: CircuitState = "CLOSED";
  private failures = 0;
  private successesInHalfOpen = 0;
  private openedAt = 0;

  constructor(
    private readonly failureThreshold: number,
    private readonly cooldownMs: number,
    private readonly halfOpenSuccessTarget = 2,
    private readonly now: () => number = () => Date.now(),
  ) {}

  async execute<T>(fn: () => Promise<T>): Promise<T> {
    if (this.state === "OPEN") {
      if (this.now() - this.openedAt < this.cooldownMs) {
        throw new Error("CircuitBreakerError: circuit is OPEN (fail-fast)");
      }
      this.state = "HALF_OPEN";
      this.successesInHalfOpen = 0;
    }

    try {
      const result = await fn();
      this.onSuccess();
      return result;
    } catch (err) {
      this.onFailure();
      throw err;
    }
  }

  private onSuccess(): void {
    if (this.state === "HALF_OPEN") {
      this.successesInHalfOpen += 1;
      if (this.successesInHalfOpen >= this.halfOpenSuccessTarget) {
        this.state = "CLOSED";
        this.failures = 0;
      }
      return;
    }
    this.failures = 0;
  }

  private onFailure(): void {
    if (this.state === "HALF_OPEN") {
      this.state = "OPEN";
      this.openedAt = this.now();
      return;
    }
    this.failures += 1;
    if (this.failures >= this.failureThreshold) {
      this.state = "OPEN";
      this.openedAt = this.now();
    }
  }
}
```
