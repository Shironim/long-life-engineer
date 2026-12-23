import type {
  QuizCalibrationStats,
  QuizCardProgress,
  QuizConfidence,
  QuizQuestion,
  QuizQuestionType,
  QuizRating,
  QuizReviewLog,
  QuizSessionFilters,
  QuizSessionMode,
  QuizSettings,
  QuizStoreV1,
  QuizTrack,
} from './quiz-types.ts'

export const QUIZ_STORAGE_KEY = 'learning.quiz.v1'
const MAX_HISTORY_ENTRIES = 1000
const MAX_INTERVAL_DAYS = 180
const LEECH_LAPSE_THRESHOLD = 4
const LEECH_OVERCONF_THRESHOLD = 2
export const FOCUS_BACKLOG_THRESHOLD = 20
const DAY_MS = 24 * 60 * 60 * 1000
const MIN_EASE = 1.3
const MAX_EASE = 3.0
const DEFAULT_EASE = 2.5

const DEFAULT_QUIZ_SETTINGS: QuizSettings = {
  sessionSize: 8,
  dailyNewCap: 10,
  snoozeNewCards: false,
}

const VALID_TRACK_PATTERN = /^[a-z0-9][a-z0-9-]*$/
const VALID_CONFIDENCES = new Set<QuizConfidence>(['low', 'medium', 'high'])
const VALID_RATINGS = new Set<QuizRating>(['again', 'hard', 'good', 'easy'])
const VALID_TYPES = new Set<QuizQuestionType>(['recall', 'mcq', 'debug', 'compare'])
const VALID_SESSION_SIZES = new Set<QuizSettings['sessionSize']>([5, 8, 12])

function isValidTrackId(value: unknown): value is QuizTrack {
  return typeof value === 'string' && VALID_TRACK_PATTERN.test(value)
}

export function createEmptyQuizStore(): QuizStoreV1 {
  return {
    schemaVersion: 1,
    cards: {},
    history: [],
    settings: { ...DEFAULT_QUIZ_SETTINGS },
  }
}

function formatLocalDateKey(timestamp: number): string {
  const date = new Date(timestamp)
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function isRatingRecalled(rating: QuizRating): boolean {
  return rating === 'good' || rating === 'easy'
}

export function isOverconfidentMiss(confidence: QuizConfidence, rating: QuizRating): boolean {
  return confidence === 'high' && rating === 'again'
}

export function capRatingForHint(rating: QuizRating, hintUsed: boolean): QuizRating {
  if (!hintUsed) return rating
  if (rating === 'good' || rating === 'easy') return 'hard'
  return rating
}

export function isLeechCard(card: QuizCardProgress | undefined): boolean {
  if (!card) return false
  return (
    card.lapses >= LEECH_LAPSE_THRESHOLD || card.overconfidentMisses >= LEECH_OVERCONF_THRESHOLD
  )
}

export function getLeechCards(cards: Record<string, QuizCardProgress>): QuizCardProgress[] {
  return Object.values(cards)
    .filter(isLeechCard)
    .sort(
      (a, b) =>
        b.overconfidentMisses - a.overconfidentMisses ||
        b.lapses - a.lapses ||
        b.lastReviewedAt - a.lastReviewedAt,
    )
}

export function suggestRatingForMcq(
  isCorrect: boolean,
  confidence: QuizConfidence,
  hintUsed = false,
): QuizRating {
  if (!isCorrect) return 'again'
  if (hintUsed) return 'hard'
  if (confidence === 'low') return 'hard'
  if (confidence === 'medium') return 'good'
  return 'easy'
}

export function computeNextCardProgress(
  prev: QuizCardProgress | undefined,
  cardId: string,
  track: QuizTrack,
  rating: QuizRating,
  confidence: QuizConfidence,
  nowMs: number,
): QuizCardProgress {
  const prevEase = prev ? clamp(prev.ease, MIN_EASE, MAX_EASE) : DEFAULT_EASE
  const prevReps = prev ? Math.max(0, prev.reps) : 0
  const prevBox = prev ? Math.max(0, prev.box) : 0
  const prevInterval = prev ? Math.max(1, prev.intervalDays) : 1
  const prevLapses = prev ? Math.max(0, prev.lapses) : 0
  const prevOverconf = prev ? Math.max(0, prev.overconfidentMisses) : 0
  const overconf = isOverconfidentMiss(confidence, rating)

  let reps = prevReps
  let box = prevBox
  let intervalDays = 1
  let ease = prevEase
  let lapses = prevLapses
  let overconfidentMisses = prevOverconf

  if (rating === 'again') {
    reps = 0
    box = 0
    intervalDays = 1
    lapses += 1
    ease = clamp(prevEase - (overconf ? 0.25 : 0.2), MIN_EASE, MAX_EASE)
    if (overconf) overconfidentMisses += 1
  } else if (rating === 'hard') {
    reps = prevReps + 1
    box = prevBox
    intervalDays =
      prevReps === 0 ? 1 : Math.min(MAX_INTERVAL_DAYS, Math.max(2, Math.round(prevInterval * 1.2)))
    ease = clamp(prevEase - 0.15, MIN_EASE, MAX_EASE)
  } else if (rating === 'good') {
    reps = prevReps + 1
    box = Math.min(5, prevBox + 1)
    if (reps === 1) intervalDays = 1
    else if (reps === 2) intervalDays = 3
    else if (reps === 3) intervalDays = 7
    else
      intervalDays = Math.min(
        MAX_INTERVAL_DAYS,
        Math.max(prevInterval + 1, Math.round(prevInterval * prevEase)),
      )
  } else {
    reps = prevReps + 1
    box = Math.min(5, prevBox + 2)
    if (reps === 1) intervalDays = 4
    else if (reps === 2) intervalDays = 7
    else
      intervalDays = Math.min(
        MAX_INTERVAL_DAYS,
        Math.max(prevInterval + 2, Math.round(prevInterval * prevEase * 1.3)),
      )
    ease = clamp(prevEase + 0.15, MIN_EASE, MAX_EASE)
  }

  return {
    cardId,
    track,
    box,
    reps,
    lapses,
    overconfidentMisses,
    intervalDays,
    ease: Number(ease.toFixed(2)),
    dueAt: nowMs + intervalDays * DAY_MS,
    lastReviewedAt: nowMs,
    firstReviewedAt: prev ? prev.firstReviewedAt : nowMs,
    lastConfidence: confidence,
    lastRating: rating,
  }
}

export function previewIntervals(
  prev: QuizCardProgress | undefined,
  cardId: string,
  track: QuizTrack,
  confidence: QuizConfidence,
  nowMs: number,
): Record<QuizRating, number> {
  return {
    again: computeNextCardProgress(prev, cardId, track, 'again', confidence, nowMs).intervalDays,
    hard: computeNextCardProgress(prev, cardId, track, 'hard', confidence, nowMs).intervalDays,
    good: computeNextCardProgress(prev, cardId, track, 'good', confidence, nowMs).intervalDays,
    easy: computeNextCardProgress(prev, cardId, track, 'easy', confidence, nowMs).intervalDays,
  }
}

export function applyReviewToStore(
  store: QuizStoreV1,
  question: QuizQuestion,
  confidence: QuizConfidence,
  rating: QuizRating,
  isCorrect: boolean,
  nowMs: number,
  options?: { hintUsed?: boolean },
): { store: QuizStoreV1; nextCard: QuizCardProgress; log: QuizReviewLog } {
  const hintUsed = Boolean(options?.hintUsed)
  const effectiveRating = capRatingForHint(rating, hintUsed)
  const effectiveCorrect = hintUsed && effectiveRating === 'hard' ? false : isCorrect
  const prevCard = store.cards[question.id]
  const wasNew = !prevCard
  const nextCard = computeNextCardProgress(
    prevCard,
    question.id,
    question.track,
    effectiveRating,
    confidence,
    nowMs,
  )
  const overconf = isOverconfidentMiss(confidence, effectiveRating)

  const log: QuizReviewLog = {
    id: `${question.id}-${nowMs}-${store.history.length}`,
    cardId: question.id,
    track: question.track,
    docId: question.docId,
    type: question.type,
    timestamp: nowMs,
    dateKey: formatLocalDateKey(nowMs),
    confidence,
    rating: effectiveRating,
    isCorrect: effectiveCorrect,
    overconfidentMiss: overconf,
    wasNew,
    ...(hintUsed ? { hintUsed: true } : {}),
    intervalDaysAfter: nextCard.intervalDays,
  }

  const history = [...store.history, log]
  const trimmedHistory =
    history.length > MAX_HISTORY_ENTRIES
      ? history.slice(history.length - MAX_HISTORY_ENTRIES)
      : history

  return {
    store: {
      schemaVersion: 1,
      cards: {
        ...store.cards,
        [question.id]: nextCard,
      },
      history: trimmedHistory,
      settings: { ...store.settings },
    },
    nextCard,
    log,
  }
}

export function countNewCardsReviewedToday(store: QuizStoreV1, nowMs: number): number {
  const todayKey = formatLocalDateKey(nowMs)
  const seen = new Set<string>()
  for (const entry of store.history) {
    if (entry.wasNew && entry.dateKey === todayKey) {
      seen.add(entry.cardId)
    }
  }
  return seen.size
}

export function countDueReviews(cards: Record<string, QuizCardProgress>, nowMs: number): number {
  let count = 0
  for (const card of Object.values(cards)) {
    if (card.dueAt <= nowMs) count += 1
  }
  return count
}

export interface SessionBuildOptions {
  mode: QuizSessionMode
  questions: QuizQuestion[]
  store: QuizStoreV1
  nowMs: number
  completedDocIds?: ReadonlySet<string>
  track?: QuizTrack
  docId?: string
  filters?: QuizSessionFilters
  limit?: number
  seed?: number
}

function filterQuizQuestions(
  questions: QuizQuestion[],
  filters?: QuizSessionFilters,
): QuizQuestion[] {
  if (!filters) return questions
  return questions.filter((q) => {
    if (filters.difficulty && filters.difficulty !== 'all' && q.difficulty !== filters.difficulty) {
      return false
    }
    if (filters.type && filters.type !== 'all' && q.type !== filters.type) {
      return false
    }
    if (filters.tag && filters.tag !== 'all' && !q.tags.includes(filters.tag)) {
      return false
    }
    return true
  })
}

/**
 * Deterministic-capable session builder implementing spaced repetition priority,
 * daily new-card caps, focus/snooze mode, filtering, and cross-track interleaving.
 */
export function buildSessionQueue(options: SessionBuildOptions): QuizQuestion[] {
  const {
    mode,
    questions,
    store,
    nowMs,
    completedDocIds,
    track,
    docId,
    filters,
    limit = store.settings.sessionSize,
    seed,
  } = options

  const cappedLimit = Math.max(1, limit)
  const random = createRng(seed)
  const eligible = filterQuizQuestions(questions, filters)

  if (mode === 'doc' && docId) {
    return eligible
      .filter((q) => q.docId === docId)
      .sort((a, b) => compareByUrgency(a, b, store.cards, nowMs))
      .slice(0, cappedLimit)
  }

  if (mode === 'track' && track) {
    const filtered = eligible.filter((q) => q.track === track)
    return prioritizeTrackQuestions(filtered, store.cards, nowMs, random).slice(0, cappedLimit)
  }

  if (mode === 'interleaved') {
    const pool =
      completedDocIds && completedDocIds.size > 0
        ? (() => {
            const read = eligible.filter((q) => completedDocIds.has(q.docId))
            return read.length >= 2 ? read : eligible
          })()
        : eligible

    const due = pool
      .filter((q) => {
        const card = store.cards[q.id]
        return card !== undefined && card.dueAt <= nowMs
      })
      .sort((a, b) => compareByUrgency(a, b, store.cards, nowMs))

    const rest = shuffle(
      pool.filter((q) => {
        const card = store.cards[q.id]
        return card === undefined || card.dueAt > nowMs
      }),
      random,
    )

    return interleaveByTrack([...due, ...rest]).slice(0, cappedLimit)
  }

  // Default: 'due' mode (spaced repetition with daily new-card cap + focus snooze + track interleaving)
  const dueCards = eligible
    .filter((q) => {
      const card = store.cards[q.id]
      return card !== undefined && card.dueAt <= nowMs
    })
    .sort((a, b) => compareByUrgency(a, b, store.cards, nowMs))

  const reviewedNewToday = countNewCardsReviewedToday(store, nowMs)
  const remainingNewBudget = store.settings.snoozeNewCards
    ? 0
    : Math.max(0, store.settings.dailyNewCap - reviewedNewToday)

  const newCards = interleaveByTrack(
    shuffle(
      eligible.filter((q) => store.cards[q.id] === undefined),
      random,
    ),
  ).slice(0, remainingNewBudget)

  const interleavedDue = interleaveByTrack(dueCards)
  return [...interleavedDue, ...newCards].slice(0, cappedLimit)
}

function interleaveByTrack(questions: QuizQuestion[]): QuizQuestion[] {
  const buckets = new Map<QuizTrack, QuizQuestion[]>()
  for (const q of questions) {
    const list = buckets.get(q.track) ?? []
    list.push(q)
    buckets.set(q.track, list)
  }

  const orderedTracks = Array.from(buckets.keys())
  const result: QuizQuestion[] = []
  let added = true

  while (added) {
    added = false
    for (const track of orderedTracks) {
      const bucket = buckets.get(track)
      const next = bucket?.shift()
      if (next) {
        result.push(next)
        added = true
      }
    }
  }
  return result
}

function prioritizeTrackQuestions(
  questions: QuizQuestion[],
  cards: Record<string, QuizCardProgress>,
  nowMs: number,
  random: () => number,
): QuizQuestion[] {
  const due = questions
    .filter((q) => cards[q.id] && cards[q.id].dueAt <= nowMs)
    .sort((a, b) => compareByUrgency(a, b, cards, nowMs))
  const fresh = shuffle(
    questions.filter((q) => !cards[q.id]),
    random,
  )
  const scheduled = questions
    .filter((q) => cards[q.id] && cards[q.id].dueAt > nowMs)
    .sort((a, b) => cards[a.id].dueAt - cards[b.id].dueAt)

  return [...due, ...fresh, ...scheduled]
}

function compareByUrgency(
  a: QuizQuestion,
  b: QuizQuestion,
  cards: Record<string, QuizCardProgress>,
  nowMs: number,
): number {
  const cardA = cards[a.id]
  const cardB = cards[b.id]

  const aDue = cardA ? cardA.dueAt <= nowMs : false
  const bDue = cardB ? cardB.dueAt <= nowMs : false
  if (aDue !== bDue) return aDue ? -1 : 1

  if (aDue && bDue && cardA && cardB) {
    // Prioritize cards where the learner was previously overconfident & missed.
    if (cardA.overconfidentMisses !== cardB.overconfidentMisses) {
      return cardB.overconfidentMisses - cardA.overconfidentMisses
    }
    if (cardA.dueAt !== cardB.dueAt) return cardA.dueAt - cardB.dueAt
    return cardB.lapses - cardA.lapses
  }

  if (!cardA && cardB) return -1
  if (cardA && !cardB) return 1
  if (cardA && cardB) return cardA.dueAt - cardB.dueAt
  return a.difficulty - b.difficulty || a.id.localeCompare(b.id)
}

export function computeCalibrationStats(history: QuizReviewLog[]): QuizCalibrationStats {
  const stats: QuizCalibrationStats = {
    totalReviews: 0,
    correctReviews: 0,
    highConfidenceTotal: 0,
    highConfidenceCorrect: 0,
    highConfidenceMisses: 0,
    mediumConfidenceTotal: 0,
    mediumConfidenceCorrect: 0,
    lowConfidenceTotal: 0,
    lowConfidenceCorrect: 0,
    delayedReviews7d: 0,
    delayedCorrect7d: 0,
    delayedReviews30d: 0,
    delayedCorrect30d: 0,
  }

  const lastSeenByCard = new Map<string, number>()
  const sorted = [...history].sort((a, b) => a.timestamp - b.timestamp)

  for (const entry of sorted) {
    stats.totalReviews += 1
    if (entry.isCorrect) stats.correctReviews += 1

    if (entry.confidence === 'high') {
      stats.highConfidenceTotal += 1
      if (entry.isCorrect) stats.highConfidenceCorrect += 1
      if (entry.overconfidentMiss) stats.highConfidenceMisses += 1
    } else if (entry.confidence === 'medium') {
      stats.mediumConfidenceTotal += 1
      if (entry.isCorrect) stats.mediumConfidenceCorrect += 1
    } else {
      stats.lowConfidenceTotal += 1
      if (entry.isCorrect) stats.lowConfidenceCorrect += 1
    }

    const prevTime = lastSeenByCard.get(entry.cardId)
    if (prevTime !== undefined) {
      const gapDays = (entry.timestamp - prevTime) / DAY_MS
      if (gapDays >= 7) {
        stats.delayedReviews7d += 1
        if (entry.isCorrect) stats.delayedCorrect7d += 1
      }
      if (gapDays >= 30) {
        stats.delayedReviews30d += 1
        if (entry.isCorrect) stats.delayedCorrect30d += 1
      }
    }
    lastSeenByCard.set(entry.cardId, entry.timestamp)
  }

  return stats
}

export function parseQuizStore(raw: string | null): QuizStoreV1 {
  if (!raw) return createEmptyQuizStore()
  let parsed: unknown
  try {
    parsed = JSON.parse(raw)
  } catch {
    return createEmptyQuizStore()
  }
  return sanitizeQuizStore(parsed) ?? createEmptyQuizStore()
}

function sanitizeQuizStore(value: unknown): QuizStoreV1 | null {
  if (!isPlainObject(value) || value.schemaVersion !== 1) return null

  const cards: Record<string, QuizCardProgress> = {}
  if (isPlainObject(value.cards)) {
    for (const [key, item] of Object.entries(value.cards)) {
      const card = sanitizeCard(key, item)
      if (card) cards[key] = card
    }
  }

  const history: QuizReviewLog[] = []
  if (Array.isArray(value.history)) {
    for (const item of value.history) {
      const log = sanitizeLog(item)
      if (log) history.push(log)
    }
  }

  const rawSettings = isPlainObject(value.settings) ? value.settings : {}
  const sessionSize = VALID_SESSION_SIZES.has(
    rawSettings.sessionSize as QuizSettings['sessionSize'],
  )
    ? (rawSettings.sessionSize as QuizSettings['sessionSize'])
    : DEFAULT_QUIZ_SETTINGS.sessionSize
  const dailyNewCap =
    isFiniteNumber(rawSettings.dailyNewCap) &&
    rawSettings.dailyNewCap >= 1 &&
    rawSettings.dailyNewCap <= 50
      ? Math.floor(rawSettings.dailyNewCap)
      : DEFAULT_QUIZ_SETTINGS.dailyNewCap
  const snoozeNewCards = Boolean(rawSettings.snoozeNewCards)

  return {
    schemaVersion: 1,
    cards,
    history: history.slice(-MAX_HISTORY_ENTRIES),
    settings: { sessionSize, dailyNewCap, snoozeNewCards },
  }
}

export function parseImportedQuizStore(
  raw: string,
): { ok: true; store: QuizStoreV1 } | { ok: false; error: string } {
  let parsed: unknown
  try {
    parsed = JSON.parse(raw)
  } catch {
    return { ok: false, error: 'File bukan JSON yang valid.' }
  }
  const store = sanitizeQuizStore(parsed)
  if (!store) {
    return { ok: false, error: 'Format backup tidak dikenali (schemaVersion harus 1).' }
  }
  return { ok: true, store }
}

export function serializeQuizStore(store: QuizStoreV1): string {
  return JSON.stringify(store, null, 2)
}

function sanitizeCard(expectedId: string, item: unknown): QuizCardProgress | null {
  if (!isPlainObject(item)) return null
  if (typeof item.cardId !== 'string' || item.cardId !== expectedId) return null
  if (!isValidTrackId(item.track)) return null
  if (
    !isFiniteNumber(item.dueAt) ||
    !isFiniteNumber(item.lastReviewedAt) ||
    !isFiniteNumber(item.firstReviewedAt)
  )
    return null
  if (!isFiniteNumber(item.intervalDays) || item.intervalDays < 1) return null
  if (!VALID_CONFIDENCES.has(item.lastConfidence as QuizConfidence)) return null
  if (!VALID_RATINGS.has(item.lastRating as QuizRating)) return null

  return {
    cardId: item.cardId,
    track: item.track,
    box: isFiniteNumber(item.box) ? clamp(Math.floor(item.box), 0, 5) : 0,
    reps: isFiniteNumber(item.reps) ? Math.max(0, Math.floor(item.reps)) : 0,
    lapses: isFiniteNumber(item.lapses) ? Math.max(0, Math.floor(item.lapses)) : 0,
    overconfidentMisses: isFiniteNumber(item.overconfidentMisses)
      ? Math.max(0, Math.floor(item.overconfidentMisses))
      : 0,
    intervalDays: clamp(Math.round(item.intervalDays), 1, MAX_INTERVAL_DAYS),
    ease: isFiniteNumber(item.ease)
      ? Number(clamp(item.ease, MIN_EASE, MAX_EASE).toFixed(2))
      : DEFAULT_EASE,
    dueAt: item.dueAt,
    lastReviewedAt: item.lastReviewedAt,
    firstReviewedAt: item.firstReviewedAt,
    lastConfidence: item.lastConfidence as QuizConfidence,
    lastRating: item.lastRating as QuizRating,
  }
}

function sanitizeLog(item: unknown): QuizReviewLog | null {
  if (!isPlainObject(item)) return null
  if (
    typeof item.id !== 'string' ||
    typeof item.cardId !== 'string' ||
    typeof item.docId !== 'string'
  )
    return null
  if (!isValidTrackId(item.track)) return null
  if (!VALID_TYPES.has(String(item.type) as QuizQuestionType)) return null
  if (typeof item.dateKey !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(item.dateKey)) return null
  if (!isFiniteNumber(item.timestamp) || !isFiniteNumber(item.intervalDaysAfter)) return null
  if (!VALID_CONFIDENCES.has(item.confidence as QuizConfidence)) return null
  if (!VALID_RATINGS.has(item.rating as QuizRating)) return null

  return {
    id: item.id,
    cardId: item.cardId,
    track: item.track,
    docId: item.docId,
    type: item.type as QuizReviewLog['type'],
    timestamp: item.timestamp,
    dateKey: item.dateKey,
    confidence: item.confidence as QuizConfidence,
    rating: item.rating as QuizRating,
    isCorrect: Boolean(item.isCorrect),
    overconfidentMiss: Boolean(item.overconfidentMiss),
    wasNew: Boolean(item.wasNew),
    ...(item.hintUsed === true ? { hintUsed: true } : {}),
    intervalDaysAfter: clamp(Math.round(item.intervalDaysAfter), 1, MAX_INTERVAL_DAYS),
  }
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value)
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value))
}

function shuffle<T>(items: T[], random: () => number): T[] {
  const copy = [...items]
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1))
    const tmp = copy[i]
    copy[i] = copy[j]
    copy[j] = tmp
  }
  return copy
}

function createRng(seed?: number): () => number {
  if (seed === undefined) return Math.random
  let state = seed >>> 0
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0
    return state / 0x100000000
  }
}
