export function readStorageText(key: string): string | null {
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}

export function writeStorageText(key: string, value: string): void {
  try {
    localStorage.setItem(key, value)
  } catch {
    // Storage unavailable (private mode or quota exceeded); in-memory state stays usable.
  }
}

export function removeStorageKey(key: string): void {
  try {
    localStorage.removeItem(key)
  } catch {
    // Storage unavailable; safe no-op.
  }
}

export function readStorageJson(key: string): unknown {
  const raw = readStorageText(key)
  if (!raw) {
    return null
  }
  try {
    return JSON.parse(raw) as unknown
  } catch {
    return null
  }
}

export function writeStorageJson(key: string, value: unknown): void {
  writeStorageText(key, JSON.stringify(value))
}
