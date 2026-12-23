---
type: Learning Lesson
title: 27 — Two Heaps & K-Way Merge
description: "Two Heaps dan K-Way Merge adalah dua pola algoritma berbasis Priority Queue (Heap) untuk mengelola aliran data terurut: Two Heaps menjaga nilai tengah (median) secara dinamis, sedangkan K-Way Merge menggabungkan k sumber"
tags:
  - algorithm
status: active
generated:
  by: process:okf-bootstrap
  at: 2026-12-23T23:53:00+07:00
---

# 27 — Two Heaps & K-Way Merge

**Two Heaps** dan **K-Way Merge** adalah dua pola algoritma berbasis *Priority Queue (Heap)* untuk mengelola aliran data terurut: *Two Heaps* menjaga nilai tengah (*median*) secara dinamis, sedangkan *K-Way Merge* menggabungkan `k` sumber data terurut secara efisien.

---

## 1. Teori & Cara Kerja

### A. Pola *Two Heaps* (*Streaming Median*)
Untuk mengetahui **median** dari aliran angka yang terus masuk tanpa melakukan *sorting* ulang `O(n log n)` setiap kali ada data baru:
- Simpan **separuh nilai lebih kecil** di dalam **Max-Heap** (`low`).
- Simpan **separuh nilai lebih besar** di dalam **Min-Heap** (`high`).
- Jaga dua invarian:
  1. Setiap elemen di `low` ≤ setiap elemen di `high`.
  2. Selisih ukuran `len(low) - len(high)` selalu `0` atau `1`.
- Hasilnya:
  - Menambah angka baru (`addNum`): **`O(log n)`**.
  - Mengambil median (`findMedian`): **`O(1)`** (puncak `low`, atau rata-rata puncak `low` dan `high`).

### B. Pola *K-Way Merge*
Jika ada `k` array/stream yang masing-masing sudah terurut dan total seluruh elemen adalah `N`:
- Menggabungkan secara naif lalu *sort* butuh `O(N log N)`.
- Dengan memasukkan **1 elemen terdepan dari setiap array** ke dalam **Min-Heap berukuran `k`**:
  - Setiap langkah mengambil elemen terkecil dari heap (`O(log k)`), lalu memasukkan elemen berikutnya dari array asal tersebut.
  - Total waktu turun menjadi **`O(N log k)`** dengan memori heap hanya **`O(k)`**.

---

## 2. Contoh Sederhana (*K-Way Merge*: Gabungkan `k` Array Terurut)

**Masalah:** Diberikan `k` daftar log yang masing-masing sudah terurut berdasarkan timestamp, gabungkan menjadi satu daftar terurut.

### Pseudocode

```text
function mergeKSorted(lists):
    minHeap = empty min-heap of (value, listIdx, elemIdx)
    for listIdx from 0 to length(lists) - 1:
        if lists[listIdx] is not empty:
            minHeap.push((lists[listIdx][0], listIdx, 0))

    result = []
    while minHeap is not empty:
        (val, lIdx, eIdx) = minHeap.pop()
        result.append(val)
        if eIdx + 1 < length(lists[lIdx]):
            minHeap.push((lists[lIdx][eIdx + 1], lIdx, eIdx + 1))

    return result
```

### Implementasi Kode Nyata (Python)

```python
import heapq

# Time: O(N log k), Space: O(k) untuk heap
def merge_k_sorted(lists: list[list[int]]) -> list[int]:
    min_heap: list[tuple[int, int, int]] = []
    for list_idx, arr in enumerate(lists):
        if arr:
            heapq.heappush(min_heap, (arr[0], list_idx, 0))

    result: list[int] = []
    while min_heap:
        val, list_idx, elem_idx = heapq.heappop(min_heap)
        result.append(val)
        next_idx = elem_idx + 1
        if next_idx < len(lists[list_idx]):
            heapq.heappush(min_heap, (lists[list_idx][next_idx], list_idx, next_idx))

    return result


print(merge_k_sorted([[1, 4, 7], [2, 5, 8], [3, 6, 9]]))
# [1, 2, 3, 4, 5, 6, 7, 8, 9]
```

---

## 3. Contoh Lebih Kompleks: *Two Heaps* (*Median from Data Stream*)

**Masalah:** Rancang struktur `MedianFinder` yang mendukung `addNum(x)` dan `findMedian()` secara *real-time* saat angka datang satu per satu.

### Pseudocode

```text
class MedianFinder:
    low = empty Max-Heap   // separuh kecil
    high = empty Min-Heap  // separuh besar

    function addNum(num):
        low.push(num)
        high.push(low.pop())          // pastikan semua di low <= semua di high
        if high.size() > low.size():
            low.push(high.pop())      // jaga len(low) >= len(high)

    function findMedian():
        if low.size() > high.size():
            return low.top()
        return (low.top() + high.top()) / 2.0
```

### Implementasi Kode Nyata (Python)

```python
import heapq


class MedianFinder:
    def __init__(self) -> None:
        self.low: list[int] = []   # Max-Heap (simpan nilai negatif)
        self.high: list[int] = []  # Min-Heap

    # Time: O(log n)
    def add_num(self, num: int) -> None:
        heapq.heappush(self.low, -num)
        heapq.heappush(self.high, -heapq.heappop(self.low))
        if len(self.high) > len(self.low):
            heapq.heappush(self.low, -heapq.heappop(self.high))

    # Time: O(1)
    def find_median(self) -> float:
        if len(self.low) > len(self.high):
            return float(-self.low[0])
        return (-self.low[0] + self.high[0]) / 2.0


mf = MedianFinder()
for x in [10, 20, 30, 40]:
    mf.add_num(x)
print(mf.find_median())  # 25.0
```

---

## 4. Studi Kasus Nyata: *External Merge Sort & Distributed Log Aggregation*

1. **External Sort untuk File 100 GB:** Ketika data terlalu besar untuk RAM, file dipecah menjadi `k` *chunk* yang diurutkan terpisah di disk, lalu digabung menjadi satu file terurut menggunakan **K-Way Merge** yang hanya menyimpan `k` elemen aktif di RAM.
2. **Real-Time Telemetry p50 (Median) Latency:** Layanan monitoring yang menerima metrik latensi terus-menerus dapat menghitung median eksak secara inkremental dengan *Two Heaps* (atau *Quickselect* untuk batch periodik).

---

## 5. Cek Pemahaman

1. Pada `MedianFinder`, mengapa `addNum` selalu mendorong angka ke `low`, memindahkan puncaknya ke `high`, lalu menyeimbangkan kembali jika `len(high) > len(low)`?
2. Jika terdapat `N = 10.000.000` elemen tersebar di `k = 16` partisi terurut, mengapa *K-Way Merge* jauh lebih cepat daripada menggabungkan lalu *sorting* ulang?
3. Bagaimana cara menemukan **Top-K elemen terbesar** dari stream tanpa batas? (Lihat juga [Heap / Priority Queue](../data-structure/09-heap-priority-queue.md#L77)).
