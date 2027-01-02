// Latihan 20: Deterministic Feature Flag Bucketing & A/B Variant Assignment
//
// Menjamin assignment persisten (sticky) per userId tanpa menyimpan state di database.
// Kompleksitas: Time O(1) terhadap jumlah user, Space O(1).

import { createHash } from 'node:crypto'

function bucketFor(key: string, userId: string): number {
  const digest = createHash('sha256').update(`${key}:${userId}`).digest()
  return digest.readUInt32BE(0) % 10_000
}

export function isFlagEnabled(flagKey: string, userId: string, rolloutPercent: number): boolean {
  if (!Number.isFinite(rolloutPercent) || rolloutPercent < 0 || rolloutPercent > 100) {
    throw new RangeError('rolloutPercent must be between 0 and 100')
  }
  if (rolloutPercent === 0) return false
  if (rolloutPercent === 100) return true
  return bucketFor(flagKey, userId) < rolloutPercent * 100
}

export function assignAbVariant(
  experimentKey: string,
  userId: string,
  variants: readonly { readonly name: string; readonly weight: number }[],
): string {
  if (variants.length === 0) throw new RangeError('variants must not be empty')
  const totalWeight = variants.reduce((sum, v) => sum + v.weight, 0)
  if (totalWeight <= 0) throw new RangeError('totalWeight must be positive')

  const scaled = (bucketFor(experimentKey, userId) / 10_000) * totalWeight
  let cumulative = 0
  for (const variant of variants) {
    cumulative += variant.weight
    if (scaled < cumulative) return variant.name
  }
  return variants[variants.length - 1].name
}
