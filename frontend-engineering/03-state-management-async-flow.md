---
type: Learning Lesson
title: 03 — State Management & Async Data Flow
description: Sebagian besar bug di frontend modern bukan berasal dari CSS, melainkan dari kepemilikan state yang kabur dan race condition pada request asinkron (misalnya respons pencarian lama datang lebih lambat lalu menimpa hasil p
tags:
  - frontend-engineering
status: active
generated:
  by: process:okf-bootstrap
  at: 2026-12-23T23:53:00+07:00
---

# 03 — State Management & Async Data Flow

Sebagian besar bug di frontend modern bukan berasal dari CSS, melainkan dari **kepemilikan state yang kabur** dan **race condition pada request asinkron** (misalnya respons pencarian lama datang lebih lambat lalu menimpa hasil pencarian terbaru).

---

## 1. Teori & Cara Kerja

1. **Pisahkan Jenis State (Jangan Masukkan Semua ke Global Store):**
   - **Local UI State:** status modal terbuka/tutup, input form sementara → simpan sedekat mungkin dengan komponen.
   - **Server / Remote Cache State:** data dari API yang punya *loading*, *error*, *stale time*, dan *invalidation* → kelola dengan *cache/query layer* (mis. TanStack Query / SWR), bukan menyalin manual ke Redux/Pinia tanpa aturan kadaluwarsa.
   - **URL State:** filter pencarian, halaman paginasi, tab aktif → simpan di *query params* (`?q=...&page=2`) agar bisa di-bookmark, di-refresh, dan dibagikan lewat link.
2. **Mencegah *Stale Response Race Condition*:**
   Jika user mengetik `"a"` lalu cepat mengetik `"ab"`, request `"a"` bisa pulang belakangan dan menimpa hasil `"ab"`. Solusi wajib: **`AbortController`** (batalkan request lama sebelum mengirim request baru).
3. **Optimistic UI (dengan Rollback):**
   Langsung memperbarui UI saat user menekan tombol *Like/Archive* agar terasa instan, lalu melakukan **rollback** ke state sebelum aksi jika request ke server gagal.

---

## 2. Contoh Sederhana: Pencarian Aman dengan *Debounce + AbortController*

```ts
let activeController: AbortController | null = null

async function searchProducts(query: string): Promise<string[] | null> {
  // Batalkan request sebelumnya yang masih in-flight
  activeController?.abort()
  activeController = new AbortController()

  try {
    const res = await fetch(`/api/products?q=${encodeURIComponent(query)}`, {
      signal: activeController.signal,
    })
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    return (await res.json()) as string[]
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      return null // Dibatalkan secara sengaja; abaikan agar tidak dianggap error UI
    }
    throw err
  }
}
```

---

## 3. Studi Kasus Nyata: *Filter Tabel & Optimistic Toggle*

- **Filter di URL:** User membuka halaman transaksi dengan filter `?status=FAILED&page=3`, lalu menekan F5 atau mengirim link ke rekan tim. Karena state filter hidup di URL, tampilan yang muncul identik.
- **Optimistic UI yang Aman:** Saat user menghapus item dari daftar, simpan salinan `previousItems`. Jika `DELETE /api/items/42` mengembalikan `500`, kembalikan `previousItems` dan tampilkan pesan error yang jelas.

---

## 4. Cek Pemahaman

1. Mengapa memindahkan **filter & nomor halaman** ke URL (*query string*) lebih baik daripada menyimpannya hanya di `useState`/`ref` lokal?
2. Bagaimana `AbortController` mencegah bug di mana hasil ketikan lama menimpa hasil ketikan terbaru di kolom pencarian?
3. Apa yang wajib disiapkan ketika menerapkan pola **Optimistic UI**?
