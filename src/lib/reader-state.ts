import { shallowRef } from 'vue'

const completed = shallowRef<Set<string>>(new Set())
const lastRead = shallowRef<string | null>(null)
const theme = shallowRef<'light' | 'dark'>('light')

function readStored(): void {
  try {
    const ids = JSON.parse(localStorage.getItem('learning.completed') || '[]') as unknown
    completed.value = new Set(Array.isArray(ids) ? ids.filter((id): id is string => typeof id === 'string') : [])
    lastRead.value = localStorage.getItem('learning.lastRead')
    theme.value = localStorage.getItem('learning.theme') === 'dark' ? 'dark' : 'light'
  } catch {
    completed.value = new Set()
  }
  document.documentElement.dataset.theme = theme.value
}

function toggleComplete(id: string): void {
  const next = new Set(completed.value)
  if (next.has(id)) next.delete(id)
  else next.add(id)
  completed.value = next
  try { localStorage.setItem('learning.completed', JSON.stringify([...next])) } catch { /* storage unavailable */ }
}

function rememberRead(id: string): void {
  lastRead.value = id
  try { localStorage.setItem('learning.lastRead', id) } catch { /* storage unavailable */ }
}

function toggleTheme(): void {
  theme.value = theme.value === 'light' ? 'dark' : 'light'
  document.documentElement.dataset.theme = theme.value
  try { localStorage.setItem('learning.theme', theme.value) } catch { /* storage unavailable */ }
}

export function useReaderState() {
  return { completed, lastRead, theme, readStored, toggleComplete, rememberRead, toggleTheme }
}
