---
type: Learning Lesson
title: 04 — Web Performance & Core Web Vitals
description: "Google dan pengguna menilai kecepatan web bukan dari sekadar window.onload, melainkan dari tiga metrik pengalaman nyata (Core Web Vitals): seberapa cepat konten utama muncul (LCP), seberapa cepat halaman merespons klik ("
tags:
  - frontend-engineering
status: active
generated:
  by: process:okf-bootstrap
  at: 2026-12-23T23:53:00+07:00
---

# 04 — Web Performance & Core Web Vitals

Google dan pengguna menilai kecepatan web bukan dari sekadar `window.onload`, melainkan dari **tiga metrik pengalaman nyata (*Core Web Vitals*)**: seberapa cepat konten utama muncul (**LCP**), seberapa cepat halaman merespons klik (**INP**), dan seberapa stabil tata letaknya (**CLS**).

---

## 1. Teori & Cara Kerja

| Metrik | Mengukur Apa? | Target Baik | Penyebab Utama Buruk & Solusinya |
| :--- | :--- | :--- | :--- |
| **LCP** (*Largest Contentful Paint*) | Waktu elemen terbesar (gambar hero / judul utama) tampil | `≤ 2,5 detik` | Bundle JS terlalu besar, gambar tidak terkompresi/lazy-loaded secara keliru → **Code splitting, `<link rel="preload">`, format WebP/AVIF, SSR/SSG** |
| **INP** (*Interaction to Next Paint*) | Latensi dari saat user klik/ketik hingga frame berikutnya tergambar | `≤ 200 ms` | *Long Task* JS > 50ms di Main Thread, DOM terlalu gemuk → **Virtualization, debouncing, Web Workers** |
| **CLS** (*Cumulative Layout Shift*) | Pergeseran posisi elemen mendadak saat halaman sedang dimuat | `≤ 0,1` | Gambar/iklan tanpa `width`/`height`, banner disisipkan di atas konten → **Cadangkan ukuran (`aspect-ratio` / `min-height`), skeleton tetap** |

---

## 2. Contoh Sederhana: Konsep *List Virtualization* (Merender 50.000 Baris)

Merender `50.000` node DOM `<tr>` sekaligus memakan ratusan MB RAM dan membuat setiap klik/scroll lambat (*INP* buruk). **Virtualization** hanya merender item yang sedang terlihat di *viewport* (+ sedikit buffer), misalnya `20` node DOM saja!

```ts
interface VirtualSlice {
  startIndex: number
  endIndex: number
  offsetY: number
}

// Menghitung irisan item yang tampil berdasarkan posisi scroll (O(1))
function getVisibleSlice(
  scrollTop: number,
  viewportHeight: number,
  itemHeight: number,
  totalItems: number,
  overscan = 4,
): VirtualSlice {
  const start = Math.max(0, Math.floor(scrollTop / itemHeight) - overscan)
  const visibleCount = Math.ceil(viewportHeight / itemHeight) + overscan * 2
  const end = Math.min(totalItems - 1, start + visibleCount)

  return {
    startIndex: start,
    endIndex: end,
    offsetY: start * itemHeight, // dorong kontainer dengan transform: translateY(offsetY)
  }
}
```

---

## 3. Studi Kasus Nyata: *Bundle Splitting & Eliminasi Layout Shift*

1. **Lazy Route & Heavy Libraries:** Library besar seperti `mermaid` atau *rich-text editor* tidak perlu dimuat di halaman beranda jika hanya dipakai di halaman detail—pisahkan dengan dynamic `import()` agar *initial bundle* kecil dan **LCP** turun drastis.
2. **Mencegah CLS pada Gambar & Skeleton:** Selalu beri atribut `width` dan `height` (atau CSS `aspect-ratio`) pada `<img>` serta `min-height` pada kontainer data asinkron agar tombol di bawahnya tidak "melompat" saat user hendak mengklik.

---

## 4. Cek Pemahaman

1. Mengapa memasang `loading="lazy"` pada **gambar Hero utama di bagian paling atas halaman** justru bisa memperburuk skor **LCP**?
2. Bagaimana *List Virtualization* menjaga **INP** tetap rendah meskipun dataset berisi puluhan ribu baris?
3. Sebutkan dua penyebab paling umum tingginya **CLS** (*Cumulative Layout Shift*) dan cara memperbaikinya.
