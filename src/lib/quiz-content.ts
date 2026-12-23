import manifestData from '../data/quiz/manifest.json'
import type { QuizManifest, QuizQuestion, QuizTrack } from './quiz-types.ts'

export const quizManifest = manifestData as QuizManifest

const rawModules = import.meta.glob([
  '../data/quiz/*.json',
  '!../data/quiz/manifest.json',
  '!../data/quiz/tracks.json',
]) as Record<string, () => Promise<{ default: unknown }>>

const fileToLoader = new Map<string, () => Promise<{ default: QuizQuestion[] }>>()
for (const [modulePath, loader] of Object.entries(rawModules)) {
  const filename = modulePath.split('/').at(-1)
  if (!filename || filename === 'manifest.json' || filename === 'tracks.json') continue
  fileToLoader.set(filename, loader as () => Promise<{ default: QuizQuestion[] }>)
}

const cache = new Map<QuizTrack, QuizQuestion[]>()

export async function loadTrackQuestions(track: QuizTrack): Promise<QuizQuestion[]> {
  const cached = cache.get(track)
  if (cached) return cached
  const meta = quizManifest.tracks.find((item) => item.id === track)
  const loader = meta ? fileToLoader.get(meta.file) : undefined
  if (!loader) {
    throw new Error(`Bank soal untuk trek '${track}' tidak ditemukan.`)
  }
  const mod = await loader()
  const items = mod.default
  cache.set(track, items)
  return items
}

export async function loadAllQuizQuestions(): Promise<QuizQuestion[]> {
  const groups = await Promise.all(quizManifest.tracks.map((track) => loadTrackQuestions(track.id)))
  return groups.flat()
}

export async function loadQuestionsForDoc(docId: string): Promise<QuizQuestion[]> {
  const count = quizManifest.docCounts[docId] ?? 0
  if (count === 0) return []
  const tracksNeeded = new Set<QuizTrack>()
  for (const qId of quizManifest.questionIds) {
    const track = quizManifest.questionTracks[qId]
    if (track) tracksNeeded.add(track)
  }
  const groups = await Promise.all(Array.from(tracksNeeded, (track) => loadTrackQuestions(track)))
  return groups.flat().filter((q) => q.docId === docId)
}

export function getQuizCountForDoc(docId: string): number {
  return quizManifest.docCounts[docId] ?? 0
}

export function getTrackLabel(track: QuizTrack): string {
  return quizManifest.tracks.find((item) => item.id === track)?.label ?? track
}

export function percent(value: number, total: number): number {
  return total > 0 ? Math.round((value / total) * 100) : 0
}

export function formatOptionLetter(index: number): string {
  return String.fromCharCode(65 + index)
}
