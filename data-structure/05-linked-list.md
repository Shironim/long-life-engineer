---
type: Learning Lesson
title: 05 — Linked List
description: Linked List menyimpan elemen dalam node-node terpisah di memori yang saling terhubung melalui pointer (next, dan prev pada Doubly Linked List). Tidak seperti array, node-nodenya tidak harus bersebelahan di memori.
tags:
  - data-structure
status: active
generated:
  by: process:okf-bootstrap
  at: 2026-12-23T23:53:00+07:00
---

# 05 — Linked List

Linked List menyimpan elemen dalam **node-node terpisah di memori** yang saling terhubung melalui pointer (`next`, dan `prev` pada *Doubly Linked List*). Tidak seperti array, node-nodenya tidak harus bersebelahan di memori.

---

## 1. Teori & Cara Kerja

Setiap node menyimpan dua hal: **nilai (*data*)** dan **penunjuk alamat (*pointer*)** ke node berikutnya.
- **Singly Linked List:** Setiap node hanya punya `next`. Hanya bisa berjalan maju dari `head` ke `tail`.
- **Doubly Linked List:** Setiap node punya `next` dan `prev`. Bisa berjalan maju maupun mundur, dan bisa menghapus sebuah node dalam `O(1)` asalkan kita sudah memegang referensi node tersebut.

| Operasi | Linked List | Dynamic Array | Pemenang |
| :--- | :--- | :--- | :--- |
| Akses elemen ke-`i` | `O(n)` (harus jalan dari `head`) | `O(1)` | Array |
| Sisip/hapus di `head` | `O(1)` | `O(n)` (geser semua) | Linked List |
| Hapus node yang referensinya sudah dipegang (Doubly) | `O(1)` | `O(n)` | Linked List |
| Efisiensi memori & CPU cache | Rendah (ada overhead pointer & memori terpencar) | Tinggi (kontinu) | Array |

**Kapan dipakai:**
- Perlu menyisipkan dan menghapus elemen dari **ujung atau tengah secara konstan `O(1)`** saat referensi node sudah diketahui (contoh klasik: struktur urutan **LRU Cache**).
- Ukuran data berubah sangat sering di bagian depan (*head*).

**Kapan dihindari:**
- Hampir semua kasus daftar biasa di aplikasi web! Di hardware modern, array jauh lebih cepat karena *CPU cache locality*, kecuali kamu benar-benar butuh operasi hapus/pindah node `O(1)` di tengah.

---

## 2. Contoh Sederhana

**Masalah:** Buat Singly Linked List sederhana yang mendukung tambah di depan (`prepend`) dalam `O(1)` dan traversal untuk mencetak isi.

### Pseudocode

```text
record Node:
    value
    next = null

class SinglyLinkedList:
    head = null

    function prepend(value):
        node = new Node(value)
        node.next = head
        head = node

    function toArray():
        result = []
        current = head
        while current != null:
            append current.value to result
            current = current.next
        return result
```

### Implementasi Kode Nyata (TypeScript)

```ts
class ListNode<T> {
  constructor(
    public value: T,
    public next: ListNode<T> | null = null,
  ) {}
}

class SinglyLinkedList<T> {
  private head: ListNode<T> | null = null

  prepend(value: T): void {
    this.head = new ListNode(value, this.head)
  }

  toArray(): T[] {
    const out: T[] = []
    let curr = this.head
    while (curr !== null) {
      out.push(curr.value)
      curr = curr.next
    }
    return out
  }
}
```

---

## 3. Contoh Lebih Kompleks: Deteksi Siklus (*Floyd's Cycle Detection*)

**Masalah:** Dalam sistem rujukan atau rantai pointer (misalnya rantai *redirect* URL atau *linked nodes* yang korup), pastikan tidak ada siklus tak berujung (*infinite loop*) hanya dengan memori `O(1)` tanpa Hash Set.

Caranya memakai dua pointer: `slow` maju 1 langkah, `fast` maju 2 langkah. Jika ada siklus, `fast` pasti akan menyusul dan bertemu `slow`.

### Pseudocode

```text
function hasCycle(head):
    slow = head
    fast = head

    while fast != null and fast.next != null:
        slow = slow.next
        fast = fast.next.next
        if slow == fast:
            return true

    return false
```

### Implementasi Kode Nyata (Python)

```python
from typing import Optional


class Node:
    def __init__(self, value: int, next_node: Optional["Node"] = None):
        self.value = value
        self.next = next_node


def has_cycle(head: Optional[Node]) -> bool:
    slow = head
    fast = head

    while fast is not None and fast.next is not None:
        slow = slow.next
        fast = fast.next.next
        if slow is fast:
            return True

    return False
```

---

## 4. Studi Kasus Nyata: *Eviction Order* pada **LRU Cache**

Di backend (misalnya cache profil pengguna atau session di memori), kapasitas RAM terbatas. Saat cache penuh, kita harus membuang item yang **paling lama tidak dipakai (*Least Recently Used*)**.

Mengapa **Doubly Linked List** menjadi tulang punggungnya (berpasangan dengan Hash Map):
- **Hash Map (`key -> Node`)** memberi akses ke node dalam `O(1)`.
- **Doubly Linked List** menjaga urutan pemakaian dari paling baru (`head`) hingga paling lama (`tail`):
  - Setiap kali `key` diakses (`get`), node-nya dicabut dari posisinya dan dipindah ke `head` dalam **`O(1)`**.
  - Saat kapasitas penuh (`put` item baru), node di `tail` langsung dibuang dalam **`O(1)`**.
  - Jika memakai array, memindahkan elemen dari tengah ke depan butuh pergeseran `O(n)`.

```ts
class LRUNode<K, V> {
  prev: LRUNode<K, V> | null = null
  next: LRUNode<K, V> | null = null
  constructor(public key: K, public value: V) {}
}

class LRUCache<K, V> {
  private map = new Map<K, LRUNode<K, V>>()
  private head = new LRUNode<K, V>(null as K, null as V) // sentinel head
  private tail = new LRUNode<K, V>(null as K, null as V) // sentinel tail

  constructor(private readonly capacity: number) {
    this.head.next = this.tail
    this.tail.prev = this.head
  }

  get(key: K): V | undefined {
    const node = this.map.get(key)
    if (!node) return undefined

    this.remove(node)
    this.insertAtFront(node)
    return node.value
  }

  put(key: K, value: V): void {
    const existing = this.map.get(key)
    if (existing) {
      existing.value = value
      this.remove(existing)
      this.insertAtFront(existing)
      return
    }

    if (this.map.size >= this.capacity) {
      const lru = this.tail.prev!
      this.remove(lru)
      this.map.delete(lru.key)
    }

    const fresh = new LRUNode(key, value)
    this.insertAtFront(fresh)
    this.map.set(key, fresh)
  }

  private remove(node: LRUNode<K, V>): void {
    node.prev!.next = node.next
    node.next!.prev = node.prev
  }

  private insertAtFront(node: LRUNode<K, V>): void {
    node.next = this.head.next
    node.prev = this.head
    this.head.next!.prev = node
    this.head.next = node
  }
}
```

---

## 5. Cek Pemahaman

1. Mengapa Doubly Linked List bisa menghapus node di tengah dalam `O(1)` (jika referensinya sudah ada), sedangkan Singly Linked List tidak?
2. Mengapa pada umumnya kita tetap memilih Array daripada Linked List untuk menyimpan daftar item biasa?
3. Pada LRU Cache, mengapa Doubly Linked List dan Hash Map saling melengkapi dan tidak bisa digantikan salah satunya saja tanpa mengorbankan `O(1)`?
