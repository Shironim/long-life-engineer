// Latihan 18: PagedAttention KV-Cache Allocator & Prefix Caching
//
// Mensimulasikan alokasi blok KV non-kontigu serta berbagi blok prefix antar request via content-addressed hash.
// Kompleksitas: Time O(T / blockSize) per prompt, Space O(totalBlocks).

import { createHash } from 'node:crypto'

interface PhysicalBlock {
  readonly id: number
  refCount: number
  hash: string | null
}

export class PagedKvAllocator {
  private readonly blockSize: number
  private readonly freeBlockIds: number[] = []
  private readonly blocks = new Map<number, PhysicalBlock>()
  private readonly prefixCache = new Map<string, number>()

  constructor(totalBlocks: number, blockSize: number) {
    if (!Number.isInteger(totalBlocks) || totalBlocks <= 0) {
      throw new RangeError('totalBlocks must be a positive integer')
    }
    if (!Number.isInteger(blockSize) || blockSize <= 0) {
      throw new RangeError('blockSize must be a positive integer')
    }
    this.blockSize = blockSize
    for (let i = totalBlocks - 1; i >= 0; i--) {
      this.blocks.set(i, { id: i, refCount: 0, hash: null })
      this.freeBlockIds.push(i)
    }
  }

  get availableBlocks(): number {
    return this.freeBlockIds.length
  }

  private hashChunk(prevHash: string, tokens: readonly number[]): string {
    return createHash('sha256')
      .update(prevHash)
      .update(':')
      .update(tokens.join(','))
      .digest('hex')
      .slice(0, 16)
  }

  allocate(tokens: readonly number[]): { blockTable: number[]; cacheHits: number } {
    const blockTable: number[] = []
    const newlyAllocated: number[] = []
    let cacheHits = 0
    let prevHash = 'ROOT'

    for (let offset = 0; offset < tokens.length; offset += this.blockSize) {
      const chunk = tokens.slice(offset, offset + this.blockSize)
      const isFullBlock = chunk.length === this.blockSize
      const chunkHash = isFullBlock ? this.hashChunk(prevHash, chunk) : null

      if (chunkHash !== null) {
        const hitId = this.prefixCache.get(chunkHash)
        if (hitId !== undefined) {
          const hitBlock = this.blocks.get(hitId)
          if (hitBlock) {
            hitBlock.refCount += 1
            blockTable.push(hitId)
            cacheHits += 1
            prevHash = chunkHash
            continue
          }
        }
      }

      const newId = this.freeBlockIds.pop()
      if (newId === undefined) {
        this.rollback(blockTable, newlyAllocated)
        throw new Error('KV-Cache VRAM exhausted')
      }

      const blk = this.blocks.get(newId)
      if (!blk) {
        throw new Error(`Missing physical block ${newId}`)
      }
      blk.refCount = 1
      blk.hash = chunkHash
      if (chunkHash !== null) {
        this.prefixCache.set(chunkHash, newId)
        prevHash = chunkHash
      }
      newlyAllocated.push(newId)
      blockTable.push(newId)
    }

    return { blockTable, cacheHits }
  }

  private rollback(blockTable: readonly number[], newlyAllocated: readonly number[]): void {
    const freshSet = new Set(newlyAllocated)
    for (const id of blockTable) {
      const blk = this.blocks.get(id)
      if (!blk) continue
      blk.refCount = Math.max(0, blk.refCount - 1)
      if (freshSet.has(id) && blk.refCount === 0) {
        if (blk.hash !== null) {
          this.prefixCache.delete(blk.hash)
          blk.hash = null
        }
        this.freeBlockIds.push(id)
      }
    }
  }

  release(blockTable: readonly number[]): void {
    for (const id of blockTable) {
      const blk = this.blocks.get(id)
      if (!blk) continue
      blk.refCount = Math.max(0, blk.refCount - 1)
      if (blk.refCount === 0 && blk.hash === null) {
        this.freeBlockIds.push(id)
      }
    }
  }
}
