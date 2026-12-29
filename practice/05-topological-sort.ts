// Latihan 05: Topological Sort (Kahn's Algorithm + Cycle Detection)
//
// Setiap edge [from, to] menyatakan bahwa `from` harus dikerjakan sebelum `to`.
// Jika graf merupakan DAG (Directed Acyclic Graph), kembalikan { ok: true, order }.
// Jika terdapat siklus, kembalikan { ok: false, cycleNodes } berisi simpul yang tidak bisa diselesaikan.
//
// Kompleksitas: Time O(V + E), Space O(V + E).

export type DirectedEdge = readonly [from: string, to: string]

export type TopologicalSortResult =
  { ok: true; order: string[] } | { ok: false; cycleNodes: string[] }

function buildGraph(
  nodes: readonly string[],
  edges: readonly DirectedEdge[],
): { adjacency: Map<string, Set<string>>; inDegree: Map<string, number> } {
  const adjacency = new Map<string, Set<string>>()
  const inDegree = new Map<string, number>()

  const registerNode = (node: string): void => {
    if (!adjacency.has(node)) {
      adjacency.set(node, new Set())
      inDegree.set(node, 0)
    }
  }

  for (const node of nodes) {
    registerNode(node)
  }

  for (const [from, to] of edges) {
    registerNode(from)
    registerNode(to)
    const neighbors = adjacency.get(from)
    if (neighbors && !neighbors.has(to)) {
      neighbors.add(to)
      inDegree.set(to, (inDegree.get(to) ?? 0) + 1)
    }
  }

  return { adjacency, inDegree }
}

export function topologicalSort(
  nodes: readonly string[],
  edges: readonly DirectedEdge[],
): TopologicalSortResult {
  const { adjacency, inDegree } = buildGraph(nodes, edges)

  const queue: string[] = []
  for (const [node, deg] of inDegree.entries()) {
    if (deg === 0) {
      queue.push(node)
    }
  }

  const order: string[] = []
  let head = 0

  while (head < queue.length) {
    const current = queue[head]
    head += 1
    order.push(current)

    const neighbors = adjacency.get(current)
    if (!neighbors) {
      continue
    }

    for (const next of neighbors) {
      const nextDeg = (inDegree.get(next) ?? 0) - 1
      inDegree.set(next, nextDeg)
      if (nextDeg === 0) {
        queue.push(next)
      }
    }
  }

  if (order.length !== inDegree.size) {
    const cycleNodes: string[] = []
    for (const [node, deg] of inDegree.entries()) {
      if (deg > 0) {
        cycleNodes.push(node)
      }
    }
    return { ok: false, cycleNodes }
  }

  return { ok: true, order }
}
