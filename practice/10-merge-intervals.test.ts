import assert from 'node:assert/strict'
import test from 'node:test'
import { mergeIntervals, minConcurrentSlots } from './10-merge-intervals.ts'

test('mergeIntervals menggabungkan interval tumpang tindih dan menyentuh batas', () => {
  assert.deepEqual(mergeIntervals([]), [])
  assert.deepEqual(
    mergeIntervals([
      [1, 3],
      [8, 10],
      [2, 6],
      [15, 18],
      [10, 12],
    ]),
    [
      [1, 6],
      [8, 12],
      [15, 18],
    ],
  )
})

test('minConcurrentSlots menghitung konkurensi puncak dengan sweep line', () => {
  assert.equal(minConcurrentSlots([]), 0)
  assert.equal(
    minConcurrentSlots([
      [0, 30],
      [5, 10],
      [15, 20],
    ]),
    2,
  )
  // Batas tepat sama [0, 5] dan [5, 10] hanya butuh 1 slot
  assert.equal(
    minConcurrentSlots([
      [0, 5],
      [5, 10],
    ]),
    1,
  )
})
