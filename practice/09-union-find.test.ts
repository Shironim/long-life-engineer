import assert from 'node:assert/strict'
import test from 'node:test'
import { UnionFind } from './09-union-find.ts'

test('UnionFind menggabungkan komponen dan melacak componentCount', () => {
  const uf = new UnionFind(5)
  assert.equal(uf.componentCount, 5)
  assert.equal(uf.connected(0, 1), false)

  assert.equal(uf.union(0, 1), true)
  assert.equal(uf.union(1, 2), true)
  assert.equal(uf.connected(0, 2), true)
  assert.equal(uf.componentCount, 3)

  // Union elemen yang sudah terhubung mengembalikan false
  assert.equal(uf.union(0, 2), false)
  assert.equal(uf.componentCount, 3)
})

test('UnionFind memvalidasi batas indeks', () => {
  const uf = new UnionFind(3)
  assert.throws(() => uf.find(-1), RangeError)
  assert.throws(() => uf.find(3), RangeError)
  assert.throws(() => new UnionFind(-1), RangeError)
})
