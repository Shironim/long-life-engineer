---
type: Learning Lesson
title: 02 — Non-Blocking I/O & Event Loop
description: Bagaimana satu server Node.js atau Go bisa melayani 50.000 koneksi jaringan bersamaan (The C10K Problem) tanpa kehabisan RAM untuk membuat 50.000 OS thread?
tags:
  - systems-concurrency-testing
status: active
generated:
  by: process:okf-bootstrap
  at: 2026-12-23T23:53:00+07:00
---

# 02 — Non-Blocking I/O & Event Loop

Bagaimana satu server Node.js atau Go bisa melayani **50.000 koneksi jaringan bersamaan** (*The C10K Problem*) tanpa kehabisan RAM untuk membuat 50.000 OS thread?

---

## 1. Teori & Cara Kerja

### A. Masalah Thread-per-Connection (Blocking I/O)
Pada model klasik (*blocking I/O*), setiap koneksi klien ditangani oleh 1 OS thread:
- Saat thread membaca socket (`read(fd)`), OS menidurkan thread tersebut sampai paket datang.
- 1 OS thread memakan ~`1–8 MB` stack memori. Untuk `20.000` koneksi idle, butuh `20–160 GB` RAM dan kernel kewalahan melakukan *scheduling*.

### B. I/O Multiplexing (`epoll` di Linux / `kqueue` di macOS/BSD)
Alih-alih menidurkan 1 thread per koneksi, OS menyediakan mekanisme **Event Notification**:
1. Aplikasi menandai ribuan socket sebagai **non-blocking**.
2. Aplikasi mendaftarkan seluruh socket ke kernel lewat `epoll_ctl`.
3. Satu thread memanggil `epoll_wait()`, tidur sampai kernel memberi tahu **hanya daftar socket yang benar-benar siap dibaca/ditulis** (`O(active)` bukan `O(total)`).

### C. Perbandingan Runtime Modern

| Runtime | Model Konkurensi I/O | Keunggulan | Jebakan Utama |
| :--- | :--- | :--- | :--- |
| **Node.js / JS** | **Single-Threaded Event Loop** (`libuv` + `epoll/kqueue`) | Nol *race condition* memori antar-request; sangat ringan untuk I/O-bound | **Menjalankan CPU-heavy task** (mis. `JSON.parse` 50 MB / loop berat) memblokir seluruh server! |
| **Go (Golang)** | **M:N Scheduler + Netpoller** (`epoll/kqueue` tersembunyi di balik *Goroutine*) | Kodenya terlihat seperti *blocking* yang mudah dibaca, tetapi runtime otomatis memarkir goroutine saat I/O tanpa memblokir OS thread | Lupa memberi *timeout/cancellation* memicu *goroutine leak* |

---

## 2. Contoh Sederhana: Mengapa CPU Work Memblokir Event Loop Node.js

```ts
// BURUK: memblokir Event Loop selama ~2 detik, semua request lain ikut macet
function blockEventLoop(n: number): number {
  let sum = 0
  for (let i = 0; i < n; i++) sum += i
  return sum
}

// BAIK: pecah pekerjaan CPU berat ke Worker Thread atau serahkan ke proses terpisah
import { Worker } from 'node:worker_threads'

function runCpuTaskInWorker(scriptPath: string, payload: unknown): Promise<unknown> {
  return new Promise((resolve, reject) => {
    const worker = new Worker(scriptPath, { workerData: payload })
    worker.on('message', resolve)
    worker.on('error', reject)
  })
}
```

---

## 3. Studi Kasus Nyata: *Chat Gateway & Reverse Proxy (Nginx)*

1. **Nginx & Envoy Proxy:** Menggunakan arsitektur *event-driven non-blocking* (`epoll`) dengan jumlah *worker process* sama dengan jumlah core CPU. Satu worker sanggup menjaga puluhan ribu koneksi HTTP/WebSocket aktif sekaligus dengan memori hanya puluhan MB.
2. **Go API Server:** Karena *netpoller* Go sudah terintegrasi dengan `epoll`, satu goroutine hanya memakan `~2 KB` stack awal—membuat server Go mampu menangani puluhan ribu koneksi *long-lived* (gRPC/WebSocket) dengan kode sinkron yang bersih.

---

## 4. Cek Pemahaman

1. Mengapa model *one-thread-per-connection* gagal pada skala puluhan ribu koneksi WebSocket yang sebagian besar waktunya hanya *idle*?
2. Apa keunggulan `epoll`/`kqueue` dibandingkan `select`/`poll` lama?
3. Mengapa *regex catastrophic backtracking* atau kompresi gambar sinkron di route handler Express/Fastify bisa menjatuhkan seluruh instance Node.js?
