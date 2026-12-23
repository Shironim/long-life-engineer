<script setup lang="ts">
import { computed, shallowRef } from 'vue'
import { BarChart3, Download, Trash2, Upload } from 'lucide-vue-next'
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
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty'
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Progress } from '@/components/ui/progress'
import { Separator } from '@/components/ui/separator'
import { Switch } from '@/components/ui/switch'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { percent } from '@/lib/quiz-content'
import type { QuizSettings } from '@/lib/quiz-types'

const props = defineProps<{
  totalReviews: number
  calibrationRows: Array<{ label: string; total: number; correct: number }>
  delayed7Rate: string
  delayed30Rate: string
  sessionSize: QuizSettings['sessionSize']
  dailyNewCap: number
  snoozeNewCards: boolean
}>()

const emit = defineEmits<{
  updateSessionSize: [size: QuizSettings['sessionSize']]
  updateDailyCap: [event: Event]
  updateSnooze: [checked: boolean]
  exportJson: []
  importFile: [event: Event]
  resetAll: []
}>()

const fileInput = shallowRef<HTMLInputElement | null>(null)
const sizeOptions: Array<QuizSettings['sessionSize']> = [5, 8, 12]

const sessionSizeModel = computed({
  get: () => String(props.sessionSize),
  set: (val: string) => {
    const parsed = Number(val)
    if (parsed === 5 || parsed === 8 || parsed === 12) {
      emit('updateSessionSize', parsed)
    }
  },
})

const snoozeModel = computed({
  get: () => props.snoozeNewCards,
  set: (checked: boolean) => {
    emit('updateSnooze', checked)
  },
})

function triggerImport(): void {
  fileInput.value?.click()
}
</script>

<template>
  <section class="grid grid-cols-1 gap-4 md:grid-cols-2">
    <Card>
      <CardHeader class="gap-1">
        <span class="text-xs font-extrabold tracking-[0.16em] text-accent-foreground">
          KALIBRASI &amp; RETENSI
        </span>
        <CardTitle class="text-xl tracking-tight">Metrik hasil belajar</CardTitle>
      </CardHeader>
      <CardContent class="flex flex-col gap-5">
        <Empty v-if="totalReviews === 0" class="border border-dashed px-4 py-8">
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
                  {{
                    row.total
                      ? `${percent(row.correct, row.total)}% (${row.correct}/${row.total})`
                      : '—'
                  }}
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
              <dt class="text-xs font-semibold text-muted-foreground">
                Delayed Recall (≥ 30 hari)
              </dt>
              <dd class="text-sm font-bold tabular-nums">{{ delayed30Rate }}</dd>
            </div>
          </dl>
        </template>
      </CardContent>
    </Card>

    <Card>
      <CardHeader class="gap-1">
        <span class="text-xs font-extrabold tracking-[0.16em] text-accent-foreground">
          PENGATURAN &amp; CADANGAN
        </span>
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
            <FieldLabel for="quiz-daily-cap" class="font-medium">
              Batas kartu baru per hari
            </FieldLabel>
            <Input
              id="quiz-daily-cap"
              type="number"
              min="1"
              max="50"
              :model-value="dailyNewCap"
              class="w-20 text-right tabular-nums"
              @change="emit('updateDailyCap', $event)"
            />
          </Field>

          <Field orientation="horizontal" class="justify-between gap-4">
            <FieldContent>
              <FieldLabel for="quiz-focus-switch" class="font-medium">
                Mode Fokus (tunda kartu baru)
              </FieldLabel>
              <FieldDescription>
                Hanya tampilkan kartu jatuh tempo pada sesi Review Hari Ini.
              </FieldDescription>
            </FieldContent>
            <Switch id="quiz-focus-switch" v-model="snoozeModel" />
          </Field>
        </FieldGroup>

        <Separator class="my-5" />

        <div class="flex flex-wrap gap-2.5">
          <Button variant="outline" size="sm" @click="emit('exportJson')">
            <Download data-icon="inline-start" aria-hidden="true" />
            Export JSON
          </Button>
          <Button variant="outline" size="sm" @click="triggerImport">
            <Upload data-icon="inline-start" aria-hidden="true" />
            Import JSON
          </Button>
          <input
            ref="fileInput"
            type="file"
            accept="application/json,.json"
            class="sr-only"
            @change="emit('importFile', $event)"
          />
        </div>

        <Separator class="my-5" />

        <AlertDialog>
          <AlertDialogTrigger as-child>
            <Button
              variant="ghost"
              size="sm"
              class="px-0 text-destructive hover:bg-transparent hover:text-destructive/80"
            >
              <Trash2 data-icon="inline-start" aria-hidden="true" />
              Reset seluruh progres kuis
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Reset seluruh progres kuis?</AlertDialogTitle>
              <AlertDialogDescription>
                Tindakan ini akan menghapus seluruh histori review, metrik kalibrasi, dan jadwal
                ulang kartu dari browser ini. Tindakan tidak dapat dibatalkan.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Batal</AlertDialogCancel>
              <AlertDialogAction @click="emit('resetAll')">Ya, reset progres</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </CardContent>
    </Card>
  </section>
</template>
