import assert from 'node:assert/strict'
import test from 'node:test'
import { LRUCache } from './04-lru-cache.ts'

test('LRUCache menolak kapasitas tidak valid', () => {
  assert.throws(() => new LRUCache(0), RangeError)
  assert.throws(() => new LRUCache(-2), RangeError)
  assert.throws(() => new LRUCache(1.5), RangeError)
})

test('LRUCache mengevict key yang paling lama tidak dipakai', () => {
  const cache = new LRUCache<string, number>(2)
  assert.equal(cache.capacity, 2)
  assert.equal(cache.size, 0)

  cache.put('a', 1)
  cache.put('b', 2)
  assert.equal(cache.get('a'), 1) // 'a' menjadi paling baru, 'b' menjadi LRU

  cache.put('c', 3) // evict 'b'
  assert.equal(cache.get('b'), undefined)
  assert.equal(cache.has('b'), false)
  assert.equal(cache.get('a'), 1)
  assert.equal(cache.get('c'), 3)
  assert.deepEqual(cache.keysMostRecentFirst(), ['c', 'a'])
})

test('LRUCache memperbarui nilai key yang sudah ada tanpa menambah ukuran', () => {
  const cache = new LRUCache<string, number>(2)
  cache.put('a', 1)
  cache.put('b', 2)
  cache.put('a', 10) // perbarui 'a' dan promosikan ke MRU
  cache.put('c', 3) // evict 'b', bukan 'a'

  assert.equal(cache.size, 2)
  assert.equal(cache.get('a'), 10)
  assert.equal(cache.get('b'), undefined)
  assert.equal(cache.get('c'), 3)
})

test('LRUCache bekerja benar dengan kapasitas 1 dan operasi delete', () => {
  const cache = new LRUCache<number, string>(1)
  cache.put(1, 'satu')
  assert.equal(cache.get(1), 'satu')

  cache.put(2, 'dua')
  assert.equal(cache.get(1), undefined)
  assert.equal(cache.get(2), 'dua')
  assert.equal(cache.size, 1)

  assert.equal(cache.delete(99), false)
  assert.equal(cache.delete(2), true)
  assert.equal(cache.size, 0)
  assert.equal(cache.get(2), undefined)

  cache.put(3, 'tiga')
  assert.deepEqual(cache.keysMostRecentFirst(), [3])
})
