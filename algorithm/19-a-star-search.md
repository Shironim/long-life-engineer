---
type: Learning Lesson
title: 19 — A (A-Star) Search
description: A\ adalah pengembangan dari Dijkstra yang menambahkan fungsi heuristik h(node) (estimasi jarak ke tujuan) agar pencarian jalur terpendek langsung mengarah ke target, alih-alih menyebar ke segala arah.
tags:
  - algorithm
status: active
generated:
  by: process:okf-bootstrap
  at: 2026-12-23T23:53:00+07:00
---

# 19 — A* (A-Star) Search

**A\*** adalah pengembangan dari [Dijkstra](13-shortest-path-dijkstra.md) yang menambahkan **fungsi heuristik `h(node)`** (estimasi jarak ke tujuan) agar pencarian jalur terpendek langsung mengarah ke target, alih-alih menyebar ke segala arah.

---

## 1. Teori & Cara Kerja

Dijkstra memilih node berikutnya berdasarkan `g(n)` saja (jarak nyata dari titik awal). Akibatnya, jika kamu mencari rute dari Jakarta ke Bandung, Dijkstra juga ikut mengeksplorasi jalan ke arah Tangerang dan Merak!

A\* memilih node berikutnya dari Min-Heap berdasarkan skor gabungan:
`f(n) = g(n) + h(n)`
- `g(n)`: Biaya nyata yang sudah ditempuh dari `start` ke node `n`.
- `h(n)`: Estimasi biaya (*heuristic*) dari `n` ke `target` (misal **Manhattan Distance** untuk grid 4-arah, atau **Euclidean / Haversine Distance** untuk koordinat peta).

**Syarat agar A\* dijamin menemukan jalur optimal:**
Heuristik `h(n)` harus **admissible**—artinya estimasi `h(n)` **tidak pernah melebihi (*overestimate*)** biaya sebenarnya ke tujuan. (Jarak garis lurus antar dua titik koordinat tidak pernah lebih jauh dari jalan berkelok, sehingga selalu aman!).

| Algoritma | Fungsi Prioritas | Arah Eksplorasi | Dijamin Optimal? |
| :--- | :--- | :--- | :--- |
| BFS | Jumlah hop | Melebar merata (tanpa bobot) | Ya (unweighted) |
| Dijkstra | `g(n)` | Melebar merata (berbobot) | Ya (bobot `>= 0`) |
| **A\*** | `g(n) + h(n)` | **Terarah menuju target** | **Ya** (jika `h(n)` *admissible*) |

---

## 2. Contoh Sederhana (Grid 2D dengan *Manhattan Distance*)

**Masalah:** Cari jarak terpendek di peta grid `0` (jalan) dan `1` (rintangan/rak gudang) dari posisi `(0, 0)` ke `(row, col)`.

### Pseudocode

```text
function heuristic(a, b):
    return abs(a.row - b.row) + abs(a.col - b.col)

function aStar(grid, start, goal):
    pq = MinHeap([(heuristic(start, goal), 0, start)])
    gScore = Map({ start: 0 })

    while not pq.isEmpty():
        (f, g, curr) = pq.pop()
        if curr == goal: return g
        if g > gScore[curr]: continue

        for each nextPos in validNeighbors(grid, curr):
            tentativeG = g + 1
            if tentativeG < gScore.getOrDefault(nextPos, INFINITY):
                gScore[nextPos] = tentativeG
                fScore = tentativeG + heuristic(nextPos, goal)
                pq.push((fScore, tentativeG, nextPos))

    return -1
```

### Implementasi Kode Nyata (Python)

```python
import heapq


def a_star_grid(grid: list[list[int]], start: tuple[int, int], goal: tuple[int, int]) -> int:
    rows, cols = len(grid), len(grid[0])

    def h(pos: tuple[int, int]) -> int:
        return abs(pos[0] - goal[0]) + abs(pos[1] - goal[1])

    pq: list[tuple[int, int, tuple[int, int]]] = [(h(start), 0, start)]
    g_score: dict[tuple[int, int], int] = {start: 0}

    while pq:
        _, g, curr = heapq.heappop(pq)
        if curr == goal:
            return g
        if g > g_score.get(curr, float("inf")):
            continue

        for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            nr, nc = curr[0] + dr, curr[1] + dc
            if 0 <= nr < rows and 0 <= nc < cols and grid[nr][nc] == 0:
                nxt = (nr, nc)
                ng = g + 1
                if ng < g_score.get(nxt, float("inf")):
                    g_score[nxt] = ng
                    heapq.heappush(pq, (ng + h(nxt), ng, nxt))

    return -1


warehouse = [
    [0, 0, 0, 0],
    [1, 1, 0, 1],
    [0, 0, 0, 0],
]
print(a_star_grid(warehouse, (0, 0), (2, 3)))  # 5 langkah
```

---

## 3. Contoh Lebih Kompleks: *Weighted A\** & *Terrain Cost*

**Masalah:** Di gudang atau peta jalan raya, tidak semua segmen punya biaya yang sama—lorong sempit atau jalan macet punya bobot `3x` lebih mahal daripada lorong utama (`1`). Selain itu, pada graf jutaan titik di mana kecepatan jauh lebih penting daripada kesempurnaan 100%, kita bisa memakai *Weighted A\**: `f(n) = g(n) + w * h(n)` dengan `w > 1` (misal `1.2`) untuk menemukan rute yang sangat dekat ke optimal dalam waktu sepersekiannya.

---

## 4. Studi Kasus Nyata: *Warehouse Picker Routing* & *Navigation / Delivery Routing*

1. **Sistem Gudang E-Commerce (Fulfillment Center):** Ketika satu pesanan berisi 5 barang di lorong berbeda pada gudang seluas ribuan meter persegi, sistem memakai A\* untuk menghitung rute jalan terpendek antar-rak bagi pekerja gudang atau robot AGV, menghindari lorong yang sedang diblokir forklift.
2. **Aplikasi Peta & Logistik:** Mesin routing jalan seperti OSRM atau Valhalla menggabungkan A\* (dengan heuristik jarak geografis *Haversine*) dan hierarki jalan tol (*Contraction Hierarchies*) agar perhitungan rute lintas kota selesai dalam hitungan milidetik.

---

## 5. Cek Pemahaman

1. Apa perbedaan utama antara fungsi prioritas Dijkstra (`g(n)`) dan A\* (`g(n) + h(n)`)?
2. Apa yang terjadi jika kita menetapkan `h(n) = 0` untuk semua node pada A\*? (A\* berubah menjadi Dijkstra!).
3. Mengapa heuristik yang *overestimate* (menebak jarak lebih besar dari kenyataan) bisa membuat A\* melewati jalur yang sebenarnya lebih pendek?
