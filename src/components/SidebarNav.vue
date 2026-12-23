<script setup lang="ts">
import { computed, nextTick, onMounted, shallowRef, useTemplateRef, watch } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import { BookOpen, Check, ChevronRight, Hash, Search } from 'lucide-vue-next'
import { Badge } from '@/components/ui/badge'
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group'
import {
  displayTitle,
  documentById,
  documentUrl,
  sections,
  type DocumentPage,
  type Section,
} from '@/lib/content'
import {
  findDocuments,
  findTerms,
  highlightPhraseForTerm,
  type TermSearchResult,
} from '@/lib/term-search'
import { useReaderState } from '@/lib/reader-state'
import { readStorageJson, writeStorageJson } from '@/lib/storage'
import { cn } from '@/lib/utils'

defineEmits<{ navigate: [] }>()

const STORAGE_KEY = 'learning.sidebarOpen'
const DEFAULT_OPEN: Section[] = ['Mulai', 'Computational Thinking']

const route = useRoute()
const { completed } = useReaderState()
const query = shallowRef('')
const navRef = useTemplateRef<HTMLElement>('navRef')
const openSections = shallowRef<Set<Section>>(new Set(DEFAULT_OPEN))

const currentSection = computed<Section | null>(() => {
  const doc = documentById.get(String(route.params.id || ''))
  return doc ? doc.section : null
})

function loadOpenSections(): void {
  const raw = readStorageJson(STORAGE_KEY)
  if (Array.isArray(raw)) {
    const valid = new Set(sections.map((s) => s.name))
    const parsed = raw.filter(
      (item): item is Section => typeof item === 'string' && valid.has(item as Section),
    )
    openSections.value = new Set(parsed)
  }
  if (currentSection.value && !openSections.value.has(currentSection.value)) {
    const next = new Set(openSections.value)
    next.add(currentSection.value)
    openSections.value = next
  }
}

function persistOpenSections(next: Set<Section>): void {
  writeStorageJson(STORAGE_KEY, [...next])
}

function toggleSection(name: Section): void {
  const next = new Set(openSections.value)
  if (next.has(name)) next.delete(name)
  else next.add(name)
  openSections.value = next
  persistOpenSections(next)
}

function isSectionOpen(name: Section): boolean {
  return hasQuery.value || openSections.value.has(name)
}

function scrollActiveIntoView(): void {
  void nextTick(() => {
    const container = navRef.value
    if (!container) return
    const activeLink = container.querySelector<HTMLElement>('[aria-current="page"]')
    activeLink?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
  })
}

watch(
  () => route.params.id,
  () => {
    if (currentSection.value && !openSections.value.has(currentSection.value)) {
      const next = new Set(openSections.value)
      next.add(currentSection.value)
      openSections.value = next
      persistOpenSections(next)
    }
    scrollActiveIntoView()
  },
)

onMounted(() => {
  loadOpenSections()
  scrollActiveIntoView()
})

const hasQuery = computed(() => query.value.trim().length > 0)
const matchingTerms = computed(() => (hasQuery.value ? findTerms(query.value, 5) : []))
const filtered = computed(() => {
  if (!hasQuery.value) return null
  return new Set(findDocuments(query.value, 200).map((doc) => doc.docId))
})
const visibleSections = computed(() => {
  const activeFilter = filtered.value
  return sections
    .map((section) => ({
      ...section,
      pages: activeFilter ? section.pages.filter((doc) => activeFilter.has(doc.id)) : section.pages,
    }))
    .filter((section) => section.pages.length)
})

function termUrl(result: TermSearchResult): string {
  const doc = documentById.get(result.entry.docId)
  if (!doc) return '/'
  return documentUrl(doc, result.entry.headingSlug, highlightPhraseForTerm(result, query.value))
}

function progress(name: Section): string {
  const pages = sections.find((section) => section.name === name)?.pages || []
  const done = pages.filter((page) => completed.value.has(page.id)).length
  return `${done}/${pages.length}`
}

function isActive(page: DocumentPage): boolean {
  return route.params.id === page.id
}
</script>

<template>
  <div class="flex h-full flex-col">
    <div class="flex flex-col gap-2 px-5 pt-6 pb-4">
      <span class="text-xs font-extrabold tracking-[0.16em] text-accent-foreground"
        >PERPUSTAKAAN</span
      >
      <p class="text-sm leading-relaxed text-muted-foreground">
        Belajar satu konsep, lalu lihat bagaimana konsep itu dipakai.
      </p>
    </div>

    <div class="px-3.5 pb-4">
      <InputGroup>
        <InputGroupAddon align="inline-start">
          <Search aria-hidden="true" />
        </InputGroupAddon>
        <InputGroupInput
          v-model="query"
          type="search"
          aria-label="Filter daftar materi"
          placeholder="Filter daftar materi..."
          autocomplete="off"
        />
      </InputGroup>
    </div>

    <nav ref="navRef" aria-label="Daftar materi" class="flex-1 overflow-y-auto px-2.5 pb-7">
      <div
        v-if="matchingTerms.length"
        class="mb-4 flex flex-col gap-1 border-b border-sidebar-border pb-3"
      >
        <div class="flex items-center justify-between gap-2 px-3 pt-1 pb-1">
          <span class="text-xs font-extrabold tracking-widest text-accent-foreground uppercase">
            Istilah Cocok
          </span>
          <Badge variant="outline" class="tabular-nums text-[11px] font-bold text-foreground">
            {{ matchingTerms.length }}
          </Badge>
        </div>

        <ul class="flex flex-col gap-0.5">
          <li v-for="item in matchingTerms" :key="item.entry.id">
            <RouterLink
              :to="termUrl(item)"
              class="flex min-h-11 items-start gap-2.5 rounded-lg px-2.5 py-2.5 text-[13px] leading-snug text-foreground no-underline transition-colors hover:bg-muted lg:min-h-10 lg:py-2"
              @click="$emit('navigate')"
            >
              <Hash class="mt-0.5 size-4 shrink-0 text-accent-foreground" aria-hidden="true" />
              <div class="flex min-w-0 flex-1 flex-col gap-0.5">
                <span class="truncate font-bold">{{ item.entry.term }}</span>
                <span class="truncate text-xs text-muted-foreground">{{ item.entry.domain }}</span>
              </div>
            </RouterLink>
          </li>
        </ul>
      </div>

      <div
        v-for="section in visibleSections"
        :key="section.name"
        class="mb-2 flex flex-col gap-0.5"
      >
        <button
          type="button"
          :aria-expanded="isSectionOpen(section.name)"
          class="flex min-h-11 w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left transition-colors hover:bg-muted lg:min-h-9"
          @click="toggleSection(section.name)"
        >
          <span class="flex min-w-0 items-center gap-1.5">
            <ChevronRight
              :class="
                cn(
                  'size-3.5 shrink-0 text-foreground/70 transition-transform',
                  isSectionOpen(section.name) && 'rotate-90',
                )
              "
              aria-hidden="true"
            />
            <span class="truncate text-xs font-extrabold tracking-widest text-foreground uppercase">
              {{ section.name }}
            </span>
          </span>
          <Badge
            variant="outline"
            class="shrink-0 tabular-nums text-[11px] font-bold text-foreground"
          >
            {{ progress(section.name) }}
          </Badge>
        </button>

        <ul v-show="isSectionOpen(section.name)" class="flex flex-col gap-0.5 pb-2">
          <li v-for="page in section.pages" :key="page.id">
            <RouterLink
              :to="documentUrl(page)"
              :aria-current="isActive(page) ? 'page' : undefined"
              :class="
                cn(
                  'flex min-h-11 items-start gap-2.5 rounded-lg py-2.5 pr-2.5 pl-6 text-[13.5px] leading-snug no-underline transition-colors lg:min-h-10',
                  isActive(page)
                    ? 'bg-sidebar-accent font-bold text-sidebar-accent-foreground'
                    : 'font-semibold text-foreground hover:bg-muted',
                )
              "
              @click="$emit('navigate')"
            >
              <Check
                v-if="completed.has(page.id)"
                class="mt-0.5 size-4 shrink-0 text-success"
                aria-label="Selesai"
              />
              <BookOpen
                v-else
                class="mt-0.5 size-4 shrink-0 text-foreground/75"
                aria-hidden="true"
              />
              <span>{{ displayTitle(page.title) }}</span>
            </RouterLink>
          </li>
        </ul>
      </div>

      <Empty v-if="!visibleSections.length && !matchingTerms.length" class="border-0 px-3 py-8">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <Search aria-hidden="true" />
          </EmptyMedia>
          <EmptyTitle class="text-sm">Tidak ada istilah atau materi yang cocok</EmptyTitle>
          <EmptyDescription class="text-xs"
            >Coba kata kunci lain untuk mencari istilah atau topik.</EmptyDescription
          >
        </EmptyHeader>
      </Empty>
    </nav>
  </div>
</template>
