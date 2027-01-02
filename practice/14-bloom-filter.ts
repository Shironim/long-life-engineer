// Latihan 14: Bloom Filter (Bitset + Double Hashing)
//
// Struktur probabilistik hemat memori: zero false-negatives, false-positive rate terkontrol.
// Kompleksitas: Time O(k) per add/mightContain, Space O(m) bit.

function hashA(value: string): number {
  let h = 0x811c9dc5
  for (let i = 0; i < value.length; i++) {
    h ^= value.charCodeAt(i)
    h = Math.imul(h, 0x01000193)
  }
  return h >>> 0
}

function hashB(value: string): number {
  let h = 5381
  for (let i = 0; i < value.length; i++) {
    h = (Math.imul(h, 33) ^ value.charCodeAt(i)) >>> 0
  }
  return (h | 1) >>> 0
}

export class BloomFilter {
  private readonly bitCount: number
  private readonly hashCount: number
  private readonly bits: Uint8Array

  constructor(bitCount = 1024, hashCount = 4) {
    if (!Number.isInteger(bitCount) || bitCount <= 0) {
      throw new RangeError('bitCount must be a positive integer')
    }
    if (!Number.isInteger(hashCount) || hashCount <= 0) {
      throw new RangeError('hashCount must be a positive integer')
    }
    this.bitCount = bitCount
    this.hashCount = hashCount
    this.bits = new Uint8Array(Math.ceil(bitCount / 8))
  }

  add(item: string): void {
    const a = hashA(item)
    const b = hashB(item)
    for (let i = 0; i < this.hashCount; i++) {
      const bitIndex = ((a + Math.imul(i, b)) >>> 0) % this.bitCount
      this.bits[bitIndex >>> 3] |= 1 << (bitIndex & 7)
    }
  }

  mightContain(item: string): boolean {
    const a = hashA(item)
    const b = hashB(item)
    for (let i = 0; i < this.hashCount; i++) {
      const bitIndex = ((a + Math.imul(i, b)) >>> 0) % this.bitCount
      if ((this.bits[bitIndex >>> 3] & (1 << (bitIndex & 7))) === 0) {
        return false
      }
    }
    return true
  }
}
