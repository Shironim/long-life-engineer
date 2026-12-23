---
type: Learning Lesson
title: 02 — Browser Event Loop & Web Workers
description: "Di browser, Main Thread bertanggung jawab atas dua hal sekaligus: menjalankan JavaScript dan merender UI (klik, scroll, animasi). Jika JavaScript memonopoli Main Thread lebih dari 50 ms (Long Task), UI langsung terasa ma"
tags:
  - frontend-engineering
status: active
generated:
  by: process:okf-bootstrap
  at: 2026-12-23T23:53:00+07:00
---

# 02 — Browser Event Loop & Web Workers

Di browser, **Main Thread** bertanggung jawab atas dua hal sekaligus: menjalankan JavaScript **dan** merender UI (klik, scroll, animasi). Jika JavaScript memonopoli Main Thread lebih dari `50 ms` (*Long Task*), UI langsung terasa macet (*unresponsive*).

---

## 1. Teori & Cara Kerja

Urutan eksekusi **Browser Event Loop** pada setiap putaran (*tick*):
1. Jalankan 1 **Macrotask** dari *Task Queue* (mis. `setTimeout`, event klik, callback network).
2. Kosongkan **seluruh Microtask Queue** (`Promise.then`, `queueMicrotask`, `MutationObserver`) sampai habis sebelum lanjut!
3. Jika sudah waktunya menggambar frame baru (~`16,6 ms` pada layar 60Hz): jalankan callback **`requestAnimationFrame` (`rAF`)**, lalu lakukan *Layout → Paint → Composite*.

**Jebakan klasik:**
- Memanggil `Promise.resolve().then(loop)` secara rekursif akan membuat *Microtask Queue* tidak pernah kosong—membuat browser **kelaparan (*starvation*)** dan tidak pernah sempat merender frame UI atau memproses klik user!
- Memproses 50.000 baris data atau mem-parse file besar di Main Thread membekukan halaman. Solusinya: pindahkan komputasi ke **Web Worker** (thread terpisah yang berkomunikasi lewat `postMessage`).

---

## 2. Contoh Sederhana: Urutan Eksekusi *Sync → Microtask → rAF → Macrotask*

```ts
console.log('1. Sync start')

setTimeout(() => console.log('4. Macrotask (setTimeout)'), 0)

Promise.resolve().then(() => console.log('3. Microtask (Promise.then)'))

console.log('2. Sync end')
// Output selalu: 1 -> 2 -> 3 -> 4
```

### Memecah Pekerjaan Berat (*Chunking* atau *Web Worker*)

```ts
// Jika tidak memakai Web Worker, pecah batch besar agar Main Thread sempat bernapas
async function processInChunks<T>(items: T[], chunkSize: number, fn: (item: T) => void) {
  for (let i = 0; i < items.length; i += chunkSize) {
    const end = Math.min(i + chunkSize, items.length)
    for (let j = i; j < end; j++) fn(items[j])
    // Beri kesempatan browser merender UI & memproses input user di antara chunk
    await new Promise((resolve) => setTimeout(resolve, 0))
  }
}
```

---

## 3. Studi Kasus Nyata: *Client-Side CSV Export & Search Indexing*

Aplikasi dashboard perlu mengekspor atau mengindeks 100.000 baris transaksi ke CSV/JSON di browser. Jika dijalankan langsung di Main Thread, tombol *Cancel* tidak bisa diklik dan spinner loading berhenti berputar. Memindahkan pemrosesan ke **Web Worker** membuat animasi spinner dan interaksi halaman tetap 60 FPS selama proses berlangsung.

---

## 4. Cek Pemahaman

1. Mengapa `Promise.then()` selalu dieksekusi sebelum `setTimeout(..., 0)`?
2. Apa yang terjadi pada UI jika sebuah fungsi sinkron di Main Thread berjalan selama `400 ms`?
3. Kapan sebaiknya memakai **Web Worker** dibandingkan *time-slicing/chunking* dengan `setTimeout`?
