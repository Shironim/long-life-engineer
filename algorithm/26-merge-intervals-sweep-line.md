---
type: Learning Lesson
title: 26 — Merge Intervals & Sweep Line
description: Merge Intervals dan Sweep Line adalah pola untuk mengolah sekumpulan rentang (interval) seperti jadwal, sesi aktif, atau jendela waktu guna menyatukan rentang yang tumpang tindih atau menghitung jumlah kejadian bersamaan
tags:
  - algorithm
status: active
generated:
  by: process:okf-bootstrap
  at: 2026-12-23T23:53:00+07:00
---

# 26 — Merge Intervals & Sweep Line

**Merge Intervals** dan **Sweep Line** adalah pola untuk mengolah sekumpulan rentang (*interval*) seperti jadwal, sesi aktif, atau jendela waktu guna menyatukan rentang yang tumpang tindih atau menghitung jumlah kejadian bersamaan di setiap titik waktu.

---

## 1. Teori & Cara Kerja

Hampir semua masalah interval dimulai dengan **mengurutkan (*sorting*)** berdasarkan `start` (atau memecah interval menjadi titik `event` terpisah):
1. **Merge Intervals:** Urutkan interval berdasarkan `start` menaik. Dua interval `[a, b]` dan `[c, d]` (dengan `a ≤ c`) saling bertumpuk (*overlap*) jika dan hanya jika **`c ≤ b`**. Jika bertumpuk, gabungkan menjadi `[a, max(b, d)]`.
2. **Sweep Line (*Line Sweep*):** Ubah setiap interval `[start, end)` menjadi dua event: `(start, +1)` dan `(end, -1)`. Urutkan semua event berdasarkan waktu (jika waktu sama, proses `-1` sebelum `+1` untuk interval setengah terbuka `[start, end)`). Sapu dari kiri ke kanan sambil mengakumulasi `activeCount`.

| Pola | Kapan Dipakai | Kompleksitas Waktu | Kompleksitas Ruang |
| :--- | :--- | :--- | :--- |
| **Merge Intervals** | Menggabungkan rentang waktu yang overlap | `O(n log n)` | `O(n)` |
| **Sweep Line** | Menghitung kapasitas/konkurensi puncak (*Meeting Rooms II*) | `O(n log n)` | `O(n)` |

---

## 2. Contoh Sederhana (*Merge Overlapping Intervals*)

**Masalah:** Diberikan daftar rentang waktu `intervals`, gabungkan semua interval yang saling tumpang tindih.

### Pseudocode

```text
function mergeIntervals(intervals):
    if intervals is empty: return []
    sort intervals by start ascending

    merged = [intervals[0]]
    for i from 1 to length(intervals) - 1:
        last = merged[last]
        curr = intervals[i]
        if curr.start <= last.end:
            last.end = max(last.end, curr.end)
        else:
            merged.append(curr)

    return merged
```

### Implementasi Kode Nyata (TypeScript)

```ts
type Interval = [number, number]

// Time: O(n log n), Space: O(n)
function mergeIntervals(intervals: Interval[]): Interval[] {
  if (intervals.length === 0) return []

  const sorted = [...intervals].sort((a, b) => a[0] - b[0])
  const merged: Interval[] = [[...sorted[0]]]

  for (let i = 1; i < sorted.length; i++) {
    const last = merged[merged.length - 1]
    const [start, end] = sorted[i]
    if (start <= last[1]) {
      last[1] = Math.max(last[1], end)
    } else {
      merged.push([start, end])
    }
  }

  return merged
}

console.log(mergeIntervals([[1, 3], [2, 6], [8, 10], [15, 18]]))
// [[1, 6], [8, 10], [15, 18]]
```

---

## 3. Contoh Lebih Kompleks: *Sweep Line* untuk Konkurensi Puncak (*Meeting Rooms II*)

**Masalah:** Diberikan daftar jadwal meeting `[start, end)`, berapa **jumlah minimum ruang meeting** (atau worker server) yang dibutuhkan agar semua meeting dapat berjalan tanpa bentrok?

### Pseudocode

```text
function minMeetingRooms(intervals):
    events = []
    for each [start, end] in intervals:
        events.append((start, +1))
        events.append((end, -1))

    sort events by (time ascending, delta ascending) // -1 sebelum +1

    active = 0
    maxRooms = 0
    for each (time, delta) in events:
        active += delta
        maxRooms = max(maxRooms, active)

    return maxRooms
```

### Implementasi Kode Nyata (Go)

```go
package main

import (
	"fmt"
	"sort"
)

type event struct {
	time  int
	delta int
}

// Time: O(n log n), Space: O(n)
func minMeetingRooms(intervals [][2]int) int {
	events := make([]event, 0, len(intervals)*2)
	for _, iv := range intervals {
		events = append(events, event{iv[0], 1}, event{iv[1], -1})
	}

	sort.Slice(events, func(i, j int) bool {
		if events[i].time == events[j].time {
			return events[i].delta < events[j].delta // selesai (-1) sebelum mulai (+1)
		}
		return events[i].time < events[j].time
	})

	active, maxRooms := 0, 0
	for _, ev := range events {
		active += ev.delta
		if active > maxRooms {
			maxRooms = active
		}
	}
	return maxRooms
}

func main() {
	fmt.Println(minMeetingRooms([][2]int{{0, 30}, {5, 10}, {15, 20}})) // 2
}
```

---

## 4. Studi Kasus Nyata: *Downtime Aggregation & Peak Concurrent Users*

1. **Perhitungan SLA & Downtime:** Ketika beberapa alarm atau insiden terjadi tumpang tindih pada layanan yang sama, *Merge Intervals* menggabungkan durasi insiden yang bertumpuk agar total *downtime* tidak terhitung ganda.
2. **Audit Kapasitas Lisensi/Server:** Dari log sesi `(login_at, logout_at)`, *Sweep Line* menghitung jumlah pengguna aktif bersamaan (*peak concurrent sessions*) secara eksak dalam `O(n log n)` tanpa perlu membuat array per detik.

---

## 5. Cek Pemahaman

1. Mengapa pada *Merge Intervals* kita harus memperbarui `last.end = max(last.end, curr.end)`, bukan langsung `last.end = curr.end`?
2. Pada *Sweep Line* untuk interval setengah terbuka `[start, end)`, mengapa event `-1` harus diurutkan sebelum `+1` jika waktunya sama?
3. Bagaimana cara memodifikasi *Merge Intervals* untuk menyisipkan 1 interval baru ke dalam daftar interval yang sudah terurut dan tidak saling tumpang tindih dalam `O(n)`?
