---
type: Learning Lesson
title: 05 — Recursion (Rekursi & Call Stack)
description: Rekursi adalah teknik di mana sebuah fungsi memanggil dirinya sendiri untuk memecahkan masalah besar dengan memecahnya menjadi sub-masalah yang bentuknya identik tetapi ukurannya lebih kecil.
tags:
  - algorithm
status: active
generated:
  by: process:okf-bootstrap
  at: 2026-12-23T23:53:00+07:00
---

# 05 — Recursion (Rekursi & Call Stack)

**Rekursi** adalah teknik di mana sebuah fungsi memanggil dirinya sendiri untuk memecahkan masalah besar dengan memecahnya menjadi sub-masalah yang bentuknya identik tetapi ukurannya lebih kecil.

---

## 1. Teori & Cara Kerja

Setiap fungsi rekursif yang benar wajib memiliki dua komponen:
1. **Base Case:** Kondisi berhenti yang langsung mengembalikan hasil tanpa memanggil diri sendiri lagi. Tanpa ini, fungsi berjalan selamanya hingga memori habis (*Stack Overflow*).
2. **Recursive Case:** Memanggil fungsi yang sama dengan argumen yang **mendekati base case**.

Di balik layar, setiap pemanggilan fungsi mendorong sebuah **Stack Frame** (berisi parameter, variabel lokal, dan alamat kembali) ke **Call Stack**. Karena itu:
- Rekursi sedalam `d` memakan ruang memori **`O(d)`** di call stack.
- Di bahasa tanpa *Tail Call Optimization* (seperti Python, JS/TS, Go, Java), rekursi yang terlalu dalam (misalnya `d > 10.000` pada linked list panjang) akan menyebabkan crash `Maximum call stack size exceeded`. Untuk struktur linear yang sangat dalam, ubah ke **loop iteratif** (atau pakai *explicit stack*).

| Aspek | Rekursi | Iterasi (Loop) |
| :--- | :--- | :--- |
| Keterbacaan untuk struktur bercabang (Tree/JSON/Folder) | Sangat tinggi & alami | Lebih bertele-tele (butuh stack manual) |
| Risiko *Stack Overflow* | Ada jika kedalaman tidak dibatasi | Tidak ada |
| Overhead memori | `O(d)` frame di Call Stack | `O(1)` (kecuali pakai explicit stack) |

---

## 2. Contoh Sederhana

**Masalah:** Hitung total ukuran semua file di dalam struktur folder bersarang (*nested directories*).

### Pseudocode

```text
function totalFolderSize(node):
    if node.type == "FILE":
        return node.size              // Base case

    sum = 0
    for each child in node.children:
        sum = sum + totalFolderSize(child)  // Recursive case
    return sum
```

### Implementasi Kode Nyata (TypeScript)

```ts
type FileSystemNode =
  | { type: 'file'; name: string; sizeBytes: number }
  | { type: 'dir'; name: string; children: FileSystemNode[] }

function totalSizeBytes(node: FileSystemNode): number {
  if (node.type === 'file') {
    return node.sizeBytes
  }

  let total = 0
  for (const child of node.children) {
    total += totalSizeBytes(child)
  }
  return total
}
```

---

## 3. Contoh Lebih Kompleks: *Deep Redact* Field Sensitif pada Payload JSON Bersarang

**Masalah:** Sebelum menulis request body atau webhook payload ke log aplikasi, semua field sensitif (`password`, `token`, `secret`) harus disensor menjadi `"[REDACTED]"`—termasuk jika field itu berada di dalam objek bersarang atau array of objects dengan kedalaman tak tentu. Kita juga tambahkan batas `maxDepth` agar payload yang terlalu dalam tidak memicu *stack overflow*.

### Pseudocode

```text
function redactSecrets(value, sensitiveKeys, depth, maxDepth):
    if depth > maxDepth:
        return "[MAX_DEPTH_EXCEEDED]"

    if value is Array:
        return [redactSecrets(item, sensitiveKeys, depth + 1, maxDepth) for item in value]

    if value is Object:
        clean = {}
        for each (k, v) in value:
            if lowercase(k) in sensitiveKeys:
                clean[k] = "[REDACTED]"
            else:
                clean[k] = redactSecrets(v, sensitiveKeys, depth + 1, maxDepth)
        return clean

    return value  // Base case: primitif (string, number, boolean, null)
```

### Implementasi Kode Nyata (Python)

```python
from typing import Any

SENSITIVE_KEYS = {"password", "token", "api_key", "secret"}


def redact_secrets(value: Any, depth: int = 0, max_depth: int = 32) -> Any:
    if depth > max_depth:
        return "[MAX_DEPTH_EXCEEDED]"

    if isinstance(value, list):
        return [redact_secrets(item, depth + 1, max_depth) for item in value]

    if isinstance(value, dict):
        return {
            k: "[REDACTED]" if k.lower() in SENSITIVE_KEYS else redact_secrets(v, depth + 1, max_depth)
            for k, v in value.items()
        }

    return value
```

---

## 4. Studi Kasus Nyata: *Nested Comment Thread* & *Permission Inheritance*

Di aplikasi seperti Reddit, GitHub Discussions, atau Slack thread, komentar bisa memiliki balasan yang juga memiliki balasan lagi tanpa batas level yang kaku (atau dibatasi UI maksimal 10 level).

**Mengapa Rekursi menjadi tulang punggungnya:**
- Struktur data balasan berbentuk **Tree** (*self-referential*: `Comment` punya `replies: Comment[]`).
- Baik saat menghitung jumlah total balasan di sebuah thread, merender komponen UI bersarang, maupun melakukan *soft-delete* berantai di domain logic, rekursi memproses setiap node dengan aturan yang sama persis tanpa peduli berapa tingkat kedalamannya.
- **Guardrail produksi:** Selalu terapkan batas kedalaman (`maxDepth`) saat memproses input dari user agar payload rekursif yang dibuat sengaja oleh penyerang (*DoS via deeply nested JSON*) tidak menjatuhkan server.

---

## 5. Cek Pemahaman

1. Apa dua komponen wajib pada setiap fungsi rekursif agar tidak mengalami *Stack Overflow*?
2. Mengapa rekursi sangat cocok untuk memproses JSON/Tree, tetapi berisiko untuk Linked List berisi 100.000 node?
3. Mengapa *guardrail* `maxDepth` penting saat melakukan traversal rekursif pada input JSON dari API publik?
