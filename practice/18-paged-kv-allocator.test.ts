import assert from 'node:assert/strict'
import test from 'node:test'
import { PagedKvAllocator } from './18-paged-kv-allocator.ts'

test('PagedKvAllocator berbagi prefix block dan membebaskan tail block saat release', () => {
  const allocator = new PagedKvAllocator(10, 4)

  const req1 = allocator.allocate([1, 2, 3, 4, 5, 6, 7, 8, 9])
  assert.equal(req1.blockTable.length, 3)
  assert.equal(req1.cacheHits, 0)
  assert.equal(allocator.availableBlocks, 7)

  // Prompt kedua berbagi 8 token prefix pertama (2 blok penuh)
  const req2 = allocator.allocate([1, 2, 3, 4, 5, 6, 7, 8, 99])
  assert.equal(req2.cacheHits, 2)
  assert.deepEqual(req2.blockTable.slice(0, 2), req1.blockTable.slice(0, 2))
  assert.equal(allocator.availableBlocks, 6)

  // Release membebaskan blok tail yang tidak di-cache
  allocator.release(req1.blockTable)
  assert.equal(allocator.availableBlocks, 7)
})

test('PagedKvAllocator melakukan rollback alokasi parsial saat VRAM penuh', () => {
  const allocator = new PagedKvAllocator(2, 4)
  assert.throws(() => allocator.allocate([1, 2, 3, 4, 5, 6, 7, 8, 9]), /VRAM exhausted/)
  assert.equal(allocator.availableBlocks, 2)
})
