// Latihan 12: 0/1 Knapsack (Space-Optimized Dynamic Programming)
//
// Memaksimalkan total nilai item dalam batas kapasitas W tanpa mengulang item yang sama.
// Kompleksitas: Time O(n * W), Space O(W).

export interface KnapsackItem {
  readonly weight: number
  readonly value: number
}

export function knapsack01(items: readonly KnapsackItem[], capacity: number): number {
  if (!Number.isInteger(capacity) || capacity < 0) {
    throw new RangeError('capacity must be a non-negative integer')
  }
  const dp = new Array<number>(capacity + 1).fill(0)

  for (const item of items) {
    if (item.weight <= 0 || item.weight > capacity) continue
    // Iterasi mundur agar setiap item hanya dipakai maksimal 1 kali
    for (let w = capacity; w >= item.weight; w--) {
      const candidate = dp[w - item.weight] + item.value
      if (candidate > dp[w]) {
        dp[w] = candidate
      }
    }
  }
  return dp[capacity]
}
