// Latihan 08: Prefix Trie & Top-K Autocomplete
//
// Struktur data pohon prefiks untuk pencarian kata eksak, pengecekan prefiks,
// dan rekomendasi top-K autocomplete berdasarkan bobot/frekuensi tertinggi
// (dengan urutan leksikografis menaik sebagai tie-breaker deterministik).
//
// Kompleksitas:
// - insert(word, weight), search(word), startsWith(prefix): Time O(L)
// - autocomplete(prefix, limit): Time O(P + M log M), P = panjang prefix, M = jumlah kata cocok
// - Space: O(total karakter unik di seluruh cabang)

interface TrieNode {
  readonly children: Map<string, TrieNode>
  isEnd: boolean
  weight: number
}

interface WeightedWord {
  readonly word: string
  readonly weight: number
}

function createNode(): TrieNode {
  return {
    children: new Map(),
    isEnd: false,
    weight: 0,
  }
}

export class Trie {
  private readonly root: TrieNode = createNode()
  private wordCount = 0

  get size(): number {
    return this.wordCount
  }

  insert(word: string, weight = 1): void {
    if (!Number.isFinite(weight) || weight <= 0) {
      throw new RangeError('weight must be a positive finite number')
    }

    let current = this.root
    for (const ch of word) {
      let next = current.children.get(ch)
      if (!next) {
        next = createNode()
        current.children.set(ch, next)
      }
      current = next
    }

    if (!current.isEnd) {
      current.isEnd = true
      this.wordCount += 1
    }
    current.weight += weight
  }

  search(word: string): boolean {
    const node = this.findNode(word)
    return node !== null && node.isEnd
  }

  startsWith(prefix: string): boolean {
    return this.findNode(prefix) !== null
  }

  autocomplete(prefix: string, limit = 5): string[] {
    if (limit <= 0) {
      return []
    }

    const startNode = this.findNode(prefix)
    if (!startNode) {
      return []
    }

    const matches: WeightedWord[] = []
    this.collectWords(startNode, prefix, matches)

    matches.sort((a, b) => {
      if (b.weight !== a.weight) {
        return b.weight - a.weight
      }
      return a.word.localeCompare(b.word)
    })

    return matches.slice(0, limit).map((entry) => entry.word)
  }

  private findNode(text: string): TrieNode | null {
    let current = this.root
    for (const ch of text) {
      const next = current.children.get(ch)
      if (!next) {
        return null
      }
      current = next
    }
    return current
  }

  private collectWords(node: TrieNode, currentWord: string, out: WeightedWord[]): void {
    if (node.isEnd) {
      out.push({ word: currentWord, weight: node.weight })
    }
    for (const [ch, child] of node.children.entries()) {
      this.collectWords(child, currentWord + ch, out)
    }
  }
}
