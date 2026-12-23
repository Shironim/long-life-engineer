<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import { AlertTriangle, CheckCircle2, ExternalLink, RotateCcw } from 'lucide-vue-next'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { sourceUrl } from '@/lib/content'
import { getTrackLabel } from '@/lib/quiz-content'
import type { QuizSessionAnswer, QuizTrack } from '@/lib/quiz-types'
import { cn } from '@/lib/utils'

const props = defineProps<{
  answers: QuizSessionAnswer[]
  modeLabel: string
}>()

const emit = defineEmits<{
  retryMissed: []
  backToHub: []
}>()

const total = computed(() => props.answers.length)
const correctCount = computed(() => props.answers.filter((a) => a.isCorrect).length)
const accuracyPercent = computed(() =>
  total.value ? Math.round((correctCount.value / total.value) * 100) : 0,
)
const overconfidentMisses = computed(() => props.answers.filter((a) => a.overconfidentMiss))
const missedAnswers = computed(() => props.answers.filter((a) => !a.isCorrect))

const trackBreakdown = computed(() => {
  const map = new Map<QuizTrack, { track: QuizTrack; total: number; correct: number }>()
  for (const ans of props.answers) {
    const entry = map.get(ans.question.track) ?? { track: ans.question.track, total: 0, correct: 0 }
    entry.total += 1
    if (ans.isCorrect) entry.correct += 1
    map.set(ans.question.track, entry)
  }
  return Array.from(map.values())
})

function confidenceLabel(val: QuizSessionAnswer['confidence']): string {
  if (val === 'high') return 'Tinggi'
  if (val === 'medium') return 'Sedang'
  return 'Rendah'
}
</script>

<template>
  <section
    class="mx-auto mt-6 flex max-w-[820px] flex-col gap-5"
    aria-label="Ringkasan hasil sesi kuis"
  >
    <div class="flex flex-col gap-2">
      <span class="text-xs font-extrabold tracking-[0.16em] text-accent-foreground">
        SESI SELESAI · {{ modeLabel.toUpperCase() }}
      </span>
      <h2 class="text-3xl font-extrabold tracking-tight sm:text-4xl">
        Ringkasan Recall &amp; Kalibrasi
      </h2>
      <p class="text-sm text-muted-foreground sm:text-base">
        Progres dan jadwal ulang setiap kartu sudah disimpan di browser ini.
      </p>
    </div>

    <div class="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
      <Card>
        <CardHeader class="gap-1">
          <CardDescription class="text-xs font-bold tracking-wider uppercase"
            >Akurasi Sesi</CardDescription
          >
          <CardTitle class="text-3xl font-extrabold tracking-tight tabular-nums"
            >{{ accuracyPercent }}%</CardTitle
          >
          <p class="text-xs text-muted-foreground tabular-nums">
            {{ correctCount }} dari {{ total }} diingat / tepat
          </p>
        </CardHeader>
      </Card>

      <Card :class="cn(overconfidentMisses.length > 0 && 'border-warning-border bg-warning-soft')">
        <CardHeader class="gap-1">
          <CardDescription class="text-xs font-bold tracking-wider uppercase"
            >Overconfident Miss</CardDescription
          >
          <CardTitle
            :class="
              cn(
                'text-3xl font-extrabold tracking-tight tabular-nums',
                overconfidentMisses.length > 0 && 'text-warning',
              )
            "
          >
            {{ overconfidentMisses.length }}
          </CardTitle>
          <p class="text-xs text-muted-foreground">Yakin tinggi tetapi meleset</p>
        </CardHeader>
      </Card>

      <Card>
        <CardHeader class="gap-1">
          <CardDescription class="text-xs font-bold tracking-wider uppercase"
            >Perlu Diulang Cepat</CardDescription
          >
          <CardTitle class="text-3xl font-extrabold tracking-tight tabular-nums">{{
            missedAnswers.length
          }}</CardTitle>
          <p class="text-xs text-muted-foreground">Dijadwalkan ulang besok (1 hari)</p>
        </CardHeader>
      </Card>
    </div>

    <Alert v-if="overconfidentMisses.length > 0" variant="warning">
      <AlertTriangle aria-hidden="true" />
      <AlertTitle>Titik buta terdeteksi</AlertTitle>
      <AlertDescription>
        Ditemukan {{ overconfidentMisses.length }} titik buta (<em>illusion of competence</em>).
        Tinjau ulang bagian materi terkait sebelum sesi berikutnya.
      </AlertDescription>
    </Alert>

    <Card v-if="trackBreakdown.length > 1">
      <CardHeader>
        <CardTitle class="text-base">Rincian per Trek</CardTitle>
      </CardHeader>
      <CardContent class="flex flex-col gap-3">
        <div
          v-for="item in trackBreakdown"
          :key="item.track"
          class="grid grid-cols-[120px_1fr_48px] items-center gap-3 text-sm sm:grid-cols-[160px_1fr_48px]"
        >
          <span class="truncate text-foreground">{{ getTrackLabel(item.track) }}</span>
          <Progress :model-value="Math.round((item.correct / item.total) * 100)" />
          <strong class="text-right font-bold tabular-nums"
            >{{ item.correct }}/{{ item.total }}</strong
          >
        </div>
      </CardContent>
    </Card>

    <Card>
      <CardHeader>
        <CardTitle class="text-base">
          {{
            missedAnswers.length
              ? 'Daftar Konsep untuk Ditinjau Ulang'
              : 'Semua Kartu Sesi Ini Berhasil Diingat'
          }}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <ul v-if="missedAnswers.length" class="flex flex-col gap-3">
          <li
            v-for="item in missedAnswers"
            :key="item.question.id"
            class="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-border bg-muted/40 p-4"
          >
            <div class="flex min-w-0 flex-1 flex-col gap-2">
              <div class="flex flex-wrap gap-1.5">
                <Badge variant="accent">{{ getTrackLabel(item.question.track) }}</Badge>
                <Badge variant="outline">Keyakinan: {{ confidenceLabel(item.confidence) }}</Badge>
                <Badge v-if="item.hintUsed" variant="warning">Pakai petunjuk</Badge>
                <Badge v-if="item.overconfidentMiss" variant="danger">Overconfident</Badge>
              </div>
              <p class="text-sm font-semibold leading-snug text-foreground">
                {{ item.question.prompt }}
              </p>
              <p class="text-xs text-muted-foreground">
                Jadwal berikutnya:
                <strong class="font-semibold text-foreground tabular-nums"
                  >{{ item.nextIntervalDays }} hari</strong
                >
              </p>
            </div>
            <Button as-child variant="outline" size="sm">
              <a
                :href="sourceUrl(item.question.docId, item.question.sectionAnchor)"
                target="_blank"
                rel="noopener noreferrer"
              >
                Buka materi
                <ExternalLink data-icon="inline-end" aria-hidden="true" />
              </a>
            </Button>
          </li>
        </ul>

        <Alert v-else variant="success">
          <CheckCircle2 aria-hidden="true" />
          <AlertTitle>Retensi terjaga</AlertTitle>
          <AlertDescription>
            Seluruh kartu sudah dijadwalkan dengan interval lebih panjang untuk menguji retensi
            jangka panjang.
          </AlertDescription>
        </Alert>
      </CardContent>
    </Card>

    <div class="flex flex-wrap gap-2.5">
      <Button v-if="missedAnswers.length" @click="emit('retryMissed')">
        <RotateCcw data-icon="inline-start" aria-hidden="true" />
        Ulangi yang meleset ({{ missedAnswers.length }})
      </Button>
      <Button variant="outline" @click="emit('backToHub')">Kembali ke Ringkasan Kuis</Button>
      <Button as-child variant="outline">
        <RouterLink to="/">Kembali ke Beranda</RouterLink>
      </Button>
    </div>
  </section>
</template>
