---
type: Learning Lesson
title: 03 — Object / Hash Map
description: Hash Map (sering disebut Object/Map di JS/TS, dict di Python, map di Go) menyimpan pasangan key → value dan memungkinkan pencarian, penyisipan, serta penghapusan dalam waktu rata-rata O(1).
tags:
  - data-structure
status: active
generated:
  by: process:okf-bootstrap
  at: 2026-12-23T23:53:00+07:00
---

# 03 — Object / Hash Map

Hash Map (sering disebut `Object`/`Map` di JS/TS, `dict` di Python, `map` di Go) menyimpan pasangan **key → value** dan memungkinkan pencarian, penyisipan, serta penghapusan dalam waktu rata-rata **`O(1)`**.

---

## 1. Teori & Cara Kerja

Jika array memakai angka indeks (`0, 1, 2`) untuk melompat ke alamat memori, Hash Map mengizinkan kita memakai **key apa pun** (seperti `"user_42"` atau `"SKU-99"`). Caranya:

1. **Hash Function:** Key dilewatkan ke fungsi hash yang mengubahnya menjadi angka integer besar (hash code).
2. **Bucket Index:** Angka hash dipetakan ke indeks array internal (*buckets*) menggunakan operasi modulo (`hash % jumlah_bucket`).
3. **Collision Handling:** Dua key berbeda bisa saja mendarat di bucket yang sama (*hash collision*). Hash Map mengatasinya dengan dua cara umum:
   - *Separate Chaining:* Setiap bucket menyimpan daftar kecil (linked list / array / tree) berisi pasangan key-value yang jatuh ke indeks tersebut.
   - *Open Addressing:* Jika bucket terisi, cari slot kosong berikutnya secara sistematis.
4. **Load Factor & Rehashing:** Ketika rasio `jumlah_item / jumlah_bucket` melewati ambang batas (misalnya `0.75`), Hash Map menggandakan ukuran array bucket dan memindahkan ulang seluruh item (*rehash*) agar pencarian tetap `O(1)` secara rata-rata.

| Operasi | Rata-rata | Terburuk (*Worst-Case*) | Catatan |
| :--- | :--- | :--- | :--- |
| Ambil nilai (`get(key)`) | `O(1)` | `O(n)` | `O(n)` hanya terjadi jika semua key *collision* parah |
| Simpan / update (`set(key, val)`) | `O(1)` | `O(n)` | `O(n)` saat terjadi *rehashing* |
| Hapus (`delete(key)`) | `O(1)` | `O(n)` | — |
| Cek keberadaan key (`has(key)`) | `O(1)` | `O(n)` | Jauh lebih cepat daripada scan array `O(n)` |

**Kapan dipakai:**
- Lookup data berdasarkan ID, email, kode promo, atau *slug* secara cepat.
- Menghitung frekuensi kemunculan data (*grouping/counting*).
- Mengganti nested loop `O(n²)` (mencocokkan dua daftar) menjadi `O(n)`.

**Kapan dihindari:**
- Butuh data tetap **terurut** atau mencari rentang (*"semua harga antara 10rb–50rb"*). Gunakan array terurut atau [Tree / BST](08-tree-bst.md).
- Memori sangat ketat dan key berupa integer berurutan kecil (`0..1000`), di mana array biasa jauh lebih hemat memori.

> **Catatan JS/TS:** Gunakan `new Map()` dibanding plain `{}` jika key berasal dari input pengguna yang tidak tepercaya (menghindari bentrok dengan properti prototype seperti `__proto__` atau `toString`), atau jika sering menambah/menghapus key secara dinamis.

---

## 2. Contoh Sederhana

**Masalah:** Hitung jumlah pesanan per status dari daftar transaksi.

### Pseudocode

```text
function countByStatus(orders):
    counts = new Map()

    for each order in orders:
        current = counts.getOrDefault(order.status, 0)
        counts.set(order.status, current + 1)

    return counts
```

### Implementasi Kode Nyata (Python)

```python
def count_by_status(orders: list[dict[str, str]]) -> dict[str, int]:
    counts: dict[str, int] = {}
    for order in orders:
        status = order["status"]
        counts[status] = counts.get(status, 0) + 1
    return counts


sample_orders = [
    {"id": "1", "status": "PAID"},
    {"id": "2", "status": "PENDING"},
    {"id": "3", "status": "PAID"},
]
print(count_by_status(sample_orders))  # {'PAID': 2, 'PENDING': 1}
```

---

## 3. Contoh Lebih Kompleks: Menggabungkan Dua Dataset (`Join` di Memori Tanpa `O(n²)`)

**Masalah:** Kamu mengambil daftar 5.000 `orders` dari satu query dan 2.000 `users` dari service lain. Kamu perlu melampirkan `userName` ke setiap order.

Jika memakai `.find()` di dalam loop order, biayanya `5000 × 2000 = 10.000.000` iterasi (`O(n × m)`). Dengan Hash Map, kita indeks dulu `users` berdasarkan `id` sekali saja, lalu lookup `O(1)` untuk tiap order (`O(n + m)`).

### Pseudocode

```text
function attachUserNames(orders, users):
    userById = new Map()
    for each user in users:
        userById.set(user.id, user.name)

    result = []
    for each order in orders:
        name = userById.getOrDefault(order.userId, "Unknown User")
        append { id: order.id, userName: name } to result

    return result
```

### Implementasi Kode Nyata (TypeScript)

```ts
interface User {
  id: string
  name: string
}

interface Order {
  id: string
  userId: string
}

function attachUserNames(orders: Order[], users: User[]) {
  const userById = new Map<string, string>()
  for (const user of users) {
    userById.set(user.id, user.name)
  }

  return orders.map(order => ({
    orderId: order.id,
    userName: userById.get(order.userId) ?? 'Unknown User',
  }))
}
```

---

## 4. Studi Kasus Nyata: *Idempotency Key Store* pada Endpoint Pembayaran

Ketika pengguna menekan tombol "Bayar" di jaringan seluler yang tidak stabil, client atau API gateway bisa mengirim ulang request `POST /payments` yang sama persis dua kali. Tanpa perlindungan, kartu kredit pengguna bisa terpotong dua kali.

Solusi standarnya adalah client mengirim header `Idempotency-Key: <uuid>`. Backend menyimpan hasil transaksi di **Hash Map** (di produksi biasanya Redis atau tabel dengan index unik, di sini kita lihat logika inti in-memory store-nya) agar request duplikat langsung mengembalikan respons yang sama dalam `O(1)` tanpa memproses pembayaran ulang.

```go
package main

import (
	"fmt"
	"sync"
	"time"
)

type PaymentResult struct {
	TransactionID string
	Status        string
	CreatedAt     time.Time
}

type IdempotencyStore struct {
	mu      sync.RWMutex
	records map[string]PaymentResult
}

func NewIdempotencyStore() *IdempotencyStore {
	return &IdempotencyStore{
		records: make(map[string]PaymentResult),
	}
}

func (s *IdempotencyStore) ProcessPayment(key string, chargeFn func() PaymentResult) PaymentResult {
	// Cek cepat dengan read lock: O(1)
	s.mu.RLock()
	if existing, ok := s.records[key]; ok {
		s.mu.RUnlock()
		return existing
	}
	s.mu.RUnlock()

	// Tulis dengan write lock agar dua request bersamaan tidak memproses dua kali
	s.mu.Lock()
	defer s.mu.Unlock()
	if existing, ok := s.records[key]; ok {
		return existing
	}

	res := chargeFn()
	s.records[key] = res
	return res
}

func main() {
	store := NewIdempotencyStore()
	chargeCount := 0

	doCharge := func() PaymentResult {
		chargeCount++
		return PaymentResult{TransactionID: "tx-991", Status: "SUCCESS", CreatedAt: time.Now()}
	}

	r1 := store.ProcessPayment("idem-abc-123", doCharge)
	r2 := store.ProcessPayment("idem-abc-123", doCharge)

	fmt.Printf("Tx1=%s, Tx2=%s, TotalChargeCalls=%d\n", r1.TransactionID, r2.TransactionID, chargeCount)
	// Output: Tx1=tx-991, Tx2=tx-991, TotalChargeCalls=1
}
```

> **Catatan produksi:** Di Go, `map` tidak aman untuk akses bersamaan (*concurrent read/write* akan memicu panic), sehingga butuh `sync.RWMutex`. Selain itu, entri idempotency di produksi harus diberi **TTL** (misalnya 24 jam) agar map tidak tumbuh tanpa batas.

---

## 5. Cek Pemahaman

1. Apa itu *hash collision* dan bagaimana Hash Map menjaga lookup tetap mendekati `O(1)` meski collision bisa terjadi?
2. Mengapa teknik *index-then-lookup* dengan Hash Map mengubah pencocokan dua list dari `O(n × m)` menjadi `O(n + m)`?
3. Kapan sebaiknya memakai `Map` dibanding plain object `{}` di JavaScript/TypeScript?
