---
type: Learning Lesson
title: 11 — Interpolasi Linear (Lerp), Remap & Kurva Easing
description: Interpolasi mencari nilai di antara dua titik yang diketahui. Dari satu rumus sederhana (Lerp), kita bisa membangun animasi UI yang halus, memetakan nilai metrik ke skala grafik, hingga membuat transisi gradasi warna.
tags:
  - math
status: active
generated:
  by: process:okf-bootstrap
  at: 2026-12-23T23:53:00+07:00
---

# 11 — Interpolasi Linear (Lerp), Remap & Kurva Easing

**Interpolasi** mencari nilai di antara dua titik yang diketahui. Dari satu rumus sederhana (**Lerp**), kita bisa membangun animasi UI yang halus, memetakan nilai metrik ke skala grafik, hingga membuat transisi gradasi warna.

---

## 1. Teori & Rumus Matematika → Kode

1. **Clamp (Membatasi Nilai ke Rentang `[min, max]`):**
   $$\operatorname{clamp}(x, a, b) = \min(b, \max(a, x))$$
2. **Linear Interpolation (`lerp`):**
   Untuk faktor kemajuan $t \in [0, 1]$ antara titik awal $a$ dan akhir $b$:
   $$\operatorname{lerp}(a, b, t) = a + t \cdot (b - a)$$
3. **Inverse Lerp & Remap:**
   Mengubah nilai $v$ dari rentang $[inMin, inMax]$ ke rentang baru $[outMin, outMax]$:
   $$t = \frac{v - inMin}{inMax - inMin}, \quad \text{output} = \operatorname{lerp}(outMin, outMax, t)$$
4. **Easing / Smoothstep (Agar Gerakan Tidak Kaku):**
   Mengganti $t$ linear dengan kurva non-linear, misalnya *Smoothstep*:
   $$s(t) = 3t^2 - 2t^3$$
   (Lambat di awal, cepat di tengah, melambat halus di akhir).

---

## 2. Contoh Sederhana (*Lerp*, *Inverse Lerp* & *Remap*)

### Pseudocode

```text
function lerp(a, b, t):
    return a + t * (b - a)

function inverseLerp(a, b, value):
    if a == b: return 0
    return (value - a) / (b - a)

function remap(value, inMin, inMax, outMin, outMax):
    t = clamp(inverseLerp(inMin, inMax, value), 0, 1)
    return lerp(outMin, outMax, t)
```

### Implementasi Kode Nyata (TypeScript)

```ts
const clamp = (val: number, min: number, max: number) => Math.min(max, Math.max(min, val))
const lerp = (a: number, b: number, t: number) => a + t * (b - a)

function remap(
  value: number,
  inMin: number,
  inMax: number,
  outMin: number,
  outMax: number,
): number {
  if (inMax === inMin) return outMin
  const t = clamp((value - inMin) / (inMax - inMin), 0, 1)
  return lerp(outMin, outMax, t)
}

// Contoh: Petakan suhu CPU 30°C..90°C ke tinggi bar chart 0px..200px
console.log(remap(60, 30, 90, 0, 200)) // 100px
```

---

## 3. Banyak Use Case Nyata di Pekerjaan SWE

### Use Case 1: Animasi UI & CSS `cubic-bezier(...)`
Ketika modal muncul atau halaman di-*scroll*, gerakan linear (`t`) terasa robotik. Mengubah `t` dengan fungsi easing (`easeOutCubic = 1 - (1 - t)^3` atau *Cubic Bezier*) membuat komponen UI terasa responsif dan natural.

### Use Case 2: *Color Gradient / Heatmap Interpolation*
Di dashboard monitoring atau kalender kontribusi (seperti GitHub), nilai `0..100` dipetakan ke warna antara `#eef2ff` (biru muda) dan `#4338ca` (indigo tua) dengan melakukan `lerp` pada masing-masing komponen R, G, dan B.

### Use Case 3: *Audio / Video Crossfade* & *Progress Bar*
Saat memutar dua trek audio bergantian atau menghitung posisi *scroll-linked animation* (misal header mengecil dari tinggi `80px` ke `56px` saat scroll `0px..120px`), `remap(scrollY, 0, 120, 80, 56)` menyelesaikan semuanya dalam satu baris matematika!

### Use Case 4: *Auto-Scaling / Dynamic Rate Adjustment*
Alih-alih melompat langsung dari 2 pod ke 20 pod atau menaikkan batas rate drastis, `lerp(currentLimit, targetLimit, 0.25)` menggeser kapasitas secara bertahap.

---

## 4. Contoh Lebih Kompleks: *RGB Color Lerp* + *Smoothstep*

### Implementasi Kode Nyata (Python)

```python
def smoothstep(t: float) -> float:
    t = max(0.0, min(1.0, t))
    return t * t * (3.0 - 2.0 * t)


def lerp_rgb(
    c1: tuple[int, int, int],
    c2: tuple[int, int, int],
    t: float,
) -> tuple[int, int, int]:
    eased = smoothstep(t)
    return (
        round(c1[0] + eased * (c2[0] - c1[0])),
        round(c1[1] + eased * (c2[1] - c1[1])),
        round(c1[2] + eased * (c2[2] - c1[2])),
    )


print(lerp_rgb((255, 255, 255), (37, 99, 235), 0.5))  # tepat di tengah
```

---

## 5. Cek Pemahaman

1. Mengapa `clamp(t, 0, 1)` penting sebelum memanggil `lerp` pada fungsi `remap`?
2. Apa perbedaan visual antara interpolasi linear (`t`) dan *Smoothstep* (`3t² - 2t³`) pada animasi UI?
3. Bagaimana rumus `remap` menggantikan puluhan `if/else` rentang saat menggambar bar chart atau warna heatmap?
