---
type: Learning Lesson
title: 09 — Heap / Priority Queue
description: Heap (umumnya Binary Heap) adalah struktur data berbasis pohon yang selalu menjaga elemen terkecil (Min-Heap) atau terbesar (Max-Heap) berada di puncak (root). Ini adalah implementasi standar untuk Priority Queue.
tags:
  - data-structure
status: active
generated:
  by: process:okf-bootstrap
  at: 2026-12-23T23:53:00+07:00
---

# 09 — Heap / Priority Queue

Heap (umumnya *Binary Heap*) adalah struktur data berbasis pohon yang selalu menjaga elemen **terkecil (*Min-Heap*)** atau **terbesar (*Max-Heap*)** berada di puncak (*root*). Ini adalah implementasi standar untuk **Priority Queue**.

---

## 1. Teori & Cara Kerja

Meski secara konseptual berbentuk *Complete Binary Tree*, Heap **disimpan di dalam Array biasa** tanpa pointer `left`/`right`! Untuk node pada indeks `i`:
- Indeks anak kiri: `2 * i + 1`
- Indeks anak kanan: `2 * i + 2`
- Indeks parent: `floor((i - 1) / 2)`

Aturan **Min-Heap**: nilai setiap `parent <= nilai anak-anaknya` (tapi anak kiri dan kanan tidak harus terurut satu sama lain—Heap hanya menjamin puncak adalah minimum global).
- Saat menambah elemen (`push`): taruh di akhir array, lalu tukar naik (*sift up* / *bubble up*) jika lebih kecil dari parent-nya (`O(log n)`).
- Saat mengambil elemen puncak (`pop`): ambil `arr[0]`, pindahkan elemen terakhir ke `arr[0]`, lalu tukar turun (*sift down*) dengan anak terkecilnya (`O(log n)`).

| Operasi | Kompleksitas Waktu | Bandingkan dengan Array Terurut |
| :--- | :--- | :--- |
| Intip elemen min/max (`peek`) | `O(1)` | `O(1)` |
| Tambah elemen (`push`) | `O(log n)` | `O(n)` (harus geser elemen) |
| Ambil elemen min/max (`pop`) | `O(log n)` | `O(1)` (dari ujung) atau `O(n)` |
| Bangun heap dari array (`heapify`) | `O(n)` | `O(n log n)` (sorting penuh) |

**Kapan dipakai:**
- Selalu perlu mengambil item dengan **prioritas tertinggi** atau **deadline terdekat** secara dinamis.
- Masalah **Top-K** (misalnya 10 produk terlaris atau 5 query terlambat dari 1 juta log) dengan memori hanya `O(k)`.

**Kapan dihindari:**
- Butuh seluruh data terurut penuh atau mencari elemen sembarang berdasarkan nilai.

---

## 2. Contoh Sederhana

**Masalah:** Buat Min-Heap sederhana di atas array untuk mengambil angka terkecil lebih dulu.

### Pseudocode

```text
class MinHeap:
    data = []

    function push(val):
        append val to data
        siftUp(length(data) - 1)

    function pop():
        if data is empty: return null
        top = data[0]
        last = removeLast(data)
        if data is not empty:
            data[0] = last
            siftDown(0)
        return top
```

### Implementasi Kode Nyata (Python — menggunakan `heapq` bawaan)

```python
import heapq

tasks: list[tuple[int, str]] = []
# Tuple (priority, task_name): angka lebih kecil = prioritas lebih tinggi
heapq.heappush(tasks, (3, "generate-monthly-report"))
heapq.heappush(tasks, (1, "send-otp-sms"))
heapq.heappush(tasks, (2, "process-payment-webhook"))

while tasks:
    priority, name = heapq.heappop(tasks)
    print(f"Running [{priority}]: {name}")
# Output berurutan: send-otp-sms -> process-payment-webhook -> generate-monthly-report
```

---

## 3. Contoh Lebih Kompleks: Mencari *Top-K* Query Terlambat dari Aliran Log (`O(n log k)`)

**Masalah:** Ada 1.000.000 catatan durasi query database. Kamu hanya ingin **3 query paling lambat**.

Mengurutkan 1.000.000 item memakan `O(n log n)` dan menyimpannya di memori. Solusi Heap: pertahankan **Min-Heap berukuran maksimal `k = 3`**. Setiap ada log baru lebih besar dari puncak Min-Heap (nilai terkecil di top-3 saat ini), buang puncaknya dan masukkan log baru. Memori hanya **`O(k)`**!

### Pseudocode

```text
function topKLongest(durations, k):
    minHeap = new MinHeap()

    for each d in durations:
        if minHeap.size() < k:
            minHeap.push(d)
        else if d > minHeap.peek():
            minHeap.pop()
            minHeap.push(d)

    return minHeap.toArray()
```

### Implementasi Kode Nyata (Python)

```python
import heapq


def top_k_slowest(durations_ms: list[int], k: int) -> list[int]:
    if k <= 0:
        return []

    min_heap: list[int] = []
    for d in durations_ms:
        if len(min_heap) < k:
            heapq.heappush(min_heap, d)
        elif d > min_heap[0]:
            heapq.heapreplace(min_heap, d)  # pop + push dalam satu langkah efisien

    return sorted(min_heap, reverse=True)


print(top_k_slowest([12, 450, 30, 890, 120, 640, 25], 3))
# Output: [890, 640, 450]
```

---

## 4. Studi Kasus Nyata: *Delayed Retry Scheduler* (Antrian Tugas Berdasarkan Waktu Eksekusi)

Di sistem worker/job queue, tugas yang gagal tidak langsung di-retry detik itu juga—melainkan dijadwalkan ulang (*exponential backoff*), misalnya coba lagi 5 detik lagi, 30 detik lagi, atau 2 menit lagi.

**Mengapa Min-Heap menjadi tulang punggungnya:**
- Setiap job memiliki `runAtTimestampMs`.
- Min-Heap menyimpan job berdasarkan `runAtTimestampMs` terkecil di puncak (`peek()` dalam `O(1)`).
- Worker cukup mengintip puncak heap: jika `peek().runAt <= now`, ambil dan jalankan (`pop()` dalam `O(log n)`). Jika belum waktunya, worker bisa tidur hingga `peek().runAt - now` tanpa perlu memindai seluruh daftar job!

```go
package main

import (
	"container/heap"
	"fmt"
	"time"
)

type ScheduledJob struct {
	ID    string
	RunAt time.Time
}

type JobMinHeap []ScheduledJob

func (h JobMinHeap) Len() int           { return len(h) }
func (h JobMinHeap) Less(i, j int) bool { return h[i].RunAt.Before(h[j].RunAt) }
func (h JobMinHeap) Swap(i, j int)      { h[i], h[j] = h[j], h[i] }
func (h *JobMinHeap) Push(x any)        { *h = append(*h, x.(ScheduledJob)) }
func (h *JobMinHeap) Pop() any {
	old := *h
	n := len(old)
	item := old[n-1]
	*h = old[:n-1]
	return item
}

func main() {
	now := time.Now()
	pq := &JobMinHeap{
		{ID: "retry-email-30s", RunAt: now.Add(30 * time.Second)},
		{ID: "retry-webhook-5s", RunAt: now.Add(5 * time.Second)},
	}
	heap.Init(pq)

	next := heap.Pop(pq).(ScheduledJob)
	fmt.Println("Dieksekusi paling awal:", next.ID) // retry-webhook-5s
}
```

---

## 5. Cek Pemahaman

1. Mengapa Binary Heap bisa disimpan di dalam Array biasa tanpa menyimpan pointer `left` dan `right`?
2. Untuk mencari **10 nilai terbesar** dari 10 juta angka dengan memori terbatas, apakah kita memakai Min-Heap atau Max-Heap berukuran 10? Mengapa?
3. Apa perbedaan biaya `push` antara Priority Queue berbasis Heap dan array yang selalu dijaga terurut?
