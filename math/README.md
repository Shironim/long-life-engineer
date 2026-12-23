---
type: Section Index
title: Math for SWE (Matematika dalam Source Code)
description: Banyak rumus matematika yang dulu terasa abstrak di bangku sekolah sebenarnya tetap hidup di dalam kode produksi—hanya berubah bentuk menjadi operator modulo, fungsi logaritma, vektor array, atau pembulatan integer.
tags:
  - math
status: active
generated:
  by: process:okf-bootstrap
  at: 2026-12-23T23:53:00+07:00
---

# Math for SWE (Matematika dalam Source Code)

Banyak rumus matematika yang dulu terasa abstrak di bangku sekolah sebenarnya tetap hidup di dalam kode produksi—hanya berubah bentuk menjadi operator modulo, fungsi logaritma, vektor array, atau pembulatan integer.

## Peta Topik

| Urutan | Topik | Rumus Inti | Penerapan Nyata di Kode |
| :--- | :--- | :--- | :--- |
| 01 | [Aritmetika Modulo](01-modular-arithmetic.md) | $a \bmod m$, distribusi modulo, *fast modPow* | *Ring Buffer*, *Base62 URL Shortener*, indeks melingkar |
| 02 | [Logaritma & Eksponensial](02-logarithms-exponentials.md) | $\log_2 n$, $b^k$, *time-decay* | *Exponential Backoff + Jitter*, *Feed Ranking*, *Log Buckets* |
| 03 | [Kombinatorik & Birthday Paradox](03-combinatorics-permutations.md) | $\binom{n}{k}$, $C^L$, $k \approx 1{,}177\sqrt{N}$ | Menghitung panjang aman *Short Token / NanoID* anti-tabrakan |
| 04 | [Probabilitas & Statistik](04-probability-statistics.md) | Mean vs Persentil, Z-score, *Wilson Score* | *Anomaly Detection* metrik & ranking ulasan produk adil |
| 05 | [Aljabar Linear & Vektor](05-linear-algebra-vectors.md) | Dot Product, *Cosine Similarity* | *Semantic Search / RAG* & sistem rekomendasi |
| 06 | [Geometri & Jarak](06-geometry-distance.md) | *Euclidean*, *Haversine*, *AABB* | Pencarian driver/toko terdekat & deteksi tabrakan UI |
| 07 | [Floating-Point & Uang](07-floating-point-precision.md) | IEEE 754, *Minor Units*, *Remainder Distribution* | Pembagian cicilan/komisi tanpa selisih 1 rupiah & *Ledger* |
| 08 | [Teori Bilangan: GCD, LCM & Prima](08-number-theory-primes-gcd.md) | Euclid GCD, LCM, *Sieve of Eratosthenes* | Rasio aspek media (`16:9`), sinkronisasi jadwal, bucket prima |
| 09 | [Teori Himpunan & Boolean](09-set-theory-boolean-algebra.md) | De Morgan, operasi himpunan, *Jaccard Similarity* | Penyederhanaan `if`/SQL `WHERE`, sync relasi, deteksi duplikat |
| 10 | [Kalkulus Praktis & EMA](10-calculus-rate-of-change-ema.md) | Turunan diskrit, trapesium, *EMA* | Hitung RPS, *usage-based billing*, gestur UI, smoothing metrik |
| 11 | [Interpolasi, Remap & Easing](11-interpolation-easing-curves.md) | *Lerp*, *Inverse Lerp*, *Smoothstep* | Animasi UI, *heatmap color gradient*, *chart scaling* |
| 12 | [Teori Informasi & Entropi](12-information-theory-entropy-hashing.md) | *Shannon Entropy*, *Luhn Checksum* | *Secret leak scanner*, kekuatan password, validasi kartu |
| 13 | [Matriks & Transformasi 2D](13-matrices-2d-transformations.md) | Perkalian matriks, rotasi 2D, *convolution*, *Markov* | Kanvas/peta *zoom/pan*, filter gambar, prediksi funnel user |
