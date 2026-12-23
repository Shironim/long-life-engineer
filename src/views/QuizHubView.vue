<script setup lang="ts">
import { computed, onMounted, shallowRef, watch } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import { toast } from 'vue-sonner'
import { AlertTriangle, ArrowRight, CalendarClock, Filter, House, Shuffle } from 'lucide-vue-next'
import QuizLeechCard from '@/components/QuizLeechCard.vue'
import QuizSession from '@/components/QuizSession.vue'
import QuizSettingsCard from '@/components/QuizSettingsCard.vue'
import QuizStatsGrid from '@/components/QuizStatsGrid.vue'
import QuizSummary from '@/components/QuizSummary.vue'
import QuizTrackGrid, { type TrackCardItem } from '@/components/QuizTrackGrid.vue'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { documentById } from '@/lib/content'
import {
  getTrackLabel,
  loadAllQuizQuestions,
  loadQuestionsForDoc,
  loadTrackQuestions,
  quizManifest,
} from '@/lib/quiz-content'
import { FOCUS_BACKLOG_THRESHOLD, buildSessionQueue } from '@/lib/quiz-scheduler'
import { useQuizState } from '@/lib/quiz-state'
import { useReaderState } from '@/lib/reader-state'
import type {
  QuizCardProgress,
  QuizDifficulty,
  QuizQuestion,
  QuizQuestionType,
  QuizSessionAnswer,
  QuizSessionFilters,
  QuizSessionMode,
  QuizSettings,
  QuizTrack,
} from '@/lib/quiz-types'

const route = useRoute()
const router = useRouter()
const { completed } = useReaderState()
const {
  store,
  dueReviewCount,
  leechCards,
  learnedCount,
  newReviewedToday,
  remainingNewToday,
  calibrationStats,
  ensureLoaded,
  refreshClock,
  recordReview,
  updateSettings,
  exportBackupJson,
  importBackupJson,
  resetQuizProgress,
  trackLearnedCount,
  trackDueCount,
} = useQuizState()

const phase = shallowRef<'hub' | 'loading' | 'session' | 'summary'>('hub')
const sessionQueue = shallowRef<QuizQuestion[]>([])
const sessionIndex = shallowRef(0)
const sessionAnswers = shallowRef<QuizSessionAnswer[]>([])
const sessionLabel = shallowRef('Review Hari Ini')
const sessionError = shallowRef<string | null>(null)

const filterDifficulty = shallowRef<string>('all')
const filterType = shallowRef<string>('all')
const filterTag = shallowRef<string>('all')

const leechDetails = shallowRef<Array<{ card: QuizCardProgress; question: QuizQuestion }>>([])
let leechRequestSeq = 0

const hasActiveFilter = computed(
  () => filterDifficulty.value !== 'all' || filterType.value !== 'all' || filterTag.value !== 'all',
)

const activeFilters = computed<QuizSessionFilters | undefined>(() => {
  if (!hasActiveFilter.value) return undefined
  const parsedDiff =
    filterDifficulty.value === 'all' ? 'all' : (Number(filterDifficulty.value) as QuizDifficulty)
  return {
    difficulty: parsedDiff,
    type: filterType.value as QuizQuestionType | 'all',
    tag: filterTag.value,
  }
})

const showFocusSuggestion = computed(
  () => dueReviewCount.value > FOCUS_BACKLOG_THRESHOLD && !store.value.settings.snoozeNewCards,
)

const currentQuestion = computed(() => sessionQueue.value[sessionIndex.value] ?? null)
const currentProgress = computed(() =>
  currentQuestion.value ? store.value.cards[currentQuestion.value.id] : undefined,
)

const overallAccuracy = computed(() => {
  const stats = calibrationStats.value
  return stats.totalReviews ? Math.round((stats.correctReviews / stats.totalReviews) * 100) : null
})

const calibrationRows = computed(() => {
  const s = calibrationStats.value
  return [
    { label: 'Yakin Tinggi', total: s.highConfidenceTotal, correct: s.highConfidenceCorrect },
    { label: 'Yakin Sedang', total: s.mediumConfidenceTotal, correct: s.mediumConfidenceCorrect },
    { label: 'Yakin Rendah', total: s.lowConfidenceTotal, correct: s.lowConfidenceCorrect },
  ]
})

const delayed7Rate = computed(() => {
  const s = calibrationStats.value
  return s.delayedReviews7d
    ? `${Math.round((s.delayedCorrect7d / s.delayedReviews7d) * 100)}% (${s.delayedCorrect7d}/${s.delayedReviews7d})`
    : 'Belum ada data'
})

const delayed30Rate = computed(() => {
  const s = calibrationStats.value
  return s.delayedReviews30d
    ? `${Math.round((s.delayedCorrect30d / s.delayedReviews30d) * 100)}% (${s.delayedCorrect30d}/${s.delayedReviews30d})`
    : 'Belum ada data'
})

const trackCards = computed<TrackCardItem[]>(() =>
  quizManifest.tracks.map((track) => ({
    id: track.id,
    label: track.label,
    description: track.description,
    count: track.count,
    learnedCount: trackLearnedCount(track.id),
    dueCount: trackDueCount(track.id),
  })),
)

const typeOptions: Array<{ value: string; label: string }> = [
  { value: 'all', label: 'Semua tipe' },
  { value: 'recall', label: 'Recall' },
  { value: 'mcq', label: 'MCQ' },
  { value: 'debug', label: 'Debug' },
  { value: 'compare', label: 'Compare' },
]

async function refreshLeechDetails(): Promise<void> {
  const seq = ++leechRequestSeq
  const cards = leechCards.value
  if (cards.length === 0) {
    leechDetails.value = []
    return
  }
  try {
    const tracks = Array.from(new Set(cards.map((c) => c.track)))
    const groups = await Promise.all(tracks.map((track) => loadTrackQuestions(track)))
    if (seq !== leechRequestSeq) return
    const byId = new Map(groups.flat().map((q) => [q.id, q]))
    const resolved: Array<{ card: QuizCardProgress; question: QuizQuestion }> = []
    for (const card of cards) {
      const question = byId.get(card.cardId)
      if (question) resolved.push({ card, question })
    }
    leechDetails.value = resolved
  } catch {
    // Keep existing leech details if background load fails.
  }
}

function clearFilters(): void {
  filterDifficulty.value = 'all'
  filterType.value = 'all'
  filterTag.value = 'all'
}

function enableFocusMode(): void {
  updateSettings({ snoozeNewCards: true })
  toast.success(
    'Mode Fokus aktif: kartu baru ditunda sementara agar backlog jatuh tempo cepat selesai.',
  )
}

async function startSession(
  mode: QuizSessionMode,
  options?: { track?: QuizTrack; docId?: string; retryQuestions?: QuizQuestion[] },
): Promise<void> {
  ensureLoaded()
  refreshClock()
  sessionError.value = null

  if (options?.retryQuestions) {
    sessionQueue.value = options.retryQuestions
    sessionIndex.value = 0
    sessionAnswers.value = []
    sessionLabel.value = 'Ulangi Yang Meleset'
    phase.value = 'session'
    return
  }

  phase.value = 'loading'
  try {
    let pool: QuizQuestion[] = []
    let label = 'Review Hari Ini'

    if (mode === 'doc' && options?.docId) {
      pool = await loadQuestionsForDoc(options.docId)
      label = documentById.get(options.docId)?.title ?? options.docId
    } else if (mode === 'track' && options?.track) {
      pool = await loadTrackQuestions(options.track)
      label = `Trek ${getTrackLabel(options.track)}`
    } else if (mode === 'interleaved') {
      pool = await loadAllQuizQuestions()
      label = 'Campuran Lintas Trek'
    } else {
      pool = await loadAllQuizQuestions()
      label = store.value.settings.snoozeNewCards ? 'Mode Fokus (Jatuh Tempo)' : 'Review Hari Ini'
    }

    const filters = mode === 'doc' ? undefined : activeFilters.value
    const queue = buildSessionQueue({
      mode,
      questions: pool,
      store: store.value,
      nowMs: Date.now(),
      completedDocIds: completed.value,
      track: options?.track,
      docId: options?.docId,
      filters,
      limit:
        mode === 'doc'
          ? Math.max(pool.length, store.value.settings.sessionSize)
          : store.value.settings.sessionSize,
    })

    if (!queue.length) {
      phase.value = 'hub'
      if (filters) {
        sessionError.value =
          'Tidak ada soal yang cocok dengan kombinasi filter saat ini. Coba longgarkan filter atau reset filter.'
      } else if (mode === 'due' && store.value.settings.snoozeNewCards) {
        sessionError.value =
          'Backlog jatuh tempo kosong! Nonaktifkan Mode Fokus di pengaturan bila ingin mulai menambah kartu baru.'
      } else {
        sessionError.value =
          mode === 'due'
            ? 'Tidak ada soal jatuh tempo dan kuota kartu baru hari ini sudah habis. Gunakan mode Campuran atau pilih trek tertentu untuk latihan tambahan.'
            : 'Belum ada soal kuis untuk pilihan materi tersebut.'
      }
      return
    }

    sessionQueue.value = queue
    sessionIndex.value = 0
    sessionAnswers.value = []
    sessionLabel.value = label
    phase.value = 'session'
  } catch {
    phase.value = 'hub'
    sessionError.value = 'Gagal memuat bank soal. Muat ulang halaman lalu coba lagi.'
  }
}

function handleAnswer(payload: QuizSessionAnswer): void {
  recordReview(payload.question, payload.confidence, payload.rating, payload.isCorrect, {
    hintUsed: payload.hintUsed,
  })
  sessionAnswers.value = [...sessionAnswers.value, payload]
  if (sessionIndex.value + 1 < sessionQueue.value.length) {
    sessionIndex.value += 1
  } else {
    phase.value = 'summary'
  }
}

function handleRetryMissed(): void {
  const missed = sessionAnswers.value.filter((item) => !item.isCorrect).map((item) => item.question)
  if (!missed.length) return
  void startSession('due', { retryQuestions: missed })
}

function backToHub(): void {
  phase.value = 'hub'
  refreshClock()
  void refreshLeechDetails()
  if (Object.keys(route.query).length > 0) {
    void router.replace({ path: '/kuis' })
  }
}

function handleExport(): void {
  const data = exportBackupJson()
  const blob = new Blob([data], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `ruang-belajar-quiz-backup-${new Date().toISOString().slice(0, 10)}.json`
  document.body.appendChild(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
  toast.success('Backup JSON berhasil diunduh.')
}

function handleSessionSize(size: QuizSettings['sessionSize']): void {
  updateSettings({ sessionSize: size })
}

function handleSnooze(checked: boolean): void {
  updateSettings({ snoozeNewCards: checked })
}

async function handleImportFile(event: Event): Promise<void> {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  input.value = ''
  if (!file) return
  try {
    const raw = await file.text()
    const result = importBackupJson(raw)
    if (result.ok) {
      toast.success(`Backup berhasil dipulihkan (${result.cardCount} kartu).`)
      void refreshLeechDetails()
    } else {
      toast.error(result.error)
    }
  } catch {
    toast.error('Gagal membaca file backup.')
  }
}

function handleReset(): void {
  resetQuizProgress()
  leechDetails.value = []
  toast.success('Seluruh progres kuis telah direset.')
}

function handleDailyCap(event: Event): void {
  const val = Number((event.target as HTMLInputElement).value)
  if (Number.isFinite(val)) updateSettings({ dailyNewCap: val })
}

function applyRouteStart(): void {
  const doc = typeof route.query.doc === 'string' ? route.query.doc : undefined
  const track = typeof route.query.track === 'string' ? route.query.track : undefined
  const mode = typeof route.query.mode === 'string' ? route.query.mode : undefined

  const matchedTrack = quizManifest.tracks.find((item) => item.id === track)
  if (doc) {
    void startSession('doc', { docId: doc })
  } else if (matchedTrack) {
    void startSession('track', { track: matchedTrack.id })
  } else if (mode === 'due' || mode === 'interleaved') {
    void startSession(mode)
  }
}

onMounted(() => {
  ensureLoaded()
  refreshClock()
  void refreshLeechDetails()
  applyRouteStart()
})

watch(leechCards, () => {
  void refreshLeechDetails()
})

watch(
  () => route.fullPath,
  () => {
    if (route.path === '/kuis' && phase.value === 'hub') {
      applyRouteStart()
    }
  },
)
</script>

<template>
  <div class="mx-auto w-full max-w-[980px] pb-10">
    <Breadcrumb>
      <BreadcrumbList>
        <BreadcrumbItem>
          <BreadcrumbLink as-child>
            <RouterLink to="/" class="inline-flex items-center gap-1.5">
              <House class="size-4" aria-hidden="true" />
              Beranda
            </RouterLink>
          </BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbPage>Kuis</BreadcrumbPage>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>

    <Card v-if="phase === 'loading'" class="mt-10" role="status" aria-live="polite">
      <CardContent class="py-10 text-center text-sm text-muted-foreground">
        Memuat bank soal...
      </CardContent>
    </Card>

    <QuizSession
      v-else-if="phase === 'session' && currentQuestion"
      :question="currentQuestion"
      :card-progress="currentProgress"
      :current-index="sessionIndex"
      :total-count="sessionQueue.length"
      :mode-label="sessionLabel"
      @answer="handleAnswer"
      @exit="backToHub"
    />

    <QuizSummary
      v-else-if="phase === 'summary'"
      :answers="sessionAnswers"
      :mode-label="sessionLabel"
      @retry-missed="handleRetryMissed"
      @back-to-hub="backToHub"
    />

    <div v-else class="mt-7 flex flex-col gap-10">
      <header class="flex flex-col gap-3">
        <Badge
          variant="accent"
          class="rounded-full border border-border px-3 py-1.5 text-xs font-extrabold tracking-[0.15em]"
        >
          LATIHAN · MAKE IT STICK
        </Badge>
        <h1 class="text-3xl font-extrabold leading-[1.1] tracking-tight sm:text-4xl lg:text-5xl">
          Kuis Recall &amp; Kalibrasi
        </h1>
        <p class="max-w-[680px] text-base leading-relaxed text-muted-foreground">
          Uji ingatan aktif sebelum melihat pembahasan, nilai keyakinanmu untuk menangkap
          <em>illusion of competence</em>, dan jadwalkan ulang kartu secara berkala.
        </p>
      </header>

      <div class="flex flex-col gap-3">
        <Alert v-if="sessionError" variant="destructive">
          <AlertTriangle aria-hidden="true" />
          <AlertTitle>Sesi tidak dapat dimulai</AlertTitle>
          <AlertDescription>{{ sessionError }}</AlertDescription>
        </Alert>

        <Alert v-if="showFocusSuggestion" variant="warning">
          <AlertTriangle aria-hidden="true" />
          <AlertTitle>Backlog jatuh tempo tinggi</AlertTitle>
          <AlertDescription class="flex flex-wrap items-center justify-between gap-3">
            <span>
              Backlog jatuh tempo sudah
              <strong class="font-semibold tabular-nums">{{ dueReviewCount }} kartu</strong> (di
              atas {{ FOCUS_BACKLOG_THRESHOLD }}). Pertimbangkan menunda kartu baru sementara agar
              antrean tetap terkendali.
            </span>
            <Button variant="outline" size="sm" @click="enableFocusMode">
              Aktifkan Mode Fokus
            </Button>
          </AlertDescription>
        </Alert>

        <QuizStatsGrid
          :due-review-count="dueReviewCount"
          :learned-count="learnedCount"
          :total-count="quizManifest.totalCount"
          :snooze-new-cards="Boolean(store.settings.snoozeNewCards)"
          :remaining-new-today="remainingNewToday"
          :daily-new-cap="store.settings.dailyNewCap"
          :overall-accuracy="overallAccuracy"
          :total-reviews="calibrationStats.totalReviews"
          :high-confidence-misses="calibrationStats.highConfidenceMisses"
        />
      </div>

      <QuizLeechCard :leech-details="leechDetails" />

      <section class="flex flex-col gap-5" aria-labelledby="quiz-modes-title">
        <div class="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div class="flex flex-col gap-1">
            <span class="text-xs font-extrabold tracking-[0.16em] text-accent-foreground"
              >PILIH SESI</span
            >
            <h2 id="quiz-modes-title" class="text-2xl font-extrabold tracking-tight sm:text-3xl">
              Mulai latihan
            </h2>
          </div>
          <p class="max-w-xs text-sm text-muted-foreground">
            Default {{ store.settings.sessionSize }} soal per sesi agar tetap fokus (± 5–10 menit).
          </p>
        </div>

        <Card class="p-3">
          <div
            class="flex flex-wrap items-center gap-2.5"
            role="group"
            aria-label="Filter soal sesi"
          >
            <span
              class="inline-flex items-center gap-1.5 px-1 text-xs font-bold text-muted-foreground"
            >
              <Filter class="size-3.5" aria-hidden="true" />
              Filter:
            </span>

            <Select v-model="filterDifficulty">
              <SelectTrigger class="w-full sm:w-[165px]" aria-label="Tingkat kesulitan">
                <SelectValue placeholder="Semua level" />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectItem value="all">Semua level</SelectItem>
                  <SelectItem value="1">Level 1 · Dasar</SelectItem>
                  <SelectItem value="2">Level 2 · Menengah</SelectItem>
                  <SelectItem value="3">Level 3 · Lanjutan</SelectItem>
                </SelectGroup>
              </SelectContent>
            </Select>

            <Select v-model="filterType">
              <SelectTrigger class="w-full sm:w-[155px]" aria-label="Tipe soal">
                <SelectValue placeholder="Semua tipe" />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectItem v-for="opt in typeOptions" :key="opt.value" :value="opt.value">
                    {{ opt.label }}
                  </SelectItem>
                </SelectGroup>
              </SelectContent>
            </Select>

            <Select v-model="filterTag">
              <SelectTrigger class="w-full sm:w-[205px]" aria-label="Tag topik">
                <SelectValue :placeholder="`Semua tag (${quizManifest.tags.length})`" />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectItem value="all">Semua tag ({{ quizManifest.tags.length }})</SelectItem>
                  <SelectItem v-for="tag in quizManifest.tags" :key="tag" :value="tag">
                    {{ tag }}
                  </SelectItem>
                </SelectGroup>
              </SelectContent>
            </Select>

            <Button v-if="hasActiveFilter" variant="ghost" size="sm" @click="clearFilters">
              Reset filter
            </Button>
          </div>
        </Card>

        <div class="grid grid-cols-1 gap-4 md:grid-cols-2">
          <button
            type="button"
            class="group block text-left focus-visible:outline-none"
            @click="startSession('due')"
          >
            <Card
              class="flex h-full flex-col border-primary/60 bg-accent/40 transition-all group-hover:-translate-y-0.5 group-hover:border-primary group-focus-visible:ring-3 group-focus-visible:ring-ring/50"
            >
              <CardHeader class="gap-3">
                <div
                  class="grid size-11 place-items-center rounded-xl bg-accent text-accent-foreground"
                >
                  <CalendarClock class="size-5.5" aria-hidden="true" />
                </div>
                <CardTitle class="text-lg tracking-tight">
                  {{
                    store.settings.snoozeNewCards ? 'Mode Fokus (Jatuh Tempo)' : 'Review Hari Ini'
                  }}
                </CardTitle>
                <CardDescription class="leading-relaxed">
                  <template v-if="store.settings.snoozeNewCards">
                    Kartu baru sedang ditunda. Fokus menyelesaikan {{ dueReviewCount }} kartu jatuh
                    tempo dan <em>overconfident miss</em>.
                  </template>
                  <template v-else>
                    Prioritaskan kartu jatuh tempo dan <em>overconfident miss</em>, lalu lanjutkan
                    dengan kartu baru hingga batas harian ({{ newReviewedToday }}/{{
                      store.settings.dailyNewCap
                    }}
                    terpakai).
                  </template>
                </CardDescription>
              </CardHeader>
              <CardFooter class="mt-auto">
                <span
                  class="inline-flex items-center gap-1.5 text-sm font-semibold text-accent-foreground"
                >
                  Mulai review
                  <ArrowRight
                    class="size-4 transition-transform group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </span>
              </CardFooter>
            </Card>
          </button>

          <button
            type="button"
            class="group block text-left focus-visible:outline-none"
            @click="startSession('interleaved')"
          >
            <Card
              class="flex h-full flex-col transition-all group-hover:-translate-y-0.5 group-hover:border-primary group-focus-visible:ring-3 group-focus-visible:ring-ring/50"
            >
              <CardHeader class="gap-3">
                <div
                  class="grid size-11 place-items-center rounded-xl bg-accent text-accent-foreground"
                >
                  <Shuffle class="size-5.5" aria-hidden="true" />
                </div>
                <CardTitle class="text-lg tracking-tight">Campuran Lintas Trek</CardTitle>
                <CardDescription class="leading-relaxed">
                  Acak soal lintas {{ quizManifest.tracks.length }} trek aktif dari materi yang
                  sudah kamu baca (<em>interleaving</em>) untuk melatih pemilihan konsep.
                </CardDescription>
              </CardHeader>
              <CardFooter class="mt-auto">
                <span
                  class="inline-flex items-center gap-1.5 text-sm font-semibold text-accent-foreground"
                >
                  Mulai campuran
                  <ArrowRight
                    class="size-4 transition-transform group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </span>
              </CardFooter>
            </Card>
          </button>
        </div>
      </section>

      <QuizTrackGrid
        :tracks="trackCards"
        :total-count="quizManifest.totalCount"
        @start-track="(track) => startSession('track', { track })"
      />

      <QuizSettingsCard
        :total-reviews="calibrationStats.totalReviews"
        :calibration-rows="calibrationRows"
        :delayed7-rate="delayed7Rate"
        :delayed30-rate="delayed30Rate"
        :session-size="store.settings.sessionSize"
        :daily-new-cap="store.settings.dailyNewCap"
        :snooze-new-cards="Boolean(store.settings.snoozeNewCards)"
        @update-session-size="handleSessionSize"
        @update-daily-cap="handleDailyCap"
        @update-snooze="handleSnooze"
        @export-json="handleExport"
        @import-file="handleImportFile"
        @reset-all="handleReset"
      />
    </div>
  </div>
</template>
