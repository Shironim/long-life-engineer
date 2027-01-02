// Latihan 09: Union-Find (Disjoint Set Union dengan Path Compression & Union by Rank)
//
// Mengelola partisi elemen menjadi himpunan saling lepas untuk deteksi konektivitas graf & siklus.
// Kompleksitas: Time O(alpha(n)) ~ O(1) amortized per operasi, Space O(n).

export class UnionFind {
  private readonly parent: Int32Array
  private readonly rank: Int32Array
  private components: number

  constructor(size: number) {
    if (!Number.isInteger(size) || size < 0) {
      throw new RangeError('size must be a non-negative integer')
    }
    this.parent = new Int32Array(size)
    this.rank = new Int32Array(size)
    this.components = size
    for (let i = 0; i < size; i++) {
      this.parent[i] = i
    }
  }

  get componentCount(): number {
    return this.components
  }

  find(x: number): number {
    if (x < 0 || x >= this.parent.length) {
      throw new RangeError(`index ${x} out of bounds`)
    }
    if (this.parent[x] !== x) {
      this.parent[x] = this.find(this.parent[x])
    }
    return this.parent[x]
  }

  union(a: number, b: number): boolean {
    const rootA = this.find(a)
    const rootB = this.find(b)
    if (rootA === rootB) return false

    if (this.rank[rootA] < this.rank[rootB]) {
      this.parent[rootA] = rootB
    } else if (this.rank[rootA] > this.rank[rootB]) {
      this.parent[rootB] = rootA
    } else {
      this.parent[rootB] = rootA
      this.rank[rootA] += 1
    }
    this.components -= 1
    return true
  }

  connected(a: number, b: number): boolean {
    return this.find(a) === this.find(b)
  }
}
