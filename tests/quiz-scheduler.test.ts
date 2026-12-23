import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import {
  applyReviewToStore,
  buildSessionQueue,
  capRatingForHint,
  computeCalibrationStats,
  computeNextCardProgress,
  countDueReviews,
  countNewCardsReviewedToday,
  createEmptyQuizStore,
  getLeechCards,
  isLeechCard,
  parseImportedQuizStore,
  parseQuizStore,
  serializeQuizStore,
  suggestRatingForMcq,
} from '../src/lib/quiz-scheduler.ts'
import type { QuizQuestion } from '../src/lib/quiz-types.ts'

const DAY_MS = 24 * 60 * 60 * 1000
const BASE_NOW = new Date('2026-12-22T10:00:00+07:00').getTime()

function makeQuestion(
  id: string,
  track: QuizQuestion['track'],
  docId: string,
  type: QuizQuestion['type'] = 'recall',
): QuizQuestion {
  return {
    id,
    track,
    docId,
    sectionAnchor: '5-cek-pemahaman',
    type,
    difficulty: 2,
    sourceOrigin: 'curated',
    prompt: `Pertanyaan uji untuk ${id}?`,
    ...(type === 'mcq' ? { options: ['A', 'B', 'C'], correctIndex: 1 } : {}),
    keyPoints: ['Poin 1', 'Poin 2'],
    explanation: 'Penjelasan singkat untuk verifikasi unit test.',
    tags: ['test'],
  }
}

describe('quiz-scheduler', () => {
  it('progresses SM-2/Leitner intervals on repeated good ratings and caps at 180 days', () => {
    let card = computeNextCardProgress(undefined, 'q1', 'algorithm', 'good', 'medium', BASE_NOW)
    assert.equal(card.reps, 1)
    assert.equal(card.box, 1)
    assert.equal(card.intervalDays, 1)
    assert.equal(card.dueAt, BASE_NOW + 1 * DAY_MS)

    card = computeNextCardProgress(card, 'q1', 'algorithm', 'good', 'medium', BASE_NOW)
    assert.equal(card.reps, 2)
    assert.equal(card.intervalDays, 3)

    card = computeNextCardProgress(card, 'q1', 'algorithm', 'good', 'medium', BASE_NOW)
    assert.equal(card.reps, 3)
    assert.equal(card.intervalDays, 7)

    card = computeNextCardProgress(card, 'q1', 'algorithm', 'good', 'medium', BASE_NOW)
    assert.equal(card.reps, 4)
    assert.equal(card.intervalDays, 18) // round(7 * 2.5) = 18

    for (let i = 0; i < 8; i += 1) {
      card = computeNextCardProgress(card, 'q1', 'algorithm', 'easy', 'high', BASE_NOW)
    }
    assert.equal(card.intervalDays, 180)
  })

  it('resets card and penalizes ease harder on overconfident miss', () => {
    const mastered = computeNextCardProgress(
      computeNextCardProgress(undefined, 'q1', 'algorithm', 'easy', 'high', BASE_NOW),
      'q1',
      'algorithm',
      'good',
      'high',
      BASE_NOW,
    )
    const normalMiss = computeNextCardProgress(
      mastered,
      'q1',
      'algorithm',
      'again',
      'low',
      BASE_NOW,
    )
    const overconfMiss = computeNextCardProgress(
      mastered,
      'q1',
      'algorithm',
      'again',
      'high',
      BASE_NOW,
    )

    assert.equal(overconfMiss.reps, 0)
    assert.equal(overconfMiss.box, 0)
    assert.equal(overconfMiss.intervalDays, 1)
    assert.equal(overconfMiss.lapses, 1)
    assert.equal(overconfMiss.overconfidentMisses, 1)
    assert.equal(normalMiss.overconfidentMisses, 0)
    assert.ok(
      overconfMiss.ease < normalMiss.ease,
      'overconfident miss should reduce ease more than low-confidence miss',
    )
  })

  it('maps MCQ correctness and confidence into expected ratings', () => {
    assert.equal(suggestRatingForMcq(false, 'high'), 'again')
    assert.equal(suggestRatingForMcq(false, 'low'), 'again')
    assert.equal(suggestRatingForMcq(true, 'low'), 'hard')
    assert.equal(suggestRatingForMcq(true, 'medium'), 'good')
    assert.equal(suggestRatingForMcq(true, 'high'), 'easy')
  })

  it('enforces daily new card cap and prioritizes overdue overconfident cards', () => {
    const questions = [
      makeQuestion('a1', 'algorithm', 'algorithm-01-big-o-complexity'),
      makeQuestion('a2', 'algorithm', 'algorithm-02-linear-binary-search'),
      makeQuestion('s1', 'system-design', 'system-design-02-database-sql-indexing'),
      makeQuestion('s2', 'system-design', 'system-design-03-transactions-acid-locks'),
    ]

    let store = createEmptyQuizStore()
    store.settings.dailyNewCap = 1
    store.settings.sessionSize = 5

    // Review a1 as overconfident miss yesterday so it is due now.
    const yesterday = BASE_NOW - 1 * DAY_MS
    store = applyReviewToStore(store, questions[0], 'high', 'again', false, yesterday).store
    // Review a2 as normal miss yesterday so it is also due now.
    store = applyReviewToStore(store, questions[1], 'low', 'again', false, yesterday).store
    // Review s1 as new today (exhausts dailyNewCap = 1).
    store = applyReviewToStore(store, questions[2], 'medium', 'good', true, BASE_NOW).store

    assert.equal(countNewCardsReviewedToday(store, BASE_NOW), 1)
    assert.equal(countDueReviews(store.cards, BASE_NOW), 2)

    const queue = buildSessionQueue({
      mode: 'due',
      questions,
      store,
      nowMs: BASE_NOW,
      seed: 42,
    })

    // Only the 2 due cards should appear; s2 (new) is blocked by dailyNewCap = 1.
    assert.deepEqual(
      queue.map((q) => q.id),
      ['a1', 'a2'],
    )
  })

  it('interleaves tracks across consecutive cards and prefers completed docs in interleaved mode', () => {
    const questions = [
      makeQuestion('a1', 'algorithm', 'doc-a'),
      makeQuestion('a2', 'algorithm', 'doc-a'),
      makeQuestion('s1', 'system-design', 'doc-s'),
      makeQuestion('s2', 'system-design', 'doc-s'),
      makeQuestion('a3', 'algorithm', 'doc-unread'),
      makeQuestion('s3', 'system-design', 'doc-unread-2'),
    ]

    const store = createEmptyQuizStore()
    const queue = buildSessionQueue({
      mode: 'interleaved',
      questions,
      store,
      nowMs: BASE_NOW,
      completedDocIds: new Set(['doc-a', 'doc-s']),
      limit: 4,
      seed: 7,
    })

    assert.equal(queue.length, 4)
    for (const item of queue) {
      assert.ok(item.docId === 'doc-a' || item.docId === 'doc-s')
    }
    for (let i = 1; i < queue.length; i += 1) {
      assert.notEqual(
        queue[i].track,
        queue[i - 1].track,
        'consecutive cards should alternate tracks',
      )
    }
  })

  it('computes calibration buckets and D7/D30 delayed recall accuracy', () => {
    const q1 = makeQuestion('a1', 'algorithm', 'doc-a')
    const q2 = makeQuestion('s1', 'system-design', 'doc-s')

    let store = createEmptyQuizStore()
    store = applyReviewToStore(store, q1, 'high', 'again', false, BASE_NOW).store
    store = applyReviewToStore(store, q2, 'medium', 'good', true, BASE_NOW).store
    // 8 days later: counts for D7
    store = applyReviewToStore(store, q1, 'medium', 'good', true, BASE_NOW + 8 * DAY_MS).store
    // 32 days after that: counts for both D7 and D30
    store = applyReviewToStore(store, q1, 'high', 'easy', true, BASE_NOW + 40 * DAY_MS).store

    const stats = computeCalibrationStats(store.history)
    assert.equal(stats.totalReviews, 4)
    assert.equal(stats.correctReviews, 3)
    assert.equal(stats.highConfidenceTotal, 2)
    assert.equal(stats.highConfidenceCorrect, 1)
    assert.equal(stats.highConfidenceMisses, 1)
    assert.equal(stats.mediumConfidenceTotal, 2)
    assert.equal(stats.mediumConfidenceCorrect, 2)
    assert.equal(stats.delayedReviews7d, 2)
    assert.equal(stats.delayedCorrect7d, 2)
    assert.equal(stats.delayedReviews30d, 1)
    assert.equal(stats.delayedCorrect30d, 1)
  })

  it('safely handles corrupted JSON, invalid schema versions, and valid export/import round-trips', () => {
    const empty = parseQuizStore('{not valid json')
    assert.equal(empty.schemaVersion, 1)
    assert.deepEqual(empty.cards, {})
    assert.deepEqual(empty.history, [])

    const badImport = parseImportedQuizStore(JSON.stringify({ schemaVersion: 99, cards: {} }))
    assert.equal(badImport.ok, false)

    const malformedCardStore = parseQuizStore(
      JSON.stringify({
        schemaVersion: 1,
        cards: {
          bad: { cardId: 'mismatch', track: 'algorithm', dueAt: 1 },
        },
        history: [{ id: 'invalid' }],
        settings: { sessionSize: 999, dailyNewCap: -5 },
      }),
    )
    assert.deepEqual(malformedCardStore.cards, {})
    assert.deepEqual(malformedCardStore.history, [])
    assert.equal(malformedCardStore.settings.sessionSize, 8)
    assert.equal(malformedCardStore.settings.dailyNewCap, 10)

    const q = makeQuestion('a1', 'algorithm', 'doc-a')
    const populated = applyReviewToStore(
      createEmptyQuizStore(),
      q,
      'medium',
      'good',
      true,
      BASE_NOW,
    ).store
    const exported = serializeQuizStore(populated)
    const imported = parseImportedQuizStore(exported)
    assert.equal(imported.ok, true)
    if (imported.ok) {
      assert.deepEqual(imported.store, populated)
    }
  })

  it('caps ratings at hard when a progressive hint was used', () => {
    assert.equal(capRatingForHint('easy', true), 'hard')
    assert.equal(capRatingForHint('good', true), 'hard')
    assert.equal(capRatingForHint('hard', true), 'hard')
    assert.equal(capRatingForHint('again', true), 'again')
    assert.equal(capRatingForHint('easy', false), 'easy')

    assert.equal(suggestRatingForMcq(true, 'high', true), 'hard')
    assert.equal(suggestRatingForMcq(true, 'medium', true), 'hard')
    assert.equal(suggestRatingForMcq(false, 'high', true), 'again')

    const q = makeQuestion('ds-q1', 'data-structure', 'data-structure-01-array', 'debug')
    const result = applyReviewToStore(createEmptyQuizStore(), q, 'high', 'easy', true, BASE_NOW, {
      hintUsed: true,
    })
    assert.equal(result.log.rating, 'hard')
    assert.equal(result.log.isCorrect, false)
    assert.equal(result.log.hintUsed, true)
    assert.equal(result.log.overconfidentMiss, false)
    assert.equal(result.nextCard.lastRating, 'hard')

    const missResult = applyReviewToStore(
      createEmptyQuizStore(),
      q,
      'high',
      'again',
      false,
      BASE_NOW,
      { hintUsed: true },
    )
    assert.equal(missResult.log.rating, 'again')
    assert.equal(missResult.log.overconfidentMiss, true)
    assert.equal(missResult.log.hintUsed, true)
  })

  it('detects and sorts leech cards by overconfident misses then lapses', () => {
    const qA = makeQuestion(
      'db-1',
      'database-engineering',
      'database-engineering-01-storage-engine-btree-lsm',
    )
    const qB = makeQuestion(
      'sct-1',
      'systems-concurrency-testing',
      'systems-concurrency-testing-03-concurrency-mutex-semaphore',
    )
    const qC = makeQuestion('ds-1', 'data-structure', 'data-structure-01-array')

    let store = createEmptyQuizStore()
    // qA: 4 normal lapses (leech via lapses threshold)
    for (let i = 0; i < 4; i += 1) {
      store = applyReviewToStore(store, qA, 'low', 'again', false, BASE_NOW + i * 1000).store
    }
    // qB: 2 overconfident misses (leech via overconfident threshold, higher priority)
    for (let i = 0; i < 2; i += 1) {
      store = applyReviewToStore(store, qB, 'high', 'again', false, BASE_NOW + i * 1000).store
    }
    // qC: 3 normal lapses (not yet leech)
    for (let i = 0; i < 3; i += 1) {
      store = applyReviewToStore(store, qC, 'low', 'again', false, BASE_NOW + i * 1000).store
    }

    assert.equal(isLeechCard(store.cards['db-1']), true)
    assert.equal(isLeechCard(store.cards['sct-1']), true)
    assert.equal(isLeechCard(store.cards['ds-1']), false)
    assert.deepEqual(
      getLeechCards(store.cards).map((c) => c.cardId),
      ['sct-1', 'db-1'],
    )
  })

  it('filters sessions by difficulty, type (debug/compare), and tag', () => {
    const questions: QuizQuestion[] = [
      {
        ...makeQuestion('q-recall-1', 'data-structure', 'doc-1', 'recall'),
        difficulty: 1,
        tags: ['array'],
      },
      {
        ...makeQuestion('q-debug-2', 'database-engineering', 'doc-2', 'debug'),
        difficulty: 2,
        tags: ['wal', 'fsync'],
      },
      {
        ...makeQuestion('q-compare-3', 'systems-concurrency-testing', 'doc-3', 'compare'),
        difficulty: 3,
        tags: ['epoll', 'io'],
      },
      {
        ...makeQuestion('q-debug-3', 'systems-concurrency-testing', 'doc-4', 'debug'),
        difficulty: 3,
        tags: ['deadlock'],
      },
    ]
    const store = createEmptyQuizStore()

    assert.deepEqual(
      buildSessionQueue({
        mode: 'due',
        questions,
        store,
        nowMs: BASE_NOW,
        filters: { type: 'debug' },
        seed: 1,
      })
        .map((q) => q.id)
        .sort(),
      ['q-debug-2', 'q-debug-3'],
    )
    assert.deepEqual(
      buildSessionQueue({
        mode: 'due',
        questions,
        store,
        nowMs: BASE_NOW,
        filters: { difficulty: 3, type: 'compare' },
        seed: 1,
      }).map((q) => q.id),
      ['q-compare-3'],
    )
    assert.deepEqual(
      buildSessionQueue({
        mode: 'due',
        questions,
        store,
        nowMs: BASE_NOW,
        filters: { tag: 'fsync' },
        seed: 1,
      }).map((q) => q.id),
      ['q-debug-2'],
    )
  })

  it('defers new cards in due mode when focus/snooze mode is enabled', () => {
    const questions = [
      makeQuestion('due-1', 'data-structure', 'doc-1'),
      makeQuestion('new-1', 'database-engineering', 'doc-2'),
    ]
    let store = createEmptyQuizStore()
    store.settings.dailyNewCap = 10
    store.settings.snoozeNewCards = true
    store = applyReviewToStore(
      store,
      questions[0],
      'low',
      'again',
      false,
      BASE_NOW - 2 * DAY_MS,
    ).store

    const queue = buildSessionQueue({ mode: 'due', questions, store, nowMs: BASE_NOW, seed: 5 })
    assert.deepEqual(
      queue.map((q) => q.id),
      ['due-1'],
    )
  })

  it('preserves compatibility with legacy v1 stores and accepts Wave 1 tracks and debug/compare types', () => {
    const legacy = parseQuizStore(
      JSON.stringify({
        schemaVersion: 1,
        cards: {
          'db-02-wal-q3': {
            cardId: 'db-02-wal-q3',
            track: 'database-engineering',
            box: 1,
            reps: 1,
            lapses: 0,
            overconfidentMisses: 0,
            intervalDays: 1,
            ease: 2.5,
            dueAt: BASE_NOW,
            lastReviewedAt: BASE_NOW,
            firstReviewedAt: BASE_NOW,
            lastConfidence: 'medium',
            lastRating: 'good',
          },
        },
        history: [
          {
            id: 'log-1',
            cardId: 'db-02-wal-q3',
            track: 'database-engineering',
            docId: 'database-engineering-02-wal-crash-recovery-buffer-pool',
            type: 'debug',
            timestamp: BASE_NOW,
            dateKey: '2026-12-22',
            confidence: 'medium',
            rating: 'hard',
            isCorrect: false,
            overconfidentMiss: false,
            wasNew: true,
            hintUsed: true,
            intervalDaysAfter: 1,
          },
        ],
        settings: { sessionSize: 8, dailyNewCap: 10 },
      }),
    )

    assert.equal(legacy.settings.snoozeNewCards, false)
    assert.equal(legacy.cards['db-02-wal-q3']?.track, 'database-engineering')
    assert.equal(legacy.history[0]?.type, 'debug')
    assert.equal(legacy.history[0]?.hintUsed, true)
  })
})
