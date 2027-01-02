import assert from 'node:assert/strict'
import test from 'node:test'
import { knapsack01 } from './12-knapsack-dp.ts'

test('knapsack01 memilih kombinasi optimal dalam kapasitas', () => {
  const items = [
    { weight: 2, value: 6 },
    { weight: 2, value: 10 },
    { weight: 3, value: 12 },
  ]
  assert.equal(knapsack01(items, 5), 22)
  assert.equal(knapsack01(items, 0), 0)
  assert.equal(knapsack01([], 10), 0)
})

test('knapsack01 memvalidasi kapasitas negatif', () => {
  assert.throws(() => knapsack01([], -1), RangeError)
})
