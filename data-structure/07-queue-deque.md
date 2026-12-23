---
type: Learning Lesson
title: 07 — Queue & Deque
description: "Queue adalah struktur data FIFO (First-In, First-Out): elemen yang pertama masuk adalah yang pertama keluar, seperti antrian kasir. Deque (Double-Ended Queue) adalah perluasannya yang mengizinkan tambah dan hapus dari ke"
tags:
  - data-structure
status: active
generated:
  by: process:okf-bootstrap
  at: 2026-12-23T23:53:00+07:00
---

# 07 — Queue & Deque

Queue adalah struktur data **FIFO (*First-In, First-Out*)**: elemen yang pertama masuk adalah yang pertama keluar, seperti antrian kasir. **Deque (*Double-Ended Queue*)** adalah perluasannya yang mengizinkan tambah dan hapus dari **kedua ujung** (depan dan belakang) dalam `O(1)`.

---

## 1. Teori & Cara Kerja

Kesalahan paling umum saat membuat Queue di JavaScript atau Python adalah memakai `array.shift()` / `list.pop(0)`. Menghapus elemen dari indeks `0` pada dynamic array memaksa semua elemen sisa bergeser ke kiri (**`O(n)`**). Jika ada 50.000 item di antrian, sistem akan melambat drastis.

Implementasi Queue yang benar berkinerja **`O(1)`** memakai salah satu dari dua teknik:
1. **Circular Buffer (Ring Buffer):** Array berkapasitas tetap dengan dua pointer (`head` dan `tail`) yang berputar menggunakan operasi modulo (`(idx + 1) % capacity`).
2. **Doubly Linked List / Block Deque:** Seperti `collections.deque` di Python.

| Operasi | Queue (`O(1)` benar) | Deque | Array Naif (`shift()`) |
| :--- | :--- | :--- | :--- |
| Tambah belakang (`enqueue`/`pushBack`) | `O(1)` | `O(1)` | `O(1)` *amortized* |
| Ambil depan (`dequeue`/`popFront`) | `O(1)` | `O(1)` | **`O(n)` (lambat!)** |
| Tambah depan / Ambil belakang | — | `O(1)` | `O(n)` / `O(1)` |

**Kapan dipakai:**
- Menjamin pemrosesan adil sesuai urutan kedatangan (*background job queue*, *printer spooler*, *message broker*).
- Traversal graph/tree lapis demi lapis ([BFS](../algorithm/07-bfs-dfs.md)).
- Deque dipakai untuk **Sliding Window Maximum/Minimum** atau menyimpan *timestamp* dalam rentang waktu berjalan.

**Kapan dihindari:**
- Item yang lebih penting harus didahulukan meski baru datang. Gunakan [Heap / Priority Queue](09-heap-priority-queue.md).

---

## 2. Contoh Sederhana

**Masalah:** Buat Queue berkapasitas tetap menggunakan *Circular Buffer* agar `enqueue` dan `dequeue` tetap `O(1)` tanpa alokasi ulang.

### Pseudocode

```text
class RingQueue(capacity):
    buffer = array of size capacity
    head = 0
    tail = 0
    count = 0

    function enqueue(item):
        if count == capacity:
            return error "Queue penuh"
        buffer[tail] = item
        tail = (tail + 1) % capacity
        count = count + 1

    function dequeue():
        if count == 0:
            return null
        item = buffer[head]
        head = (head + 1) % capacity
        count = count - 1
        return item
```

### Implementasi Kode Nyata (Go)

```go
package main

import (
	"errors"
	"fmt"
)

type RingQueue[T any] struct {
	buf   []T
	head  int
	tail  int
	count int
}

func NewRingQueue[T any](capacity int) *RingQueue[T] {
	return &RingQueue[T]{buf: make([]T, capacity)}
}

func (q *RingQueue[T]) Enqueue(item T) error {
	if q.count == len(q.buf) {
		return errors.New("queue full")
	}
	q.buf[q.tail] = item
	q.tail = (q.tail + 1) % len(q.buf)
	q.count++
	return nil
}

func (q *RingQueue[T]) Dequeue() (T, bool) {
	var zero T
	if q.count == 0 {
		return zero, false
	}
	item := q.buf[q.head]
	q.buf[q.head] = zero // bantu GC membersihkan referensi
	q.head = (q.head + 1) % len(q.buf)
	q.count--
	return item, true
}

func main() {
	q := NewRingQueue[string](3)
	_ = q.Enqueue("job-1")
	_ = q.Enqueue("job-2")
	fmt.Println(q.Dequeue()) // job-1 true
}
```

---

## 3. Contoh Lebih Kompleks: *Monotonic Deque* (Metrik Maksimum Jendela Berjalan)

**Masalah:** Dari aliran latensi per detik, tampilkan **latensi tertinggi dalam 3 detik terakhir** di setiap detik yang masuk (*Sliding Window Maximum*).

Dengan **Deque**, kita menyimpan indeks yang nilainya selalu terurut menurun dari depan ke belakang. Elemen yang sudah keluar dari jendela 3 detik dibuang dari `front`, dan elemen yang lebih kecil dari nilai baru dibuang dari `back`—total **`O(n)`**, bukan `O(n × k)`.

### Pseudocode

```text
function maxInSlidingWindow(nums, k):
    dq = new Deque() // menyimpan indeks
    result = []

    for i from 0 to length(nums) - 1:
        // 1. Buang indeks yang sudah di luar jendela [i - k + 1 .. i]
        if not dq.isEmpty() and dq.front() <= i - k:
            dq.popFront()

        // 2. Buang elemen belakang yang lebih kecil dari nums[i]
        while not dq.isEmpty() and nums[dq.back()] <= nums[i]:
            dq.popBack()

        dq.pushBack(i)

        if i >= k - 1:
            append nums[dq.front()] to result

    return result
```

### Implementasi Kode Nyata (Python)

```python
from collections import deque


def max_in_sliding_window(nums: list[int], k: int) -> list[int]:
    dq: deque[int] = deque()
    result: list[int] = []

    for i, val in enumerate(nums):
        if dq and dq[0] <= i - k:
            dq.popleft()

        while dq and nums[dq[-1]] <= val:
            dq.pop()

        dq.append(i)
        if i >= k - 1:
            result.append(nums[dq[0]])

    return result


print(max_in_sliding_window([120, 95, 180, 140, 210, 130], 3))
# Output: [180, 180, 210, 210]
```

---

## 4. Studi Kasus Nyata: *Sliding Window Log Rate Limiter* per User

Sebuah API gateway membatasi setiap user maksimal **5 request per 10 detik**. Jika user mengirim request ke-6 dalam rentang 10 detik yang sama, server mengembalikan `429 Too Many Requests`.

**Mengapa Queue (Deque) menjadi tulang punggungnya:**
- Setiap user memiliki Queue berisi *timestamp* request yang diterima.
- Karena *timestamp* masuk secara kronologis (selalu naik), timestamp yang kedaluwarsa (`now - timestamp >= 10s`) pasti berada di **ujung depan (`head`)**.
- Cukup buang timestamp kedaluwarsa dari depan (`popFront`) dalam `O(1)` per item kedaluwarsa, lalu cek `len(queue) < limit`.

```ts
class SlidingWindowRateLimiter {
  private readonly logs = new Map<string, number[]>() // di produksi pakai Redis ZSET atau ring buffer

  constructor(
    private readonly maxRequests: number,
    private readonly windowMs: number,
  ) {}

  allow(userId: string, nowMs = Date.now()): boolean {
    let timestamps = this.logs.get(userId)
    if (!timestamps) {
      timestamps = []
      this.logs.set(userId, timestamps)
    }

    const cutoff = nowMs - this.windowMs
    // Buang request yang sudah melewati jendela waktu
    // Untuk trafik sangat tinggi, ganti array shift() dengan pointer head / ring buffer
    while (timestamps.length > 0 && timestamps[0] <= cutoff) {
      timestamps.shift()
    }

    if (timestamps.length >= this.maxRequests) {
      return false
    }

    timestamps.push(nowMs)
    return true
  }
}
```

---

## 5. Cek Pemahaman

1. Mengapa `array.shift()` di dalam loop berbahaya untuk implementasi Queue berskala besar?
2. Bagaimana *Circular Buffer* menghindari pergeseran elemen saat `dequeue()`?
3. Kapan kamu perlu memilih Deque daripada Queue biasa?
