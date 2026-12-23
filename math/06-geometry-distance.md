---
type: Learning Lesson
title: 06 — Geometri Koordinat, Haversine & Bounding Box
description: Rumus geometri mengubah koordinat posisi (x, y di layar UI atau latitude, longitude di peta bumi) menjadi deteksi tabrakan, filter area, dan pencarian lokasi terdekat.
tags:
  - math
status: active
generated:
  by: process:okf-bootstrap
  at: 2026-12-23T23:53:00+07:00
---

# 06 — Geometri Koordinat, Haversine & Bounding Box

Rumus **geometri** mengubah koordinat posisi (`x, y` di layar UI atau `latitude, longitude` di peta bumi) menjadi deteksi tabrakan, filter area, dan pencarian lokasi terdekat.

---

## 1. Teori & Rumus Matematika → Kode

1. **Euclidean Distance (Jarak Lurus 2D):**
   $$d = \sqrt{(x_2 - x_1)^2 + (y_2 - y_1)^2}$$
   **Tips performa:** Jika kamu hanya ingin *membandingkan* mana yang lebih dekat (tanpa butuh angka jarak pastinya), **hilangkan `sqrt()`**! Membandingkan $dx^2 + dy^2$ memberi urutan persis sama dan jauh lebih cepat.
2. **Haversine Formula (Jarak di Permukaan Bola Bumi):**
   Bumi melengkung, bukan bidang datar. Untuk menghitung jarak akurat antara dua koordinat GPS $(\phi_1, \lambda_1)$ dan $(\phi_2, \lambda_2)$ dalam kilometer ($R \approx 6371\text{ km}$):
   $$a = \sin^2\left(\frac{\Delta\phi}{2}\right) + \cos(\phi_1)\cos(\phi_2)\sin^2\left(\frac{\Delta\lambda}{2}\right)$$
   $$d = 2 R \cdot \operatorname{atan2}(\sqrt{a}, \sqrt{1-a})$$
3. **AABB (*Axis-Aligned Bounding Box*) Overlap:**
   Dua persegi panjang `A` dan `B` bertabrakan jika dan hanya jika keduanya tumpang tindih di sumbu X **DAN** di sumbu Y:
   `A.left < B.right && A.right > B.left && A.top < B.bottom && A.bottom > B.top`.

---

## 2. Contoh Sederhana: *AABB Collision* untuk UI & Canvas

**Masalah:** Di editor visual (seperti Figma atau fitur *drag-and-drop* kartu), cek apakah kotak seleksi mouse bersentuhan dengan elemen di canvas.

### Pseudocode

```text
function boxesOverlap(a, b):
    return (a.x < b.x + b.width)  and (a.x + a.width > b.x)
       and (a.y < b.y + b.height) and (a.y + a.height > b.y)
```

### Implementasi Kode Nyata (TypeScript)

```ts
interface Rect {
  x: number
  y: number
  width: number
  height: number
}

function rectsOverlap(a: Rect, b: Rect): boolean {
  return (
    a.x < b.x + b.width &&
    a.x + a.width > b.x &&
    a.y < b.y + b.height &&
    a.y + a.height > b.y
  )
}
```

---

## 3. Contoh Lebih Kompleks: *Haversine* + *Bounding Box Pre-Filter* untuk Pencarian Terdekat

**Masalah:** Di database ada 500.000 lokasi toko. Kamu ingin mencari toko dalam radius `5 km` dari pengguna. Menghitung rumus trigonometri Haversine (`sin`, `cos`, `atan2`) pada 500.000 baris di SQL akan sangat lambat dan tidak bisa memakai B-Tree index biasa!

**Solusi 2 Tahap:**
1. **Tahap 1 (Bounding Box Murah — pakai Index SQL):** Hitung rentang kasar `minLat..maxLat` dan `minLng..maxLng` untuk radius `5 km` (`1° latitude ≈ 111.32 km`). Query `WHERE lat BETWEEN ... AND lng BETWEEN ...` langsung menyaring dari 500.000 baris menjadi ~50 kandidat saja!
2. **Tahap 2 (Haversine Akurat):** Hitung jarak Haversine tepat hanya pada ~50 kandidat tersebut.

### Implementasi Kode Nyata (Go)

```go
package main

import (
	"fmt"
	"math"
)

const earthRadiusKm = 6371.0

func haversineKm(lat1, lng1, lat2, lng2 float64) float64 {
	toRad := func(deg float64) float64 { return deg * math.Pi / 180.0 }
	dLat := toRad(lat2 - lat1)
	dLng := toRad(lng2 - lng1)
	rLat1 := toRad(lat1)
	rLat2 := toRad(lat2)

	a := math.Sin(dLat/2)*math.Sin(dLat/2) +
		math.Cos(rLat1)*math.Cos(rLat2)*math.Sin(dLng/2)*math.Sin(dLng/2)
	return 2 * earthRadiusKm * math.Atan2(math.Sqrt(a), math.Sqrt(1-a))
}

func main() {
	// Jarak Monas Jakarta ke Bandara Soekarno-Hatta
	fmt.Printf("%.2f km\n", haversineKm(-6.1754, 106.8272, -6.1256, 106.6558))
}
```

---

## 4. Studi Kasus Nyata: *Ride-Hailing Driver Matching* (Gojek/Grab)

Saat penumpang memesan ojek online, sistem harus menemukan driver aktif terdekat dalam radius 3 km dalam waktu `< 50 ms`:
- Aplikasi memakai **Geohash / H3 / Quadtree** (membagi peta bumi menjadi sel grid hierarkis) atau **PostGIS spatial index (`GIST`)** sebagai penyaring awal berkecepatan tinggi (*Bounding Box / Spatial Index*), lalu memakai **Haversine** (dan akhirnya API rute jalan) hanya pada 10–20 driver terdekat yang lolos saringan.

---

## 5. Cek Pemahaman

1. Kapan kamu boleh menghilangkan `Math.sqrt()` pada perhitungan *Euclidean Distance*?
2. Mengapa menjalankan fungsi `haversine(lat, lng)` langsung di klausa `WHERE` pada 1 juta baris SQL tanpa *Bounding Box* membuat query lambat?
3. Bagaimana rumus *AABB* menentukan apakah dua kotak di layar saling bertabrakan?
