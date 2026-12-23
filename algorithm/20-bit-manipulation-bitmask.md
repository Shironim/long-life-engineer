---
type: Learning Lesson
title: 20 — Bit Manipulation & Bitmask
description: Bit Manipulation memproses data langsung di tingkat bit (0 dan 1) menggunakan operasi CPU tunggal (AND &, OR |, XOR ^, NOT ~, SHIFT << >>) dalam O(1), memungkinkan penyimpanan banyak boolean/izin secara super padat serta
tags:
  - algorithm
status: active
generated:
  by: process:okf-bootstrap
  at: 2026-12-23T23:53:00+07:00
---

# 20 — Bit Manipulation & Bitmask

**Bit Manipulation** memproses data langsung di tingkat bit (`0` dan `1`) menggunakan operasi CPU tunggal (`AND &`, `OR |`, `XOR ^`, `NOT ~`, `SHIFT << >>`) dalam **`O(1)`**, memungkinkan penyimpanan banyak boolean/izin secara super padat serta perhitungan jaringan (IP/CIDR).

---

## 1. Teori & Cara Kerja

Satu integer 32-bit atau 64-bit bisa menyimpan **32 atau 64 flag boolean sekaligus** (disebut **Bitmask**). Operasi dasar yang wajib dikuasai:

| Operasi | Ekspresi Bitwise | Arti Praktis |
| :--- | :--- | :--- |
| Nyalakan bit ke-`k` | `mask \| (1 << k)` | Berikan izin / aktifkan fitur `k` |
| Matikan bit ke-`k` | `mask & ~(1 << k)` | Cabut izin `k` |
| Toggle bit ke-`k` | `mask ^ (1 << k)` | Balik status aktif/nonaktif |
| Cek bit ke-`k` | `(mask & (1 << k)) != 0` | Cek apakah user punya izin `k` |
| Cek semua izin `req` ada | `(userMask & req) == req` | Cek sekaligus banyak izin dalam 1 instruksi CPU! |

**Catatan JavaScript/TypeScript:** Operator bitwise standar di JS (`&`, `|`, `<<`) mengubah angka menjadi **32-bit signed integer** (maksimal 31 flag aman sebelum bit tanda negatif). Jika butuh > 31 bit di JS, gunakan `BigInt` (`1n << 40n`).

---

## 2. Contoh Sederhana (*Permission Bitmask*)

**Masalah:** Representasikan dan verifikasi izin akses (`READ`, `WRITE`, `DELETE`, `ADMIN`) hanya dengan satu angka integer.

### Pseudocode

```text
PERM_READ   = 1 << 0  // 0001 (1)
PERM_WRITE  = 1 << 1  // 0010 (2)
PERM_DELETE = 1 << 2  // 0100 (4)

roleEditor = PERM_READ | PERM_WRITE           // 0011 (3)
hasWriteAndRead = (roleEditor & (PERM_READ | PERM_WRITE)) == (PERM_READ | PERM_WRITE) // true
hasDelete = (roleEditor & PERM_DELETE) != 0   // false
```

### Implementasi Kode Nyata (TypeScript)

```ts
const Perm = {
  READ: 1 << 0,
  WRITE: 1 << 1,
  DELETE: 1 << 2,
  EXPORT: 1 << 3,
} as const

function hasPermissions(userMask: number, requiredMask: number): boolean {
  return (userMask & requiredMask) === requiredMask
}

let editorMask = Perm.READ | Perm.WRITE
editorMask |= Perm.EXPORT               // tambah EXPORT
editorMask &= ~Perm.WRITE               // cabut WRITE

console.log(hasPermissions(editorMask, Perm.READ | Perm.EXPORT)) // true
console.log(hasPermissions(editorMask, Perm.WRITE))              // false
```

---

## 3. Contoh Lebih Kompleks: *IPv4 CIDR Subnet Matching*

**Masalah:** Firewall atau VPC router menerima aturan `192.168.10.0/24`. Bagaimana caranya mengecek dalam `O(1)` apakah IP `192.168.10.42` termasuk dalam subnet tersebut?

IPv4 sebenarnya hanyalah **satu bilangan bulat 32-bit** (`4 oktet × 8 bit`). Prefix `/24` berarti **24 bit paling kiri** harus sama persis. Kita buat bitmask `0xFFFFFFFF << (32 - 24)` lalu bandingkan `(ip & mask) == (network & mask)`.

### Implementasi Kode Nyata (Go)

```go
package main

import "fmt"

func ipToUint32(a, b, c, d uint32) uint32 {
	return (a << 24) | (b << 16) | (c << 8) | d
}

func inCIDR(ip, network uint32, prefixLen uint32) bool {
	if prefixLen == 0 {
		return true
	}
	mask := uint32(0xFFFFFFFF) << (32 - prefixLen)
	return (ip & mask) == (network & mask)
}

func main() {
	netIP := ipToUint32(192, 168, 10, 0)
	clientA := ipToUint32(192, 168, 10, 42)
	clientB := ipToUint32(192, 168, 11, 5)

	fmt.Println(inCIDR(clientA, netIP, 24)) // true
	fmt.Println(inCIDR(clientB, netIP, 24)) // false
}
```

---

## 4. Studi Kasus Nyata: *Feature Flags*, *Firewall ACL*, & *Compression Encoding*

1. **Firewall / Cloud Security Group (AWS SG, iptables):** Mencocokkan ribuan paket jaringan per detik terhadap aturan CIDR tidak dilakukan dengan string parsing di setiap paket—semuanya dikonversi menjadi integer + bitmask agar cocok dalam 1 siklus CPU.
2. **Database & Telemetry Flags:** Di sistem berkinerja tinggi (seperti flag TCP `SYN/ACK/FIN`, permission UNIX `chmod 755`, atau status bit pada protokol biner gRPC/Protobuf), bitmask memangkas ukuran payload dan penyimpanan berkali-kali lipat dibanding menyimpan objek JSON berisi puluhan key boolean.

---

## 5. Cek Pemahaman

1. Mengapa `(userMask & requiredMask) === requiredMask` mengecek **semua** izin wajib sekaligus, bukan hanya salah satunya?
2. Bagaimana cara mematikan satu bit ke-`k` tanpa mengubah bit-bit lainnya?
3. Apa yang terjadi jika kamu melakukan `1 << 35` menggunakan operator bit standar (`number`) di JavaScript tanpa `BigInt`?
