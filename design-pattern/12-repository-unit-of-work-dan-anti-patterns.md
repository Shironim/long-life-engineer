---
type: Learning Lesson
title: "12 — Repository, Unit of Work & Katalog Anti-Patterns"
description: Memahami batas antara domain logic dan persistence melalui Repository & Unit of Work, serta mengenali anti-pattern umum seperti God Object, Anemic Domain Model, dan Premature Abstraction.
tags:
  - design-pattern
  - repository
  - anti-patterns
status: active
generated:
  by: process:expansion-v2
  at: 2027-01-02T10:05:00+07:00
---

# 12 — Repository, Unit of Work & Katalog Anti-Patterns

Pola desain tidak hanya soal tahu apa yang harus dipakai, tetapi juga tahu **kapan berhenti menambah abstraksi**.

---

## 1. Repository & Unit of Work

- **Repository:** Menyediakan antarmuka koleksi in-memory (`findById`, `save`) untuk *Aggregate Root*, menyembunyikan detail SQL/ORM dari *domain logic*.
  - *Jebakan:* Jangan buat *Generic Repository* (`IRepository<T>`) yang memaksakan `findAll()` tanpa pagination atau menghalangi fitur spesifik database (mis. `SELECT ... FOR UPDATE`, *upsert*, atau *batch insert*).
- **Unit of Work (UoW):** Melacak perubahan beberapa repository dalam satu transaksi atomik sehingga `commit()` atau `rollback()` dieksekusi bersama-sama (sering dikombinasikan dengan **Transactional Outbox**).

---

## 2. Katalog Anti-Patterns yang Sering Ditemui

| Anti-Pattern | Gejala di Codebase | Dampak | Perbaikan |
| :--- | :--- | :--- | :--- |
| **God Object / Service** | `OrderService.ts` sepanjang 3.000 baris mengurus validasi, pajak, email, stok, dan PDF | Konflik merge tinggi, mustahil di-unit-test tanpa mock 15 dependensi | Pecah per *use case* atau *domain capability* |
| **Premature Abstraction** | Membuat 4 layer `Interface -> AbstractFactory -> Impl -> Proxy` untuk CRUD yang hanya punya 1 implementasi | Keterbacaan hancur (*indirection hell*) tanpa manfaat fleksibilitas | Terapkan *Rule of Three*: ekstrak abstraksi saat ada >= 2–3 variasi nyata |
| **Anemic Domain Model** | Entitas hanya berisi *getter/setter* tanpa perilaku; seluruh invarian tersebar di service | Invarian mudah terlewati oleh developer lain yang memanggil setter langsung | Pindahkan validasi & transisi state ke method entitas/aggregate |
| **Golden Hammer** | Memaksakan 1 pola (mis. Event Sourcing atau Microservices) untuk semua masalah sederhana | Kompleksitas operasional meledak tanpa kebutuhan skala yang sepadan | Pilih desain paling sederhana yang memenuhi kebutuhan saat ini |
