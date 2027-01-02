// Latihan 17: Hybrid Search (Cosine Similarity + Reciprocal Rank Fusion)
//
// Menggabungkan hasil pencarian leksikal (BM25) dan semantik (vector cosine similarity) via RRF.
// Kompleksitas: Time O(N log N) untuk ranking, Space O(N).

export function cosineSimilarity(a: readonly number[], b: readonly number[]): number {
  if (a.length !== b.length || a.length === 0) {
    throw new RangeError('Vectors must be non-empty and have equal length')
  }
  let dot = 0
  let normA = 0
  let normB = 0
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i]
    normA += a[i] * a[i]
    normB += b[i] * b[i]
  }
  if (normA === 0 || normB === 0) return 0
  return dot / (Math.sqrt(normA) * Math.sqrt(normB))
}

export function reciprocalRankFusion(
  rankings: readonly (readonly string[])[],
  k = 60,
): Array<{ id: string; score: number }> {
  if (!Number.isFinite(k) || k <= 0) throw new RangeError('k must be positive')
  const scores = new Map<string, number>()

  for (const list of rankings) {
    for (let i = 0; i < list.length; i++) {
      const id = list[i]
      const rank = i + 1
      scores.set(id, (scores.get(id) ?? 0) + 1 / (k + rank))
    }
  }

  return Array.from(scores.entries())
    .map(([id, score]) => ({ id, score }))
    .sort((a, b) => b.score - a.score || a.id.localeCompare(b.id))
}
