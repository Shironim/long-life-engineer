---
type: Learning Lesson
title: 21 — Randomization & Sampling (Fisher-Yates & Reservoir Sampling)
description: Mengacak daftar secara adil (Fisher-Yates Shuffle) dan mengambil k sampel acak dari aliran data yang ukurannya tidak diketahui (Reservoir Sampling) adalah fondasi sistem A/B testing, log sampling, dan feed randomization.
tags:
  - algorithm
status: active
generated:
  by: process:okf-bootstrap
  at: 2026-12-23T23:53:00+07:00
---

# 21 — Randomization & Sampling (Fisher-Yates & Reservoir Sampling)

Mengacak daftar secara adil (**Fisher-Yates Shuffle**) dan mengambil `k` sampel acak dari aliran data yang ukurannya tidak diketahui (**Reservoir Sampling**) adalah fondasi sistem A/B testing, *log sampling*, dan *feed randomization*.

---

## 1. Teori & Cara Kerja

### Jebakan Pengacakan Naif
Banyak developer menulis `arr.sort(() => Math.random() - 0.5)` di JavaScript. Ini **rusak secara matematis**:
- Menghasilkan distribusi **tidak seragam (bias)**—elemen tertentu muncul jauh lebih sering di posisi awal.
- Berbiaya `O(n log n)` dan di beberapa engine sorting bisa berperilaku tidak terduga karena fungsi pembandingnya tidak transitif.

### Solusi 1: Fisher-Yates Shuffle (`O(n)`, Space `O(1)`, 100% Adil)
Berjalan dari indeks terakhir `i = n - 1` mundur ke `1`: pilih indeks acak `j` antara `0` sampai `i` (inklusif), lalu tukar `arr[i]` dengan `arr[j]`. Setiap permutasi memiliki peluang tepat sama (`1 / n!`).

### Solusi 2: Reservoir Sampling (`O(n)`, Space `O(k)`)
Bagaimana jika ada **10 juta baris log** mengalir dari *stream* (kita **tidak tahu total `n`** sebelumnya dan tidak muat di RAM), tetapi kita ingin mengambil tepat **`k = 100` sampel acak seragam**?
1. Masukkan `k` item pertama langsung ke `reservoir[0 .. k-1]`.
2. Untuk item ke-`i` (indeks mulai 0, `i >= k`): bangkitkan angka acak `j` dari `0` sampai `i`. Jika `j < k`, ganti `reservoir[j] = item[i]`.
Secara matematis, setiap elemen dari total `n` elemen akhirnya memiliki peluang tepat **`k / n`** untuk bertahan di `reservoir`!

---

## 2. Contoh Sederhana (*Fisher-Yates Shuffle*)

### Pseudocode

```text
function shuffle(arr):
    for i from length(arr) - 1 down to 1:
        j = randomIntInclusive(0, i)
        swap(arr[i], arr[j])
    return arr
```

### Implementasi Kode Nyata (TypeScript)

```ts
function shuffleInPlace<T>(items: T[]): T[] {
  for (let i = items.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[items[i], items[j]] = [items[j], items[i]]
  }
  return items
}
```

---

## 3. Contoh Lebih Kompleks: *Reservoir Sampling* dari Stream Tanpa Mengetahui Panjang Total

**Masalah:** Ambil tepat `k = 5` contoh query dari aliran event yang terus masuk tanpa menyimpan seluruh aliran di memori.

### Implementasi Kode Nyata (Python)

```python
import random
from typing import Iterable, TypeVar

T = TypeVar("T")


def reservoir_sample(stream: Iterable[T], k: int) -> list[T]:
    if k <= 0:
        return []

    reservoir: list[T] = []
    for i, item in enumerate(stream):
        if i < k:
            reservoir.append(item)
        else:
            j = random.randint(0, i)
            if j < k:
                reservoir[j] = item
    return reservoir


# Contoh: ambil 3 sampel adil dari 100.000 event tanpa menyimpan 100.000 item di list
print(reservoir_sample(range(100_000), 3))
```

---

## 4. Studi Kasus Nyata: *Observability Trace Sampling* & *Deterministic A/B Testing*

1. **Observability / Log Sampling (Sentry, Datadog, OpenTelemetry):** Di sistem bertrafik 50.000 RPS, mencatat 100% trace request sukses terlalu mahal untuk penyimpanan dan jaringan. Agen observability mengambil sampel (misal 1% atau `k` trace representatif per menit) menggunakan teknik sampling agar statistik latensi tetap akurat tanpa membangkrutkan biaya storage.
2. **Deterministic A/B Testing (Consistent Bucketing):** Untuk eksperimen fitur baru (`50%` Control, `50%` Variant), jangan pakai `Math.random()` tiap kali user me-refresh halaman (nanti tampilan user berubah-ubah!). Gunakan **hash deterministik** `hash("exp_checkout_v2:" + userId) % 100 < 50` agar user yang sama selalu mendapat varian yang konsisten.

---

## 5. Cek Pemahaman

1. Mengapa `arr.sort(() => Math.random() - 0.5)` tidak boleh dipakai untuk mengacak daftar?
2. Pada *Reservoir Sampling*, mengapa kita tidak perlu tahu berapa jumlah total elemen `n` di awal?
3. Kapan A/B testing harus memakai *deterministic hashing* alih-alih `Math.random()`?
