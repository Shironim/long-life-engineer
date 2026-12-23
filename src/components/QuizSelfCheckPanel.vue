<script setup lang="ts">
import { Check } from 'lucide-vue-next'
import { Button } from '@/components/ui/button'
import { Kbd } from '@/components/ui/kbd'
import type { QuizConfidence, QuizRating } from '@/lib/quiz-types'
import { cn } from '@/lib/utils'

const props = defineProps<{
  keyPoints: string[]
  checkedPoints: number[]
  confidence: QuizConfidence | null
  hintUsed: boolean
  intervalPreview: Record<QuizRating, number>
  ratingChoices: Array<{ value: QuizRating; label: string; key: string; hoverClass: string }>
}>()

const emit = defineEmits<{
  togglePoint: [index: number]
  rate: [rating: QuizRating]
}>()

function isRatingDisabled(rating: QuizRating): boolean {
  return props.hintUsed && (rating === 'good' || rating === 'easy')
}
</script>

<template>
  <div class="flex flex-col gap-5">
    <div class="flex flex-col gap-2.5">
      <h3 class="text-xs font-extrabold tracking-widest text-muted-foreground uppercase">
        Poin kunci (centang yang berhasil kamu ingat):
      </h3>
      <ul class="flex flex-col gap-2">
        <li v-for="(point, idx) in keyPoints" :key="point">
          <button
            type="button"
            :aria-pressed="checkedPoints.includes(idx)"
            :class="
              cn(
                'flex min-h-11 w-full items-start gap-3 rounded-lg border px-3 py-2.5 text-left text-sm leading-relaxed transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50',
                checkedPoints.includes(idx)
                  ? 'border-success-border bg-success-soft text-foreground'
                  : 'border-border bg-muted/40 text-foreground hover:border-primary/50',
              )
            "
            @click="emit('togglePoint', idx)"
          >
            <span
              :class="
                cn(
                  'mt-0.5 grid size-5 shrink-0 place-items-center rounded border',
                  checkedPoints.includes(idx)
                    ? 'border-success bg-success-soft text-success'
                    : 'border-input bg-card',
                )
              "
              aria-hidden="true"
            >
              <Check v-if="checkedPoints.includes(idx)" class="size-3.5" />
            </span>
            <span>{{ point }}</span>
          </button>
        </li>
      </ul>
    </div>

    <div class="flex flex-col gap-3">
      <p class="text-sm font-semibold text-muted-foreground">
        Nilai hasil recall kamu untuk menjadwalkan ulang:
      </p>
      <p v-if="confidence === 'high'" class="text-xs leading-relaxed text-muted-foreground">
        Jika memilih <strong class="font-semibold text-foreground">Lupa</strong> saat keyakinan
        tinggi, kartu dicatat sebagai <em>overconfident miss</em> dan diuji ulang lebih cepat.
      </p>
      <div class="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        <Button
          v-for="item in ratingChoices"
          :key="item.value"
          variant="outline"
          :disabled="isRatingDisabled(item.value)"
          :class="cn('flex h-auto min-h-14 flex-col gap-0.5 py-2.5', item.hoverClass)"
          @click="emit('rate', item.value)"
        >
          <span class="inline-flex items-center gap-1.5 text-sm font-bold">
            {{ item.label }}
            <Kbd class="hidden sm:inline-flex">{{ item.key }}</Kbd>
          </span>
          <span class="text-xs font-normal text-muted-foreground tabular-nums">
            {{ intervalPreview[item.value] }} hari
          </span>
        </Button>
      </div>
      <p class="hidden text-xs text-muted-foreground sm:block">
        Pintasan: tekan <Kbd>1</Kbd>–<Kbd>{{ hintUsed ? '2' : '4' }}</Kbd> untuk memberi rating.
      </p>
    </div>
  </div>
</template>
