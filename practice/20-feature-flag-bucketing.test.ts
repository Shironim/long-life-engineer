import assert from 'node:assert/strict'
import test from 'node:test'
import { assignAbVariant, isFlagEnabled } from './20-feature-flag-bucketing.ts'

test('isFlagEnabled bersifat sticky dan monoton terhadap kenaikan rolloutPercent', () => {
  const userIds = Array.from({ length: 200 }, (_, i) => `user-${i}`)
  for (const id of userIds) {
    assert.equal(isFlagEnabled('new-checkout', id, 0), false)
    assert.equal(isFlagEnabled('new-checkout', id, 100), true)

    // Jika aktif di 10%, wajib tetap aktif saat dinaikkan ke 50%
    if (isFlagEnabled('new-checkout', id, 10)) {
      assert.equal(isFlagEnabled('new-checkout', id, 50), true)
    }
  }
})

test('assignAbVariant membagi trafik mendekati bobot target secara konsisten', () => {
  const variants = [
    { name: 'control', weight: 50 },
    { name: 'treatment', weight: 50 },
  ]
  let controlCount = 0
  for (let i = 0; i < 1000; i++) {
    const first = assignAbVariant('exp-pricing', `u-${i}`, variants)
    const second = assignAbVariant('exp-pricing', `u-${i}`, variants)
    assert.equal(first, second)
    if (first === 'control') controlCount += 1
  }
  assert.ok(controlCount > 430 && controlCount < 570, `Unexpected split: ${controlCount}/1000`)
})
