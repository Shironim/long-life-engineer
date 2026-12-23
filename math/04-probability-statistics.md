---
type: Learning Lesson
title: 04 — Probabilitas, Statistik & Wilson Score
description: Statistik dan Probabilitas mengubah data mentah menjadi sinyal keputusan yang jujur. Di kode produksi, rumus statistik dipakai untuk mendeteksi anomali latensi, mengurutkan rating produk secara adil, dan menghindari kebo
tags:
  - math
status: active
generated:
  by: process:okf-bootstrap
  at: 2026-12-23T23:53:00+07:00
---

# 04 — Probabilitas, Statistik & Wilson Score

**Statistik dan Probabilitas** mengubah data mentah menjadi sinyal keputusan yang jujur. Di kode produksi, rumus statistik dipakai untuk **mendeteksi anomali latensi**, **mengurutkan rating produk secara adil**, dan **menghindari kebohongan nilai rata-rata**.

---

## 1. Teori & Rumus Matematika → Kode

1. **Rata-rata (*Mean* $\mu$) vs Persentil ($p95, p99$):**
   Jika 99 request selesai dalam `10 ms` dan 1 request memakan `10.000 ms`, rata-ratanya terlihat "baik-baik saja" (`~110 ms`), padahal 1% user mengalami layar membeku 10 detik! Gunakan **persentil** ($p95$ = nilai di batas 95% data tercepat).
2. **Standar Deviasi ($\sigma$) & Z-Score:**
   $$\mu = \frac{1}{n}\sum x_i, \quad \sigma = \sqrt{\frac{1}{n}\sum (x_i - \mu)^2}, \quad z = \frac{x - \mu}{\sigma}$$
   Jika sebuah metrik punya $|z| > 3$ (lebih dari 3 standar deviasi dari rata-rata normal), hampir pasti sedang terjadi anomali (*outlier/spike*).
3. **Wilson Score Lower Bound (Rating Adil):**
   Produk A: `2` rating positif dari `2` ulasan (`100%`).
   Produk B: `480` rating positif dari `500` ulasan (`96%`).
   Mengurutkan berdasarkan persentase mentah (`pos / total`) akan menaruh Produk A di atas Produk B! **Wilson Score** menghitung batas bawah interval kepercayaan statistik sehingga produk dengan sedikit sampel tidak langsung melesat ke peringkat 1.

---

## 2. Contoh Sederhana: Deteksi Anomali dengan *Z-Score*

**Masalah:** Deteksi apakah latensi menit ini (`currentMs`) merupakan lonjakan tidak wajar berdasarkan riwayat 60 menit terakhir.

### Pseudocode

```text
function isAnomaly(history, currentVal, zThreshold = 3.0):
    mean = sum(history) / length(history)
    variance = sum((x - mean)^2 for x in history) / length(history)
    stdDev = sqrt(variance)
    if stdDev == 0: return currentVal != mean
    zScore = abs(currentVal - mean) / stdDev
    return zScore > zThreshold
```

### Implementasi Kode Nyata (TypeScript)

```ts
function isLatencySpike(historyMs: number[], currentMs: number, threshold = 3): boolean {
  if (historyMs.length === 0) return false
  const n = historyMs.length
  const mean = historyMs.reduce((a, b) => a + b, 0) / n
  const variance = historyMs.reduce((acc, x) => acc + (x - mean) ** 2, 0) / n
  const stdDev = Math.sqrt(variance)

  if (stdDev === 0) return currentMs > mean
  const z = (currentMs - mean) / stdDev
  return z > threshold
}
```

---

## 3. Contoh Lebih Kompleks: *Wilson Score Lower Bound* untuk Ranking Ulasan

**Masalah:** Urutkan produk atau komentar berdasarkan rasio suka/positif dengan mempertimbangkan jumlah sampel (`z = 1.96` untuk tingkat kepercayaan 95%).

Rumus Wilson:
$$\text{Lower} = \frac{\hat{p} + \frac{z^2}{2n} - z\sqrt{\frac{\hat{p}(1-\hat{p}) + z^2/(4n)}{n}}}{1 + \frac{z^2}{n}}, \quad \hat{p} = \frac{\text{positives}}{n}$$

### Implementasi Kode Nyata (Python)

```python
import math


def wilson_lower_bound(positives: int, total: int, z: float = 1.96) -> float:
    if total <= 0:
        return 0.0
    p_hat = positives / total
    z2 = z * z
    numerator = (
        p_hat
        + z2 / (2 * total)
        - z * math.sqrt((p_hat * (1 - p_hat) + z2 / (4 * total)) / total)
    )
    denominator = 1 + z2 / total
    return numerator / denominator


print("2/2:", round(wilson_lower_bound(2, 2), 4))       # ~0.3424
print("480/500:", round(wilson_lower_bound(480, 500), 4)) # ~0.9390 -> Menang!
```

---

## 4. Studi Kasus Nyata: *Marketplace Sorting ("Best Rated")* & *Alerting Dinamis*

1. **E-Commerce / App Store Ranking:** Platform seperti Reddit ("Best"), Amazon, dan marketplace memakai variasi Wilson Score agar toko baru dengan 1 ulasan bintang 5 tidak mengalahkan toko tepercaya dengan 1.000 ulasan bintang 4,9.
2. **Monitoring Dinamis Tanpa Ambang Statis:** Trafik jam 03.00 pagi dan jam 20.00 malam berbeda jauh. Memakai rata-rata + standar deviasi bergerak (*rolling Z-score*) per jam membuat sistem alert mengenali lonjakan error/latensi yang tidak normal tanpa banyak *false alarm*.

---

## 5. Cek Pemahaman

1. Mengapa memantau metrik **p95/p99** lebih akurat menggambarkan pengalaman user daripada hanya **mean**?
2. Mengapa mengurutkan ulasan hanya dengan `positives / total` sering menghasilkan peringkat yang buruk?
3. Apa arti jika sebuah nilai metrik memiliki `Z-score = +3.5`?
