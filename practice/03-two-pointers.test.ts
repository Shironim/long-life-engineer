import assert from 'node:assert/strict'
import test from 'node:test'
import { maxArea, threeSum } from './03-two-pointers.ts'

test('maxArea menangani array kosong, 1 elemen, dan 2 elemen', () => {
  assert.equal(maxArea([]), 0)
  assert.equal(maxArea([5]), 0)
  assert.equal(maxArea([1, 1]), 1)
  assert.equal(maxArea([0, 5]), 0)
})

test('maxArea menghitung luas maksimum container', () => {
  assert.equal(maxArea([1, 8, 6, 2, 5, 4, 8, 3, 7]), 49)
  assert.equal(maxArea([4, 3, 2, 1, 4]), 16)
  assert.equal(maxArea([1, 2, 1]), 2)
  assert.equal(maxArea([2, 3, 10, 5, 7, 8, 9]), 36)
})

test('threeSum menangani array kurang dari 3 elemen dan tanpa solusi', () => {
  assert.deepEqual(threeSum([]), [])
  assert.deepEqual(threeSum([0, 0]), [])
  assert.deepEqual(threeSum([1, 2, 3, 4]), [])
  assert.deepEqual(threeSum([-5, -2, -1]), [])
})

test('threeSum menemukan seluruh triplet unik tanpa duplikat dan tanpa mutasi input', () => {
  const input = [-1, 0, 1, 2, -1, -4]
  const snapshot = [...input]

  assert.deepEqual(threeSum(input), [
    [-1, -1, 2],
    [-1, 0, 1],
  ])
  assert.deepEqual(input, snapshot)
})

test('threeSum menangani banyak angka nol dan duplikat beruntun', () => {
  assert.deepEqual(threeSum([0, 0, 0, 0]), [[0, 0, 0]])
  assert.deepEqual(threeSum([-2, 0, 0, 2, 2]), [[-2, 0, 2]])
  assert.deepEqual(threeSum([-2, 0, 1, 1, 2]), [
    [-2, 0, 2],
    [-2, 1, 1],
  ])
})
