// Latihan 15: Circuit Breaker State Machine (CLOSED / OPEN / HALF_OPEN)
//
// Mencegah cascading failure dengan fail-fast saat dependensi eksternal mengalami kegagalan beruntun.
// Kompleksitas: Time O(1) per pemanggilan, Space O(1).

export type CircuitState = 'CLOSED' | 'OPEN' | 'HALF_OPEN'

export interface CircuitBreakerOptions {
  readonly failureThreshold: number
  readonly cooldownMs: number
  readonly halfOpenSuccessTarget?: number
  readonly now?: () => number
}

export class CircuitOpenError extends Error {
  constructor() {
    super('Circuit breaker is OPEN')
    this.name = 'CircuitOpenError'
  }
}

export class CircuitBreaker {
  private currentState: CircuitState = 'CLOSED'
  private failures = 0
  private halfOpenSuccesses = 0
  private openedAt = 0
  private readonly failureThreshold: number
  private readonly cooldownMs: number
  private readonly halfOpenSuccessTarget: number
  private readonly now: () => number

  constructor(options: CircuitBreakerOptions) {
    if (options.failureThreshold <= 0) throw new RangeError('failureThreshold must be > 0')
    if (options.cooldownMs < 0) throw new RangeError('cooldownMs must be >= 0')
    this.failureThreshold = options.failureThreshold
    this.cooldownMs = options.cooldownMs
    this.halfOpenSuccessTarget = options.halfOpenSuccessTarget ?? 2
    this.now = options.now ?? (() => Date.now())
  }

  get state(): CircuitState {
    if (this.currentState === 'OPEN' && this.now() - this.openedAt >= this.cooldownMs) {
      return 'HALF_OPEN'
    }
    return this.currentState
  }

  async execute<T>(fn: () => Promise<T>): Promise<T> {
    if (this.currentState === 'OPEN') {
      if (this.now() - this.openedAt < this.cooldownMs) {
        throw new CircuitOpenError()
      }
      this.currentState = 'HALF_OPEN'
      this.halfOpenSuccesses = 0
    }

    try {
      const result = await fn()
      this.recordSuccess()
      return result
    } catch (err) {
      this.recordFailure()
      throw err
    }
  }

  private recordSuccess(): void {
    if (this.currentState === 'HALF_OPEN') {
      this.halfOpenSuccesses += 1
      if (this.halfOpenSuccesses >= this.halfOpenSuccessTarget) {
        this.currentState = 'CLOSED'
        this.failures = 0
      }
      return
    }
    this.failures = 0
  }

  private recordFailure(): void {
    if (this.currentState === 'HALF_OPEN') {
      this.currentState = 'OPEN'
      this.openedAt = this.now()
      return
    }
    this.failures += 1
    if (this.failures >= this.failureThreshold) {
      this.currentState = 'OPEN'
      this.openedAt = this.now()
    }
  }
}
