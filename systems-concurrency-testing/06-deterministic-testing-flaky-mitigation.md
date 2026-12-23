---
type: Learning Lesson
title: 06 — Deterministic Testing & Flaky Test Mitigation
description: "Flaky test (test yang kadang lulus, kadang gagal tanpa perubahan kode) adalah racun bagi produktivitas tim: developer mulai mengabaikan sinyal CI merah (alert fatigue) dan membiarkan bug nyata lolos ke produksi."
tags:
  - systems-concurrency-testing
status: active
generated:
  by: process:okf-bootstrap
  at: 2026-12-23T23:53:00+07:00
---

# 06 — Deterministic Testing & Flaky Test Mitigation

**Flaky test** (test yang kadang lulus, kadang gagal tanpa perubahan kode) adalah racun bagi produktivitas tim: developer mulai mengabaikan sinyal CI merah (*alert fatigue*) dan membiarkan bug nyata lolos ke produksi.

---

## 1. Teori & Cara Kerja

Empat sumber utama *flaky test* dan cara membuatnya **100% deterministik**:

| Sumber Ketidakpastian | Penyebab Flaky | Solusi Deterministik |
| :--- | :--- | :--- |
| **Waktu (`now()`)** | Test mengecek masa kedaluwarsa token memakai jam sistem nyata (`time.Now()` / `Date.now()`) | **Inject Clock Interface** (`FakeClock` yang waktunya bisa dimajukan secara instan) |
| **Timing (`sleep()`)** | Memakai `sleep(100ms)` untuk menunggu goroutine/async selesai—gagal saat mesin CI lambat | Gunakan **sinkronisasi eksplisit** (`channel`, `WaitGroup`, `Promise`), atau *polling* dengan batas timeout |
| **Urutan Map / Random** | Mengasumsikan urutan iterasi `Hash Map` atau hasil `Math.random()` selalu sama | Gunakan *seeded PRNG* untuk tes, atau sort/bandingkan sebagai himpunan (*set equality*) |
| **Shared State Antar-Test** | Test A mengubah database/global variable lalu memengaruhi Test B saat berjalan paralel | Isolasi per test (transaksi *rollback*, schema/DB unik, atau hindari global mutable state) |

### Teknik Pengujian Bernilai Tinggi
1. **Table-Driven Testing:** Menguji banyak *edge case* (kosong, 1 elemen, duplikat, batas ekstrem, input ilegal) dalam satu struktur tabel yang rapi.
2. **Race Detector (`go test -race`):** Mendeteksi akses memori bersamaan tanpa sinkronisasi secara otomatis saat test berjalan.
3. **Property-Based Testing:** Alih-alih hanya menguji 3 contoh manual, library menghasilkan ratusan input acak (termasuk string kosong, angka negatif ekstrem) untuk menguji invarian (mis. `decode(encode(x)) == x`).

---

## 2. Contoh Sederhana: *Clock Injection* + *Table-Driven Test* (TypeScript)

```ts
type Clock = () => number

function isTokenExpired(issuedAtMs: number, ttlMs: number, now: Clock = Date.now): boolean {
  return now() - issuedAtMs >= ttlMs
}

// Deterministic Table-Driven Test tanpa sleep() sama sekali:
const cases = [
  { name: 'belum expired', elapsed: 4999, expected: false },
  { name: 'tepat di batas TTL', elapsed: 5000, expected: true },
  { name: 'lewat batas TTL', elapsed: 9000, expected: true },
]

for (const tc of cases) {
  const issuedAt = 1_000_000
  const fakeClock: Clock = () => issuedAt + tc.elapsed
  const actual = isTokenExpired(issuedAt, 5000, fakeClock)
  if (actual !== tc.expected) {
    throw new Error(`Case "${tc.name}" gagal: expected ${tc.expected}, got ${actual}`)
  }
}
```

---

## 3. Studi Kasus Nyata: *Menghapus `sleep(200)` di Test Worker Pool*

Sebuah test suite Go memiliki 12 test worker async yang masing-masing memanggil `time.Sleep(200 * time.Millisecond)` sebelum melakukan *assert*. Akibatnya: (1) suite melambat sia-sia, (2) saat CI CPU penuh, 200ms kadang tidak cukup sehingga test gagal acak.
**Perbaikan:** Ubah worker/pipeline agar mengembalikan channel selesai atau menunggu `wg.Wait()`, lalu jalankan `go test -race ./...` di CI. Test berjalan dalam `< 10 ms` dan tidak pernah *flaky* lagi.

---

## 4. Cek Pemahaman

1. Mengapa memanggil `sleep(500ms)` di dalam unit test merupakan *anti-pattern*?
2. Bagaimana cara menguji fitur *"OTP kedaluwarsa setelah 5 menit"* dalam waktu `< 1 milidetik`?
3. Apa yang dideteksi oleh `go test -race`, dan mengapa test yang lulus tanpa `-race` tetap bisa memiliki bug konkurensi serius di produksi?
