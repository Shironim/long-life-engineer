import assert from 'node:assert/strict'
import test from 'node:test'
import { nextGreaterDistances } from './11-monotonic-stack.ts'

test('nextGreaterDistances menghitung jarak ke elemen lebih besar berikutnya', () => {
  assert.deepEqual(nextGreaterDistances([]), [])
  assert.deepEqual(nextGreaterDistances([73, 74, 75, 71, 69, 72, 76, 73]), [1, 1, 4, 2, 1, 1, 0, 0])
  assert.deepEqual(nextGreaterDistances([5, 4, 3, 2, 1]), [0, 0, 0, 0, 0])
})
