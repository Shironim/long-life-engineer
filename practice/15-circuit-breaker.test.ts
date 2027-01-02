import assert from 'node:assert/strict'
import test from 'node:test'
import { CircuitBreaker, CircuitOpenError } from './15-circuit-breaker.ts'

test('CircuitBreaker berpindah CLOSED -> OPEN -> HALF_OPEN -> CLOSED secara deterministik', async () => {
  let clock = 1000
  const cb = new CircuitBreaker({
    failureThreshold: 2,
    cooldownMs: 500,
    halfOpenSuccessTarget: 2,
    now: () => clock,
  })

  const fail = () => Promise.reject(new Error('upstream down'))
  const ok = () => Promise.resolve('ok')

  await assert.rejects(() => cb.execute(fail), /upstream down/)
  assert.equal(cb.state, 'CLOSED')
  await assert.rejects(() => cb.execute(fail), /upstream down/)
  assert.equal(cb.state, 'OPEN')

  // Fail-fast saat OPEN
  await assert.rejects(() => cb.execute(ok), CircuitOpenError)

  // Setelah cooldown lewat -> HALF_OPEN
  clock += 500
  assert.equal(cb.state, 'HALF_OPEN')
  assert.equal(await cb.execute(ok), 'ok')
  assert.equal(cb.state, 'HALF_OPEN')
  assert.equal(await cb.execute(ok), 'ok')
  assert.equal(cb.state, 'CLOSED')
})
