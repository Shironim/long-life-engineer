import assert from 'node:assert/strict'
import test from 'node:test'
import { topologicalSort } from './05-topological-sort.ts'
import type { DirectedEdge } from './05-topological-sort.ts'

function assertValidTopologicalOrder(
  order: readonly string[],
  edges: readonly DirectedEdge[],
): void {
  const position = new Map<string, number>()
  order.forEach((node, index) => position.set(node, index))

  for (const [from, to] of edges) {
    const fromPos = position.get(from)
    const toPos = position.get(to)
    assert.notEqual(fromPos, undefined, `Node ${from} harus ada di hasil`)
    assert.notEqual(toPos, undefined, `Node ${to} harus ada di hasil`)
    assert.ok(fromPos! < toPos!, `${from} harus muncul sebelum ${to}`)
  }
}

test('topologicalSort menangani graf kosong dan 1 simpul', () => {
  assert.deepEqual(topologicalSort([], []), { ok: true, order: [] })
  assert.deepEqual(topologicalSort(['A'], []), { ok: true, order: ['A'] })
})

test('topologicalSort menyelesaikan diamond DAG dan komponen terpisah', () => {
  const nodes = ['build', 'lint', 'test', 'deploy', 'docs']
  const edges: DirectedEdge[] = [
    ['lint', 'build'],
    ['lint', 'test'],
    ['build', 'deploy'],
    ['test', 'deploy'],
  ]

  const result = topologicalSort(nodes, edges)
  assert.equal(result.ok, true)
  if (result.ok) {
    assert.equal(result.order.length, nodes.length)
    assert.ok(result.order.includes('docs'))
    assertValidTopologicalOrder(result.order, edges)
  }
})

test('topologicalSort menduplikasi edge dengan aman dan mendaftarkan simpul dari edge', () => {
  const edges: DirectedEdge[] = [
    ['A', 'B'],
    ['A', 'B'],
    ['B', 'C'],
  ]

  const result = topologicalSort([], edges)
  assert.deepEqual(result, { ok: true, order: ['A', 'B', 'C'] })
})

test('topologicalSort mendeteksi siklus langsung, self-loop, dan siklus parsial', () => {
  const selfLoop = topologicalSort(['A'], [['A', 'A']])
  assert.deepEqual(selfLoop, { ok: false, cycleNodes: ['A'] })

  const cycle = topologicalSort(
    ['A', 'B', 'C'],
    [
      ['A', 'B'],
      ['B', 'C'],
      ['C', 'A'],
    ],
  )
  assert.equal(cycle.ok, false)
  if (!cycle.ok) {
    assert.deepEqual([...cycle.cycleNodes].sort(), ['A', 'B', 'C'])
  }

  // 'init' asiklik, tetapi 'B' <-> 'C' membentuk siklus dan memblokir 'D'
  const partialCycle = topologicalSort(
    ['init', 'B', 'C', 'D'],
    [
      ['init', 'B'],
      ['B', 'C'],
      ['C', 'B'],
      ['C', 'D'],
    ],
  )
  assert.equal(partialCycle.ok, false)
  if (!partialCycle.ok) {
    assert.equal(partialCycle.cycleNodes.includes('init'), false)
    assert.deepEqual([...partialCycle.cycleNodes].sort(), ['B', 'C', 'D'])
  }
})
