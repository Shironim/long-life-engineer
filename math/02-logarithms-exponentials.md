---
type: Learning Lesson
title: 02 — Logaritma, Eksponensial & Peluruhan (Decay)
description: Eksponensial ($b^k$) menggambarkan pertumbuhan berlipat ganda, sedangkan Logaritma ($\logb n$) adalah kebalikannya ("berapa kali n harus dibagi b sampai menjadi 1?"). Keduanya muncul langsung dalam kode backoff retry, ra
tags:
  - math
status: active
generated:
  by: process:okf-bootstrap
  at: 2026-12-23T23:53:00+07:00
---

# 02 — Logaritma, Eksponensial & Peluruhan (Decay)

**Eksponensial ($b^k$)** menggambarkan pertumbuhan berlipat ganda, sedangkan **Logaritma ($\log_b n$)** adalah kebalikannya (*"berapa kali `n` harus dibagi `b` sampai menjadi `1`?"*). Keduanya muncul langsung dalam kode backoff retry, ranking feed berita, hingga analisis skalabilitas sistem.

---

## 1. Teori & Rumus Matematika → Kode

1. **Logaritma dalam Komputasi ($\log_2 n$):**
   Setiap kali masalah dibelah dua (*Binary Search*, *Balanced BST / B-Tree*), jumlah langkahnya adalah $\log_2 n$:
   - $n = 1.000 \rightarrow \log_2 n \approx 10$ langkah
   - $n = 1.000.000 \rightarrow \log_2 n \approx 20$ langkah
   - $n = 1.000.000.000 \rightarrow \log_2 n \approx 30$ langkah
   Inilah alasan mengapa menambah data 1.000x lipat di index B-Tree hanya menambah beberapa milidetik saja.
2. **Eksponensial dalam Backoff:**
   $$delay(k) = \min(maxDelay, base \times 2^k) + jitter$$
   Menggandakan waktu tunggu tiap kali gagal memberi napas bagi server yang sedang pulih.
3. **Time-Decay / Peluruhan Skor:**
   $$\text{Score} = \frac{\text{Engagement}}{(t_{\text{hours}} + 2)^{\gamma}}$$
   Semakin tua umur postingan ($t$), penyebutnya membesar secara eksponensial sehingga postingan lama otomatis turun peringkatnya.

---

## 2. Contoh Sederhana: *Exponential Backoff with Full Jitter*

**Masalah:** Saat worker gagal memanggil API eksternal, jangan retry langsung setiap 1 detik secara serentak. Hitung jeda tumbuh eksponensial dengan batas atas (`cap`) dan acakan (*jitter*) agar 1.000 worker tidak menembak ulang di detik yang sama.

### Pseudocode

```text
function computeBackoffMs(attempt, baseMs, maxMs):
    expDelay = min(maxMs, baseMs * (2 ^ attempt))
    return randomBetween(0, expDelay) // Full Jitter
```

### Implementasi Kode Nyata (TypeScript)

```ts
function computeBackoffMs(attempt: number, baseMs = 200, maxMs = 30_000): number {
  const exp = Math.min(maxMs, baseMs * Math.pow(2, attempt))
  return Math.floor(Math.random() * exp)
}

// attempt 0 -> 0..200ms, attempt 3 -> 0..1600ms, attempt 10 -> 0..30000ms
```

---

## 3. Contoh Lebih Kompleks: *Gravity Time-Decay Ranking* untuk Feed / Forum

**Masalah:** Di forum seperti Hacker News atau Reddit, postingan baru dengan 10 upvote harus bisa mengalahkan postingan kemarin dengan 50 upvote agar halaman depan tetap segar.

Rumus yang dipakai:
$$\text{Rank} = \frac{(votes - 1)^{0.8}}{(ageHours + 2)^{gravity}}$$
Dengan `gravity = 1.8`, setiap jam yang lewat menurunkan skor secara non-linear sehingga artikel lama perlahan tenggelam.

### Implementasi Kode Nyata (Python)

```python
def rank_score(votes: int, age_hours: float, gravity: float = 1.8) -> float:
    if votes <= 0 or age_hours < 0:
        return 0.0
    numerator = max(0, votes - 1) ** 0.8
    denominator = (age_hours + 2.0) ** gravity
    return numerator / denominator


print(f"Baru (10 votes, 1j): {rank_score(10, 1.0):.4f}")   # ~0.779
print(f"Lama (50 votes, 24j): {rank_score(50, 24.0):.4f}") # ~0.064
```

---

## 4. Studi Kasus Nyata: *Rate-Decay / Token Halflife* & *Logarithmic Histogram Buckets*

1. **Prometheus / OpenTelemetry Latency Histograms:** Latensi API bisa berkisar dari `1 ms` hingga `10.000 ms`. Membuat bucket linear tiap `1 ms` butuh 10.000 bucket (boros RAM). Sistem monitoring memakai **bucket eksponensial/logaritmik** (`5ms, 10ms, 25ms, 50ms, 100ms, 250ms, 500ms, 1s, 2.5s, 5s, 10s`) agar resolusi tetap tajam di angka kecil tanpa meledakkan jumlah metrik.
2. **UI Audio / Zoom Slider:** Persepsi telinga manusia terhadap volume dan mata terhadap zoom peta bersifat **logaritmik**. Mengubah nilai slider linear `0..100` menjadi skala logaritmik/eksponensial di kode frontend membuat kontrol UI terasa natural.

---

## 5. Cek Pemahaman

1. Mengapa menambah data dari 1 juta menjadi 1 miliar hanya menambah ~10 langkah pada algoritma $O(\log_2 n)$?
2. Mengapa `Math.min(maxMs, ...)` wajib ada pada rumus *Exponential Backoff*?
3. Pada rumus ranking *time-decay*, apa efeknya jika nilai `gravity` diperbesar dari `1.5` menjadi `2.5`?
