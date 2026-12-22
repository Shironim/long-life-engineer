<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, shallowRef, watch } from 'vue'
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  ExternalLink,
  Lightbulb,
  XCircle,
} from 'lucide-vue-next'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { Field, FieldDescription, FieldLabel, FieldLegend, FieldSet } from '@/components/ui/field'
import { Kbd } from '@/components/ui/kbd'
import { Progress } from '@/components/ui/progress'
import { Separator } from '@/components/ui/separator'
import { Textarea } from '@/components/ui/textarea'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { documentById, documentUrl } from '@/lib/content'
import { getTrackLabel } from '@/lib/quiz-content'
import {
  capRatingForHint,
  isOverconfidentMiss,
  isRatingRecalled,
  previewIntervals,
  suggestRatingForMcq,
} from '@/lib/quiz-scheduler'
import type {
  QuizCardProgress,
  QuizConfidence,
  QuizQuestion,
  QuizRating,
  QuizSessionAnswer,
} from '@/lib/quiz-types'
import { cn } from '@/lib/utils'

const props = defineProps<{
  question: QuizQuestion
  cardProgress?: QuizCardProgress
  currentIndex: number
  totalCount: number
  modeLabel: string
}>()

const emit = defineEmits<{
  answer: [payload: QuizSessionAnswer]
  exit: []
}>()

const userText = shallowRef('')
const selectedOption = shallowRef<number | null>(null)
const confidence = shallowRef<QuizConfidence | null>(null)
const revealed = shallowRef(false)
const checkedPoints = shallowRef<number[]>([])
const emptyRecallWarning = shallowRef(false)
const mcqForceAgain = shallowRef(false)
const hintsRevealed = shallowRef(0)

watch(() => props.question.id, () => {
  userText.value = ''
  selectedOption.value = null
  confidence.value = null
  revealed.value = false
  checkedPoints.value = []
  emptyRecallWarning.value = false
  mcqForceAgain.value = false
  hintsRevealed.value = 0
})

const isSelfGraded = computed(() => props.question.type !== 'mcq')
const availableHints = computed(() => props.question.hints ?? [])
const visibleHints = computed(() => availableHints.value.slice(0, hintsRevealed.value))
const canRevealMoreHints = computed(() => !revealed.value && hintsRevealed.value < availableHints.value.length)
const hintUsed = computed(() => hintsRevealed.value > 0)

const progressPercent = computed(() =>
  Math.round(((props.currentIndex + (revealed.value ? 0.5 : 0)) / Math.max(1, props.totalCount)) * 100),
)

const difficultyLabel = computed(() => {
  if (props.question.difficulty === 1) return 'Dasar'
  if (props.question.difficulty === 2) return 'Menengah'
  return 'Lanjutan'
})

const typeLabel = computed(() => {
  if (props.question.type === 'mcq') return 'Skenario MCQ'
  if (props.question.type === 'debug') return 'Debug Kode'
  if (props.question.type === 'compare') return 'Bandingkan Trade-off'
  return 'Recall Terbuka'
})

const promptInputLabel = computed(() => {
  if (props.question.type === 'debug') return 'Identifikasi penyebab bug dan tulis perbaikannya sebelum membuka pembahasan:'
  if (props.question.type === 'compare') return 'Tulis perbandingan dan kapan memilih masing-masing pendekatan:'
  return 'Tulis jawaban singkat dengan kata sendiri sebelum membuka pembahasan (Active Recall):'
})

const sourceDoc = computed(() => documentById.get(props.question.docId))
const sourceHref = computed(() => {
  if (!sourceDoc.value) return '#'
  return `#${documentUrl(sourceDoc.value, props.question.sectionAnchor)}`
})

const canReveal = computed(() => {
  if (!confidence.value) return false
  if (props.question.type === 'mcq') return selectedOption.value !== null
  return true
})

const mcqIsCorrect = computed(() => {
  if (props.question.type !== 'mcq' || selectedOption.value === null) return false
  return selectedOption.value === props.question.correctIndex
})

const suggestedMcqRating = computed<QuizRating>(() => {
  if (mcqForceAgain.value) return 'again'
  return suggestRatingForMcq(mcqIsCorrect.value, confidence.value ?? 'medium', hintUsed.value)
})

const intervalPreview = computed(() => previewIntervals(
  props.cardProgress,
  props.question.id,
  props.question.track,
  confidence.value ?? 'medium',
  Date.now(),
))

const confidenceChoices: Array<{ value: QuizConfidence; label: string; hint: string }> = [
  { value: 'low', label: 'Rendah', hint: 'Masih menebak / ragu' },
  { value: 'medium', label: 'Sedang', hint: 'Cukup yakin intinya benar' },
  { value: 'high', label: 'Tinggi', hint: 'Yakin bisa menjelaskan tepat' },
]

const ratingChoices: Array<{ value: QuizRating; label: string; key: string; hoverClass: string }> = [
  { value: 'again', label: 'Lupa', key: '1', hoverClass: 'hover:border-danger-border hover:bg-danger-soft hover:text-destructive' },
  { value: 'hard', label: 'Ragu', key: '2', hoverClass: 'hover:border-warning-border hover:bg-warning-soft hover:text-warning' },
  { value: 'good', label: 'Ingat', key: '3', hoverClass: 'hover:border-success-border hover:bg-success-soft hover:text-success' },
  { value: 'easy', label: 'Lancar', key: '4', hoverClass: 'hover:border-primary hover:bg-accent hover:text-accent-foreground' },
]

const showMcqOverconfident = computed(() =>
  revealed.value && props.question.type === 'mcq' && isOverconfidentMiss(confidence.value ?? 'low', suggestedMcqRating.value),
)

const confidenceModel = computed({
  get: () => confidence.value ?? '',
  set: (val: string) => {
    if (val === 'low' || val === 'medium' || val === 'high') {
      confidence.value = val
    }
  },
})

function isRatingDisabledByHint(rating: QuizRating): boolean {
  return hintUsed.value && (rating === 'good' || rating === 'easy')
}

function revealNextHint(): void {
  if (!canRevealMoreHints.value) return
  hintsRevealed.value += 1
}

function toggleKeyPoint(index: number): void {
  const next = new Set(checkedPoints.value)
  if (next.has(index)) next.delete(index)
  else next.add(index)
  checkedPoints.value = Array.from(next).sort((a, b) => a - b)
}

function handleReveal(): void {
  if (!canReveal.value) return
  emptyRecallWarning.value = isSelfGraded.value && !userText.value.trim()
  revealed.value = true
}

function submitSelfRating(rating: QuizRating): void {
  if (!confidence.value || isRatingDisabledByHint(rating)) return
  const effectiveRating = capRatingForHint(rating, hintUsed.value)
  emit('answer', {
    question: props.question,
    userText: userText.value.trim() || undefined,
    confidence: confidence.value,
    rating: effectiveRating,
    isCorrect: isRatingRecalled(effectiveRating),
    overconfidentMiss: isOverconfidentMiss(confidence.value, effectiveRating),
    checkedKeyPoints: [...checkedPoints.value],
    hintUsed: hintUsed.value || undefined,
    hintsRevealed: hintsRevealed.value || undefined,
    nextIntervalDays: intervalPreview.value[effectiveRating],
    reviewedAt: Date.now(),
  })
}

function submitMcqNext(): void {
  if (!confidence.value || selectedOption.value === null) return
  const rating = suggestedMcqRating.value
  const effectiveCorrect = mcqForceAgain.value ? false : (hintUsed.value ? false : mcqIsCorrect.value)
  emit('answer', {
    question: props.question,
    selectedIndex: selectedOption.value,
    confidence: confidence.value,
    rating,
    isCorrect: effectiveCorrect,
    overconfidentMiss: isOverconfidentMiss(confidence.value, rating),
    checkedKeyPoints: [],
    hintUsed: hintUsed.value || undefined,
    hintsRevealed: hintsRevealed.value || undefined,
    nextIntervalDays: intervalPreview.value[rating],
    reviewedAt: Date.now(),
  })
}

function formatOptionLetter(index: number): string {
  return String.fromCharCode(65 + index)
}

function isEditableElement(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false
  const tag = target.tagName
  return tag === 'TEXTAREA' || tag === 'INPUT' || tag === 'SELECT' || target.isContentEditable
}

function handleKeydown(event: KeyboardEvent): void {
  if (event.ctrlKey || event.metaKey || event.altKey) return
  if (isEditableElement(event.target)) return

  if (!revealed.value) {
    if (props.question.type === 'mcq' && props.question.options && /^[1-5]$/.test(event.key)) {
      const idx = Number(event.key) - 1
      if (idx >= 0 && idx < props.question.options.length) {
        selectedOption.value = idx
      }
      return
    }
    if (event.key === 'Enter' && canReveal.value && !(event.target instanceof HTMLButtonElement)) {
      event.preventDefault()
      handleReveal()
    }
    return
  }

  if (isSelfGraded.value && /^[1-4]$/.test(event.key)) {
    const ratingMap: QuizRating[] = ['again', 'hard', 'good', 'easy']
    const rating = ratingMap[Number(event.key) - 1]
    if (rating && !isRatingDisabledByHint(rating)) {
      event.preventDefault()
      submitSelfRating(rating)
    }
    return
  }

  if (props.question.type === 'mcq' && event.key === 'Enter' && !(event.target instanceof HTMLButtonElement)) {
    event.preventDefault()
    submitMcqNext()
  }
}

onMounted(() => {
  window.addEventListener('keydown', handleKeydown)
})

onBeforeUnmount(() => {
  window.removeEventListener('keydown', handleKeydown)
})
</script>

<template>
  <section class="mx-auto mt-6 flex max-w-[780px] flex-col gap-4" aria-label="Sesi kuis aktif">
    <div class="flex flex-wrap items-center justify-between gap-3">
      <Button variant="outline" size="sm" @click="emit('exit')">
        <ArrowLeft data-icon="inline-start" aria-hidden="true" />
        Keluar sesi
      </Button>

      <div class="flex items-center gap-2.5 text-sm font-semibold text-muted-foreground">
        <Badge variant="accent">{{ modeLabel }}</Badge>
        <span class="tabular-nums">{{ currentIndex + 1 }} / {{ totalCount }}</span>
      </div>
    </div>

    <Progress :model-value="progressPercent" aria-label="Progres sesi" />

    <Card class="gap-0">
      <CardHeader class="gap-4">
        <div class="flex flex-wrap gap-2">
          <Badge variant="accent">{{ getTrackLabel(question.track) }}</Badge>
          <Badge variant="outline">{{ typeLabel }}</Badge>
          <Badge variant="outline">Level {{ question.difficulty }} · {{ difficultyLabel }}</Badge>
          <Badge v-if="question.sourceOrigin === 'cek-pemahaman'" variant="secondary">Cek Pemahaman</Badge>
          <Badge v-if="hintUsed" variant="warning">Petunjuk dibuka</Badge>
        </div>

        <Alert v-if="question.scenario" class="border-l-4 border-l-primary bg-muted">
          <AlertDescription class="text-foreground">
            <strong class="font-semibold">Skenario:</strong> {{ question.scenario }}
          </AlertDescription>
        </Alert>

        <div
          v-if="question.type === 'compare' && question.compareSides"
          class="grid grid-cols-1 items-center gap-2 sm:grid-cols-[1fr_auto_1fr] sm:gap-3"
        >
          <div class="rounded-lg border border-border bg-muted px-3.5 py-2.5 text-center text-sm font-bold text-foreground">
            {{ question.compareSides[0] }}
          </div>
          <span class="text-center text-xs font-extrabold tracking-widest text-accent-foreground uppercase" aria-hidden="true">
            vs
          </span>
          <div class="rounded-lg border border-border bg-muted px-3.5 py-2.5 text-center text-sm font-bold text-foreground">
            {{ question.compareSides[1] }}
          </div>
        </div>

        <CardTitle class="text-xl leading-snug tracking-tight sm:text-2xl">
          {{ question.prompt }}
        </CardTitle>
      </CardHeader>

      <CardContent class="flex flex-col gap-5">
        <div
          v-if="question.type === 'debug' && question.codeSnippet"
          class="overflow-hidden rounded-xl border border-code-border bg-code-bg"
        >
          <div v-if="question.codeLanguage" class="border-b border-code-border px-3.5 py-1.5 text-[11px] font-bold tracking-wider text-code-muted uppercase">
            {{ question.codeLanguage }}
          </div>
          <pre class="overflow-x-auto px-4 py-3.5 font-mono text-[13.5px] leading-relaxed text-code-fg"><code>{{ question.codeSnippet }}</code></pre>
        </div>

        <div v-if="availableHints.length > 0" class="flex flex-col items-start gap-2">
          <Alert v-for="(hint, idx) in visibleHints" :key="hint" variant="warning">
            <Lightbulb aria-hidden="true" />
            <AlertDescription>
              <strong class="font-semibold">Petunjuk {{ idx + 1 }}:</strong> {{ hint }}
            </AlertDescription>
          </Alert>

          <Button
            v-if="canRevealMoreHints"
            variant="outline"
            size="sm"
            class="border-dashed border-warning-border text-warning hover:bg-warning-soft hover:text-warning"
            @click="revealNextHint"
          >
            <Lightbulb data-icon="inline-start" aria-hidden="true" />
            {{ hintsRevealed === 0 ? `Buka petunjuk (${availableHints.length} tersedia)` : `Buka petunjuk berikutnya (${hintsRevealed}/${availableHints.length})` }}
          </Button>

          <p v-if="hintUsed" class="text-xs leading-relaxed text-muted-foreground">
            Petunjuk telah dibuka: rating tertinggi pada kartu ini dibatasi ke <strong class="font-semibold text-foreground">Ragu</strong> agar estimasi retensi tetap jujur.
          </p>
        </div>

        <Field v-if="isSelfGraded">
          <FieldLabel for="quiz-recall-input">{{ promptInputLabel }}</FieldLabel>
          <Textarea
            id="quiz-recall-input"
            v-model="userText"
            rows="4"
            :readonly="revealed"
            placeholder="Contoh: Inti masalahnya adalah..., solusinya..."
            class="min-h-28 leading-relaxed"
          />
          <FieldDescription v-if="emptyRecallWarning && revealed">
            Jawaban kosong tetap dapat dievaluasi — untuk retensi optimal, coba rumuskan jawaban dari ingatan sebelum membuka pembahasan.
          </FieldDescription>
        </Field>

        <div v-else class="flex flex-col gap-2.5" role="radiogroup" :aria-label="question.prompt">
          <button
            v-for="(option, index) in question.options"
            :key="option"
            type="button"
            role="radio"
            :disabled="revealed"
            :aria-checked="selectedOption === index"
            :class="cn(
              'flex min-h-13 w-full items-start gap-3 rounded-xl border px-4 py-3 text-left text-sm leading-relaxed transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-default',
              selectedOption === index && !revealed && 'border-primary bg-accent',
              selectedOption !== index && !revealed && 'border-border bg-muted/50 hover:border-primary/60',
              revealed && index === question.correctIndex && 'border-success-border bg-success-soft',
              revealed && selectedOption === index && index !== question.correctIndex && 'border-danger-border bg-danger-soft',
              revealed && selectedOption !== index && index !== question.correctIndex && 'border-border bg-muted/30',
            )"
            @click="selectedOption = index"
          >
            <span class="grid size-6.5 shrink-0 place-items-center rounded-md border border-border bg-card text-xs font-extrabold text-foreground">
              {{ formatOptionLetter(index) }}
            </span>
            <span class="flex-1 text-foreground">{{ option }}</span>
            <CheckCircle2 v-if="revealed && index === question.correctIndex" class="mt-0.5 size-4.5 shrink-0 text-success" aria-label="Jawaban benar" />
            <XCircle v-else-if="revealed && selectedOption === index && index !== question.correctIndex" class="mt-0.5 size-4.5 shrink-0 text-destructive" aria-label="Pilihan keliru" />
          </button>
        </div>

        <FieldSet :disabled="revealed">
          <FieldLegend variant="label">Seberapa yakin dengan jawabanmu? (Wajib sebelum cek hasil)</FieldLegend>
          <ToggleGroup
            v-model="confidenceModel"
            type="single"
            variant="outline"
            :spacing="2"
            :disabled="revealed"
            class="grid w-full grid-cols-1 gap-2.5 sm:grid-cols-3"
          >
            <ToggleGroupItem
              v-for="choice in confidenceChoices"
              :key="choice.value"
              :value="choice.value"
              class="flex h-auto min-h-14 flex-col items-start justify-start gap-0.5 rounded-xl border px-3.5 py-2.5 text-left data-[state=on]:border-primary data-[state=on]:bg-accent data-[state=on]:text-accent-foreground"
            >
              <strong class="text-sm font-semibold">{{ choice.label }}</strong>
              <span class="text-xs font-normal text-muted-foreground">{{ choice.hint }}</span>
            </ToggleGroupItem>
          </ToggleGroup>
        </FieldSet>

        <div v-if="!revealed" class="flex flex-col gap-2.5 pt-1">
          <div class="flex flex-wrap items-center gap-3">
            <Button size="lg" :disabled="!canReveal" @click="handleReveal">
              {{ question.type === 'mcq' ? 'Periksa Jawaban' : 'Buka Pembahasan' }}
              <ArrowRight data-icon="inline-end" aria-hidden="true" />
            </Button>
            <span v-if="!confidence" class="text-xs text-muted-foreground">
              Pilih tingkat keyakinan terlebih dahulu.
            </span>
            <span v-else-if="question.type === 'mcq' && selectedOption === null" class="text-xs text-muted-foreground">
              Pilih salah satu opsi jawaban.
            </span>
          </div>
          <p class="hidden text-xs text-muted-foreground sm:block">
            Pintasan:
            <template v-if="question.type === 'mcq'">
              <Kbd>1</Kbd>–<Kbd>4</Kbd> pilih opsi ·
            </template>
            <Kbd>Enter</Kbd> cek hasil (di luar kolom teks).
          </p>
        </div>

        <div v-else class="flex flex-col gap-5 pt-2" aria-live="polite">
          <Separator />

          <Alert v-if="question.type === 'mcq'" :variant="mcqIsCorrect ? 'success' : 'destructive'">
            <CheckCircle2 v-if="mcqIsCorrect" aria-hidden="true" />
            <XCircle v-else aria-hidden="true" />
            <AlertTitle>{{ mcqIsCorrect ? 'Jawaban tepat.' : 'Jawaban belum tepat.' }}</AlertTitle>
            <AlertDescription v-if="!mcqIsCorrect && question.correctIndex !== undefined">
              Opsi benar: <strong>{{ formatOptionLetter(question.correctIndex) }}</strong>.
            </AlertDescription>
            <AlertDescription v-else-if="mcqIsCorrect && hintUsed">
              Karena petunjuk dibuka, jadwal dibatasi ke <strong>Ragu</strong>.
            </AlertDescription>
          </Alert>

          <Alert v-if="showMcqOverconfident" variant="warning">
            <AlertTriangle aria-hidden="true" />
            <AlertTitle>Kalibrasi meleset</AlertTitle>
            <AlertDescription>
              Keyakinan tinggi tetapi jawaban keliru. Interval di-reset ke <strong>1 hari</strong> agar cepat diuji ulang.
            </AlertDescription>
          </Alert>

          <div class="flex flex-col gap-2.5">
            <h3 class="text-xs font-extrabold tracking-widest text-muted-foreground uppercase">
              {{ isSelfGraded ? 'Poin kunci (centang yang berhasil kamu ingat):' : 'Poin kunci yang diuji:' }}
            </h3>
            <ul v-if="isSelfGraded" class="flex flex-col gap-2">
              <li v-for="(point, idx) in question.keyPoints" :key="point">
                <button
                  type="button"
                  :aria-pressed="checkedPoints.includes(idx)"
                  :class="cn(
                    'flex min-h-11 w-full items-start gap-3 rounded-lg border px-3 py-2.5 text-left text-sm leading-relaxed transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50',
                    checkedPoints.includes(idx)
                      ? 'border-success-border bg-success-soft text-foreground'
                      : 'border-border bg-muted/40 text-foreground hover:border-primary/50',
                  )"
                  @click="toggleKeyPoint(idx)"
                >
                  <span
                    :class="cn(
                      'mt-0.5 grid size-5 shrink-0 place-items-center rounded border',
                      checkedPoints.includes(idx)
                        ? 'border-success bg-success-soft text-success'
                        : 'border-input bg-card',
                    )"
                    aria-hidden="true"
                  >
                    <Check v-if="checkedPoints.includes(idx)" class="size-3.5" />
                  </span>
                  <span>{{ point }}</span>
                </button>
              </li>
            </ul>
            <ul v-else class="flex list-disc flex-col gap-1.5 pl-5 text-sm leading-relaxed text-foreground">
              <li v-for="point in question.keyPoints" :key="point">{{ point }}</li>
            </ul>
          </div>

          <div class="flex flex-col gap-2">
            <h3 class="text-xs font-extrabold tracking-widest text-muted-foreground uppercase">Pembahasan</h3>
            <p class="text-[15px] leading-relaxed text-foreground">{{ question.explanation }}</p>
            <a
              v-if="sourceDoc"
              :href="sourceHref"
              target="_blank"
              rel="noopener noreferrer"
              class="inline-flex w-fit items-center gap-1.5 pt-1 text-sm font-semibold text-accent-foreground hover:underline hover:underline-offset-4"
            >
              Buka materi sumber: {{ sourceDoc.title }}
              <ExternalLink class="size-3.5" aria-hidden="true" />
            </a>
          </div>

          <Separator />

          <div v-if="isSelfGraded" class="flex flex-col gap-3">
            <p class="text-sm font-semibold text-muted-foreground">Nilai hasil recall kamu untuk menjadwalkan ulang:</p>
            <p v-if="confidence === 'high'" class="text-xs leading-relaxed text-muted-foreground">
              Jika memilih <strong class="font-semibold text-foreground">Lupa</strong> saat keyakinan tinggi, kartu dicatat sebagai <em>overconfident miss</em> dan diuji ulang lebih cepat.
            </p>
            <div class="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              <Button
                v-for="item in ratingChoices"
                :key="item.value"
                variant="outline"
                :disabled="isRatingDisabledByHint(item.value)"
                :class="cn('flex h-auto min-h-14 flex-col gap-0.5 py-2.5', item.hoverClass)"
                @click="submitSelfRating(item.value)"
              >
                <span class="inline-flex items-center gap-1.5 text-sm font-bold">
                  {{ item.label }}
                  <Kbd class="hidden sm:inline-flex">{{ item.key }}</Kbd>
                </span>
                <span class="text-xs font-normal text-muted-foreground tabular-nums">{{ intervalPreview[item.value] }} hari</span>
              </Button>
            </div>
            <p class="hidden text-xs text-muted-foreground sm:block">
              Pintasan: tekan <Kbd>1</Kbd>–<Kbd>{{ hintUsed ? '2' : '4' }}</Kbd> untuk memberi rating.
            </p>
          </div>

          <div v-else class="flex flex-col gap-4">
            <div class="flex flex-wrap items-center justify-between gap-3 text-sm">
              <span class="text-muted-foreground">
                Jadwal review berikutnya:
                <strong class="font-bold text-foreground tabular-nums">{{ intervalPreview[suggestedMcqRating] }} hari</strong>
              </span>

              <Field v-if="mcqIsCorrect" orientation="horizontal" class="w-auto gap-2">
                <Checkbox id="mcq-force-again" v-model="mcqForceAgain" />
                <FieldLabel for="mcq-force-again" class="text-xs font-normal text-muted-foreground">
                  Hanya menebak — tandai perlu diulang (1 hari)
                </FieldLabel>
              </Field>
            </div>

            <div class="flex flex-col gap-2">
              <Button size="lg" class="w-fit" @click="submitMcqNext">
                {{ currentIndex + 1 === totalCount ? 'Lihat Ringkasan Sesi' : 'Soal Berikutnya' }}
                <ArrowRight data-icon="inline-end" aria-hidden="true" />
              </Button>
              <p class="hidden text-xs text-muted-foreground sm:block">
                Pintasan: tekan <Kbd>Enter</Kbd> untuk lanjut.
              </p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  </section>
</template>
