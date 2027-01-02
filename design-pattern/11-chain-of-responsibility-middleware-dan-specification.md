---
type: Learning Lesson
title: "11 — Chain of Responsibility, Middleware Pipeline & Specification"
description: Memahami pola Chain of Responsibility untuk HTTP/RPC middleware pipeline dan Specification pattern untuk menyusun aturan bisnis yang composable serta mudah diuji.
tags:
  - design-pattern
  - middleware
  - specification
status: active
generated:
  by: process:expansion-v2
  at: 2027-01-02T10:05:00+07:00
---

# 11 — Chain of Responsibility, Middleware Pipeline & Specification

Ketika aplikasi tumbuh, logika *cross-cutting* (autentikasi, *rate limiting*, *logging*, validasi) dan aturan bisnis (*eligibility*, diskon, *feature gating*) sering menumpuk menjadi blok `if-else` raksasa yang sulit diuji. **Chain of Responsibility** dan **Specification** memecahnya menjadi unit kecil yang dapat disusun ulang (*composable*).

---

## 1. Chain of Responsibility & Middleware Pipeline

Setiap *handler* (middleware) menerima konteks permintaan dan fungsi `next()`. Handler dapat:
1. Menjalankan logika sebelum `next()` (mis. verifikasi JWT, mulai *timer* metrik).
2. Menghentikan rantai (*short-circuit*) jika validasi gagal (mis. kembalikan `401` atau `429`).
3. Menjalankan logika setelah `next()` (mis. mencatat status respons, menambah header CORS).

```ts
type Next = () => Promise<void>;
type Middleware<Ctx> = (ctx: Ctx, next: Next) => Promise<void>;

function composePipeline<Ctx>(middlewares: Middleware<Ctx>[]) {
  return async (ctx: Ctx): Promise<void> => {
    let index = -1;
    async function dispatch(i: number): Promise<void> {
      if (i <= index) throw new Error("next() dipanggil lebih dari sekali");
      index = i;
      const fn = middlewares[i];
      if (!fn) return;
      await fn(ctx, () => dispatch(i + 1));
    }
    await dispatch(0);
  };
}
```

---

## 2. Specification Pattern

Daripada menulis `if (user.isVerified && user.age >= 18 && !user.isBanned && order.total > 100_000)` di banyak tempat, bungkus setiap aturan menjadi objek/fungsi **Specification** yang bisa dikombinasikan dengan `.and()`, `.or()`, dan `.not()`.

```ts
interface Spec<T> {
  isSatisfiedBy(candidate: T): boolean;
  and(other: Spec<T>): Spec<T>;
  not(): Spec<T>;
}

abstract class BaseSpec<T> implements Spec<T> {
  abstract isSatisfiedBy(candidate: T): boolean;
  and(other: Spec<T>): Spec<T> {
    return new InlineSpec((c) => this.isSatisfiedBy(c) && other.isSatisfiedBy(c));
  }
  not(): Spec<T> {
    return new InlineSpec((c) => !this.isSatisfiedBy(c));
  }
}

class InlineSpec<T> extends BaseSpec<T> {
  constructor(private readonly pred: (c: T) => boolean) {
    super();
  }
  isSatisfiedBy(candidate: T): boolean {
    return this.pred(candidate);
  }
}
```

Keuntungan nyata: setiap aturan bisnis dapat diuji secara terisolasi (*unit test*) dan dipakai ulang baik di API validation maupun *background eligibility job*.
