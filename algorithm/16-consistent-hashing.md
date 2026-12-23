---
type: Learning Lesson
title: 16 — Consistent Hashing
description: Consistent Hashing memetakan data (key) dan server (node) ke dalam sebuah cincin hash (hash ring) sehingga ketika satu server ditambah atau mati, hanya sebagian kecil data (~1/N) yang perlu dipindahkan—bukan hampir selur
tags:
  - algorithm
status: active
generated:
  by: process:okf-bootstrap
  at: 2026-12-23T23:53:00+07:00
---

# 16 — Consistent Hashing

**Consistent Hashing** memetakan data (key) dan server (node) ke dalam sebuah **cincin hash (*hash ring*)** sehingga ketika satu server ditambah atau mati, hanya sebagian kecil data (`~1/N`) yang perlu dipindahkan—bukan hampir seluruh data seperti pada `hash(key) % N`.

---

## 1. Teori & Cara Kerja

Jika kamu membagi cache ke 4 server dengan rumus `server = hash(key) % 4`, lalu 1 server mati sehingga tersisa 3 server (`hash(key) % 3`):
- Hampir **75%–90% key** berubah hasil modulonya dan berpindah server secara serentak! Akibatnya terjadi *cache miss* massal yang menghantam database.

**Consistent Hashing** mengatasinya dengan:
1. **Hash Ring (`0 .. 2³² - 1`):** Server dan key sama-sama di-hash ke rentang angka melingkar yang sama.
2. **Aturan Penempatan:** Sebuah `key` disimpan di **server pertama yang posisinya searah jarum jam (`>= hash(key)`)** pada ring. Jika melewati angka terbesar, melingkar kembali ke `0`.
3. **Virtual Nodes (vnodes):** Jika hanya ada 3 server fisik, sebaran di ring bisa timpang (satu server kebagian 60% data). Solusinya, setiap server fisik didaftarkan sebagai misalnya **100–200 titik virtual** (`serverA#0`, `serverA#1`, ...) di ring agar beban merata.

| Skenario | Modulo Hashing (`% N`) | Consistent Hashing (+ vnodes) |
| :--- | :--- | :--- |
| Lookup server untuk 1 key | `O(1)` | `O(log(N × V))` via Binary Search |
| 1 dari `N` server mati / ditambah | ~`(N-1)/N` key pindah (bencana cache) | Hanya ~`1/N` key yang pindah |
| Keseimbangan beban antar server | Merata jika hash bagus | Merata berkat *virtual nodes* |

---

## 2. Contoh Sederhana

**Masalah:** Buat Hash Ring sederhana dengan Binary Search untuk menentukan server mana yang bertanggung jawab atas sebuah `userId`.

### Pseudocode

```text
class HashRing:
    ring = [] // daftar terurut (hashPoint, serverId)

    function addServer(serverId, vnodes):
        for i from 0 to vnodes - 1:
            point = hash(serverId + "#" + i)
            insert (point, serverId) into ring keeping ring sorted

    function getServer(key):
        if ring is empty: return null
        h = hash(key)
        idx = lowerBound(ring, h) // posisi pertama dengan point >= h
        if idx == length(ring):
            idx = 0               // melingkar kembali ke awal ring
        return ring[idx].serverId
```

### Implementasi Kode Nyata (Go)

```go
package main

import (
	"fmt"
	"hash/fnv"
	"sort"
)

type vnode struct {
	point  uint32
	server string
}

type HashRing struct {
	nodes []vnode
}

func hash32(s string) uint32 {
	h := fnv.New32a()
	_, _ = h.Write([]byte(s))
	return h.Sum32()
}

func NewHashRing(servers []string, vnodesPerServer int) *HashRing {
	var nodes []vnode
	for _, srv := range servers {
		for i := 0; i < vnodesPerServer; i++ {
			nodes = append(nodes, vnode{
				point:  hash32(fmt.Sprintf("%s#%d", srv, i)),
				server: srv,
			})
		}
	}
	sort.Slice(nodes, func(i, j int) bool { return nodes[i].point < nodes[j].point })
	return &HashRing{nodes: nodes}
}

func (r *HashRing) GetServer(key string) string {
	if len(r.nodes) == 0 {
		return ""
	}
	h := hash32(key)
	idx := sort.Search(len(r.nodes), func(i int) bool {
		return r.nodes[i].point >= h
	})
	if idx == len(r.nodes) {
		idx = 0 // wrap around ke awal cincin
	}
	return r.nodes[idx].server
}

func main() {
	ring := NewHashRing([]string{"cache-a", "cache-b", "cache-c"}, 50)
	fmt.Println("user:42 ->", ring.GetServer("user:42"))
}
```

---

## 3. Contoh Lebih Kompleks: Replikasi `R` Node Berbeda di Ring

**Masalah:** Di sistem penyimpanan terdistribusi (seperti DynamoDB atau Cassandra), setiap data harus direplikasi ke `R = 3` **server fisik yang berbeda** agar jika 1 server mati, data tetap ada. Saat berjalan searah jarum jam di ring, kita harus melewati *virtual node* yang masih berasal dari server fisik yang sama!

### Pseudocode

```text
function getReplicaServers(ring, key, replicationFactor):
    selected = []
    seenPhysical = Set()
    startIdx = lowerBound(ring, hash(key))

    for offset from 0 to length(ring) - 1:
        idx = (startIdx + offset) % length(ring)
        srv = ring[idx].server
        if srv not in seenPhysical:
            seenPhysical.add(srv)
            append srv to selected
            if length(selected) == replicationFactor:
                break
    return selected
```

---

## 4. Studi Kasus Nyata: *Distributed Redis Cache Sharding* & *WebSocket Routing*

1. **Redis Cache Sharding (Client-Side / Proxy):** Ketika 1 instance Redis sudah penuh (misal 64 GB RAM), data dipecah ke 8 node Redis menggunakan Consistent Hashing. Jika 1 node Redis perlu di-restart atau ditambah node ke-9, hanya ~11%–12% key yang mengalami *cache miss* sementara—database PostgreSQL di belakangnya tetap aman.
2. **Real-Time Chat / Gaming Gateway:** Koneksi WebSocket untuk `room:991` diarahkan dengan Consistent Hashing ke gateway server yang sama agar pengguna di satu room bertemu di memori server yang sama, meminimalkan *cross-server pub/sub*.

---

## 5. Cek Pemahaman

1. Mengapa `hash(key) % N` menyebabkan gangguan besar saat jumlah server `N` berubah?
2. Apa fungsi *Virtual Nodes* pada Consistent Hashing?
3. Mengapa saat mencari `R` server replika di ring, kita harus melacak `seenPhysical` server yang sudah terpilih?
