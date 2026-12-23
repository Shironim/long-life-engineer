<script setup lang="ts">
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { cn } from '@/lib/utils'

defineProps<{
  dueReviewCount: number
  learnedCount: number
  totalCount: number
  snoozeNewCards: boolean
  remainingNewToday: number
  dailyNewCap: number
  overallAccuracy: number | null
  totalReviews: number
  highConfidenceMisses: number
}>()
</script>

<template>
  <div class="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
    <Card>
      <CardHeader class="gap-1">
        <CardDescription class="text-xs font-bold tracking-wider uppercase">
          Jatuh Tempo
        </CardDescription>
        <CardTitle class="text-3xl font-extrabold tracking-tight tabular-nums">
          {{ dueReviewCount }}
        </CardTitle>
        <p class="text-xs text-muted-foreground">Siap diuji ulang hari ini</p>
      </CardHeader>
    </Card>

    <Card>
      <CardHeader class="gap-1">
        <CardDescription class="text-xs font-bold tracking-wider uppercase">
          Cakupan Kartu
        </CardDescription>
        <CardTitle class="text-3xl font-extrabold tracking-tight tabular-nums">
          {{ learnedCount }}/{{ totalCount }}
        </CardTitle>
        <p class="text-xs text-muted-foreground">
          {{
            snoozeNewCards
              ? 'Mode Fokus: kartu baru ditunda'
              : `Kuota baru tersisa: ${remainingNewToday}/${dailyNewCap}`
          }}
        </p>
      </CardHeader>
    </Card>

    <Card>
      <CardHeader class="gap-1">
        <CardDescription class="text-xs font-bold tracking-wider uppercase">
          Akurasi Recall
        </CardDescription>
        <CardTitle class="text-3xl font-extrabold tracking-tight tabular-nums">
          {{ overallAccuracy !== null ? `${overallAccuracy}%` : '—' }}
        </CardTitle>
        <p class="text-xs text-muted-foreground tabular-nums">{{ totalReviews }} total review</p>
      </CardHeader>
    </Card>

    <Card :class="cn(highConfidenceMisses > 0 && 'border-warning-border bg-warning-soft')">
      <CardHeader class="gap-1">
        <CardDescription class="text-xs font-bold tracking-wider uppercase">
          Overconfident Miss
        </CardDescription>
        <CardTitle
          :class="
            cn(
              'text-3xl font-extrabold tracking-tight tabular-nums',
              highConfidenceMisses > 0 && 'text-warning',
            )
          "
        >
          {{ highConfidenceMisses }}
        </CardTitle>
        <p class="text-xs text-muted-foreground">Yakin tinggi tetapi meleset</p>
      </CardHeader>
    </Card>
  </div>
</template>
