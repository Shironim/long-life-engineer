<script setup lang="ts">
import { ExternalLink } from 'lucide-vue-next'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { sourceUrl } from '@/lib/content'
import { getTrackLabel } from '@/lib/quiz-content'
import type { QuizCardProgress, QuizQuestion } from '@/lib/quiz-types'

defineProps<{
  leechDetails: Array<{ card: QuizCardProgress; question: QuizQuestion }>
}>()
</script>

<template>
  <section v-if="leechDetails.length > 0" aria-labelledby="quiz-leech-title">
    <Card class="border-danger-border">
      <CardHeader class="gap-1.5 sm:flex-row sm:items-end sm:justify-between">
        <div class="flex flex-col gap-1">
          <span class="text-xs font-extrabold tracking-[0.16em] text-destructive">
            DETEKSI LEECH · PERLU BACA ULANG
          </span>
          <CardTitle id="quiz-leech-title" class="text-xl tracking-tight">
            Kartu yang sering meleset ({{ leechDetails.length }})
          </CardTitle>
        </div>
        <CardDescription class="max-w-sm">
          Kartu dengan ≥ 4 lupa atau ≥ 2 <em>overconfident miss</em>. Baca ulang materi sumber
          sebelum menjadwalkan ulang.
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
                <Badge
                  v-if="item.card.overconfidentMisses > 0"
                  variant="warning"
                  class="tabular-nums"
                >
                  {{ item.card.overconfidentMisses }} overconfident
                </Badge>
              </div>
              <p class="text-sm font-semibold leading-snug text-foreground">
                {{ item.question.prompt }}
              </p>
            </div>
            <Button as-child variant="outline" size="sm">
              <a
                :href="sourceUrl(item.question.docId, item.question.sectionAnchor)"
                target="_blank"
                rel="noopener noreferrer"
              >
                Baca ulang
                <ExternalLink data-icon="inline-end" aria-hidden="true" />
              </a>
            </Button>
          </li>
        </ul>
      </CardContent>
    </Card>
  </section>
</template>
