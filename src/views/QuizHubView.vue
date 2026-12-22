<script setup lang="ts">
import { computed, onMounted, shallowRef, watch } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import { toast } from 'vue-sonner'
import {
  AlertTriangle,
  ArrowRight,
  BarChart3,
  CalendarClock,
  Download,
  ExternalLink,
  Filter,
  House,
  Layers,
  Shuffle,
  Trash2,
  Upload,
} from 'lucide-vue-next'
import QuizSession from '@/components/QuizSession.vue'
import QuizSummary from '@/components/QuizSummary.vue'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog'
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
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty'
import { Field, FieldContent, FieldDescription, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Progress } from '@/components/ui/progress'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'
import { Switch } from '@/components/ui/switch'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { documentById, documentUrl } from '@/lib/content'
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
import { cn } from '@/lib/utils'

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
const fileInput = shallowRef<HTMLInputElement | null>(null)

const filterDifficulty = shallowRef<string>('all')
const filterType = shallowRef<string>('all')
const filterTag = shallowRef<string>('all')

const leechDetails = shallowRef<Array<{ card: QuizCardProgress; question: QuizQuestion }>>([])
let leechRequestSeq = 0

const hasActiveFilter = computed(() =>
  filterDifficulty.value !== 'all' || filterType.value !== 'all' || filterTag.value !== 'all',
)

const activeFilters = computed<QuizSessionFilters | undefined>(() => {
  if (!hasActiveFilter.value) return undefined
  const parsedDiff = filterDifficulty.value === 'all'
    ? 'all'
    : (Number(filterDifficulty.value) as QuizDifficulty)
  return {
    difficulty: parsedDiff,
    type: filterType.value as QuizQuestionType | 'all',
    tag: filterTag.value,
  }
})

const showFocusSuggestion = computed(() =>
  dueReviewCount.value > FOCUS_BACKLOG_THRESHOLD && !store.value.settings.snoozeNewCards,
)

const currentQuestion = computed(() => sessionQueue.value[sessionIndex.value] ?? null)
const currentProgress = computed(() => currentQuestion.value ? store.value.cards[currentQuestion.value.id] : undefined)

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
  return s.delayedReviews7d ? `${Math.round((s.delayedCorrect7d / s.delayedReviews7d) * 100)}% (${s.delayedCorrect7d}/${s.delayedReviews7d})` : 'Belum ada data'
})

const delayed30Rate = computed(() => {
  const s = calibrationStats.value
  return s.delayedReviews30d ? `${Math.round((s.delayedCorrect30d / s.delayedReviews30d) * 100)}% (${s.delayedCorrect30d}/${s.delayedReviews30d})` : 'Belum ada data'
})

const sessionSizeModel = computed({
  get: () => String(store.value.settings.sessionSize),
  set: (val: string) => {
    const parsed = Number(val)
    if (parsed === 5 || parsed === 8 || parsed === 12) {
      updateSettings({ sessionSize: parsed as QuizSettings['sessionSize'] })
    }
  },
})

const snoozeModel = computed({
  get: () => Boolean(store.value.settings.snoozeNewCards),
  set: (checked: boolean) => {
    updateSettings({ snoozeNewCards: checked })
  },
})

const sizeOptions: Array<QuizSettings['sessionSize']> = [5, 8, 12]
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
    const tracks = Array.from(new Set(cards.map(c => c.track)))
    const groups = await Promise.all(tracks.map(track => loadTrackQuestions(track)))
    if (seq !== leechRequestSeq) return
    const byId = new Map(groups.flat().map(q => [q.id, q]))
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

function sourceUrl(docId: string, anchor: string): string {
  const doc = documentById.get(docId)
  return doc ? `#${documentUrl(doc, anchor)}` : '#'
}

function clearFilters(): void {
  filterDifficulty.value = 'all'
  filterType.value = 'all'
  filterTag.value = 'all'
}

function enableFocusMode(): void {
  updateSettings({ snoozeNewCards: true })
  toast.success('Mode Fokus aktif: kartu baru ditunda sementara agar backlog jatuh tempo cepat selesai.')
}

async function startSession(mode: QuizSessionMode, options?: { track?: QuizTrack; docId?: string; retryQuestions?: QuizQuestion[] }): Promise<void> {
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
      limit: mode === 'doc' ? Math.max(pool.length, store.value.settings.sessionSize) : store.value.settings.sessionSize,
    })

    if (!queue.length) {
      phase.value = 'hub'
      if (filters) {
        sessionError.value = 'Tidak ada soal yang cocok dengan kombinasi filter saat ini. Coba longgarkan filter atau reset filter.'
      } else if (mode === 'due' && store.value.settings.snoozeNewCards) {
        sessionError.value = 'Backlog jatuh tempo kosong! Nonaktifkan Mode Fokus di pengaturan bila ingin mulai menambah kartu baru.'
      } else {
        sessionError.value = mode === 'due'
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
  recordReview(
    payload.question,
    payload.confidence,
    payload.rating,
    payload.isCorrect,
    { hintUsed: payload.hintUsed },
  )
  sessionAnswers.value = [...sessionAnswers.value, payload]
  if (sessionIndex.value + 1 < sessionQueue.value.length) {
    sessionIndex.value += 1
  } else {
    phase.value = 'summary'
  }
}

function handleRetryMissed(): void {
  const missed = sessionAnswers.value.filter(item => !item.isCorrect).map(item => item.question)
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

function triggerImport(): void {
  fileInput.value?.click()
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

function percent(correct: number, total: number): number {
  return total ? Math.round((correct / total) * 100) : 0
}

function applyRouteStart(): void {
  const doc = typeof route.query.doc === 'string' ? route.query.doc : undefined
  const track = typeof route.query.track === 'string' ? route.query.track : undefined
  const mode = typeof route.query.mode === 'string' ? route.query.mode : undefined

  if (doc) {
    void startSession('doc', { docId: doc })
  } else if (track && quizManifest.tracks.some(item => item.id === track)) {
    void startSession('track', { track: track as QuizTrack })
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

watch(() => route.fullPath, () => {
  if (route.path === '/kuis' && phase.value === 'hub') {
    applyRouteStart()
  }
})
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
        <Badge variant="accent" class="rounded-full border border-border px-3 py-1.5 text-xs font-extrabold tracking-[0.15em]">
          LATIHAN · MAKE IT STICK
        </Badge>
        <h1 class="text-3xl font-extrabold leading-[1.1] tracking-tight sm:text-4xl lg:text-5xl">
          Kuis Recall &amp; Kalibrasi
        </h1>
        <p class="max-w-[680px] text-base leading-relaxed text-muted-foreground">
          Uji ingatan aktif sebelum melihat pembahasan, nilai keyakinanmu untuk menangkap <em>illusion of competence</em>, dan jadwalkan ulang kartu secara berkala.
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
              Backlog jatuh tempo sudah <strong class="font-semibold tabular-nums">{{ dueReviewCount }} kartu</strong> (di atas {{ FOCUS_BACKLOG_THRESHOLD }}). Pertimbangkan menunda kartu baru sementara agar antrean tetap terkendali.
            </span>
            <Button variant="outline" size="sm" @click="enableFocusMode">
              Aktifkan Mode Fokus
            </Button>
          </AlertDescription>
        </Alert>

        <div class="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader class="gap-1">
              <CardDescription class="text-xs font-bold tracking-wider uppercase">Jatuh Tempo</CardDescription>
              <CardTitle class="text-3xl font-extrabold tracking-tight tabular-nums">{{ dueReviewCount }}</CardTitle>
              <p class="text-xs text-muted-foreground">Siap diuji ulang hari ini</p>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader class="gap-1">
              <CardDescription class="text-xs font-bold tracking-wider uppercase">Cakupan Kartu</CardDescription>
              <CardTitle class="text-3xl font-extrabold tracking-tight tabular-nums">
                {{ learnedCount }}/{{ quizManifest.totalCount }}
              </CardTitle>
              <p class="text-xs text-muted-foreground">
                {{ store.settings.snoozeNewCards ? 'Mode Fokus: kartu baru ditunda' : `Kuota baru tersisa: ${remainingNewToday}/${store.settings.dailyNewCap}` }}
              </p>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader class="gap-1">
              <CardDescription class="text-xs font-bold tracking-wider uppercase">Akurasi Recall</CardDescription>
              <CardTitle class="text-3xl font-extrabold tracking-tight tabular-nums">
                {{ overallAccuracy !== null ? `${overallAccuracy}%` : '—' }}
              </CardTitle>
              <p class="text-xs text-muted-foreground tabular-nums">{{ calibrationStats.totalReviews }} total review</p>
            </CardHeader>
          </Card>

          <Card :class="cn(calibrationStats.highConfidenceMisses > 0 && 'border-warning-border bg-warning-soft')">
            <CardHeader class="gap-1">
              <CardDescription class="text-xs font-bold tracking-wider uppercase">Overconfident Miss</CardDescription>
              <CardTitle :class="cn('text-3xl font-extrabold tracking-tight tabular-nums', calibrationStats.highConfidenceMisses > 0 && 'text-warning')">
                {{ calibrationStats.highConfidenceMisses }}
              </CardTitle>
              <p class="text-xs text-muted-foreground">Yakin tinggi tetapi meleset</p>
            </CardHeader>
          </Card>
        </div>
      </div>

      <section v-if="leechDetails.length > 0" aria-labelledby="quiz-leech-title">
        <Card class="border-danger-border">
          <CardHeader class="gap-1.5 sm:flex-row sm:items-end sm:justify-between">
            <div class="flex flex-col gap-1">
              <span class="text-xs font-extrabold tracking-[0.16em] text-destructive">DETEKSI LEECH · PERLU BACA ULANG</span>
              <CardTitle id="quiz-leech-title" class="text-xl tracking-tight">
                Kartu yang sering meleset ({{ leechDetails.length }})
              </CardTitle>
            </div>
            <CardDescription class="max-w-sm">
              Kartu dengan ≥ 4 lupa atau ≥ 2 <em>overconfident miss</em>. Baca ulang materi sumber sebelum menjadwalkan ulang.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ul class="flex flex-col gap-3">
              <li
                v-for="item in leechDetails"
                :key="item.card.cardId"
                class="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-border bg-muted/40 p-4"
              >
                <div class="flex min-w-0 flex-1 flex-col gap-2">
                  <div class="flex flex-wrap gap-1.5">
                    <Badge variant="accent">{{ getTrackLabel(item.question.track) }}</Badge>
                    <Badge variant="danger" class="tabular-nums">{{ item.card.lapses }} lupa</Badge>
                    <Badge v-if="item.card.overconfidentMisses > 0" variant="warning" class="tabular-nums">
                      {{ item.card.overconfidentMisses }} overconfident
                    </Badge>
                  </div>
                  <p class="text-sm font-semibold leading-snug text-foreground">{{ item.question.prompt }}</p>
                </div>
                <Button as-child variant="outline" size="sm">
                  <a :href="sourceUrl(item.question.docId, item.question.sectionAnchor)" target="_blank" rel="noopener noreferrer">
                    Baca ulang
                    <ExternalLink data-icon="inline-end" aria-hidden="true" />
                  </a>
                </Button>
              </li>
            </ul>
          </CardContent>
        </Card>
      </section>

      <section class="flex flex-col gap-5" aria-labelledby="quiz-modes-title">
        <div class="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div class="flex flex-col gap-1">
            <span class="text-xs font-extrabold tracking-[0.16em] text-accent-foreground">PILIH SESI</span>
            <h2 id="quiz-modes-title" class="text-2xl font-extrabold tracking-tight sm:text-3xl">Mulai latihan</h2>
          </div>
          <p class="max-w-xs text-sm text-muted-foreground">
            Default {{ store.settings.sessionSize }} soal per sesi agar tetap fokus (± 5–10 menit).
          </p>
        </div>

        <Card class="p-3">
          <div class="flex flex-wrap items-center gap-2.5" role="group" aria-label="Filter soal sesi">
            <span class="inline-flex items-center gap-1.5 px-1 text-xs font-bold text-muted-foreground">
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
          <button type="button" class="group block text-left focus-visible:outline-none" @click="startSession('due')">
            <Card class="flex h-full flex-col border-primary/60 bg-accent/40 transition-all group-hover:-translate-y-0.5 group-hover:border-primary group-focus-visible:ring-3 group-focus-visible:ring-ring/50">
              <CardHeader class="gap-3">
                <div class="grid size-11 place-items-center rounded-xl bg-accent text-accent-foreground">
                  <CalendarClock class="size-5.5" aria-hidden="true" />
                </div>
                <CardTitle class="text-lg tracking-tight">
                  {{ store.settings.snoozeNewCards ? 'Mode Fokus (Jatuh Tempo)' : 'Review Hari Ini' }}
                </CardTitle>
                <CardDescription class="leading-relaxed">
                  <template v-if="store.settings.snoozeNewCards">
                    Kartu baru sedang ditunda. Fokus menyelesaikan {{ dueReviewCount }} kartu jatuh tempo dan <em>overconfident miss</em>.
                  </template>
                  <template v-else>
                    Prioritaskan kartu jatuh tempo dan <em>overconfident miss</em>, lalu lanjutkan dengan kartu baru hingga batas harian ({{ newReviewedToday }}/{{ store.settings.dailyNewCap }} terpakai).
                  </template>
                </CardDescription>
              </CardHeader>
              <CardFooter class="mt-auto">
                <span class="inline-flex items-center gap-1.5 text-sm font-semibold text-accent-foreground">
                  Mulai review
                  <ArrowRight class="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                </span>
              </CardFooter>
            </Card>
          </button>

          <button type="button" class="group block text-left focus-visible:outline-none" @click="startSession('interleaved')">
            <Card class="flex h-full flex-col transition-all group-hover:-translate-y-0.5 group-hover:border-primary group-focus-visible:ring-3 group-focus-visible:ring-ring/50">
              <CardHeader class="gap-3">
                <div class="grid size-11 place-items-center rounded-xl bg-accent text-accent-foreground">
                  <Shuffle class="size-5.5" aria-hidden="true" />
                </div>
                <CardTitle class="text-lg tracking-tight">Campuran Lintas Trek</CardTitle>
                <CardDescription class="leading-relaxed">
                  Acak soal lintas {{ quizManifest.tracks.length }} trek aktif dari materi yang sudah kamu baca (<em>interleaving</em>) untuk melatih pemilihan konsep.
                </CardDescription>
              </CardHeader>
              <CardFooter class="mt-auto">
                <span class="inline-flex items-center gap-1.5 text-sm font-semibold text-accent-foreground">
                  Mulai campuran
                  <ArrowRight class="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                </span>
              </CardFooter>
            </Card>
          </button>
        </div>
      </section>

      <section class="flex flex-col gap-5" aria-labelledby="quiz-tracks-title">
        <div class="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div class="flex flex-col gap-1">
            <span class="text-xs font-extrabold tracking-[0.16em] text-accent-foreground">
              SEMUA TREK AKTIF ({{ quizManifest.tracks.length }})
            </span>
            <h2 id="quiz-tracks-title" class="text-2xl font-extrabold tracking-tight sm:text-3xl">Latihan per trek</h2>
          </div>
          <p class="max-w-xs text-sm text-muted-foreground">
            {{ quizManifest.totalCount }} soal terhubung langsung ke materi sumber &amp; bagian Cek Pemahaman.
          </p>
        </div>

        <div class="grid grid-cols-1 gap-4 md:grid-cols-2">
          <button
            v-for="track in quizManifest.tracks"
            :key="track.id"
            type="button"
            class="group block text-left focus-visible:outline-none"
            @click="startSession('track', { track: track.id })"
          >
            <Card class="flex h-full flex-col transition-all group-hover:-translate-y-0.5 group-hover:border-primary group-focus-visible:ring-3 group-focus-visible:ring-ring/50">
              <CardHeader class="gap-3">
                <div class="flex w-full items-center justify-between gap-2">
                  <div class="grid size-10 place-items-center rounded-xl bg-accent text-accent-foreground">
                    <Layers class="size-5" aria-hidden="true" />
                  </div>
                  <Badge v-if="trackDueCount(track.id) > 0" variant="warning" class="tabular-nums">
                    {{ trackDueCount(track.id) }} jatuh tempo
                  </Badge>
                </div>
                <CardTitle class="text-lg tracking-tight">{{ track.label }}</CardTitle>
                <CardDescription class="leading-relaxed">{{ track.description }}</CardDescription>
              </CardHeader>
              <CardContent class="mt-auto pt-0">
                <Progress :model-value="percent(trackLearnedCount(track.id), track.count)" />
              </CardContent>
              <CardFooter class="justify-between text-xs text-muted-foreground">
                <span class="tabular-nums">{{ trackLearnedCount(track.id) }}/{{ track.count }} dipelajari</span>
                <span class="inline-flex items-center gap-1 text-sm font-semibold text-accent-foreground">
                  Latih
                  <ArrowRight class="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                </span>
              </CardFooter>
            </Card>
          </button>
        </div>
      </section>

      <section class="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Card>
          <CardHeader class="gap-1">
            <span class="text-xs font-extrabold tracking-[0.16em] text-accent-foreground">KALIBRASI &amp; RETENSI</span>
            <CardTitle class="text-xl tracking-tight">Metrik hasil belajar</CardTitle>
          </CardHeader>
          <CardContent class="flex flex-col gap-5">
            <Empty v-if="calibrationStats.totalReviews === 0" class="border border-dashed px-4 py-8">
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <BarChart3 aria-hidden="true" />
                </EmptyMedia>
                <EmptyTitle class="text-sm">Belum ada riwayat review</EmptyTitle>
                <EmptyDescription class="text-xs">
                  Selesaikan satu sesi untuk melihat akurasi berdasarkan tingkat keyakinanmu.
                </EmptyDescription>
              </EmptyHeader>
            </Empty>

            <template v-else>
              <div class="flex flex-col gap-3.5">
                <div v-for="row in calibrationRows" :key="row.label" class="flex flex-col gap-1.5">
                  <div class="flex items-center justify-between gap-3 text-sm">
                    <span class="text-foreground">{{ row.label }}</span>
                    <strong class="font-semibold tabular-nums">
                      {{ row.total ? `${percent(row.correct, row.total)}% (${row.correct}/${row.total})` : '—' }}
                    </strong>
                  </div>
                  <Progress :model-value="percent(row.correct, row.total)" />
                </div>
              </div>

              <Separator />

              <dl class="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div class="flex flex-col gap-0.5">
                  <dt class="text-xs font-semibold text-muted-foreground">Delayed Recall (≥ 7 hari)</dt>
                  <dd class="text-sm font-bold tabular-nums">{{ delayed7Rate }}</dd>
                </div>
                <div class="flex flex-col gap-0.5">
                  <dt class="text-xs font-semibold text-muted-foreground">Delayed Recall (≥ 30 hari)</dt>
                  <dd class="text-sm font-bold tabular-nums">{{ delayed30Rate }}</dd>
                </div>
              </dl>
            </template>
          </CardContent>
        </Card>

        <Card>
          <CardHeader class="gap-1">
            <span class="text-xs font-extrabold tracking-[0.16em] text-accent-foreground">PENGATURAN &amp; CADANGAN</span>
            <CardTitle class="text-xl tracking-tight">Kelola sesi &amp; data lokal</CardTitle>
          </CardHeader>
          <CardContent>
            <FieldGroup class="gap-4">
              <Field orientation="horizontal" class="flex-wrap justify-between gap-3">
                <FieldLabel class="font-medium">Jumlah soal per sesi</FieldLabel>
                <ToggleGroup v-model="sessionSizeModel" type="single" variant="outline" size="sm">
                  <ToggleGroupItem
                    v-for="size in sizeOptions"
                    :key="size"
                    :value="String(size)"
                    class="min-w-10 tabular-nums data-[state=on]:bg-primary data-[state=on]:text-primary-foreground"
                  >
                    {{ size }}
                  </ToggleGroupItem>
                </ToggleGroup>
              </Field>

              <Field orientation="horizontal" class="flex-wrap justify-between gap-3">
                <FieldLabel for="quiz-daily-cap" class="font-medium">Batas kartu baru per hari</FieldLabel>
                <Input
                  id="quiz-daily-cap"
                  type="number"
                  min="1"
                  max="50"
                  :model-value="store.settings.dailyNewCap"
                  class="w-20 text-right tabular-nums"
                  @change="handleDailyCap"
                />
              </Field>

              <Field orientation="horizontal" class="justify-between gap-4">
                <FieldContent>
                  <FieldLabel for="quiz-focus-switch" class="font-medium">Mode Fokus (tunda kartu baru)</FieldLabel>
                  <FieldDescription>Hanya tampilkan kartu jatuh tempo pada sesi Review Hari Ini.</FieldDescription>
                </FieldContent>
                <Switch id="quiz-focus-switch" v-model="snoozeModel" />
              </Field>
            </FieldGroup>

            <Separator class="my-5" />

            <div class="flex flex-wrap gap-2.5">
              <Button variant="outline" size="sm" @click="handleExport">
                <Download data-icon="inline-start" aria-hidden="true" />
                Export JSON
              </Button>
              <Button variant="outline" size="sm" @click="triggerImport">
                <Upload data-icon="inline-start" aria-hidden="true" />
                Import JSON
              </Button>
              <input ref="fileInput" type="file" accept="application/json,.json" class="sr-only" @change="handleImportFile" />
            </div>

            <Separator class="my-5" />

            <AlertDialog>
              <AlertDialogTrigger as-child>
                <Button variant="ghost" size="sm" class="px-0 text-destructive hover:bg-transparent hover:text-destructive/80">
                  <Trash2 data-icon="inline-start" aria-hidden="true" />
                  Reset seluruh progres kuis
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Reset seluruh progres kuis?</AlertDialogTitle>
                  <AlertDialogDescription>
                    Tindakan ini akan menghapus seluruh histori review, metrik kalibrasi, dan jadwal ulang kartu dari browser ini. Tindakan tidak dapat dibatalkan.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Batal</AlertDialogCancel>
                  <AlertDialogAction @click="handleReset">Ya, reset progres</AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </CardContent>
        </Card>
      </section>
    </div>
  </div>
</template>
