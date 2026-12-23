import { shallowRef } from 'vue'
import { readStorageJson, readStorageText, writeStorageJson, writeStorageText } from './storage'

const completed = shallowRef<Set<string>>(new Set())
const lastRead = shallowRef<string | null>(null)
const theme = shallowRef<'light' | 'dark'>('light')

function applyTheme(next: 'light' | 'dark'): void {
  document.documentElement.dataset.theme = next
  document.documentElement.classList.toggle('dark', next === 'dark')
  const meta = document.querySelector('meta[name="theme-color"]')
  if (meta) {
    meta.setAttribute('content', next === 'dark' ? '#151926' : '#f6f8fc')
  }
}

function readStored(): void {
  const ids = readStorageJson('learning.completed')
  completed.value = new Set(
    Array.isArray(ids) ? ids.filter((id): id is string => typeof id === 'string') : [],
  )
  lastRead.value = readStorageText('learning.lastRead')
  theme.value = readStorageText('learning.theme') === 'dark' ? 'dark' : 'light'
  applyTheme(theme.value)
}

function toggleComplete(id: string): void {
  const next = new Set(completed.value)
  if (next.has(id)) {
    next.delete(id)
  } else {
    next.add(id)
  }
  completed.value = next
  writeStorageJson('learning.completed', [...next])
}

function rememberRead(id: string): void {
  lastRead.value = id
  writeStorageText('learning.lastRead', id)
}

function toggleTheme(): void {
  theme.value = theme.value === 'light' ? 'dark' : 'light'
  applyTheme(theme.value)
  writeStorageText('learning.theme', theme.value)
}

export function useReaderState() {
  return { completed, lastRead, theme, readStored, toggleComplete, rememberRead, toggleTheme }
}
