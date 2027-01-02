import assert from 'node:assert/strict'
import test from 'node:test'
import { BloomFilter } from './14-bloom-filter.ts'

test('BloomFilter menjamin zero false-negative dan false-positive rendah', () => {
  const bf = new BloomFilter(4096, 5)
  for (let i = 0; i < 200; i++) {
    bf.add(`user-${i}`)
  }

  for (let i = 0; i < 200; i++) {
    assert.equal(bf.mightContain(`user-${i}`), true)
  }

  let falsePositives = 0
  for (let i = 1000; i < 1200; i++) {
    if (bf.mightContain(`user-${i}`)) falsePositives += 1
  }
  assert.ok(falsePositives < 15, `Too many false positives: ${falsePositives}/200`)
})
