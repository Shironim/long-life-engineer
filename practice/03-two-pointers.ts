// Latihan 03: Two Pointers
//
// 1. maxArea(heights):
//    Container With Most Water — cari luas maksimum air yang dapat ditampung dua garis vertikal.
//    Kompleksitas: Time O(n), Space O(1).
//
// 2. threeSum(nums):
//    Kembalikan seluruh triplet unik [a, b, c] (terurut menaik) dengan a + b + c === 0.
//    Tidak memutasi array input.
//    Kompleksitas: Time O(n^2), Space O(n) untuk salinan terurut (di luar output).

export function maxArea(heights: readonly number[]): number {
  let left = 0
  let right = heights.length - 1
  let best = 0

  while (left < right) {
    const width = right - left
    const minHeight = Math.min(heights[left], heights[right])
    const area = width * minHeight
    if (area > best) {
      best = area
    }

    if (heights[left] < heights[right]) {
      left += 1
    } else {
      right -= 1
    }
  }

  return best
}

function collectZeroSumPairs(
  sorted: readonly number[],
  anchorIndex: number,
  result: number[][],
): void {
  const anchor = sorted[anchorIndex]
  let left = anchorIndex + 1
  let right = sorted.length - 1

  while (left < right) {
    const sum = anchor + sorted[left] + sorted[right]

    if (sum < 0) {
      left += 1
    } else if (sum > 0) {
      right -= 1
    } else {
      result.push([anchor, sorted[left], sorted[right]])
      left += 1
      right -= 1

      while (left < right && sorted[left] === sorted[left - 1]) {
        left += 1
      }
      while (left < right && sorted[right] === sorted[right + 1]) {
        right -= 1
      }
    }
  }
}

export function threeSum(nums: readonly number[]): number[][] {
  if (nums.length < 3) {
    return []
  }

  const sorted = [...nums].sort((a, b) => a - b)
  const result: number[][] = []

  for (let i = 0; i < sorted.length - 2; i += 1) {
    if (sorted[i] > 0) {
      break
    }
    if (i > 0 && sorted[i] === sorted[i - 1]) {
      continue
    }

    collectZeroSumPairs(sorted, i, result)
  }

  return result
}
