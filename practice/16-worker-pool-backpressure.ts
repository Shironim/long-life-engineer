// Latihan 16: Bounded Worker Pool dengan Backpressure
//
// Membatasi konkurensi eksekusi dan panjang antrean untuk mencegah kehabisan memori saat burst trafik.
// Kompleksitas: Time O(1) enqueue/dispatch, Space O(maxQueueSize).

export class QueueFullError extends Error {
  constructor() {
    super('Worker pool queue is full (backpressure triggered)')
    this.name = 'QueueFullError'
  }
}

interface QueuedTask<T> {
  fn: () => Promise<T>
  resolve: (value: T) => void
  reject: (reason?: unknown) => void
}

export class BoundedWorkerPool {
  private running = 0
  private readonly queue: QueuedTask<unknown>[] = []
  private readonly concurrency: number
  private readonly maxQueueSize: number

  constructor(concurrency: number, maxQueueSize: number) {
    if (!Number.isInteger(concurrency) || concurrency <= 0) {
      throw new RangeError('concurrency must be a positive integer')
    }
    if (!Number.isInteger(maxQueueSize) || maxQueueSize < 0) {
      throw new RangeError('maxQueueSize must be a non-negative integer')
    }
    this.concurrency = concurrency
    this.maxQueueSize = maxQueueSize
  }

  get activeCount(): number {
    return this.running
  }

  get queuedCount(): number {
    return this.queue.length
  }

  submit<T>(fn: () => Promise<T>): Promise<T> {
    if (this.running < this.concurrency) {
      return this.runTask(fn)
    }
    if (this.queue.length >= this.maxQueueSize) {
      return Promise.reject(new QueueFullError())
    }
    return new Promise<T>((resolve, reject) => {
      this.queue.push({
        fn,
        resolve: resolve as (v: unknown) => void,
        reject,
      })
    })
  }

  private async runTask<T>(fn: () => Promise<T>): Promise<T> {
    this.running += 1
    try {
      return await fn()
    } finally {
      this.running -= 1
      this.drainNext()
    }
  }

  private drainNext(): void {
    if (this.running >= this.concurrency) return
    const next = this.queue.shift()
    if (!next) return
    void this.runTask(next.fn).then(next.resolve, next.reject)
  }
}
