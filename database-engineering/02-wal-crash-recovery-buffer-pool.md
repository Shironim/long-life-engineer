---
type: Learning Lesson
title: 02 — WAL, Crash Recovery & Buffer Pool
description: Mengapa menulis 1 baris ke database tidak langsung menulis seluruh file tabel ke disk, namun data tetap aman jika listrik mati mendadak? Jawabannya terletak pada kombinasi Buffer Pool (cache halaman di RAM) dan Write-Ahe
tags:
  - database-engineering
status: active
generated:
  by: process:okf-bootstrap
  at: 2026-12-23T23:53:00+07:00
---

# 02 — WAL, Crash Recovery & Buffer Pool

Mengapa menulis 1 baris ke database tidak langsung menulis seluruh file tabel ke disk, namun data tetap aman jika listrik mati mendadak? Jawabannya terletak pada kombinasi **Buffer Pool** (cache halaman di RAM) dan **Write-Ahead Log (WAL)**.

---

## 1. Teori & Cara Kerja

1. **Buffer Pool (*Shared Buffers* di Postgres / *InnoDB Buffer Pool*):**
   - Database tidak pernah membaca/mengubah baris langsung di disk; seluruh **page** (`8 KB` / `16 KB`) dimuat ke RAM terlebih dahulu.
   - Page yang sudah dimodifikasi di RAM tetapi belum ditulis ke file tabel utama disebut **dirty page**.
   - Kebijakan penggantian (*eviction*) seperti **Clock-Sweep** atau **LRU** menentukan page mana yang dikeluarkan saat RAM penuh.

2. **Write-Ahead Logging (WAL):**
   - **Aturan emas:** Sebelum *dirty page* boleh dimodifikasi atau di-*flush*, catatan perubahannya (*log record*) **harus sudah ditulis dan di-`fsync` ke file WAL di disk**.
   - Karena WAL bersifat *append-only* (berurutan), melakukan `fsync` satu blok WAL jauh lebih cepat daripada memperbarui puluhan page acak di file tabel.

3. **Checkpoint & Crash Recovery:**
   - Secara berkala, proses **checkpoint** menulis seluruh *dirty pages* dari Buffer Pool ke file data utama agar WAL lama bisa didaur ulang.
   - Jika server mati mendadak sebelum checkpoint, saat menyala kembali database membaca WAL dari checkpoint terakhir (*redo*) untuk memulihkan transaksi yang sudah `COMMIT`, dan membatalkan transaksi yang belum `COMMIT`.

---

## 2. Contoh Sederhana: Simulasi *WAL + Dirty Buffer*

### Pseudocode

```text
function commitTransaction(txId, pageId, newData):
    // 1. Tulis ke WAL dan pastikan aman di disk
    wal.append(txId, pageId, newData)
    wal.fsync()

    // 2. Ubah page di RAM (dirty page), belum perlu flush file tabel utama
    bufferPool.markDirty(pageId, newData)
    return "COMMITTED"

function recoverFromCrash():
    lastCheckpointLSN = readCheckpoint()
    for each record in wal.since(lastCheckpointLSN):
        if record.txCommitted:
            applyToDataPage(record.pageId, record.newData)
```

### Implementasi Kode Nyata (Go — Pola *Append + Fsync*)

```go
package main

import (
	"fmt"
	"os"
)

func appendWAL(file *os.File, record string) error {
	if _, err := file.WriteString(record + "\n"); err != nil {
		return err
	}
	// Memastikan OS page cache benar-benar turun ke penyimpanan fisik
	return file.Sync()
}

func main() {
	f, err := os.OpenFile("wal.log", os.O_CREATE|os.O_WRONLY|os.O_APPEND, 0o600)
	if err != nil {
		panic(err)
	}
	defer f.Close()

	if err := appendWAL(f, "TX=101 COMMIT SET balance=500"); err != nil {
		panic(err)
	}
	fmt.Println("WAL synced safely")
}
```

---

## 3. Studi Kasus Nyata: *Tuning `checkpoint_timeout` & `synchronous_commit`*

- **Checkpoint terlalu sering:** Memaksa lonjakan I/O disk (*I/O spike*) yang membuat latensi query user melambat drastis.
- **Checkpoint terlalu jarang:** Waktu pemulihan (*crash recovery*) saat server restart menjadi lama karena WAL yang harus diputar ulang menumpuk hingga puluhan GB.
- **Trade-off `fsync` per transaksi:** Mematikan `synchronous_commit` meningkatkan throughput tulis beberapa kali lipat, tetapi membuka jendela kehilangan beberapa milidetik transaksi terakhir saat crash (cocok untuk log/telemetry, **dilarang** untuk ledger keuangan).

---

## 4. Cek Pemahaman

1. Mengapa WAL harus di-`fsync` **sebelum** transaksi mengembalikan status `COMMIT` sukses ke klien?
2. Apa fungsi utama *Buffer Pool*, dan apa yang terjadi pada latensi baca jika *Buffer Pool* jauh lebih kecil daripada *working set* data aktif?
3. Apa hubungan antara jarak antar-*checkpoint* dengan waktu *recovery* setelah server mengalami *power loss*?
