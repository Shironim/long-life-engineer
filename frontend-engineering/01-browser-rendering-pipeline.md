---
type: Learning Lesson
title: 01 — Browser Rendering Pipeline
description: "Mengapa mengubah properti CSS top/left saat animasi sering membuat halaman terasa patah-patah (jank), sedangkan mengubah transform berjalan mulus di 60–120 FPS? Jawabannya terletak pada urutan Critical Rendering Path di "
tags:
  - frontend-engineering
status: active
generated:
  by: process:okf-bootstrap
  at: 2026-12-23T23:53:00+07:00
---

# 01 — Browser Rendering Pipeline

Mengapa mengubah properti CSS `top`/`left` saat animasi sering membuat halaman terasa patah-patah (*jank*), sedangkan mengubah `transform` berjalan mulus di 60–120 FPS? Jawabannya terletak pada urutan **Critical Rendering Path** di dalam mesin browser.

---

## 1. Teori & Cara Kerja

Setiap kali halaman dimuat atau berubah, browser menjalankan rangkaian tahap berikut:
1. **Parse HTML → DOM** & **Parse CSS → CSSOM** → digabung menjadi **Render Tree** (hanya node yang terlihat; `display: none` tidak masuk).
2. **Layout (*Reflow*):** Menghitung koordinat geometri (`x, y, width, height`) setiap elemen. Mengubah `width`, `top`, `font-size`, atau membaca `offsetHeight` setelah mengubah style memicu **Layout ulang**.
3. **Paint (*Rasterize*):** Mengisi piksel (teks, warna, *box-shadow*, border).
4. **Composite:** Menggabungkan lapisan (*layers*) di **GPU**.

**Aturan Emas Performa Rendering (16,6 ms budget untuk 60 FPS):**
- **Paling mahal (`Layout → Paint → Composite`):** Mengubah dimensi/posisi (`width`, `height`, `top`, `left`, `margin`).
- **Menengah (`Paint → Composite`):** Mengubah warna/bayangan (`background-color`, `box-shadow`).
- **Paling murah (`Composite` saja di GPU):** Mengubah **`transform`** dan **`opacity`**.

---

## 2. Contoh Sederhana: Menghindari *Layout Thrashing*

**Layout Thrashing** terjadi ketika kode JavaScript bergantian *menulis* style lalu *membaca* properti geometri (`offsetWidth`, `getBoundingClientRect()`) di dalam loop—memaksa browser melakukan *Forced Synchronous Layout* berulang kali!

```ts
// BURUK: memaksa browser menghitung Layout ulang di setiap iterasi loop
function resizeBad(cards: HTMLElement[]) {
  for (const card of cards) {
    const w = card.offsetWidth // READ -> memicu Layout
    card.style.width = `${w + 10}px` // WRITE -> menandai Layout kotor
  }
}

// BAIK: pisahkan fase READ semua dulu, baru fase WRITE semua (batching)
function resizeGood(cards: HTMLElement[]) {
  const widths = cards.map((card) => card.offsetWidth) // semua READ
  cards.forEach((card, i) => {
    card.style.width = `${widths[i] + 10}px` // semua WRITE
  })
}
```

---

## 3. Studi Kasus Nyata: *Sidebar Slide-In 60 FPS*

Menggeser sidebar dengan `left: -280px → 0px` memicu *Layout + Paint* pada seluruh konten di sekitarnya di setiap frame. Menggantinya menjadi `transform: translateX(-100%) → translateX(0)` memindahkan seluruh pekerjaan ke tahap **Composite** di GPU sehingga tetap mulus bahkan di perangkat mobile kelas menengah.

---

## 4. Cek Pemahaman

1. Mengapa animasi menggunakan `transform: translateX(...)` jauh lebih ringan daripada menganimasikan properti `left`?
2. Apa yang dimaksud dengan **Layout Thrashing**, dan bagaimana pola *read-then-write batching* mencegahnya?
3. Mengapa elemen dengan `display: none` tidak masuk ke *Render Tree*, sedangkan `visibility: hidden` tetap masuk?
