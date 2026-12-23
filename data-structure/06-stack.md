---
type: Learning Lesson
title: 06 — Stack
description: "Stack adalah struktur data linear dengan prinsip LIFO (Last-In, First-Out): elemen yang terakhir masuk adalah elemen yang pertama keluar. Kamu hanya berinteraksi dengan satu ujung yang disebut top."
tags:
  - data-structure
status: active
generated:
  by: process:okf-bootstrap
  at: 2026-12-23T23:53:00+07:00
---

# 06 — Stack

Stack adalah struktur data linear dengan prinsip **LIFO (*Last-In, First-Out*)**: elemen yang terakhir masuk adalah elemen yang pertama keluar. Kamu hanya berinteraksi dengan satu ujung yang disebut **top**.

---

## 1. Teori & Cara Kerja

Bayangkan tumpukan piring: piring baru selalu ditaruh di paling atas (`push`), dan saat mengambil piring, kamu mengambil yang paling atas (`pop`) atau sekadar mengintipnya (`peek`). Di balik layar, Stack biasanya diimplementasikan memakai **Dynamic Array** (ujung kanan adalah `top`) sehingga `push` dan `pop` hanya menambah/mengurangi elemen terakhir tanpa menggeser elemen lain.

| Operasi | Kompleksitas Waktu | Penjelasan |
| :--- | :--- | :--- |
| `push(x)` | `O(1)` *amortized* | Tambah elemen ke puncak stack |
| `pop()` | `O(1)` | Ambil dan hapus elemen teratas |
| `peek()` / `top()` | `O(1)` | Baca elemen teratas tanpa menghapus |
| `isEmpty()` | `O(1)` | Cek apakah stack kosong |

**Kapan dipakai:**
- Melacak konteks bersarang (*nested context*): HTML/JSON/bracket parsing, evaluasi ekspresi matematika.
- Menyimpan riwayat langkah yang bisa dibatalkan (*Undo/Redo*, riwayat navigasi halaman).
- Mekanisme **Call Stack** di runtime bahasa pemrograman dan algoritma [DFS](../algorithm/07-bfs-dfs.md) iteratif.

**Kapan dihindari:**
- Butuh mengambil elemen yang paling lama menunggu (*First-In, First-Out*). Gunakan [Queue](07-queue-deque.md).
- Butuh mencari elemen di tengah tumpukan.

---

## 2. Contoh Sederhana

**Masalah:** Validasi apakah string kurung `()[]{}` seimbang dan tertutup dengan urutan yang benar (seperti validator sintaks JSON/kode).

### Pseudocode

```text
function isValidBrackets(text):
    stack = new Stack()
    pairs = { ")": "(", "]": "[", "}": "{" }

    for each ch in text:
        if ch in ["(", "[", "{"]:
            stack.push(ch)
        else if ch in pairs:
            if stack.isEmpty() or stack.pop() != pairs[ch]:
                return false

    return stack.isEmpty()
```

### Implementasi Kode Nyata (Python)

```python
def is_valid_brackets(text: str) -> bool:
    stack: list[str] = []
    pairs = {")": "(", "]": "[", "}": "{"}

    for ch in text:
        if ch in "([{":
            stack.append(ch)
        elif ch in pairs:
            if not stack or stack.pop() != pairs[ch]:
                return False

    return len(stack) == 0


print(is_valid_brackets("{[()]}"))  # True
print(is_valid_brackets("{[(])}"))  # False
```

---

## 3. Contoh Lebih Kompleks: *Monotonic Stack* untuk Mencari Lonjakan Berikutnya

**Masalah:** Diberikan data latensi API per menit `[120, 110, 115, 180, 90]`, untuk setiap menit hitung **berapa menit lagi** sampai muncul latensi yang lebih tinggi (*Next Greater Element*).

Brute force memakai nested loop `O(n²)`. Dengan **Monotonic Decreasing Stack** (stack yang isinya selalu menurun), setiap elemen hanya masuk ke stack satu kali dan keluar paling banyak satu kali—total waktu **`O(n)`**.

### Pseudocode

```text
function minutesUntilHigherLatency(latencies):
    n = length(latencies)
    result = array of size n filled with 0
    stack = new Stack() // menyimpan indeks

    for i from 0 to n - 1:
        while not stack.isEmpty() and latencies[i] > latencies[stack.peek()]:
            prevIndex = stack.pop()
            result[prevIndex] = i - prevIndex
        stack.push(i)

    return result
```

### Implementasi Kode Nyata (Go)

```go
package main

import "fmt"

func minutesUntilHigherLatency(latencies []int) []int {
	res := make([]int, len(latencies))
	stack := make([]int, 0, len(latencies)) // menyimpan indeks

	for i, val := range latencies {
		for len(stack) > 0 && val > latencies[stack[len(stack)-1]] {
			prevIdx := stack[len(stack)-1]
			stack = stack[:len(stack)-1]
			res[prevIdx] = i - prevIdx
		}
		stack = append(stack, i)
	}
	return res
}

func main() {
	fmt.Println(minutesUntilHigherLatency([]int{120, 110, 115, 180, 90}))
	// Output: [3 1 1 0 0]
}
```

---

## 4. Studi Kasus Nyata: *Undo/Redo History* pada Rich Text / Canvas Editor

Di aplikasi seperti Notion, Figma, atau CMS editor, pengguna bisa mengedit teks, membatalkan perubahan (`Ctrl+Z`), lalu mengembalikannya (`Ctrl+Y`).

**Mengapa dua Stack (`undoStack` dan `redoStack`) menjadi tulang punggungnya:**
- Setiap aksi baru (`apply`) mendorong *snapshot* atau *command* ke `undoStack`, lalu **mengosongkan `redoStack`** (karena cabang riwayat baru dimulai).
- `undo()` mem-`pop` dari `undoStack` dan mem-`push` ke `redoStack` dalam **`O(1)`**.
- `redo()` mem-`pop` dari `redoStack` dan mem-`push` kembali ke `undoStack` dalam **`O(1)`**.

```ts
class UndoRedoManager<TState> {
  private undoStack: TState[] = []
  private redoStack: TState[] = []

  constructor(private currentState: TState, private readonly maxHistory = 100) {}

  commit(nextState: TState): void {
    this.undoStack.push(this.currentState)
    if (this.undoStack.length > this.maxHistory) {
      this.undoStack.shift() // jaga batas memori agar tidak tak terbatas
    }
    this.currentState = nextState
    this.redoStack = [] // cabang riwayat baru membatalkan redo sebelumnya
  }

  undo(): TState {
    const prev = this.undoStack.pop()
    if (prev === undefined) return this.currentState

    this.redoStack.push(this.currentState)
    this.currentState = prev
    return this.currentState
  }

  redo(): TState {
    const next = this.redoStack.pop()
    if (next === undefined) return this.currentState

    this.undoStack.push(this.currentState)
    this.currentState = next
    return this.currentState
  }
}
```

---

## 5. Cek Pemahaman

1. Mengapa `array.push` + `array.pop` di ujung kanan lebih baik untuk Stack dibanding menambah/menghapus di indeks `0`?
2. Apa yang terjadi pada `redoStack` saat user melakukan aksi edit baru setelah sempat menekan `Undo`?
3. Bagaimana *Call Stack* menyebabkan `StackOverflowError` jika sebuah fungsi rekursif tidak memiliki *base case* yang valid?
