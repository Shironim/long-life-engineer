---
type: Learning Lesson
title: 03 — Concurrency, Mutex, Semaphore & Deadlock
description: "Ketika dua atau lebih thread / goroutine mengakses memori yang sama secara bersamaan dan minimal salah satunya melakukan penulisan, program memasuki wilayah paling rawan bug: Race Condition dan Deadlock."
tags:
  - systems-concurrency-testing
status: active
generated:
  by: process:okf-bootstrap
  at: 2026-12-23T23:53:00+07:00
---

# 03 — Concurrency, Mutex, Semaphore & Deadlock

Ketika dua atau lebih *thread* / *goroutine* mengakses memori yang sama secara bersamaan dan minimal salah satunya melakukan penulisan, program memasuki wilayah paling rawan bug: **Race Condition** dan **Deadlock**.

---

## 1. Teori & Cara Kerja

### A. Race Condition
Operasi `counter++` bukan satu langkah atomik; di CPU ia terdiri dari 3 langkah:
1. `READ` nilai `counter` dari memori ke register.
2. `ADD` `1` di register.
3. `WRITE` kembali ke memori.
Jika dua thread menjalankan `counter++` bersamaan saat nilai awal `0`, keduanya bisa membaca `0` dan menulis `1`—hasil akhirnya `1`, bukan `2` (*lost update*).

### B. Primitif Sinkronisasi

| Primitif | Fungsi Utama | Kapan Dipakai |
| :--- | :--- | :--- |
| **Atomic (`sync/atomic`)** | Operasi CPU tunggal yang tak terpecah (CAS, `AddInt64`) | Counter sederhana, flag boolean, metrik |
| **Mutex (*Mutual Exclusion*)** | Hanya **1** thread boleh masuk *critical section* pada satu waktu | Melindungi struct/map/state yang dimodifikasi bersama |
| **RWMutex** | Banyak pembaca (*reader*) bersamaan **atau** 1 penulis (*writer*) eksklusif | Cache in-memory yang jauh lebih sering dibaca (*read-heavy*) daripada ditulis |
| **Semaphore** | Mengizinkan maksimal **`K`** thread masuk bersamaan | Membatasi konkurensi ke API eksternal atau resource terbatas |

### C. Deadlock & 4 Syarat Coffman
**Deadlock** terjadi ketika Thread A memegang Kunci 1 sambil menunggu Kunci 2, sementara Thread B memegang Kunci 2 sambil menunggu Kunci 1—keduanya membeku selamanya.

**Cara paling efektif mencegah Deadlock (*Lock Ordering*):**
Selalu kunci resource dalam **urutan global yang konsisten** (mis. berdasarkan `accountID` terkecil ke terbesar).

---

## 2. Contoh Sederhana: Mencegah *Deadlock* saat Transfer Antar-Akun (Go)

### Pseudocode (*Lock Ordering*)

```text
function transfer(fromAcc, toAcc, amount):
    if fromAcc.id == toAcc.id: return

    first = fromAcc.id < toAcc.id ? fromAcc : toAcc
    second = fromAcc.id < toAcc.id ? toAcc : fromAcc

    first.lock()
    second.lock()
    // lakukan pengurangan & penambahan saldo secara aman
    second.unlock()
    first.unlock()
```

### Implementasi Kode Nyata (Go)

```go
package main

import "sync"

type Account struct {
	ID      int
	mu      sync.Mutex
	Balance int64
}

func Transfer(from, to *Account, amount int64) bool {
	if from.ID == to.ID {
		return false
	}

	first, second := from, to
	if to.ID < from.ID {
		first, second = to, from
	}

	first.mu.Lock()
	defer first.mu.Unlock()
	second.mu.Lock()
	defer second.mu.Unlock()

	if from.Balance < amount {
		return false
	}
	from.Balance -= amount
	to.Balance += amount
	return true
}
```

---

## 3. Studi Kasus Nyata: *In-Memory Rate Limiter & Cache Stampede Guard*

1. **Map di Go (`concurrent map read and map write`):** Di Go, `map` bawaan tidak *thread-safe*. Menulis ke `map` dari dua goroutine tanpa `sync.Mutex` atau `sync.RWMutex` langsung memicu `fatal error: concurrent map writes` yang menjatuhkan seluruh proses.
2. **Semaphore untuk Outbound API:** Jika sebuah layanan memproses batch 1.000 item dan tiap item memanggil API pihak ketiga, membungkus panggilan dengan **Semaphore berkapasitas 10** mencegah aplikasi menembak 1.000 request sekaligus dan terkena `429 Too Many Requests`.

---

## 4. Cek Pemahaman

1. Mengapa `counter++` tidak aman dilakukan oleh dua thread secara bersamaan tanpa `Mutex` atau `atomic`?
2. Bagaimana aturan **Lock Ordering** memutus siklus penyebab *Deadlock*?
3. Kapan sebaiknya memakai `RWMutex` dibandingkan `Mutex` biasa, dan kapan `RWMutex` justru tidak menguntungkan?
