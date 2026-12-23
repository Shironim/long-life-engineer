---
type: Learning Lesson
title: 01 — OS, Virtual Memory & CPU Cache Locality
description: Kode yang memiliki kompleksitas O(n) di atas kertas bisa berjalan 10x lebih lambat di mesin nyata jika tidak memahami cara Operating System dan CPU Cache bekerja.
tags:
  - systems-concurrency-testing
status: active
generated:
  by: process:okf-bootstrap
  at: 2026-12-23T23:53:00+07:00
---

# 01 — OS, Virtual Memory & CPU Cache Locality

Kode yang memiliki kompleksitas `O(n)` di atas kertas bisa berjalan 10x lebih lambat di mesin nyata jika tidak memahami cara **Operating System** dan **CPU Cache** bekerja.

---

## 1. Teori & Cara Kerja

### A. Process vs Thread
- **Process:** Unit isolasi eksekusi yang memiliki **ruang memori virtual terpisah**, file descriptors, dan PID sendiri. Berpindah antar-process (*context switch*) mahal karena harus mengganti *page table* dan membersihkan TLB (*Translation Lookaside Buffer*).
- **Thread:** Unit eksekusi di dalam satu process yang **berbagi ruang memori (heap) yang sama**, tetapi memiliki *stack* dan *register* masing-masing. *Context switch* antar-thread jauh lebih ringan, namun berbagi memori memunculkan risiko *race condition*.

### B. User Space vs Kernel Space (System Call)
- Aplikasi berjalan di **User Space** (akses terbatas). Operasi I/O (baca file, kirim paket jaringan, alokasi memori baru) harus meminta bantuan OS lewat **System Call** ke **Kernel Space**.
- Setiap *syscall* memicu perpindahan mode CPU; melakukan 1 juta `write()` berukuran 1 byte jauh lebih lambat daripada menggabungkannya (*buffered I/O*) menjadi beberapa `write()` berukuran `64 KB`.

### C. Virtual Memory & Page Fault
- Program melihat alamat memori kontinu (*virtual memory*), yang dipetakan OS ke RAM fisik per blok **4 KB (Page)** menggunakan MMU (*Memory Management Unit*).
- **Minor Page Fault:** Page sudah ada di RAM, hanya perlu dipetakan ke tabel proses.
- **Major Page Fault:** Page tidak ada di RAM dan harus dibaca dari disk/swap—jutaan kali lebih lambat daripada akses RAM!

### D. CPU Cache Hierarchy (L1/L2/L3) & Cache Line
CPU tidak membaca 1 byte dari RAM; ia membaca **1 Cache Line (64 byte)** sekaligus ke **L1/L2/L3 Cache**:
- **Spatial Locality:** Mengakses elemen bersebelahan di `Array` membuat 1 kali ambil dari RAM langsung melayani 8–16 elemen berikutnya dari L1 Cache (~`1 ns` vs RAM ~`100 ns`).
- **False Sharing:** Dua thread di core CPU berbeda mengubah dua variabel terpisah yang kebetulan berada di **Cache Line 64-byte yang sama**—menyebabkan cache saling membatalkan (*cache invalidation*) terus-menerus dan melambatkan eksekusi paralel secara drastis.

---

## 2. Contoh Sederhana: Efek *Cache Locality* pada Matriks 2D

Mengakses matriks `10.000 × 10.000` secara baris demi baris (*row-major*) vs kolom demi kolom (*column-major*).

```go
package main

const N = 4096

// Cepat: mengakses memori berurutan (ramah L1 cache line)
func sumRowMajor(grid [][]int64) int64 {
	var total int64
	for r := 0; r < N; r++ {
		for c := 0; c < N; c++ {
			total += grid[r][c]
		}
	}
	return total
}

// Lambat: melompat jauh antar baris di setiap iterasi (cache miss tinggi)
func sumColMajor(grid [][]int64) int64 {
	var total int64
	for c := 0; c < N; c++ {
		for r := 0; r < N; r++ {
			total += grid[r][c]
		}
	}
	return total
}
```

---

## 3. Studi Kasus Nyata: *Buffered I/O & Object Pooling*

1. **Log Writer & Network Proxy:** Mengirim ribuan pesan kecil satu per satu memicu ribuan *syscall*. Menggunakan *buffered writer* (`bufio.Writer` di Go atau *batching*) menggabungkan data di *user space* lalu mengirimkannya dalam satu *syscall*.
2. **Memory-Constrained Container:** Jika container Docker dibatasi `512 MB` RAM dan aplikasi mengalokasikan melebihi batas (*swap/thrashing* atau *OOMKilled*), *major page fault* membuat latensi p99 melonjak dari `5 ms` menjadi beberapa detik sebelum proses dimatikan kernel.

---

## 4. Cek Pemahaman

1. Mengapa *context switch* antar-process lebih mahal daripada antar-thread dalam process yang sama?
2. Mengapa `sumRowMajor` bisa jauh lebih cepat daripada `sumColMajor` padahal keduanya memiliki kompleksitas waktu `O(N²)` yang persis sama?
3. Apa yang dimaksud dengan **False Sharing** pada pemrograman multithread?
