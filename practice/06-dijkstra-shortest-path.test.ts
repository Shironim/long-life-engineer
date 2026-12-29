import assert from 'node:assert/strict'
import test from 'node:test'
import { dijkstraShortestPath } from './06-dijkstra-shortest-path.ts'
import type { WeightedGraph } from './06-dijkstra-shortest-path.ts'

test('dijkstraShortestPath memilih jalur multi-hop yang lebih murah daripada edge langsung', () => {
  const graph: WeightedGraph = {
    A: [
      { to: 'B', weight: 4 },
      { to: 'C', weight: 2 },
    ],
    B: [{ to: 'D', weight: 5 }],
    C: [
      { to: 'B', weight: 1 },
      { to: 'D', weight: 10 },
    ],
    D: [],
  }

  assert.deepEqual(dijkstraShortestPath(graph, 'A', 'D'), {
    distance: 8,
    path: ['A', 'C', 'B', 'D'],
  })
})

test('dijkstraShortestPath menangani start === target dan simpul tak terjangkau', () => {
  const graph: WeightedGraph = {
    A: [{ to: 'B', weight: 3 }],
    B: [],
    Z: [],
  }

  assert.deepEqual(dijkstraShortestPath(graph, 'A', 'A'), { distance: 0, path: ['A'] })
  assert.equal(dijkstraShortestPath(graph, 'A', 'Z'), null)
  assert.equal(dijkstraShortestPath({}, 'X', 'Y'), null)
})

test('dijkstraShortestPath menangani graf bersiklus dan bobot nol', () => {
  const graph: WeightedGraph = {
    A: [
      { to: 'B', weight: 0 },
      { to: 'C', weight: 5 },
    ],
    B: [
      { to: 'A', weight: 1 },
      { to: 'C', weight: 2 },
    ],
    C: [
      { to: 'B', weight: 1 },
      { to: 'D', weight: 3 },
    ],
    D: [],
  }

  assert.deepEqual(dijkstraShortestPath(graph, 'A', 'D'), {
    distance: 5,
    path: ['A', 'B', 'C', 'D'],
  })
})

test('dijkstraShortestPath melempar RangeError jika menemui bobot negatif', () => {
  const graph: WeightedGraph = {
    A: [{ to: 'B', weight: -1 }],
    B: [],
  }

  assert.throws(() => dijkstraShortestPath(graph, 'A', 'B'), RangeError)
})
