export type QuizTrack =
  | 'algorithm'
  | 'system-design'
  | 'data-structure'
  | 'database-engineering'
  | 'systems-concurrency-testing'
  | (string & {})

export type QuizQuestionType = 'recall' | 'mcq' | 'debug' | 'compare'

export type QuizDifficulty = 1 | 2 | 3

export type QuizSourceOrigin = 'cek-pemahaman' | 'curated'

export type QuizConfidence = 'low' | 'medium' | 'high'

export type QuizRating = 'again' | 'hard' | 'good' | 'easy'

export type QuizSessionMode = 'due' | 'interleaved' | 'track' | 'doc'

export interface QuizQuestion {
  id: string
  track: QuizTrack
  docId: string
  sectionAnchor: string
  type: QuizQuestionType
  difficulty: QuizDifficulty
  sourceOrigin: QuizSourceOrigin
  prompt: string
  scenario?: string
  codeSnippet?: string
  codeLanguage?: string
  compareSides?: [string, string]
  hints?: string[]
  options?: string[]
  correctIndex?: number
  keyPoints: string[]
  explanation: string
  tags: string[]
}

export interface QuizSessionFilters {
  difficulty?: QuizDifficulty | 'all'
  type?: QuizQuestionType | 'all'
  tag?: string | 'all'
}

export interface QuizTrackManifest {
  id: QuizTrack
  label: string
  description: string
  file: string
  count: number
}

export interface QuizManifest {
  version: 1
  totalCount: number
  tracks: QuizTrackManifest[]
  docCounts: Record<string, number>
  typeCounts: Record<QuizQuestionType, number>
  difficultyCounts: Record<string, number>
  tags: string[]
  questionIds: string[]
  questionTracks: Record<string, QuizTrack>
}

export interface QuizCardProgress {
  cardId: string
  track: QuizTrack
  box: number
  reps: number
  lapses: number
  overconfidentMisses: number
  intervalDays: number
  ease: number
  dueAt: number
  lastReviewedAt: number
  firstReviewedAt: number
  lastConfidence: QuizConfidence
  lastRating: QuizRating
}

export interface QuizReviewLog {
  id: string
  cardId: string
  track: QuizTrack
  docId: string
  type: QuizQuestionType
  timestamp: number
  dateKey: string
  confidence: QuizConfidence
  rating: QuizRating
  isCorrect: boolean
  overconfidentMiss: boolean
  wasNew: boolean
  hintUsed?: boolean
  intervalDaysAfter: number
}

export interface QuizSettings {
  sessionSize: 5 | 8 | 12
  dailyNewCap: number
  snoozeNewCards?: boolean
}

export interface QuizStoreV1 {
  schemaVersion: 1
  cards: Record<string, QuizCardProgress>
  history: QuizReviewLog[]
  settings: QuizSettings
}

export interface QuizSessionAnswer {
  question: QuizQuestion
  userText?: string
  selectedIndex?: number
  confidence: QuizConfidence
  rating: QuizRating
  isCorrect: boolean
  overconfidentMiss: boolean
  checkedKeyPoints: number[]
  hintUsed?: boolean
  hintsRevealed?: number
  nextIntervalDays: number
  reviewedAt: number
}

export interface QuizCalibrationStats {
  totalReviews: number
  correctReviews: number
  highConfidenceTotal: number
  highConfidenceCorrect: number
  highConfidenceMisses: number
  mediumConfidenceTotal: number
  mediumConfidenceCorrect: number
  lowConfidenceTotal: number
  lowConfidenceCorrect: number
  delayedReviews7d: number
  delayedCorrect7d: number
  delayedReviews30d: number
  delayedCorrect30d: number
}
