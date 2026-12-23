---
type: Learning Lesson
title: 04 — Worker Pool, Bounded Backpressure & Graceful Shutdown
description: Menjalankan go process(item) di dalam loop untuk 1 juta item (unbounded concurrency) adalah resep cepat menuju Out Of Memory (OOM) dan resource exhaustion. Di produksi, konkurensi harus selalu dibatasi (bounded) dan bisa
tags:
  - systems-concurrency-testing
status: active
generated:
  by: process:okf-bootstrap
  at: 2026-12-23T23:53:00+07:00
---

# 04 — Worker Pool, Bounded Backpressure & Graceful Shutdown

Menjalankan `go process(item)` di dalam loop untuk 1 juta item (*unbounded concurrency*) adalah resep cepat menuju **Out Of Memory (OOM)** dan **resource exhaustion**. Di produksi, konkurensi harus selalu **dibatasi (*bounded*)** dan bisa dihentikan secara bersih (*graceful shutdown*).

---

## 1. Teori & Cara Kerja

1. **Bounded Worker Pool:**
   - Alih-alih membuat 1 goroutine/task per item, kita membuat jumlah pekerja tetap (mis. `W = 8` worker) yang mengambil tugas dari **antrean berkapasitas terbatas (*buffered channel / bounded queue*)**.
2. **Backpressure:**
   - Ketika antrean penuh, produser **dipaksa melambat** (menunggu slot kosong) atau langsung menolak permintaan baru dengan status `503 Service Unavailable` / `429 Too Many Requests` sebelum RAM server habis.
3. **Context Cancellation & Graceful Shutdown:**
   - Saat Kubernetes mengirim `SIGTERM` untuk deploy versi baru:
     1. Hentikan penerimaan request/job baru.
     2. Tutup channel input atau batalkan `context.Context`.
     3. Tunggu worker yang sedang aktif menyelesaikan tugasnya (`sync.WaitGroup`) hingga batas waktu aman sebelum proses keluar.

---

## 2. Contoh Sederhana: *Bounded Worker Pool + Cancellation* (Go)

```go
package main

import (
	"context"
	"fmt"
	"sync"
)

func runWorkerPool(ctx context.Context, jobs []int, workerCount int) []int {
	jobCh := make(chan int, workerCount*2) // bounded buffer
	results := make([]int, 0, len(jobs))
	var mu sync.Mutex
	var wg sync.WaitGroup

	// 1. Jalankan W worker tetap
	for w := 0; w < workerCount; w++ {
		wg.Add(1)
		go func() {
			defer wg.Done()
			for {
				select {
				case <-ctx.Done():
					return
				case job, ok := <-jobCh:
					if !ok {
						return
					}
					out := job * 2 // simulasi kerja
					mu.Lock()
					results = append(results, out)
					mu.Unlock()
				}
			}
		}()
	}

	// 2. Kirim job dengan memperhatikan pembatalan context
	for _, j := range jobs {
		select {
		case <-ctx.Done():
			break
		case jobCh <- j:
		}
	}
	close(jobCh) // beri tahu worker tidak ada job baru

	wg.Wait()
	return results
}

func main() {
	res := runWorkerPool(context.Background(), []int{1, 2, 3, 4, 5}, 3)
	fmt.Println("Processed:", len(res))
}
```

---

## 3. Studi Kasus Nyata: *Image Resizer & Webhook Dispatcher*

- **Tanpa batas (Unbounded):** Saat 5.000 user mengunggah gambar bersamaan, server membuat 5.000 proses resize sekaligus → RAM langsung penuh 16 GB → pod mati (*OOMKilled*) → gambar gagal diproses berulang kali.
- **Dengan Bounded Worker Pool (mis. 8 worker + queue 100):** Memori stabil di ~300 MB, 100 gambar menunggu di antrean, dan sisanya mendapat *backpressure* cepat (`429/503`) tanpa menjatuhkan layanan.

---

## 4. Cek Pemahaman

1. Apa bahaya menjalankan *unbounded goroutine/promise* di dalam loop yang ukurannya dikendalikan oleh input user atau ukuran tabel database?
2. Mengapa `close(jobCh)` harus dilakukan oleh **pengirim (*producer*)**, bukan oleh *worker* (*consumer*)?
3. Apa yang terjadi pada transaksi user yang sedang diproses jika server langsung `kill -9` tanpa *graceful shutdown*?
