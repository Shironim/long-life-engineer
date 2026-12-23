---
type: Learning Lesson
title: 04 — Caching
description: Caching menyimpan salinan data yang sering dibaca atau mahal dihitung ke media penyimpanan yang jauh lebih cepat (biasanya RAM seperti Redis atau memori lokal proses) untuk menurunkan latensi dan mengurangi beban databas
tags:
  - system-design
status: active
generated:
  by: process:okf-bootstrap
  at: 2026-12-23T23:53:00+07:00
---

# 04 — Caching

**Caching** menyimpan salinan data yang sering dibaca atau mahal dihitung ke media penyimpanan yang jauh lebih cepat (biasanya RAM seperti **Redis** atau memori lokal proses) untuk menurunkan latensi dan mengurangi beban database.

---

## 1. Teori & Cara Kerja

Membaca dari RAM memakan waktu sub-milidetik (`< 1 ms`), sedangkan query kompleks atau pembacaan disk di database memakan `5–100+ ms`.

Pola caching yang paling umum di backend adalah **Cache-Aside (Lazy Loading)**:
1. Aplikasi mengecek cache (`redis.get(key)`).
2. **Cache Hit:** Data ada di cache → langsung kembalikan ke client tanpa menyentuh DB.
3. **Cache Miss:** Data tidak ada → baca dari DB, simpan ke cache dengan **TTL (*Time-To-Live*)**, lalu kembalikan ke client.

| Risiko / Masalah Cache | Penyebab | Mitigasi |
| :--- | :--- | :--- |
| **Stale Data** | Data di DB berubah, tapi cache masih menyimpan versi lama | Set **TTL** yang masuk akal + hapus cache (*invalidate*) saat data di-update |
| **Cache Stampede (Thundering Herd)** | Cache populer kedaluwarsa, lalu 1.000 request bersamaan menghantam DB | *Singleflight / Mutex lock* (hanya 1 request yang query DB) atau *jitter* pada TTL |
| **Cache Penetration** | Penyerang meminta ID yang tidak ada di DB terus-menerus (selalu cache miss) | Cache hasil "tidak ditemukan" (`NULL` sentinel) dengan TTL singkat (misal 30s) |

**Kapan cache TIDAK cocok:**
- Data butuh konsistensi real-time mutlak (seperti saldo rekening atau stok barang saat checkout).
- Rasio tulis hampir sama tingginya dengan baca (*write-heavy*).

---

## 2. Contoh Sederhana (*Cache-Aside*)

### Pseudocode

```text
function getProductById(id):
    cacheKey = "product:" + id
    cached = redis.get(cacheKey)
    if cached != null:
        return parseJSON(cached) // Cache Hit

    product = db.query("SELECT * FROM products WHERE id = ?", id)
    if product != null:
        redis.set(cacheKey, toJSON(product), ttlSeconds=300)

    return product
```

### Implementasi Kode Nyata (TypeScript)

```ts
interface CacheStore {
  get(key: string): Promise<string | null>
  set(key: string, value: string, ttlSeconds: number): Promise<void>
  del(key: string): Promise<void>
}

async function getProfileCached(
  userId: string,
  cache: CacheStore,
  fetchFromDb: (id: string) => Promise<{ id: string; name: string } | null>,
) {
  const key = `profile:v1:${userId}`
  const hit = await cache.get(key)
  if (hit) {
    return JSON.parse(hit)
  }

  const profile = await fetchFromDb(userId)
  if (profile) {
    await cache.set(key, JSON.stringify(profile), 300)
  }
  return profile
}
```

---

## 3. Contoh Lebih Kompleks: Mencegah *Cache Stampede* dengan *Jitter* & *Singleflight*

**Masalah:** Halaman beranda memuat daftar `trending_products` yang di-cache 5 menit. Saat 5 menit habis di jam sibuk, 500 request masuk dalam 100 ms yang sama, semuanya mendapat *Cache Miss*, dan semuanya menjalankan query agregasi berat ke PostgreSQL secara bersamaan.

**Solusi:**
1. **TTL Jitter:** Tambahkan angka acak ke TTL (misal `300s + random(0..30s)`) agar banyak key tidak kedaluwarsa serentak.
2. **In-process Singleflight:** Jika ada 50 request di server yang sama meminta key yang sedang di-fetch ke DB, gabungkan (*coalesce*) agar hanya **1 query DB** yang berjalan dan hasilnya dibagikan ke 50 pemanggil.

```go
package main

import "golang.org/x/sync/singleflight"

var sfGroup singleflight.Group

func getTrendingProducts(loadFromDB func() (any, error)) (any, error) {
	// Jika 100 goroutine memanggil key "trending" bersamaan saat cache miss,
	// loadFromDB hanya dieksekusi 1 kali!
	val, err, _ := sfGroup.Do("trending", func() (any, error) {
		return loadFromDB()
	})
	return val, err
}
```

---

## 4. Studi Kasus Nyata: *Read-Heavy URL Shortener* (100:1 Read/Write Ratio)

Pada layanan URL Shortener (seperti TinyURL/Bitly), setiap kali link pendek dibuat (`Write`), link itu bisa diklik ribuan kali (`Read`).
- Tanpa cache, 10.000 klik per detik langsung memukul PostgreSQL.
- Karena pemetaan `short_code -> long_url` sangat jarang berubah (*immutable* atau jarang diedit), **Redis Cache-Aside** sangat ideal:
  - Mayoritas *hot URLs* (80% trafik biasanya menuju 20% link populer) dilayani langsung dari Redis dalam `< 2 ms`.
  - Pastikan aplikasi tetap memiliki **fallback ke DB** jika Redis sementara tidak dapat diakses (*graceful degradation*), serta batasi ukuran cache dengan kebijakan eviksi **`allkeys-lru`** (lihat [Linked List / LRU Cache](../data-structure/05-linked-list.md)).

---

## Pendalaman — Freshness pada URL shortener

Cache menyimpan salinan hasil lookup agar pembacaan berikutnya mengurangi kerja sumber data. Cache in-process menghindari hop jaringan tetapi setiap instance punya isi sendiri. Cache bersama seperti Redis memudahkan pemakaian lintas instance dengan biaya jaringan, RAM, dan satu dependensi tambahan.

**Alur cache-aside.** Aplikasi mencari `url:m7Q2`. Saat hit, gunakan nilai cache selama sesuai aturan freshness. Saat miss, baca database, simpan hasil dengan TTL, lalu balas. TTL menentukan kapan entri kedaluwarsa. Eviction mengosongkan ruang saat kapasitas penuh, misalnya dengan pendekatan LRU. Invalidation menghapus atau mengganti entri ketika sumber berubah.

- **Versi A, tujuan tetap.** Banyak orang membuka kode yang sama. Cache dapat menyerap lookup berulang. Ukur hit ratio dan latensi hit maupun miss.
- **Versi B, tautan bisa dinonaktifkan.** Entri lamanya masih bisa mengarahkan pengguna. Commit status di database, lalu invalidasi cache. Perhitungkan race ketika pembaca mengambil nilai lama dan menulisnya kembali setelah invalidasi. Jika penonaktifan harus efektif segera, validasi status dari sumber otoritatif atau pakai protokol konsistensi yang memenuhi batas tersebut.
- **Banyak entri kedaluwarsa bersamaan.** Sebarkan waktu kedaluwarsa dengan TTL jitter. Jika banyak request meminta kunci yang sama ketika miss, request coalescing memungkinkan mereka berbagi satu lookup.
- **Cache tidak dapat diakses.** Lindungi database dengan timeout pendek, batas concurrency, dan load shedding. Uji cold start dan pengisian kembali cache secara bertahap. Ukur berapa banyak trafik yang dapat diterima selama gangguan.

CDN menyimpan respons yang memenuhi kebijakan caching di edge. Ini lazim untuk gambar, JavaScript, CSS, dan video. Redirect publik juga bisa di-cache jika kebijakan HTTP dan target freshness mengizinkan. Bila tujuan dapat berubah, atur `Cache-Control` secara eksplisit agar browser atau edge tidak menyajikan tujuan lama melebihi batas bisnis.

## 5. Cek Pemahaman

1. Mengapa setiap item yang disimpan di Redis Cache sebaiknya selalu diberi **TTL**, bahkan jika kita juga menghapusnya secara manual saat update?
2. Apa itu *Cache Stampede* dan bagaimana *Singleflight* mencegahnya?
3. Mengapa kita tidak boleh menaruh saldo uang atau sisa stok checkout yang butuh akurasi mutlak hanya mengandalkan cache TTL?
