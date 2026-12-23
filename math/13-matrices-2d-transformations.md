---
type: Learning Lesson
title: 13 — Matriks, Transformasi 2D & Markov Chain
description: Matriks adalah tabel angka 2D yang merepresentasikan transformasi ruang, tabel transisi probabilitas, atau filter konvolusi. Dalam source code, perkalian matriks menyederhanakan rangkaian rotasi/zoom menjadi satu operasi
tags:
  - math
status: active
generated:
  by: process:okf-bootstrap
  at: 2026-12-23T23:53:00+07:00
---

# 13 — Matriks, Transformasi 2D & Markov Chain

**Matriks** adalah tabel angka 2D yang merepresentasikan transformasi ruang, tabel transisi probabilitas, atau filter konvolusi. Dalam source code, perkalian matriks menyederhanakan rangkaian rotasi/zoom menjadi **satu operasi tunggal** dan menjadi dasar pemrosesan gambar serta prediksi alur user.

---

## 1. Teori & Rumus Matematika → Kode

1. **Perkalian Matriks ($C = A \times B$):**
   $$C_{i, j} = \sum_{k} A_{i, k} \cdot B_{k, j}$$
   Banyak transformasi berurutan (geser → putar → perbesar) dapat digabungkan lebih dulu menjadi **satu matriks gabungan**!
2. **Matriks Rotasi 2D (sebesar sudut $\theta$ radian):**
   $$\begin{bmatrix} x' \\ y' \end{bmatrix} = \begin{bmatrix} \cos\theta & -\sin\theta \\ \sin\theta & \cos\theta \end{bmatrix} \begin{bmatrix} x \\ y \end{bmatrix}$$
3. **Transpose Matriks ($M^T_{j, i} = M_{i, j}$):**
   Menukar baris menjadi kolom (sangat umum saat mengolah tabel data CSV/pivot atau memutar gambar 90°).

---

## 2. Contoh Sederhana: Rotasi Titik 2D & Transpose Tabel

### Pseudocode

```text
function rotatePoint(x, y, angleRad):
    cosA = cos(angleRad)
    sinA = sin(angleRad)
    return (x * cosA - y * sinA, x * sinA + y * cosA)
```

### Implementasi Kode Nyata (TypeScript)

```ts
function rotatePoint(
  x: number,
  y: number,
  angleDegrees: number,
): { x: number; y: number } {
  const rad = (angleDegrees * Math.PI) / 180
  const cosA = Math.cos(rad)
  const sinA = Math.sin(rad)
  return {
    x: x * cosA - y * sinA,
    y: x * sinA + y * cosA,
  }
}

function transpose<T>(matrix: T[][]): T[][] {
  if (matrix.length === 0) return []
  const rows = matrix.length
  const cols = matrix[0].length
  return Array.from({ length: cols }, (_, c) =>
    Array.from({ length: rows }, (_, r) => matrix[r][c]),
  )
}
```

---

## 3. Banyak Use Case Nyata di Pekerjaan SWE

### Use Case 1: *Canvas / Map / CSS Transform* (`matrix(a, b, c, d, tx, ty)`)
Di aplikasi desain (Figma, Excalidraw), PDF renderer, atau peta interaktif, ribuan objek digeser (*pan*), diperbesar (*zoom*), dan diputar (*rotate*) setiap frame. Menggabungkan transformasi lewat **Matriks Affine 3×3** membuat posisi layar dihitung sangat cepat dan mudah dibalik (*matrix inverse*) untuk mengubah koordinat klik mouse kembali ke koordinat kanvas.

### Use Case 2: *Image Processing* dengan *Convolution Kernel* (Blur / Sharpen)
Filter gambar (blur, deteksi tepi, penajaman) bekerja dengan menggeser matriks kecil 3×3 (*kernel*) di atas matriks piksel gambar dan mengambil jumlah perkalian elemennya.

### Use Case 3: *Pivot Data / Columnar Analytics* (Transpose)
Mengubah data berorientasi baris (hasil query SQL) menjadi orientasi kolom untuk library chart atau format ekspor tertentu.

### Use Case 4: *Markov Chain Transition Matrix* untuk Prediksi Funnel
Jika matriks $P_{i, j}$ menyimpan peluang user berpindah dari halaman $i$ ke halaman $j$ (misal dari `Product` → `Cart` = 0.25, `Cart` → `Checkout` = 0.60), mengalikan vektor distribusi awal dengan $P^k$ memprediksi di halaman mana user berada setelah $k$ klik—dipakai untuk *prefetching* halaman berikutnya atau analisis drop-off funnel!

---

## 4. Contoh Lebih Kompleks: *2D Box Blur* Menggunakan *Convolution Kernel*

### Implementasi Kode Nyata (Python)

```python
def apply_box_blur(image: list[list[int]]) -> list[list[int]]:
    rows, cols = len(image), len(image[0])
    out = [[0] * cols for _ in range(rows)]

    for r in range(rows):
        for c in range(cols):
            total = 0
            count = 0
            for dr in (-1, 0, 1):
                for dc in (-1, 0, 1):
                    nr, nc = r + dr, c + dc
                    if 0 <= nr < rows and 0 <= nc < cols:
                        total += image[nr][nc]
                        count += 1
            out[r][c] = round(total / count)
    return out
```

---

## 5. Cek Pemahaman

1. Apa keuntungan menggabungkan translasi, skala, dan rotasi ke dalam satu matriks transformasi sebelum menerapkannya ke 10.000 titik?
2. Bagaimana matriks *inverse* dipakai saat pengguna mengklik elemen di kanvas yang sedang di-zoom dan di-pan?
3. Pada *Markov Chain Transition Matrix*, apa syarat jumlah nilai di setiap baris matriksnya? (Harus berjumlah `1.0` karena merepresentasikan total probabilitas transisi dari satu state).
