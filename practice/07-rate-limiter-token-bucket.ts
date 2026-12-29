// Latihan 07: Rate Limiter (Token Bucket dengan Injectable Clock)
//
// Token bucket mengisi ulang token secara kontinu sebesar `refillRatePerSecond` hingga maksimum `capacity`.
// Mendukung burst sebesar `capacity`, deterministik untuk pengujian berkat fungsi jam `now()` yang dapat disuntikkan.
//
// Kompleksitas: Time O(1) per operasi, Space O(1).

export interface TokenBucketOptions {
  readonly capacity: number
  readonly refillRatePerSecond: number
  readonly now?: () => number
}

export class TokenBucketRateLimiter {
  private readonly maxCapacity: number
  private readonly refillRatePerMs: number
  private readonly now: () => number
  private tokens: number
  private lastRefillMs: number

  constructor(options: TokenBucketOptions) {
    if (!Number.isFinite(options.capacity) || options.capacity <= 0) {
      throw new RangeError('capacity must be a positive finite number')
    }
    if (!Number.isFinite(options.refillRatePerSecond) || options.refillRatePerSecond <= 0) {
      throw new RangeError('refillRatePerSecond must be a positive finite number')
    }

    this.maxCapacity = options.capacity
    this.refillRatePerMs = options.refillRatePerSecond / 1000
    this.now = options.now ?? (() => Date.now())
    this.tokens = options.capacity
    this.lastRefillMs = this.now()
  }

  get capacity(): number {
    return this.maxCapacity
  }

  availableTokens(): number {
    this.refill()
    return this.tokens
  }

  allow(cost = 1): boolean {
    if (!Number.isFinite(cost) || cost <= 0) {
      throw new RangeError('cost must be a positive finite number')
    }

    this.refill()
    if (this.tokens < cost) {
      return false
    }

    this.tokens -= cost
    return true
  }

  msUntilAvailable(cost = 1): number {
    if (!Number.isFinite(cost) || cost <= 0) {
      throw new RangeError('cost must be a positive finite number')
    }
    if (cost > this.maxCapacity) {
      return Infinity
    }

    this.refill()
    if (this.tokens >= cost) {
      return 0
    }

    const deficit = cost - this.tokens
    return Math.ceil(deficit / this.refillRatePerMs)
  }

  private refill(): void {
    const currentMs = this.now()
    if (currentMs <= this.lastRefillMs) {
      return
    }

    const elapsedMs = currentMs - this.lastRefillMs
    this.tokens = Math.min(this.maxCapacity, this.tokens + elapsedMs * this.refillRatePerMs)
    this.lastRefillMs = currentMs
  }
}
