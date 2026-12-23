---
type: Interview Guide
title: 02 — Coding Interview, Live Coding & Work Trial
description: "Format pengujian kemampuan menulis kode semakin beragam: ada perusahaan yang masih menjalankan live coding algoritmik tanpa AI, ada yang mengizinkan penggunaan asisten AI secara terbuka, dan semakin banyak yang memilih W"
tags:
  - interview-swe
status: active
generated:
  by: process:okf-bootstrap
  at: 2026-12-23T23:53:00+07:00
---

# 02 — Coding Interview, Live Coding & Work Trial

Format pengujian kemampuan menulis kode semakin beragam: ada perusahaan yang masih menjalankan *live coding* algoritmik tanpa AI, ada yang mengizinkan penggunaan asisten AI secara terbuka, dan semakin banyak yang memilih **Work Trial / Take-Home Assignment** untuk menilai cara kerja nyata kandidat. Protokol di bawah ini membantumu tampil solid di seluruh format tersebut.

---

## 1. Protokol 5 Langkah *Live Coding* (Jangan Langsung Mengetik!)

Kesalahan paling umum saat *live coding* adalah **langsung menulis kode pada menit pertama** sebelum memahami batasan soal. Ikuti alur ini:

```mermaid
flowchart LR
    L1["1. Klarifikasi\n& Edge Cases"] --> L2["2. Ide Dasar\n(Brute Force)"]
    L2 --> L3["3. Optimasi Struktur Data\n& Kompleksitas"]
    L3 --> L4["4. Implementasi\nBersih & Modular"]
    L4 --> L5["5. Dry-Run Trace\n& Big-O Akhir"]
```

1. **Klarifikasi & *Edge Cases* (3–5 menit):**
   - Tanyakan tipe data, rentang ukuran input (`N = 10` atau `N = 10^6`?), bolehkah input kosong/duplikat/negatif, apakah input sudah terurut?
   - Sebutkan 2–3 contoh input-output kecil dan konfirmasi ke *interviewer*.
2. **Nyatakan Solusi Awal (*Brute Force*) Secara Singkat (2 menit):**
   - Jangan malu menyebut solusi `O(n²)` lebih dulu sebagai *baseline*—ini membuktikan kamu paham masalahnya, lalu langsung lanjutkan: *"Kita bisa mempercepat pencarian ini dari `O(n)` menjadi `O(1)` memakai Hash Map."*
3. **Sepakati Rencana Optimasi Sebelum Mengetik (3 menit):**
   - Jelaskan struktur data yang dipilih ([Hash Map](../data-structure/03-object-hash-map.md), [Two Pointers](../algorithm/03-two-pointers.md), [Sliding Window](../algorithm/04-sliding-window.md), [BFS/DFS](../algorithm/07-bfs-dfs.md), [Heap](../data-structure/09-heap-priority-queue.md)) beserta kompleksitas Waktu & Memori (*Time/Space Big-O*).
4. **Implementasi Bersih & Terbaca (15–20 menit):**
   - Gunakan nama variabel bermakna (`leftIdx`, `seenCount`, bukan `a`, `b`, `tmp`), gunakan *early return* untuk menghindari *nesting* dalam, dan pecah fungsi kecil bila perlu.
   - Jelaskan niat blok kode sambil mengetik (*think out loud*), tanpa perlu membacakan setiap tanda kurung.
5. **Dry-Run & Audit Sendiri (5 menit):**
   - Jangan langsung bilang *"Sudah selesai"*! Telusuri baris demi baris secara manual dengan contoh normal **dan** *edge case* (`[]`, 1 elemen, duplikat, nilai batas) sambil menunjuk nilai variabel di tiap iterasi.

---

## 2. Contoh Penerapan: Merumuskan Soal Terbuka Menjadi Solusi Bersih

**Soal:** *"Diberikan daftar log request berisi `(userId, timestampSec)`. Tentukan user mana saja yang melebihi `K` request dalam jendela `W` detik."*

- **Klarifikasi & Asumsi:** Pastikan apakah log sudah terurut berdasarkan `timestampSec` dan apakah batas jendela inklusif atau eksklusif. Pada contoh ini, kita sepakati log sudah terurut menaik dan jendela `[t - W, t]` bersifat **inklusif** (selisih tepat `W` detik masih dihitung dalam satu jendela).
- **Pemilihan Struktur Data:** Untuk setiap `userId`, simpan antrian waktu request dalam **Queue / Deque** ([Sliding Window](../algorithm/04-sliding-window.md)):
  1. Saat request baru datang pada waktu `t`, keluarkan timestamp lama di depan queue selama `front < t - W` (sudah di luar jendela inklusif).
  2. Masukkan `t` ke belakang queue, lalu cek: jika panjang queue `> K`, tandai user tersebut melebihi batas.
- **Kompleksitas:** Setiap elemen masuk dan keluar queue paling banyak 1 kali → Waktu **`O(n)`** amortized, Ruang **`O(n)`**.

---

## 3. Menaklukkan *Take-Home Assignment* & *Work Trial*

Ketika diberi proyek mini 2–48 jam atau sesi *work trial* berpasangan (*pair programming*):

| Aspek Penilaian | Standar Biasa (Hanya "Jalan") | Standar Tinggi (Siap Produksi) |
| :--- | :--- | :--- |
| **Struktur Kode** | Semua logika menumpuk di 1 file controller | Pisahkan validasi input, logika domain murni, dan akses DB/storage |
| **Penanganan Error** | Crash saat input null atau hanya `console.log(err)` | Validasi boundary, HTTP status code tepat (`400/404/409`), pesan jelas |
| **Test Otomatis** | Tidak ada test atau hanya test *happy path* | Uji kasus batas, error, dan skenario konkuren/idempotency |
| **Dokumentasi** | README kosong | Cara jalan lokal (`1 command`), keputusan desain, dan hal yang belum sempat dikerjakan (*next steps*) |

> **Tips *Work Trial*:** *Interviewer* tidak hanya melihat hasil akhir, tetapi juga **bagaimana kamu bertanya saat spesifikasi ambigu**, **bagaimana kamu merespons masukan**, dan **bagaimana kamu memverifikasi perubahanmu sebelum dianggap selesai**.

---

## 4. Aturan Main Jika Wawancara Mengizinkan AI (*AI-Assisted Coding*)

Jika perusahaan secara eksplisit mengizinkan pemakaian asisten AI saat wawancara atau *work trial*:
1. **Jangan pernah *copy-paste* kode yang tidak kamu pahami 100%.** *Interviewer* hampir pasti akan bertanya: *"Mengapa di baris 24 memakai pendekatan ini? Apa yang terjadi jika inputnya X?"*
2. **Audit keluaran AI seperti meninjau kode junior:** Periksa *off-by-one error*, kompleksitas `O(n²)` tersembunyi, *missing timeout*, SQL Injection/IDOR, dan ketepatan nama API/library.
3. **Gunakan AI untuk mempercepat *boilerplate* & test**, sementara **kamu tetap memegang kendali arsitektur, kontrak data, dan verifikasi akhir**.

---

## 5. Cek Pemahaman / Latihan Mini

1. Mengapa langsung mengetik solusi di menit pertama *live coding* sering berujung buntu di tengah jalan?
2. Dalam wawancara *work trial* membangun endpoint API kecil dalam 3 jam, sebutkan 4 hal di luar "fitur berhasil jalan" yang membedakan kandidat kuat dari kandidat biasa!
3. Jika sebuah wawancara mengizinkan penggunaan asisten AI dan AI menghasilkan solusi yang lulus 2 *sample test*, verifikasi apa saja yang tetap harus kamu lakukan sendiri?
