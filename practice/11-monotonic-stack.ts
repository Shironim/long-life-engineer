// Latihan 11: Monotonic Stack (Next Greater Element & Daily Temperatures)
//
// Menemukan elemen lebih besar terdekat di sebelah kanan setiap indeks dalam satu lintasan linear.
// Kompleksitas: Time O(n), Space O(n).

export function nextGreaterDistances(values: readonly number[]): number[] {
  const result = new Array<number>(values.length).fill(0)
  const stack: number[] = [] // Menyimpan indeks dengan nilai menurun

  for (let i = 0; i < values.length; i++) {
    while (stack.length > 0 && values[i] > values[stack[stack.length - 1]]) {
      const prevIdx = stack.pop()
      if (prevIdx !== undefined) result[prevIdx] = i - prevIdx
    }
    stack.push(i)
  }
  return result
}
