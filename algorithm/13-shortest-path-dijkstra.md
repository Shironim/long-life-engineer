---
type: Learning Lesson
title: 13 — Shortest Path (Dijkstra)
description: Algoritma Dijkstra mencari jalur dengan total bobot (jarak/biaya/latensi) terkecil dari satu node awal ke semua node lain pada Weighted Graph dengan syarat semua bobot edge bernilai non-negatif (>= 0).
tags:
  - algorithm
status: active
generated:
  by: process:okf-bootstrap
  at: 2026-12-23T23:53:00+07:00
---

# 13 — Shortest Path (Dijkstra)

**Algoritma Dijkstra** mencari jalur dengan **total bobot (jarak/biaya/latensi) terkecil** dari satu node awal ke semua node lain pada **Weighted Graph** dengan syarat **semua bobot edge bernilai non-negatif (`>= 0`)**.

---

## 1. Teori & Cara Kerja

Mengapa [BFS](07-bfs-dfs.md) biasa tidak cukup? BFS menganggap semua langkah punya bobot sama (`1`). Jika rute `A -> B` berbiaya `100` (1 hop) dan rute `A -> C -> B` berbiaya `2 + 3 = 5` (2 hop), BFS akan salah memilih `A -> B` karena lebih sedikit hop.

Dijkstra memperbaikinya dengan **Greedy + [Min-Heap / Priority Queue](../data-structure/09-heap-priority-queue.md)**:
1. Set jarak awal `dist[start] = 0` dan semua node lain `INFINITY`.
2. Masukkan `(0, start)` ke Min-Heap.
3. Selama Heap tidak kosong, ambil node `u` dengan jarak sementara **paling kecil**.
4. Jika jarak yang diambil dari Heap sudah lebih besar dari `dist[u]` yang tercatat (entri usang/*stale*), lewati.
5. Untuk setiap tetangga `v` dengan bobot `w`: jika `dist[u] + w < dist[v]`, perbarui `dist[v] = dist[u] + w` (*relaxation*) dan dorong `(dist[v], v)` ke Min-Heap.

**Kompleksitas:** **`O((V + E) log V)`** menggunakan Binary Heap.
**Batasan mutlak:** Jika ada edge berbobot **negatif**, Dijkstra bisa memberi jawaban salah (untuk bobot negatif, gunakan *Bellman-Ford*).

---

## 2. Contoh Sederhana

**Masalah:** Hitung total latensi minimum dari `gateway` ke seluruh service lain pada jaringan berbobot.

### Pseudocode

```text
function dijkstra(graph, start):
    dist = Map(node -> INFINITY)
    dist[start] = 0
    pq = MinHeap([(0, start)])

    while not pq.isEmpty():
        (d, u) = pq.pop()
        if d > dist[u]: continue // entri lama yang sudah kalah cepat

        for each (v, weight) in graph[u]:
            if d + weight < dist[v]:
                dist[v] = d + weight
                pq.push((dist[v], v))

    return dist
```

### Implementasi Kode Nyata (Python)

```python
import heapq


def dijkstra(graph: dict[str, list[tuple[str, int]]], start: str) -> dict[str, int]:
    dist: dict[str, int] = {start: 0}
    pq: list[tuple[int, str]] = [(0, start)]

    while pq:
        curr_dist, u = heapq.heappop(pq)
        if curr_dist > dist.get(u, float("inf")):
            continue

        for v, weight in graph.get(u, []):
            new_dist = curr_dist + weight
            if new_dist < dist.get(v, float("inf")):
                dist[v] = new_dist
                heapq.heappush(pq, (new_dist, v))

    return dist


network = {
    "gateway": [("sg-1", 10), ("id-1", 50)],
    "sg-1": [("tokyo", 25)],
    "id-1": [("tokyo", 5)],
    "tokyo": [],
}
print(dijkstra(network, "gateway"))
# {'gateway': 0, 'sg-1': 10, 'id-1': 50, 'tokyo': 35}
```

---

## 3. Contoh Lebih Kompleks: Rekonstruksi Rute Terbaik (`parent` Map)

**Masalah:** Di dunia nyata, kita bukan hanya butuh tahu *"biaya minimumnya Rp35.000"*, tetapi juga **rute node mana saja yang dilewati** (`["gateway", "sg-1", "tokyo"]`).

### Implementasi Kode Nyata (Go)

```go
package main

import (
	"container/heap"
	"fmt"
)

type Edge struct {
	To     string
	Weight int
}

type item struct {
	node string
	dist int
}

type minPQ []item
func (h minPQ) Len() int           { return len(h) }
func (h minPQ) Less(i, j int) bool { return h[i].dist < h[j].dist }
func (h minPQ) Swap(i, j int)      { h[i], h[j] = h[j], h[i] }
func (h *minPQ) Push(x any)        { *h = append(*h, x.(item)) }
func (h *minPQ) Pop() any {
	old := *h
	x := old[len(old)-1]
	*h = old[:len(old)-1]
	return x
}

func shortestPath(graph map[string][]Edge, start, target string) (int, []string) {
	dist := map[string]int{start: 0}
	parent := map[string]string{}
	pq := &minPQ{{node: start, dist: 0}}
	heap.Init(pq)

	for pq.Len() > 0 {
		curr := heap.Pop(pq).(item)
		if curr.node == target {
			break // Bisa berhenti lebih awal saat target di-pop!
		}
		if curr.dist > dist[curr.node] {
			continue
		}
		for _, e := range graph[curr.node] {
			nd := curr.dist + e.Weight
			if old, ok := dist[e.To]; !ok || nd < old {
				dist[e.To] = nd
				parent[e.To] = curr.node
				heap.Push(pq, item{node: e.To, dist: nd})
			}
		}
	}

	cost, ok := dist[target]
	if !ok {
		return -1, nil
	}

	var path []string
	for curr := target; curr != ""; curr = parent[curr] {
		path = append([]string{curr}, path...)
		if curr == start {
			break
		}
	}
	return cost, path
}

func main() {
	g := map[string][]Edge{
		"JKT": {{"BDG", 3}, {"SMG", 8}},
		"BDG": {{"YOG", 6}},
		"SMG": {{"YOG", 2}},
	}
	fmt.Println(shortestPath(g, "JKT", "YOG")) // 9 [JKT BDG YOG]
}
```

---

## 4. Studi Kasus Nyata: *Multi-Hop Currency / Payment Routing* & *Network Routing*

1. **Routing Jaringan (OSPF) & Peta Logistik:** Router jaringan komputer (protokol OSPF) menggunakan Dijkstra untuk menghitung rute paket dengan total latensi terkecil antar router ketika ada satu jalur kabel yang putus atau melambat.
2. **Pemilihan Jalur Pengiriman / Hub Logistik:** Jika pengiriman dari gudang A ke kota D bisa melewati hub B atau hub C dengan tarif/waktu transit berbeda per segmen, Dijkstra menemukan kombinasi hub dengan biaya atau durasi total paling rendah.

---

## 5. Cek Pemahaman

1. Mengapa Dijkstra wajib berhenti atau mengabaikan entri Heap yang `currDist > dist[u]`?
2. Mengapa kita aman melakukan *early exit* (`break`) tepat saat node `target` di-**pop** dari Min-Heap, bukan saat `target` pertama kali disentuh oleh tetangganya?
3. Apa yang menyebabkan Dijkstra gagal jika terdapat edge dengan bobot negatif?
