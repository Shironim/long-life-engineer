<script setup lang="ts">
import { computed, onMounted, shallowRef } from 'vue'
import { RouterLink } from 'vue-router'
import { ArrowLeft, CheckCircle2, Eye, Layers, RotateCcw, Shuffle } from 'lucide-vue-next'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { displayTitle, documents, documentUrl } from '@/lib/content'
import { readStorageJson, writeStorageJson } from '@/lib/storage'

interface FlashcardItem {
  id: string
  term: string
  definition: string
  category: string
  docId: string
  docUrl: string
}

const MASTERED_KEY = 'learning.flashcards.mastered'

const glossaryPages = computed(() =>
  documents.filter((doc) => doc.section === 'Glossary' && !doc.path.endsWith('README.md')),
)

function extractCards(): FlashcardItem[] {
  const items: FlashcardItem[] = []
  for (const page of glossaryPages.value) {
    const category = displayTitle(page.title)
    const sections = page.markdown.split(/\n##\s+/)
    for (const block of sections.slice(1)) {
      const lines = block.trim().split('\n')
      const heading = lines[0]?.replace(/[`*_]/g, '').trim()
      if (!heading || heading.toLowerCase().startsWith('daftar isi')) continue
      const body = lines
        .slice(1)
        .join('\n')
        .replace(/```[\s\S]*?```/g, '')
        .trim()
      if (!body) continue
      const firstPara =
        body
          .split(/\n\s*\n/)[0]
          ?.replace(/\s+/g, ' ')
          .trim() || body.slice(0, 220)
      items.push({
        id: `${page.id}::${heading.toLowerCase()}`,
        term: heading,
        definition: firstPara,
        category,
        docId: page.id,
        docUrl: documentUrl(page),
      })
    }
  }
  return items
}

const allCards = computed(() => extractCards())
const selectedCategory = shallowRef<string>('ALL')
const masteredIds = shallowRef<Set<string>>(new Set())
const revealed = shallowRef(false)
const currentIndex = shallowRef(0)

const categories = computed(() => {
  const set = new Set(allCards.value.map((c) => c.category))
  return ['ALL', ...Array.from(set)]
})

const filteredCards = computed(() => {
  const base =
    selectedCategory.value === 'ALL'
      ? allCards.value
      : allCards.value.filter((c) => c.category === selectedCategory.value)
  const unmastered = base.filter((c) => !masteredIds.value.has(c.id))
  return unmastered.length > 0 ? unmastered : base
})

const activeCard = computed(() => {
  if (filteredCards.value.length === 0) return null
  return filteredCards.value[currentIndex.value % filteredCards.value.length] ?? null
})

const masteredPercent = computed(() => {
  if (allCards.value.length === 0) return 0
  return Math.round((masteredIds.value.size / allCards.value.length) * 100)
})

function persistMastered(next: Set<string>): void {
  writeStorageJson(MASTERED_KEY, Array.from(next))
}

function markCard(known: boolean): void {
  if (!activeCard.value) return
  if (known) {
    const next = new Set(masteredIds.value)
    next.add(activeCard.value.id)
    masteredIds.value = next
    persistMastered(next)
  } else {
    currentIndex.value = (currentIndex.value + 1) % Math.max(1, filteredCards.value.length)
  }
  revealed.value = false
}

function nextRandom(): void {
  if (filteredCards.value.length <= 1) return
  currentIndex.value = Math.floor(Math.random() * filteredCards.value.length)
  revealed.value = false
}

function resetProgress(): void {
  masteredIds.value = new Set()
  persistMastered(masteredIds.value)
  currentIndex.value = 0
  revealed.value = false
}

function selectCategory(cat: string): void {
  selectedCategory.value = cat
  currentIndex.value = 0
  revealed.value = false
}

onMounted(() => {
  const saved = readStorageJson(MASTERED_KEY)
  if (Array.isArray(saved)) {
    masteredIds.value = new Set(saved.filter((item): item is string => typeof item === 'string'))
  }
})
</script>

<template>
  <div class="mx-auto flex w-full max-w-[880px] flex-col gap-6 py-2 pb-12 sm:py-4">
    <div class="flex flex-wrap items-center justify-between gap-3">
      <Button as-child variant="ghost" size="sm">
        <RouterLink to="/">
          <ArrowLeft data-icon="inline-start" aria-hidden="true" />
          Beranda
        </RouterLink>
      </Button>
      <div class="flex items-center gap-2">
        <Badge variant="outline" class="tabular-nums">
          {{ masteredIds.size }} / {{ allCards.length }} hafal ({{ masteredPercent }}%)
        </Badge>
        <Button variant="outline" size="sm" @click="resetProgress">
          <RotateCcw data-icon="inline-start" aria-hidden="true" />
          Reset
        </Button>
      </div>
    </div>

    <div class="flex flex-col gap-2">
      <h1 class="text-2xl font-extrabold tracking-tight sm:text-3xl">Flashcard Istilah Teknis</h1>
      <p class="text-sm text-muted-foreground">
        Latihan *active recall* untuk istilah inti dari seluruh kamus Glossary.
      </p>
      <Progress :model-value="masteredPercent" class="h-2" />
    </div>

    <div class="flex flex-wrap gap-1.5">
      <Button
        v-for="cat in categories"
        :key="cat"
        size="sm"
        :variant="selectedCategory === cat ? 'default' : 'outline'"
        @click="selectCategory(cat)"
      >
        {{ cat === 'ALL' ? 'Semua Kategori' : cat }}
      </Button>
    </div>

    <Card v-if="activeCard" class="border-border bg-card">
      <CardHeader>
        <div class="flex items-center justify-between gap-2">
          <Badge variant="secondary">{{ activeCard.category }}</Badge>
          <Button variant="ghost" size="sm" @click="nextRandom">
            <Shuffle data-icon="inline-start" aria-hidden="true" />
            Acak
          </Button>
        </div>
        <CardTitle class="pt-4 text-2xl font-extrabold tracking-tight sm:text-3xl">
          {{ activeCard.term }}
        </CardTitle>
        <CardDescription v-if="!revealed">
          Coba ingat definisi dan konteks produksinya sebelum membuka jawaban.
        </CardDescription>
      </CardHeader>

      <CardContent class="flex flex-col gap-5">
        <div
          v-if="revealed"
          class="rounded-lg border border-border bg-muted/40 p-4 text-sm leading-relaxed text-foreground sm:text-base"
        >
          {{ activeCard.definition }}
          <div class="mt-3">
            <RouterLink
              :to="activeCard.docUrl"
              class="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline"
            >
              <Layers class="size-3.5" aria-hidden="true" />
              Baca selengkapnya di Glossary
            </RouterLink>
          </div>
        </div>

        <div class="flex flex-wrap gap-3">
          <Button v-if="!revealed" size="lg" @click="revealed = true">
            <Eye data-icon="inline-start" aria-hidden="true" />
            Buka Definisi
          </Button>
          <template v-else>
            <Button variant="outline" size="lg" @click="markCard(false)">
              Masih Ragu (Lewati)
            </Button>
            <Button size="lg" @click="markCard(true)">
              <CheckCircle2 data-icon="inline-start" aria-hidden="true" />
              Sudah Hafal
            </Button>
          </template>
        </div>
      </CardContent>
    </Card>
  </div>
</template>
