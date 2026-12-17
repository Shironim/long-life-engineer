// Latihan 01: Binary Search (Lower Bound)
// Kembalikan indeks pertama di `nums` (terurut menaik) yang nilainya >= target.
// Jika semua elemen < target, kembalikan nums.length.
export function lowerBound(nums: number[], target: number): number {
  let lo = 0
  let hi = nums.length

  while (lo < hi) {
    const mid = lo + ((hi - lo) >> 1)
    if (nums[mid] < target) {
      lo = mid + 1
    } else {
      hi = mid
    }
  }

  return lo
}
