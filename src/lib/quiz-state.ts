import { computed, shallowRef } from 'vue'
import { quizManifest } from './quiz-content.ts'
import {
  QUIZ_STORAGE_KEY,
  applyReviewToStore,
  computeCalibrationStats,
  countDueReviews,
  countNewCardsReviewedToday,
  createEmptyQuizStore,
  getLeechCards,
  parseImportedQuizStore,
  parseQuizStore,
  serializeQuizStore,
} from './quiz-scheduler.ts'
import type {
  QuizConfidence,
  QuizQuestion,
  QuizRating,
  QuizSettings,
  QuizStoreV1,
  QuizTrack,
} from './quiz-types.ts'

const store = shallowRef<QuizStoreV1>(createEmptyQuizStore())
const loaded = shallowRef(false)
const clockNow = shallowRef(Date.now())

function persist(next: QuizStoreV1): void {
  store.value = next
  clockNow.value = Date.now()
  try {
    localStorage.setItem(QUIZ_STORAGE_KEY, serializeQuizStore(next))
  } catch {
    // Storage unavailable (private mode or quota exceeded); in-memory state stays usable.
  }
}

function readQuizStored(): void {
  try {
    store.value = parseQuizStore(localStorage.getItem(QUIZ_STORAGE_KEY))
  } catch {
    store.value = createEmptyQuizStore()
  }
  clockNow.value = Date.now()
  loaded.value = true
}

function ensureLoaded(): void {
  if (!loaded.value) readQuizStored()
}

function refreshClock(): void {
  clockNow.value = Date.now()
}

function recordReview(
  question: QuizQuestion,
  confidence: QuizConfidence,
  rating: QuizRating,
  isCorrect: boolean,
  options?: { hintUsed?: boolean },
) {
  ensureLoaded()
  const result = applyReviewToStore(store.value, question, confidence, rating, isCorrect, Date.now(), options)
  persist(result.store)
  return result
}

function updateSettings(partial: Partial<QuizSettings>): void {
  ensureLoaded()
  const nextSessionSize = partial.sessionSize ?? store.value.settings.sessionSize
  const rawCap = partial.dailyNewCap ?? store.value.settings.dailyNewCap
  const nextCap = Math.min(50, Math.max(1, Math.round(rawCap)))
  const nextSnooze = partial.snoozeNewCards ?? Boolean(store.value.settings.snoozeNewCards)
  persist({
    ...store.value,
    settings: {
      sessionSize: nextSessionSize,
      dailyNewCap: nextCap,
      snoozeNewCards: nextSnooze,
    },
  })
}

function exportBackupJson(): string {
  ensureLoaded()
  return serializeQuizStore(store.value)
}

function importBackupJson(raw: string): { ok: true; cardCount: number } | { ok: false; error: string } {
  ensureLoaded()
  const parsed = parseImportedQuizStore(raw)
  if (!parsed.ok) return parsed
  persist(parsed.store)
  return { ok: true, cardCount: Object.keys(parsed.store.cards).length }
}

function resetQuizProgress(): void {
  persist(createEmptyQuizStore())
}

function trackLearnedCount(track: QuizTrack): number {
  let count = 0
  for (const card of Object.values(store.value.cards)) {
    if (card.track === track && quizManifest.questionTracks[card.cardId] === track) count += 1
  }
  return count
}

function trackDueCount(track: QuizTrack): number {
  const now = clockNow.value
  let count = 0
  for (const card of Object.values(store.value.cards)) {
    if (card.track === track && card.dueAt <= now && quizManifest.questionTracks[card.cardId] === track) count += 1
  }
  return count
}

const activeCards = computed(() => {
  const valid: QuizStoreV1['cards'] = {}
  for (const [id, card] of Object.entries(store.value.cards)) {
    if (quizManifest.questionTracks[id]) valid[id] = card
  }
  return valid
})

const dueReviewCount = computed(() => countDueReviews(activeCards.value, clockNow.value))
const leechCards = computed(() => getLeechCards(activeCards.value))
const learnedCount = computed(() => Object.keys(activeCards.value).length)
const newReviewedToday = computed(() => countNewCardsReviewedToday(store.value, clockNow.value))
const remainingNewToday = computed(() => store.value.settings.snoozeNewCards ? 0 : Math.max(0, store.value.settings.dailyNewCap - newReviewedToday.value))
const unseenCount = computed(() => Math.max(0, quizManifest.totalCount - learnedCount.value))
const calibrationStats = computed(() => computeCalibrationStats(store.value.history))

export function useQuizState() {
  return {
    store,
    clockNow,
    dueReviewCount,
    leechCards,
    learnedCount,
    newReviewedToday,
    remainingNewToday,
    unseenCount,
    calibrationStats,
    readQuizStored,
    ensureLoaded,
    refreshClock,
    recordReview,
    updateSettings,
    exportBackupJson,
    importBackupJson,
    resetQuizProgress,
    trackLearnedCount,
    trackDueCount,
  }
}
