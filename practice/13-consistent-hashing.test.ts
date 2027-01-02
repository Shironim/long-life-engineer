import assert from 'node:assert/strict'
import test from 'node:test'
import { ConsistentHashRing } from './13-consistent-hashing.ts'

test('ConsistentHashRing memetakan key secara deterministik dan meminimalkan remapping', () => {
  const ring = new ConsistentHashRing(50)
  assert.equal(ring.getNode('req-1'), null)

  ring.addNode('gpu-node-a')
  ring.addNode('gpu-node-b')
  ring.addNode('gpu-node-c')

  const keys = Array.from({ length: 200 }, (_, i) => `prefix-session-${i}`)
  const before = keys.map((k) => ring.getNode(k))

  // Tambah 1 node baru: mayoritas key tetap berada di node yang sama
  ring.addNode('gpu-node-d')
  const after = keys.map((k) => ring.getNode(k))
  const moved = keys.filter((_, i) => before[i] !== after[i]).length
  assert.ok(moved > 0 && moved < 100, `Expected partial remapping, got ${moved}/200`)

  ring.removeNode('gpu-node-d')
  const restored = keys.map((k) => ring.getNode(k))
  assert.deepEqual(restored, before)
})
