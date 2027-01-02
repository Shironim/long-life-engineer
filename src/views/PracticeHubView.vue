<script setup lang="ts">
import { computed, shallowRef } from 'vue'
import { RouterLink } from 'vue-router'
import { ArrowLeft, Code2, Copy, Check, Terminal } from 'lucide-vue-next'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

interface PracticeExercise {
  id: string
  number: string
  title: string
  category: 'Algoritma & Struktur Data' | 'Sistem, Konkurensi & AI'
  complexity: string
  file: string
  testFile: string
}

const EXERCISES: PracticeExercise[] = [
  {
    id: '01',
    number: '01',
    title: 'Binary Search (Lower Bound)',
    category: 'Algoritma & Struktur Data',
    complexity: 'Time O(log n), Space O(1)',
    file: 'practice/01-binary-search.ts',
    testFile: 'practice/01-binary-search.test.ts',
  },
  {
    id: '02',
    number: '02',
    title: 'Sliding Window',
    category: 'Algoritma & Struktur Data',
    complexity: 'Time O(n)',
    file: 'practice/02-sliding-window.ts',
    testFile: 'practice/02-sliding-window.test.ts',
  },
  {
    id: '03',
    number: '03',
    title: 'Two Pointers (Max Area & 3Sum)',
    category: 'Algoritma & Struktur Data',
    complexity: 'Time O(n) / O(n^2)',
    file: 'practice/03-two-pointers.ts',
    testFile: 'practice/03-two-pointers.test.ts',
  },
  {
    id: '04',
    number: '04',
    title: 'LRU Cache (Hash Map + DLL)',
    category: 'Algoritma & Struktur Data',
    complexity: 'get/put O(1)',
    file: 'practice/04-lru-cache.ts',
    testFile: 'practice/04-lru-cache.test.ts',
  },
  {
    id: '05',
    number: '05',
    title: 'Topological Sort (Kahn BFS)',
    category: 'Algoritma & Struktur Data',
    complexity: 'Time O(V + E)',
    file: 'practice/05-topological-sort.ts',
    testFile: 'practice/05-topological-sort.test.ts',
  },
  {
    id: '06',
    number: '06',
    title: 'Dijkstra Shortest Path',
    category: 'Algoritma & Struktur Data',
    complexity: 'Time O((V + E) log V)',
    file: 'practice/06-dijkstra-shortest-path.ts',
    testFile: 'practice/06-dijkstra-shortest-path.test.ts',
  },
  {
    id: '07',
    number: '07',
    title: 'Rate Limiter (Token Bucket)',
    category: 'Sistem, Konkurensi & AI',
    complexity: 'Time O(1), Injectable Clock',
    file: 'practice/07-rate-limiter-token-bucket.ts',
    testFile: 'practice/07-rate-limiter-token-bucket.test.ts',
  },
  {
    id: '08',
    number: '08',
    title: 'Prefix Trie & Autocomplete',
    category: 'Algoritma & Struktur Data',
    complexity: 'insert/search O(L)',
    file: 'practice/08-trie-autocomplete.ts',
    testFile: 'practice/08-trie-autocomplete.test.ts',
  },
  {
    id: '09',
    number: '09',
    title: 'Union-Find (Disjoint Set)',
    category: 'Algoritma & Struktur Data',
    complexity: 'Time O(alpha(n))',
    file: 'practice/09-union-find.ts',
    testFile: 'practice/09-union-find.test.ts',
  },
  {
    id: '10',
    number: '10',
    title: 'Merge Intervals & Sweep Line',
    category: 'Algoritma & Struktur Data',
    complexity: 'Time O(n log n)',
    file: 'practice/10-merge-intervals.ts',
    testFile: 'practice/10-merge-intervals.test.ts',
  },
  {
    id: '11',
    number: '11',
    title: 'Monotonic Stack',
    category: 'Algoritma & Struktur Data',
    complexity: 'Time O(n), Space O(n)',
    file: 'practice/11-monotonic-stack.ts',
    testFile: 'practice/11-monotonic-stack.test.ts',
  },
  {
    id: '12',
    number: '12',
    title: '0/1 Knapsack (1D DP)',
    category: 'Algoritma & Struktur Data',
    complexity: 'Time O(nW), Space O(W)',
    file: 'practice/12-knapsack-dp.ts',
    testFile: 'practice/12-knapsack-dp.test.ts',
  },
  {
    id: '13',
    number: '13',
    title: 'Consistent Hashing Ring',
    category: 'Sistem, Konkurensi & AI',
    complexity: 'Lookup O(log(NV))',
    file: 'practice/13-consistent-hashing.ts',
    testFile: 'practice/13-consistent-hashing.test.ts',
  },
  {
    id: '14',
    number: '14',
    title: 'Bloom Filter (Double Hashing)',
    category: 'Sistem, Konkurensi & AI',
    complexity: 'Time O(k), Space O(m) bit',
    file: 'practice/14-bloom-filter.ts',
    testFile: 'practice/14-bloom-filter.test.ts',
  },
  {
    id: '15',
    number: '15',
    title: 'Circuit Breaker State Machine',
    category: 'Sistem, Konkurensi & AI',
    complexity: 'Time O(1), Injectable Clock',
    file: 'practice/15-circuit-breaker.ts',
    testFile: 'practice/15-circuit-breaker.test.ts',
  },
  {
    id: '16',
    number: '16',
    title: 'Bounded Worker Pool & Backpressure',
    category: 'Sistem, Konkurensi & AI',
    complexity: 'Time O(1) dispatch',
    file: 'practice/16-worker-pool-backpressure.ts',
    testFile: 'practice/16-worker-pool-backpressure.test.ts',
  },
  {
    id: '17',
    number: '17',
    title: 'Hybrid Search (Cosine + RRF)',
    category: 'Sistem, Konkurensi & AI',
    complexity: 'Time O(N log N)',
    file: 'practice/17-hybrid-search-rrf.ts',
    testFile: 'practice/17-hybrid-search-rrf.test.ts',
  },
  {
    id: '18',
    number: '18',
    title: 'Paged KV-Cache & Prefix Cache',
    category: 'Sistem, Konkurensi & AI',
    complexity: 'Time O(T / blockSize)',
    file: 'practice/18-paged-kv-allocator.ts',
    testFile: 'practice/18-paged-kv-allocator.test.ts',
  },
  {
    id: '19',
    number: '19',
    title: 'Expression Lexer & Parser',
    category: 'Algoritma & Struktur Data',
    complexity: 'Time O(n), Space O(n)',
    file: 'practice/19-expression-pratt-parser.ts',
    testFile: 'practice/19-expression-pratt-parser.test.ts',
  },
  {
    id: '20',
    number: '20',
    title: 'Deterministic Feature Flag Bucketing',
    category: 'Sistem, Konkurensi & AI',
    complexity: 'Time O(1), Space O(1)',
    file: 'practice/20-feature-flag-bucketing.ts',
    testFile: 'practice/20-feature-flag-bucketing.test.ts',
  },
]

const rawPracticeModules = import.meta.glob<string>('../../practice/*.ts', {
  query: '?raw',
  import: 'default',
}) as Record<string, (() => Promise<string>) | undefined>

const selectedId = shallowRef<string>('01')
const codePreview = shallowRef<string>('')
const copiedCmd = shallowRef<string | null>(null)

const selectedExercise = computed(
  () => EXERCISES.find((e) => e.id === selectedId.value) ?? EXERCISES[0],
)

async function selectExercise(ex: PracticeExercise): Promise<void> {
  selectedId.value = ex.id
  const loader = rawPracticeModules[`../../${ex.file}`]
  codePreview.value = loader ? await loader() : '// File tidak ditemukan'
}

async function copyCommand(cmd: string): Promise<void> {
  await navigator.clipboard.writeText(cmd)
  copiedCmd.value = cmd
  setTimeout(() => {
    if (copiedCmd.value === cmd) copiedCmd.value = null
  }, 1500)
}

void selectExercise(EXERCISES[0])
</script>

<template>
  <div class="mx-auto flex w-full max-w-[1040px] flex-col gap-6 py-2 pb-12 sm:py-4">
    <div class="flex flex-wrap items-center justify-between gap-3">
      <Button as-child variant="ghost" size="sm">
        <RouterLink to="/">
          <ArrowLeft data-icon="inline-start" aria-hidden="true" />
          Beranda
        </RouterLink>
      </Button>
      <Button variant="outline" size="sm" @click="copyCommand('npm run test:practice')">
        <Terminal data-icon="inline-start" aria-hidden="true" />
        <span>npm run test:practice</span>
        <Check v-if="copiedCmd === 'npm run test:practice'" class="ml-1 size-3.5" />
        <Copy v-else class="ml-1 size-3.5" />
      </Button>
    </div>

    <div class="flex flex-col gap-2">
      <h1 class="text-2xl font-extrabold tracking-tight sm:text-3xl">
        Ruang Latihan Kode (`practice/`)
      </h1>
      <p class="text-sm text-muted-foreground">
        {{ EXERCISES.length }} paket latihan TypeScript lengkap dengan unit test berbasis
        <code>node:test</code>.
      </p>
    </div>

    <div class="grid grid-cols-1 gap-6 lg:grid-cols-[360px_1fr]">
      <div class="flex flex-col gap-2">
        <button
          v-for="ex in EXERCISES"
          :key="ex.id"
          type="button"
          class="flex flex-col items-start gap-1 rounded-lg border px-3.5 py-2.5 text-left transition-colors"
          :class="
            selectedId === ex.id
              ? 'border-primary bg-primary/5'
              : 'border-border bg-card hover:border-primary/40'
          "
          @click="selectExercise(ex)"
        >
          <div class="flex w-full items-center justify-between gap-2">
            <span class="text-sm font-bold">{{ ex.number }} — {{ ex.title }}</span>
          </div>
          <div class="flex items-center gap-2">
            <Badge variant="outline" class="text-[11px]">{{ ex.complexity }}</Badge>
          </div>
        </button>
      </div>

      <Card class="border-border bg-card">
        <CardHeader>
          <div class="flex flex-wrap items-center justify-between gap-2">
            <Badge variant="secondary">{{ selectedExercise.category }}</Badge>
            <Button
              variant="outline"
              size="sm"
              @click="copyCommand(`node --test ${selectedExercise.testFile}`)"
            >
              <Code2 data-icon="inline-start" aria-hidden="true" />
              <code>node --test {{ selectedExercise.testFile }}</code>
            </Button>
          </div>
          <CardTitle class="pt-2 text-xl font-bold">
            {{ selectedExercise.number }} — {{ selectedExercise.title }}
          </CardTitle>
          <CardDescription>
            File solusi: <code>{{ selectedExercise.file }}</code> ·
            {{ selectedExercise.complexity }}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <pre
            class="max-h-[540px] overflow-auto rounded-lg border border-border bg-muted/40 p-4 font-mono text-xs leading-relaxed text-foreground"
          ><code>{{ codePreview }}</code></pre>
        </CardContent>
      </Card>
    </div>
  </div>
</template>
