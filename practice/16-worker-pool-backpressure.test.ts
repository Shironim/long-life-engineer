import assert from 'node:assert/strict'
import test from 'node:test'
import { BoundedWorkerPool, QueueFullError } from './16-worker-pool-backpressure.ts'

test('BoundedWorkerPool membatasi konkurensi dan menolak tugas saat antrean penuh', async () => {
  const pool = new BoundedWorkerPool(2, 1)
  const releases: Array<() => void> = []

  const makeBlockingTask = (val: string) => () =>
    new Promise<string>((resolve) => {
      releases.push(() => resolve(val))
    })

  const p1 = pool.submit(makeBlockingTask('A'))
  const p2 = pool.submit(makeBlockingTask('B'))
  const p3 = pool.submit(makeBlockingTask('C'))

  assert.equal(pool.activeCount, 2)
  assert.equal(pool.queuedCount, 1)

  // Task ke-4 ditolak karena concurrency=2 penuh dan maxQueueSize=1 penuh
  await assert.rejects(() => pool.submit(makeBlockingTask('D')), QueueFullError)

  releases[0]()
  assert.equal(await p1, 'A')

  // Task C sekarang aktif
  await new Promise((r) => setTimeout(r, 0))
  releases[1]()
  releases[2]()
  assert.deepEqual(await Promise.all([p2, p3]), ['B', 'C'])
  assert.equal(pool.activeCount, 0)
  assert.equal(pool.queuedCount, 0)
})
