<script setup lang="ts">
import { ArrowRight, Layers } from 'lucide-vue-next'
import { Badge } from '@/components/ui/badge'
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { percent } from '@/lib/quiz-content'
import type { QuizTrack } from '@/lib/quiz-types'

export interface TrackCardItem {
  id: QuizTrack
  label: string
  description: string
  count: number
  learnedCount: number
  dueCount: number
}

defineProps<{
  tracks: TrackCardItem[]
  totalCount: number
}>()

const emit = defineEmits<{
  startTrack: [track: QuizTrack]
}>()
</script>

<template>
  <section class="flex flex-col gap-5" aria-labelledby="quiz-tracks-title">
    <div class="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
      <div class="flex flex-col gap-1">
        <span class="text-xs font-extrabold tracking-[0.16em] text-accent-foreground">
          SEMUA TREK AKTIF ({{ tracks.length }})
        </span>
        <h2 id="quiz-tracks-title" class="text-2xl font-extrabold tracking-tight sm:text-3xl">
          Latihan per trek
        </h2>
      </div>
      <p class="max-w-xs text-sm text-muted-foreground">
        {{ totalCount }} soal terhubung langsung ke materi sumber &amp; bagian Cek Pemahaman.
      </p>
    </div>

    <div class="grid grid-cols-1 gap-4 md:grid-cols-2">
      <button
        v-for="track in tracks"
        :key="track.id"
        type="button"
        class="group block text-left focus-visible:outline-none"
        @click="emit('startTrack', track.id)"
      >
        <Card
          class="flex h-full flex-col transition-all group-hover:-translate-y-0.5 group-hover:border-primary group-focus-visible:ring-3 group-focus-visible:ring-ring/50"
        >
          <CardHeader class="gap-3">
            <div class="flex w-full items-center justify-between gap-2">
              <div
                class="grid size-10 place-items-center rounded-xl bg-accent text-accent-foreground"
              >
                <Layers class="size-5" aria-hidden="true" />
              </div>
              <Badge v-if="track.dueCount > 0" variant="warning" class="tabular-nums">
                {{ track.dueCount }} jatuh tempo
              </Badge>
            </div>
            <CardTitle class="text-lg tracking-tight">{{ track.label }}</CardTitle>
            <CardDescription class="leading-relaxed">{{ track.description }}</CardDescription>
          </CardHeader>
          <CardContent class="mt-auto pt-0">
            <Progress :model-value="percent(track.learnedCount, track.count)" />
          </CardContent>
          <CardFooter class="justify-between text-xs text-muted-foreground">
            <span class="tabular-nums">{{ track.learnedCount }}/{{ track.count }} dipelajari</span>
            <span
              class="inline-flex items-center gap-1 text-sm font-semibold text-accent-foreground"
            >
              Latih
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
</template>
