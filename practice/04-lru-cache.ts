// Latihan 04: LRU Cache (Least Recently Used)
//
// Implementasi O(1) menggunakan Hash Map + Doubly Linked List.
// - get(key): ambil nilai & pindahkan node ke paling baru (MRU). Time O(1).
// - put(key, value): sisipkan/perbarui nilai; evict LRU jika melebihi kapasitas. Time O(1).
// - delete(key): hapus entry dari cache. Time O(1).
// Kompleksitas ruang: O(capacity).

interface CacheNode<K, V> {
  key: K
  value: V
  prev: CacheNode<K, V> | null
  next: CacheNode<K, V> | null
}

export class LRUCache<K, V> {
  private readonly maxCapacity: number
  private readonly entries = new Map<K, CacheNode<K, V>>()
  private head: CacheNode<K, V> | null = null
  private tail: CacheNode<K, V> | null = null

  constructor(capacity: number) {
    if (!Number.isInteger(capacity) || capacity < 1) {
      throw new RangeError('Capacity must be a positive integer')
    }
    this.maxCapacity = capacity
  }

  get capacity(): number {
    return this.maxCapacity
  }

  get size(): number {
    return this.entries.size
  }

  has(key: K): boolean {
    return this.entries.has(key)
  }

  get(key: K): V | undefined {
    const node = this.entries.get(key)
    if (!node) {
      return undefined
    }
    this.moveToHead(node)
    return node.value
  }

  put(key: K, value: V): void {
    const existing = this.entries.get(key)
    if (existing) {
      existing.value = value
      this.moveToHead(existing)
      return
    }

    const node: CacheNode<K, V> = { key, value, prev: null, next: null }
    this.entries.set(key, node)
    this.attachToHead(node)

    if (this.entries.size > this.maxCapacity) {
      this.evictTail()
    }
  }

  delete(key: K): boolean {
    const node = this.entries.get(key)
    if (!node) {
      return false
    }
    this.detach(node)
    this.entries.delete(key)
    return true
  }

  keysMostRecentFirst(): K[] {
    const keys: K[] = []
    let current = this.head
    while (current) {
      keys.push(current.key)
      current = current.next
    }
    return keys
  }

  private moveToHead(node: CacheNode<K, V>): void {
    if (this.head === node) {
      return
    }
    this.detach(node)
    this.attachToHead(node)
  }

  private attachToHead(node: CacheNode<K, V>): void {
    node.prev = null
    node.next = this.head

    if (this.head) {
      this.head.prev = node
    } else {
      this.tail = node
    }
    this.head = node
  }

  private detach(node: CacheNode<K, V>): void {
    if (node.prev) {
      node.prev.next = node.next
    } else {
      this.head = node.next
    }

    if (node.next) {
      node.next.prev = node.prev
    } else {
      this.tail = node.prev
    }

    node.prev = null
    node.next = null
  }

  private evictTail(): void {
    if (!this.tail) {
      return
    }
    const lru = this.tail
    this.detach(lru)
    this.entries.delete(lru.key)
  }
}
