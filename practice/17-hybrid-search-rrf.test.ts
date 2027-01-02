import assert from 'node:assert/strict'
import test from 'node:test'
import { cosineSimilarity, reciprocalRankFusion } from './17-hybrid-search-rrf.ts'

test('cosineSimilarity menghitung kemiripan sudut vektor dengan akurat', () => {
  assert.ok(Math.abs(cosineSimilarity([1, 0], [1, 0]) - 1) < 1e-9)
  assert.ok(Math.abs(cosineSimilarity([1, 0], [0, 1])) < 1e-9)
  assert.equal(cosineSimilarity([0, 0], [1, 2]), 0)
  assert.throws(() => cosineSimilarity([1, 2], [1]), RangeError)
})

test('reciprocalRankFusion menggabungkan ranking leksikal dan semantik', () => {
  const bm25 = ['doc-b', 'doc-a', 'doc-c']
  const vector = ['doc-a', 'doc-d', 'doc-b']
  const fused = reciprocalRankFusion([bm25, vector], 60)

  // doc-a (rank 2 + rank 1) dan doc-b (rank 1 + rank 3) berada di puncak
  assert.equal(fused[0].id, 'doc-a')
  assert.equal(fused[1].id, 'doc-b')
  assert.equal(fused.length, 4)
})
