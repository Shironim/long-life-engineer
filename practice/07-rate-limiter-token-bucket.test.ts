import assert from 'node:assert/strict'
import test from 'node:test'
import { TokenBucketRateLimiter } from './07-rate-limiter-token-bucket.ts'

test('TokenBucketRateLimiter memvalidasi konfigurasi dan cost', () => {
  assert.throws(
    () => new TokenBucketRateLimiter({ capacity: 0, refillRatePerSecond: 1 }),
    RangeError,
  )
  assert.throws(
    () => new TokenBucketRateLimiter({ capacity: 5, refillRatePerSecond: -2 }),
    RangeError,
  )

  const limiter = new TokenBucketRateLimiter({
    capacity: 2,
    refillRatePerSecond: 1,
    now: () => 0,
  })
  assert.throws(() => limiter.allow(0), RangeError)
  assert.throws(() => limiter.allow(-1), RangeError)
  assert.throws(() => limiter.msUntilAvailable(0), RangeError)
})

test('TokenBucketRateLimiter mengizinkan burst hingga kapasitas lalu refill deterministik', () => {
  let clock = 1000
  const limiter = new TokenBucketRateLimiter({
    capacity: 3,
    refillRatePerSecond: 2, // 1 token per 500 ms
    now: () => clock,
  })

  assert.equal(limiter.capacity, 3)
  assert.equal(limiter.allow(), true)
  assert.equal(limiter.allow(), true)
  assert.equal(limiter.allow(), true)
  assert.equal(limiter.allow(), false)
  assert.equal(limiter.msUntilAvailable(), 500)

  clock += 250
  assert.equal(limiter.allow(), false)
  assert.equal(limiter.msUntilAvailable(), 250)

  clock += 250
  assert.equal(limiter.msUntilAvailable(), 0)
  assert.equal(limiter.allow(), true)
  assert.equal(limiter.allow(), false)
})

test('TokenBucketRateLimiter membatasi refill pada kapasitas dan mendukung biaya multi-token', () => {
  let clock = 0
  const limiter = new TokenBucketRateLimiter({
    capacity: 5,
    refillRatePerSecond: 10,
    now: () => clock,
  })

  assert.equal(limiter.allow(4), true)
  assert.equal(limiter.availableTokens(), 1)

  // Idle lama tidak membuat token melebihi kapasitas
  clock += 60_000
  assert.equal(limiter.availableTokens(), 5)

  // Permintaan melebihi kapasitas selalu ditolak dan waktu tunggu tak hingga
  assert.equal(limiter.allow(6), false)
  assert.equal(limiter.msUntilAvailable(6), Infinity)
})

test('TokenBucketRateLimiter tahan terhadap jam yang mundur (clock skew)', () => {
  let clock = 5000
  const limiter = new TokenBucketRateLimiter({
    capacity: 2,
    refillRatePerSecond: 1,
    now: () => clock,
  })

  assert.equal(limiter.allow(), true)
  assert.equal(limiter.availableTokens(), 1)

  clock = 4000 // jam mundur
  assert.equal(limiter.availableTokens(), 1)
  assert.equal(limiter.allow(), true)
})
