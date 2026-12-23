---
type: Glossary Domain
title: 09. OS, Concurrency & Runtime Systems
description: Istilah-istilah di domain ini membahas cara kerja eksekusi program pada CPU, memori, dan sistem operasi, konkurensi thread/goroutine, backpressure, serta bug paralelisme.
tags:
  - glossary
status: active
generated:
  by: process:okf-bootstrap
  at: 2026-12-23T23:53:00+07:00
---

# 09. OS, Concurrency & Runtime Systems

Istilah-istilah di domain ini membahas **cara kerja eksekusi program pada CPU, memori, dan sistem operasi**, **konkurensi thread/goroutine**, **backpressure**, serta **bug paralelisme**.

> **Batas Domain:** Fokus pada level proses tunggal, OS, memori, dan CPU. Konkurensi lintas-node dan konsensus jaringan ada di [06. Distributed Systems & System Design](06-distributed-systems-dan-system-design.md), sedangkan teori *concurrency* lanjut (*FLP Impossibility*, *Hazard Pointers*, *DPOR*) ada di [16. Formal Methods, Compilers & PLT](16-formal-methods-compilers-dan-plt.md).

---

## I/O Bound vs Compute Bound

- **Inti Konsep:**
  - **I/O Bound:** Program paling banyak menghabiskan waktu menunggu jaringan, disk, atau database (solusinya *async/non-blocking I/O*, caching, batching).
  - **Compute Bound:** CPU bekerja penuh melakukan perhitungan berat seperti enkripsi, kompresi, atau inferensi ML (solusinya paralelisme multi-core, worker terpisah, atau optimasi algoritma).
- **Konteks di Dunia Kerja:** *"Endpoint export PDF ini compute bound—jangan taruh di event loop utama Node.js supaya request lain tidak ikut macet."*

---

## Multithreading & Immutability

- **Inti Konsep:** Menjalankan banyak alur eksekusi paralel (*multithreading*) jauh lebih aman dari bug korupsi data bersama bila struktur data dibuat **immutable** (tidak diubah di tempat, melainkan menghasilkan salinan baru).
- **Konteks di Dunia Kerja:** *"Karena objek config ini di-share antar-goroutine, buat immutable saat startup supaya tidak perlu mutex di tiap read."*

---

## Race Condition / Concurrency

- **Inti Konsep:** Bug ketika dua request, thread, atau proses mengakses dan mengubah resource bersama hampir bersamaan sehingga hasil akhirnya bergantung pada urutan eksekusi yang tidak pasti.
- **Konteks di Dunia Kerja:** *"Dua request tarik saldo yang datang bersamaan lolos validasi `saldo >= jumlah` sebelum salah satunya commit—butuh atomic update, lock, atau serializable transaction."*
- **Bedanya dengan Istilah Mirip:** Di sisi frontend, *race condition* sering muncul saat dua respons `fetch` tiba terbalik urutannya (ditangani dengan `AbortController` — lihat [11. Frontend Engineering](11-frontend-engineering.md)).

---

## Liveness, Deadlock Freedom, Livelock, & Starvation

- **Inti Konsep:** Empat istilah kebenaran sistem konkuren:
  - **Liveness:** Jaminan bahwa sesuatu yang baik pada akhirnya pasti terjadi (sistem terus maju, tidak macet selamanya).
  - **Deadlock Freedom:** Kondisi bebas dari kebuntuan di mana Thread A menunggu lock milik Thread B, sementara Thread B menunggu lock milik Thread A.
  - **Livelock:** Dua proses terus aktif bereaksi satu sama lain (seperti dua orang di lorong yang sama-sama menghindar ke arah yang sama berulang kali) sehingga tidak ada yang maju.
  - **Starvation:** Satu proses terus-menerus kalah antrean mendapat CPU/lock sehingga tidak pernah kebagian eksekusi.

---

## Cache Line, False Sharing & Page Fault

- **Inti Konsep:** CPU mengambil memori dari RAM per blok **64 byte (Cache Line)**. **False Sharing** terjadi ketika dua thread di core berbeda memodifikasi dua variabel terpisah yang kebetulan berada di Cache Line yang sama, membuat cache saling membatalkan. **Page Fault** terjadi saat program mengakses halaman memori virtual yang belum dipetakan ke RAM (atau harus diambil dari disk/swap pada *Major Page Fault*).
- **Konteks di Dunia Kerja:** *"Loop paralelnya melambat bukan karena mutex, tapi karena dua goroutine terus-menerus menulis ke elemen array yang bersebelahan dan kena false sharing."*

---

## Non-Blocking I/O (`epoll`/`kqueue`) & Bounded Backpressure

- **Inti Konsep:**
  - **`epoll` / `kqueue`:** Mekanisme OS agar satu thread dapat memantau puluhan ribu koneksi jaringan sekaligus dan hanya bangun ketika ada socket yang siap dibaca/ditulis.
  - **Bounded Backpressure:** Mekanisme di mana komponen hilir (*consumer*) yang kewalahan membatasi ukuran antrean/worker pool dan memberi sinyal ke komponen hulu (*producer*) untuk menahan atau menolak beban berlebih sebelum server kehabisan RAM (*OOM*).
- **Konteks di Dunia Kerja:** *"Jangan spawn goroutine tanpa batas di handler—pakai bounded worker pool supaya ada backpressure saat traffic melonjak."*

---

## Goroutine Lifecycle Safety & Race Detector (`-race`)

- **Inti Konsep:** Disiplin memastikan setiap *goroutine* di Go memiliki jalur berhenti yang jelas (melalui pembatalan `context.Context`, penutupan channel oleh pengirim, dan sinkronisasi `WaitGroup`/`errgroup` saat *graceful shutdown*) sehingga tidak terjadi *goroutine leak*, serta memverifikasi akses memori konkuren dengan flag **`go test -race`**.
- **Konteks di Dunia Kerja:** *"Background worker ini tidak menerima `ctx.Done()`, jadi setiap request batal goroutine-nya terus menumpuk. Tambahkan pembatalan context dan buktikan lulus `go test -race`."*

---

## Go Memory & Type Gotchas

- **Inti Konsep:** Kumpulan jebakan klasik bahasa Go yang kerap menimbulkan bug diam-diam di produksi:
  - **Slice Aliasing:** Dua slice berbagi *backing array* yang sama sehingga `append` atau mutasi elemen di satu slice diam-diam mengubah slice lainnya.
  - **Nil Interface Trap:** Sebuah *interface* yang menyimpan pointer bertipe bernilai `nil` tidak sama dengan `interface == nil` (karena descriptor tipenya tetap terisi), sehingga pemeriksaan `if err != nil` bisa keliru bernilai benar.
  - **Unchecked Type Assertion:** Konversi `x.(T)` tanpa bentuk dua nilai `v, ok := x.(T)` yang langsung memicu *panic* saat tipe runtime tidak cocok.
- **Konteks di Dunia Kerja:** *"Jangan kembalikan `*MyError(nil)` bertipe konkret sebagai return value `error`—itu jebakan nil interface trap di Go."*
