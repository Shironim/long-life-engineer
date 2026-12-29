// Latihan 06: Dijkstra Shortest Path (Binary Min-Heap + Path Reconstruction)
//
// Mencari jarak terpendek dan lintasan lengkap dari `start` ke `target` pada graf berbobot non-negatif.
// Mengembalikan null jika `target` tidak dapat dijangkau dari `start`.
// Melempar RangeError jika terdapat bobot edge negatif.
//
// Kompleksitas: Time O((V + E) log V), Space O(V + E).

interface WeightedEdge {
  readonly to: string
  readonly weight: number
}

export type WeightedGraph = Readonly<Record<string, readonly WeightedEdge[]>>

export interface ShortestPathResult {
  readonly distance: number
  readonly path: string[]
}

interface HeapItem {
  readonly node: string
  readonly dist: number
}

class MinHeap {
  private readonly items: HeapItem[] = []

  get size(): number {
    return this.items.length
  }

  push(item: HeapItem): void {
    this.items.push(item)
    this.siftUp(this.items.length - 1)
  }

  pop(): HeapItem | undefined {
    if (this.items.length === 0) {
      return undefined
    }
    const top = this.items[0]
    const last = this.items.pop()
    if (this.items.length > 0 && last !== undefined) {
      this.items[0] = last
      this.siftDown(0)
    }
    return top
  }

  private siftUp(startIndex: number): void {
    let idx = startIndex
    while (idx > 0) {
      const parent = (idx - 1) >> 1
      if (this.items[parent].dist <= this.items[idx].dist) {
        break
      }
      this.swap(parent, idx)
      idx = parent
    }
  }

  private siftDown(startIndex: number): void {
    let idx = startIndex
    const len = this.items.length

    while (true) {
      const left = idx * 2 + 1
      const right = left + 1
      let smallest = idx

      if (left < len && this.items[left].dist < this.items[smallest].dist) {
        smallest = left
      }
      if (right < len && this.items[right].dist < this.items[smallest].dist) {
        smallest = right
      }
      if (smallest === idx) {
        break
      }
      this.swap(idx, smallest)
      idx = smallest
    }
  }

  private swap(i: number, j: number): void {
    const tmp = this.items[i]
    this.items[i] = this.items[j]
    this.items[j] = tmp
  }
}

function reconstructPath(
  prev: ReadonlyMap<string, string>,
  start: string,
  target: string,
): string[] {
  const path: string[] = []
  let current: string | undefined = target

  while (current !== undefined) {
    path.push(current)
    if (current === start) {
      break
    }
    current = prev.get(current)
  }

  path.reverse()
  return path
}

export function dijkstraShortestPath(
  graph: WeightedGraph,
  start: string,
  target: string,
): ShortestPathResult | null {
  if (start === target) {
    return { distance: 0, path: [start] }
  }

  const dist = new Map<string, number>([[start, 0]])
  const prev = new Map<string, string>()
  const heap = new MinHeap()
  heap.push({ node: start, dist: 0 })

  while (heap.size > 0) {
    const current = heap.pop()
    if (!current) {
      break
    }

    const bestKnown = dist.get(current.node) ?? Infinity
    if (current.dist > bestKnown) {
      continue
    }

    if (current.node === target) {
      return {
        distance: current.dist,
        path: reconstructPath(prev, start, target),
      }
    }

    const edges = graph[current.node] ?? []
    for (const edge of edges) {
      if (edge.weight < 0) {
        throw new RangeError(`Negative edge weight is not supported: ${edge.weight}`)
      }
      const candidate = current.dist + edge.weight
      if (candidate < (dist.get(edge.to) ?? Infinity)) {
        dist.set(edge.to, candidate)
        prev.set(edge.to, current.node)
        heap.push({ node: edge.to, dist: candidate })
      }
    }
  }

  return null
}
