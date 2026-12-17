import assert from 'node:assert/strict'
import test from 'node:test'
import { lowerBound } from './01-binary-search.ts'

test('lowerBound menangani array kosong dan 1 elemen', () => {
  assert.equal(lowerBound([], 5), 0)
  assert.equal(lowerBound([5], 5), 0)
  assert.equal(lowerBound([5], 6), 1)
})

test('lowerBound mengembalikan indeks pertama saat ada duplikat', () => {
  assert.equal(lowerBound([1, 2, 2, 2, 5, 9], 2), 1)
  assert.equal(lowerBound([1, 2, 2, 2, 5, 9], 3), 4)
  assert.equal(lowerBound([1, 2, 2, 2, 5, 9], 10), 6)
})
