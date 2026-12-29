import assert from 'node:assert/strict'
import test from 'node:test'
import { lengthOfLongestSubstring, minSubarrayLen } from './02-sliding-window.ts'

test('lengthOfLongestSubstring menangani string kosong dan 1 karakter', () => {
  assert.equal(lengthOfLongestSubstring(''), 0)
  assert.equal(lengthOfLongestSubstring('a'), 1)
})

test('lengthOfLongestSubstring menangani semua karakter sama atau unik', () => {
  assert.equal(lengthOfLongestSubstring('bbbbb'), 1)
  assert.equal(lengthOfLongestSubstring('abcdef'), 6)
})

test('lengthOfLongestSubstring menangani pola berulang dan mundurnya indeks duplikat', () => {
  assert.equal(lengthOfLongestSubstring('abcabcbb'), 3)
  assert.equal(lengthOfLongestSubstring('pwwkew'), 3)
  // 'a' pertama berada di belakang pointer left saat 'a' kedua ditemukan
  assert.equal(lengthOfLongestSubstring('abba'), 2)
  assert.equal(lengthOfLongestSubstring('dvdf'), 3)
  assert.equal(lengthOfLongestSubstring('a b c a'), 3)
})

test('minSubarrayLen menangani array kosong, target <= 0, dan tidak ada solusi', () => {
  assert.equal(minSubarrayLen(7, []), 0)
  assert.equal(minSubarrayLen(0, [1, 2, 3]), 0)
  assert.equal(minSubarrayLen(-5, [1, 2, 3]), 0)
  assert.equal(minSubarrayLen(100, [1, 2, 3, 4]), 0)
})

test('minSubarrayLen menemukan panjang minimum secara akurat', () => {
  assert.equal(minSubarrayLen(7, [2, 3, 1, 2, 4, 3]), 2)
  assert.equal(minSubarrayLen(4, [1, 4, 4]), 1)
  assert.equal(minSubarrayLen(11, [1, 2, 3, 4, 5]), 3)
  assert.equal(minSubarrayLen(15, [1, 2, 3, 4, 5]), 5)
  assert.equal(minSubarrayLen(5, [5]), 1)
})
