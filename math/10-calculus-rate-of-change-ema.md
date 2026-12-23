---
type: Learning Lesson
title: "10 — Kalkulus Praktis: Laju Perubahan, Akumulasi & EMA"
description: "Di dunia nyata, aplikasi terus-menerus memantau data yang berubah terhadap waktu: kecepatan unduhan, grafik latensi server, tagihan pemakaian cloud per detik, hingga kecepatan geser jari di layar. Di situlah konsep Turun"
tags:
  - math
status: active
generated:
  by: process:okf-bootstrap
  at: 2026-12-23T23:53:00+07:00
---

# 10 — Kalkulus Praktis: Laju Perubahan, Akumulasi & EMA

Di dunia nyata, aplikasi terus-menerus memantau data yang berubah terhadap waktu: kecepatan unduhan, grafik latensi server, tagihan pemakaian cloud per detik, hingga kecepatan geser jari di layar. Di situlah konsep **Turunan (laju perubahan)**, **Integral (akumulasi)**, dan **EMA (*Exponential Moving Average*)** berubah menjadi kode sederhana.

---

## 1. Teori & Rumus Matematika → Kode

1. **Turunan Diskrit (Laju Perubahan / *Derivative*):**
   $$v(t) \approx \frac{x(t) - x(t - \Delta t)}{\Delta t}$$
   Mengukur *seberapa cepat* suatu nilai berubah saat ini (misal request/detik, kecepatan scroll px/ms).
2. **Integral Diskrit (Akumulasi / *Trapezoidal Rule*):**
   $$\text{Total} \approx \sum \frac{y_{i-1} + y_i}{2} \cdot \Delta t_i$$
   Menghitung total konsumsi (misal total kWh listrik, atau total GB-jam penyimpanan) dari sampel pengukuran berkala.
3. **Exponential Moving Average (EMA):**
   $$EMA_t = \alpha \cdot x_t + (1 - \alpha) \cdot EMA_{t-1}, \quad 0 < \alpha \le 1$$
   Menghaluskan data yang berisik (*noisy*) dengan memberi bobot lebih besar pada data terbaru—**hanya butuh memori `O(1)`** (1 variabel `prevEma`), tidak perlu menyimpan ribuan data lama!

---

## 2. Contoh Sederhana (*EMA* untuk Menghaluskan Estimasi Kecepatan Download / Latensi)

### Pseudocode

```text
function updateEMA(prevEma, currentSample, alpha):
    // alpha kecil (misal 0.1) = lebih halus/lambat bereaksi
    // alpha besar (misal 0.5) = lebih cepat mengikuti perubahan terbaru
    return alpha * currentSample + (1 - alpha) * prevEma
```

### Implementasi Kode Nyata (TypeScript)

```ts
class EmaTracker {
  private value: number | null = null

  constructor(private readonly alpha: number) {
    if (alpha <= 0 || alpha > 1) throw new Error('alpha harus dalam (0, 1]')
  }

  update(sample: number): number {
    this.value =
      this.value === null
        ? sample
        : this.alpha * sample + (1 - this.alpha) * this.value
    return this.value
  }
}

const speedTracker = new EmaTracker(0.2)
console.log(speedTracker.update(100)) // 100
console.log(speedTracker.update(200)) // 120 (halus, tidak langsung loncat ke 200)
```

---

## 3. Banyak Use Case Nyata di Pekerjaan SWE

### Use Case 1: Menghitung *Rate* dari Counter Monotonik (Prometheus `rate()`)
Banyak metrik server hanya mencatat angka kumulatif (`http_requests_total = 15000`, lalu 10 detik kemudian `15450`). Untuk menampilkan grafik **RPS (Requests Per Second)**, sistem menghitung turunan diskritnya: `(15450 - 15000) / 10 = 45 RPS` (sambil menangani kasus counter reset ke 0 jika server restart).

### Use Case 2: *Usage-Based Cloud Billing* (Integral Diskrit)
Sebuah layanan cloud menagih pemakaian RAM/CPU berdasarkan sampel tiap 1 menit. Jika pada pukul `10:00` pemakaiannya `2 GB` dan pukul `10:01` pemakaiannya `4 GB`, luas trapesiumnya adalah $\frac{2 + 4}{2} \times \frac{1}{60}\text{ jam} = 0.05\text{ GB-jam}$. Akumulasi seluruh interval ini menjadi tagihan bulanan.

### Use Case 3: *Gesture Velocity* untuk Animasi UI (*Swipe & Inertia*)
Saat pengguna menggeser carousel atau menarik drawer di mobile, browser mencatat posisi `x` dan timestamp `t` beberapa kali. Dengan menghitung turunan `vx = (x2 - x1) / (t2 - t1)`, UI tahu apakah user menggeser pelan (kembali ke posisi awal) atau mengibaskan jari cepat (*flick* → lanjut ke slide berikutnya).

### Use Case 4: Deteksi Dini Lonjakan Trafik (Rate of Change Alerting)
Menunggu CPU menyentuh 95% sering terlambat. Memantau turunan positif yang tajam (`d(errorRate)/dt > threshold`) memberi peringatan dini bahwa error sedang naik cepat sebelum sistem benar-benar tumbang.

---

## 4. Contoh Lebih Kompleks: *Trapezoidal Integration* untuk Menghitung Total Pemakaian Resource

### Implementasi Kode Nyata (Go)

```go
package main

import "fmt"

type Sample struct {
	TimestampSec float64
	Gigabytes    float64
}

func totalGbHours(samples []Sample) float64 {
	if len(samples) < 2 {
		return 0
	}
	var totalGbSec float64
	for i := 1; i < len(samples); i++ {
		dt := samples[i].TimestampSec - samples[i-1].TimestampSec
		if dt <= 0 {
			continue
		}
		avgGb := (samples[i-1].Gigabytes + samples[i].Gigabytes) / 2.0
		totalGbSec += avgGb * dt
	}
	return totalGbSec / 3600.0
}

func main() {
	s := []Sample{{0, 2.0}, {1800, 4.0}, {3600, 4.0}}
	fmt.Printf("Total: %.2f GB-hours\n", totalGbHours(s)) // 3.50 GB-hours
}
```

---

## 5. Cek Pemahaman

1. Mengapa **EMA** jauh lebih hemat memori dibanding *Simple Moving Average (SMA)* untuk menghaluskan aliran metrik ribuan titik?
2. Apa efek memperbesar nilai $\alpha$ pada EMA (misal dari `0.1` ke `0.7`)?
3. Bagaimana cara menghitung RPS dari metrik counter total yang terus naik menggunakan konsep turunan diskrit?
