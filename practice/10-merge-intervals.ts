// Latihan 10: Merge Intervals & Sweep Line (Minimum Meeting Rooms)
//
// Menggabungkan interval yang saling tumpang tindih serta menghitung konkurensi maksimum via sweep line.
// Kompleksitas: Time O(n log n), Space O(n).

export type Interval = readonly [start: number, end: number]

export function mergeIntervals(intervals: readonly Interval[]): Interval[] {
  if (intervals.length === 0) return []
  const sorted = [...intervals].sort((a, b) => a[0] - b[0] || a[1] - b[1])
  const merged: [number, number][] = [[sorted[0][0], sorted[0][1]]]

  for (let i = 1; i < sorted.length; i++) {
    const [start, end] = sorted[i]
    const last = merged[merged.length - 1]
    if (start <= last[1]) {
      last[1] = Math.max(last[1], end)
    } else {
      merged.push([start, end])
    }
  }
  return merged
}

export function minConcurrentSlots(intervals: readonly Interval[]): number {
  const events: Array<{ time: number; delta: number }> = []
  for (const [start, end] of intervals) {
    if (end <= start) continue
    events.push({ time: start, delta: 1 })
    events.push({ time: end, delta: -1 })
  }
  // Pada waktu yang sama, proses event selesai (-1) sebelum event mulai (+1)
  events.sort((a, b) => a.time - b.time || a.delta - b.delta)

  let active = 0
  let peak = 0
  for (const ev of events) {
    active += ev.delta
    if (active > peak) peak = active
  }
  return peak
}
