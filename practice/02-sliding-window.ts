// Latihan 02: Sliding Window (Variable Size)
//
// 1. lengthOfLongestSubstring(s):
//    Kembalikan panjang substring terpanjang tanpa karakter berulang.
//    Kompleksitas: Time O(n), Space O(min(n, |Sigma|)).
//
// 2. minSubarrayLen(target, nums):
//    Kembalikan panjang minimum subarray kontigu (bilangan positif) dengan jumlah >= target.
//    Jika tidak ada subarray yang memenuhi, kembalikan 0.
//    Kompleksitas: Time O(n), Space O(1).

export function lengthOfLongestSubstring(s: string): number {
  const lastSeen = new Map<string, number>()
  let left = 0
  let maxLen = 0

  for (let right = 0; right < s.length; right += 1) {
    const ch = s[right]
    const prevIndex = lastSeen.get(ch)

    if (prevIndex !== undefined && prevIndex >= left) {
      left = prevIndex + 1
    }

    lastSeen.set(ch, right)
    const windowLen = right - left + 1
    if (windowLen > maxLen) {
      maxLen = windowLen
    }
  }

  return maxLen
}

export function minSubarrayLen(target: number, nums: number[]): number {
  if (target <= 0 || nums.length === 0) {
    return 0
  }

  let left = 0
  let windowSum = 0
  let bestLen = Infinity

  for (let right = 0; right < nums.length; right += 1) {
    windowSum += nums[right]

    while (windowSum >= target) {
      const windowLen = right - left + 1
      if (windowLen < bestLen) {
        bestLen = windowLen
      }
      windowSum -= nums[left]
      left += 1
    }
  }

  return bestLen === Infinity ? 0 : bestLen
}
