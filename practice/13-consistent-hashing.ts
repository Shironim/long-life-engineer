// Latihan 13: Consistent Hashing Ring dengan Virtual Nodes
//
// Meminimalkan perpindahan kunci saat node ditambah atau dihapus (~K/N kunci berpindah).
// Kompleksitas: Add/Remove node O(V log(N*V)), Lookup O(log(N*V)) dengan binary search.

function fnv1a32(input: string): number {
  let hash = 0x811c9dc5
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i)
    hash = Math.imul(hash, 0x01000193)
  }
  return hash >>> 0
}

export class ConsistentHashRing {
  private readonly virtualNodes: number
  private readonly ring: Array<{ hash: number; node: string }> = []
  private readonly nodes = new Set<string>()

  constructor(virtualNodes = 64) {
    if (!Number.isInteger(virtualNodes) || virtualNodes <= 0) {
      throw new RangeError('virtualNodes must be a positive integer')
    }
    this.virtualNodes = virtualNodes
  }

  addNode(node: string): void {
    if (this.nodes.has(node)) return
    this.nodes.add(node)
    for (let i = 0; i < this.virtualNodes; i++) {
      const hash = fnv1a32(`${node}#${i}`)
      this.ring.push({ hash, node })
    }
    this.ring.sort((a, b) => a.hash - b.hash)
  }

  removeNode(node: string): void {
    if (!this.nodes.delete(node)) return
    for (let i = this.ring.length - 1; i >= 0; i--) {
      if (this.ring[i].node === node) {
        this.ring.splice(i, 1)
      }
    }
  }

  getNode(key: string): string | null {
    if (this.ring.length === 0) return null
    const target = fnv1a32(key)
    let lo = 0
    let hi = this.ring.length
    while (lo < hi) {
      const mid = (lo + hi) >>> 1
      if (this.ring[mid].hash < target) lo = mid + 1
      else hi = mid
    }
    const idx = lo === this.ring.length ? 0 : lo
    return this.ring[idx].node
  }
}
