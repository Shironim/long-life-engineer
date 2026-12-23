<script setup lang="ts">
import { CheckCircle2, XCircle } from 'lucide-vue-next'
import { formatOptionLetter } from '@/lib/quiz-content'
import { cn } from '@/lib/utils'

defineProps<{
  prompt: string
  options: string[]
  correctIndex?: number
  revealed: boolean
}>()

const selectedOption = defineModel<number | null>({ required: true })
</script>

<template>
  <div class="flex flex-col gap-2.5" role="radiogroup" :aria-label="prompt">
    <button
      v-for="(option, index) in options"
      :key="option"
      type="button"
      role="radio"
      :disabled="revealed"
      :aria-checked="selectedOption === index"
      :class="
        cn(
          'flex min-h-13 w-full items-start gap-3 rounded-xl border px-4 py-3 text-left text-sm leading-relaxed transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-default',
          selectedOption === index && !revealed && 'border-primary bg-accent',
          selectedOption !== index &&
            !revealed &&
            'border-border bg-muted/50 hover:border-primary/60',
          revealed && index === correctIndex && 'border-success-border bg-success-soft',
          revealed &&
            selectedOption === index &&
            index !== correctIndex &&
            'border-danger-border bg-danger-soft',
          revealed &&
            selectedOption !== index &&
            index !== correctIndex &&
            'border-border bg-muted/30',
        )
      "
      @click="selectedOption = index"
    >
      <span
        class="grid size-6.5 shrink-0 place-items-center rounded-md border border-border bg-card text-xs font-extrabold text-foreground"
      >
        {{ formatOptionLetter(index) }}
      </span>
      <span class="flex-1 text-foreground">{{ option }}</span>
      <CheckCircle2
        v-if="revealed && index === correctIndex"
        class="mt-0.5 size-4.5 shrink-0 text-success"
        aria-label="Jawaban benar"
      />
      <XCircle
        v-else-if="revealed && selectedOption === index && index !== correctIndex"
        class="mt-0.5 size-4.5 shrink-0 text-destructive"
        aria-label="Pilihan keliru"
      />
    </button>
  </div>
</template>
