import assert from 'node:assert/strict'
import test from 'node:test'
import { Trie } from './08-trie-autocomplete.ts'

test('Trie mendukung insert, search eksak, dan startsWith', () => {
  const trie = new Trie()
  assert.equal(trie.size, 0)
  assert.equal(trie.search('app'), false)
  assert.equal(trie.startsWith('app'), false)

  trie.insert('apple')
  assert.equal(trie.size, 1)
  assert.equal(trie.search('apple'), true)
  assert.equal(trie.search('app'), false)
  assert.equal(trie.startsWith('app'), true)

  trie.insert('app')
  assert.equal(trie.size, 2)
  assert.equal(trie.search('app'), true)
})

test('Trie mengurutkan autocomplete berdasarkan bobot tertinggi lalu leksikografis', () => {
  const trie = new Trie()
  trie.insert('system', 5)
  trie.insert('sync', 10)
  trie.insert('syntax', 10)
  trie.insert('symlink', 2)
  trie.insert('redis', 50)

  assert.deepEqual(trie.autocomplete('sy', 3), ['sync', 'syntax', 'system'])
  assert.deepEqual(trie.autocomplete('sy', 10), ['sync', 'syntax', 'system', 'symlink'])
  assert.deepEqual(trie.autocomplete('', 2), ['redis', 'sync'])
})

test('Trie mengakumulasi bobot saat kata yang sama dimasukkan ulang', () => {
  const trie = new Trie()
  trie.insert('cache', 2)
  trie.insert('cap', 3)
  trie.insert('cache', 5) // total bobot 'cache' = 7

  assert.equal(trie.size, 2)
  assert.deepEqual(trie.autocomplete('ca', 2), ['cache', 'cap'])
})

test('Trie menangani edge case prefix tidak ditemukan, limit <= 0, dan bobot tidak valid', () => {
  const trie = new Trie()
  trie.insert('hello')

  assert.deepEqual(trie.autocomplete('xyz', 5), [])
  assert.deepEqual(trie.autocomplete('he', 0), [])
  assert.deepEqual(trie.autocomplete('he', -3), [])
  assert.throws(() => trie.insert('bad', 0), RangeError)
  assert.throws(() => trie.insert('bad', -5), RangeError)
})
