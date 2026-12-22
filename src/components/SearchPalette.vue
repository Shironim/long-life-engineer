<script setup lang="ts">
import { computed, onMounted, shallowRef, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { refDebounced, useEventListener } from '@vueuse/core'
import { BookOpen, Brain, Clock, Hash, Home, Search, X } from 'lucide-vue-next'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Command,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from '@/components/ui/command'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty'
import { Kbd, KbdGroup } from '@/components/ui/kbd'
import { displayTitle, documentById, documentUrl } from '@/lib/content'
import {
  findDocuments,
  findTerms,
  getGlossaryDomains,
  getTermById,
  getTermIndex,
  highlightPhraseForTerm,
  splitHighlightParts,
  type DocumentSearchResult,
  type TermEntry,
  type TermSearchResult,
} from '@/lib/term-search'
import { cn } from '@/lib/utils'

const RECENT_KEY = 'learning.recentTerms'
const MAX_RECENT = 5

const open = defineModel<boolean>('open', { default: false })
const route = useRoute()
const router = useRouter()

const rawQuery = shallowRef('')
const debouncedQuery = refDebounced(rawQuery, 80)
const selectedDomain = shallowRef<string>('')
const recentIds = shallowRef<string[]>([])

const totalTerms = computed(() => getTermIndex().length)
const domains = computed(() => getGlossaryDomains())
const hasQuery = computed(() => debouncedQuery.value.trim().length > 0)

const termResults = computed(() => (
  hasQuery.value ? findTerms(debouncedQuery.value, 20, selectedDomain.value || undefined) : []
))
const docResults = computed(() => (
  hasQuery.value && !selectedDomain.value ? findDocuments(debouncedQuery.value, 8) : []
))
const hasResults = computed(() => termResults.value.length > 0 || docResults.value.length > 0)

const recentTerms = computed<TermEntry[]>(() =>
  recentIds.value
    .map(id => getTermById(id))
    .filter((entry): entry is TermEntry => entry !== undefined)
    .filter(entry => !selectedDomain.value || entry.domain === selectedDomain.value),
)

const domainPreviewTerms = computed<TermEntry[]>(() => {
  if (!selectedDomain.value) return []
  return getTermIndex().filter(entry => entry.domain === selectedDomain.value).slice(0, 12)
})

const SUGGESTED_QUERIES = [
  'Ubiquitous Language',
  'Full-Bleed',
  'Idempotency',
  'Hydration',
  'Clickjacking',
  'Core Web Vitals',
]

const featuredTerms = computed<TermSearchResult[]>(() => {
  const seen = new Set<string>()
  const picked: TermSearchResult[] = []
  for (const label of SUGGESTED_QUERIES) {
    const hit = findTerms(label, 1)[0]
    if (hit && !seen.has(hit.entry.id)) {
      seen.add(hit.entry.id)
      picked.push(hit)
    }
  }
  return picked
})

function loadRecent(): void {
  try {
    const parsed = JSON.parse(localStorage.getItem(RECENT_KEY) || '[]') as unknown
    recentIds.value = Array.isArray(parsed)
      ? parsed.filter((id): id is string => typeof id === 'string').slice(0, MAX_RECENT)
      : []
  } catch {
    recentIds.value = []
  }
}

function recordRecent(id: string): void {
  const next = [id, ...recentIds.value.filter(existing => existing !== id)].slice(0, MAX_RECENT)
  recentIds.value = next
  try {
    localStorage.setItem(RECENT_KEY, JSON.stringify(next))
  } catch {
    // storage unavailable
  }
}

function clearRecent(): void {
  recentIds.value = []
  try {
    localStorage.removeItem(RECENT_KEY)
  } catch {
    // storage unavailable
  }
}

function shortPillLabel(domain: string): string {
  const first = domain.split(/[,&]/)[0].trim()
  return first.length > 18 ? first.slice(0, 16).trimEnd() + '…' : first
}

function toggleDomain(domain: string): void {
  selectedDomain.value = selectedDomain.value === domain ? '' : domain
}

useEventListener(window, 'keydown', (event: KeyboardEvent) => {
  if (event.isComposing) return
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
    event.preventDefault()
    open.value = !open.value
  }
})

watch(() => route.fullPath, () => {
  open.value = false
})

watch(open, (isOpen) => {
  if (isOpen) loadRecent()
  else rawQuery.value = ''
})

onMounted(loadRecent)

function openTermEntry(entry: TermEntry, highlight?: string): void {
  const doc = documentById.get(entry.docId)
  if (!doc) return
  recordRecent(entry.id)
  open.value = false
  const phrase = highlight || entry.term.split('(')[0].trim() || entry.term
  void router.push(documentUrl(doc, entry.headingSlug, phrase))
}

function openTerm(result: TermSearchResult): void {
  openTermEntry(result.entry, highlightPhraseForTerm(result, rawQuery.value))
}

function openDoc(result: DocumentSearchResult): void {
  const doc = documentById.get(result.docId)
  if (!doc) return
  open.value = false
  void router.push(documentUrl(doc))
}

function goTo(path: string): void {
  open.value = false
  void router.push(path)
}
</script>

<template>
  <Dialog v-model:open="open">
    <DialogContent
      class="top-[8%] max-w-[calc(100%-1.5rem)] translate-y-0 gap-0 overflow-hidden p-0 sm:top-[14%] sm:max-w-2xl"
      :show-close-button="false"
    >
      <DialogHeader class="sr-only">
        <DialogTitle>Cari istilah dan materi</DialogTitle>
        <DialogDescription>
          Cari nama istilah glosarium atau materi pembelajaran, mendukung toleransi salah ketik dan filter domain.
        </DialogDescription>
      </DialogHeader>

      <Command ignore-filter class="rounded-lg bg-popover">
        <CommandInput
          v-model="rawQuery"
          placeholder="Cari istilah glosarium atau materi (mis. Ubiquitous, Clickjakcing)..."
          aria-label="Kata kunci istilah atau materi"
        />

        <!-- Domain filter strip -->
        <div
          class="flex items-center gap-1.5 overflow-x-auto border-b border-border px-3 py-2"
          role="group"
          aria-label="Filter domain glosarium"
        >
          <button
            type="button"
            :aria-pressed="!selectedDomain"
            :class="cn(
              'inline-flex min-h-8 shrink-0 items-center rounded-full border px-2.5 text-xs font-semibold transition-colors',
              !selectedDomain
                ? 'border-primary bg-primary text-primary-foreground'
                : 'border-border bg-background text-muted-foreground hover:bg-muted hover:text-foreground',
            )"
            @click="selectedDomain = ''"
          >
            Semua
          </button>
          <button
            v-for="domain in domains"
            :key="domain"
            type="button"
            :title="domain"
            :aria-pressed="selectedDomain === domain"
            :class="cn(
              'inline-flex min-h-8 shrink-0 items-center rounded-full border px-2.5 text-xs font-semibold transition-colors',
              selectedDomain === domain
                ? 'border-primary bg-primary text-primary-foreground'
                : 'border-border bg-background text-muted-foreground hover:bg-muted hover:text-foreground',
            )"
            @click="toggleDomain(domain)"
          >
            {{ shortPillLabel(domain) }}
          </button>
        </div>

        <CommandList class="max-h-[min(440px,56dvh)] p-1">
          <template v-if="!hasQuery && !selectedDomain">
            <CommandGroup v-if="recentTerms.length">
              <div class="flex items-center justify-between px-2 py-1">
                <span class="text-xs font-medium text-muted-foreground">Terakhir dilihat</span>
                <button
                  type="button"
                  class="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[11px] font-medium text-muted-foreground hover:bg-muted hover:text-foreground"
                  @click="clearRecent"
                >
                  <X class="size-3" aria-hidden="true" />
                  Hapus
                </button>
              </div>
              <CommandItem
                v-for="entry in recentTerms"
                :key="`recent-${entry.id}`"
                :value="`recent-${entry.id}`"
                class="items-start gap-2.5 py-2.5"
                @select="openTermEntry(entry)"
              >
                <Clock class="mt-0.5 text-muted-foreground" aria-hidden="true" />
                <div class="flex min-w-0 flex-1 flex-col gap-0.5">
                  <div class="flex flex-wrap items-center gap-2">
                    <span class="font-medium text-foreground">{{ entry.term }}</span>
                    <Badge variant="outline" class="max-w-[180px] truncate text-[11px] font-medium">
                      {{ entry.domain }}
                    </Badge>
                  </div>
                </div>
              </CommandItem>
            </CommandGroup>

            <CommandSeparator v-if="recentTerms.length" />

            <CommandGroup heading="Akses cepat">
              <CommandItem value="nav-beranda" class="gap-2.5 py-2.5" @select="goTo('/')">
                <Home class="text-muted-foreground" aria-hidden="true" />
                <span class="font-medium">Beranda</span>
                <span class="ml-auto text-xs text-muted-foreground">Ringkasan jalur belajar</span>
              </CommandItem>
              <CommandItem value="nav-kuis" class="gap-2.5 py-2.5" @select="goTo('/kuis')">
                <Brain class="text-muted-foreground" aria-hidden="true" />
                <span class="font-medium">Kuis Active Recall</span>
                <span class="ml-auto text-xs text-muted-foreground">Latihan &amp; ulasan berkala</span>
              </CommandItem>
            </CommandGroup>

            <CommandSeparator />

            <CommandGroup v-if="featuredTerms.length" :heading="`Istilah populer (${totalTerms} terindeks)`">
              <CommandItem
                v-for="item in featuredTerms"
                :key="item.entry.id"
                :value="`featured-${item.entry.id}`"
                class="items-start gap-2.5 py-2.5"
                @select="openTerm(item)"
              >
                <Hash class="mt-0.5 text-accent-foreground" aria-hidden="true" />
                <div class="flex min-w-0 flex-1 flex-col gap-0.5">
                  <div class="flex flex-wrap items-center gap-2">
                    <span class="font-medium text-foreground">{{ item.entry.term }}</span>
                    <Badge variant="outline" class="max-w-[200px] truncate text-[11px] font-medium">
                      {{ item.entry.domain }}
                    </Badge>
                  </div>
                  <p v-if="item.entry.snippet" class="line-clamp-1 text-xs text-muted-foreground">
                    {{ item.entry.snippet }}
                  </p>
                </div>
              </CommandItem>
            </CommandGroup>
          </template>

          <template v-else-if="!hasQuery && selectedDomain">
            <CommandGroup :heading="`Jelajahi: ${selectedDomain}`">
              <CommandItem
                v-for="entry in domainPreviewTerms"
                :key="`browse-${entry.id}`"
                :value="`browse-${entry.id}`"
                class="items-start gap-2.5 py-2.5"
                @select="openTermEntry(entry)"
              >
                <Hash class="mt-0.5 text-accent-foreground" aria-hidden="true" />
                <div class="flex min-w-0 flex-1 flex-col gap-0.5">
                  <span class="font-medium text-foreground">{{ entry.term }}</span>
                  <p v-if="entry.snippet" class="line-clamp-1 text-xs text-muted-foreground">
                    {{ entry.snippet }}
                  </p>
                </div>
              </CommandItem>
            </CommandGroup>
          </template>

          <template v-else-if="hasResults">
            <CommandGroup v-if="termResults.length" :heading="`Istilah Glosarium (${termResults.length})`">
              <CommandItem
                v-for="item in termResults"
                :key="item.entry.id"
                :value="`term-${item.entry.id}`"
                class="items-start gap-2.5 py-2.5"
                @select="openTerm(item)"
              >
                <Hash class="mt-0.5 text-accent-foreground" aria-hidden="true" />
                <div class="flex min-w-0 flex-1 flex-col gap-0.5">
                  <div class="flex flex-wrap items-center gap-1.5">
                    <span class="font-medium text-foreground">
                      <template
                        v-for="(part, idx) in splitHighlightParts(item.entry.term, debouncedQuery)"
                        :key="`term-${item.entry.id}-${idx}-${part.match ? 'm' : 't'}`"
                      >
                        <mark
                          v-if="part.match"
                          class="rounded-xs bg-warning-soft px-0.5 text-foreground"
                        >{{ part.text }}</mark>
                        <template v-else>{{ part.text }}</template>
                      </template>
                    </span>
                    <Badge v-if="item.matchKind === 'fuzzy'" variant="secondary" class="text-[11px]">
                      Cocok mirip
                    </Badge>
                    <Badge v-else-if="item.matchKind === 'definition'" variant="outline" class="text-[11px] text-muted-foreground">
                      Di definisi
                    </Badge>
                    <Badge variant="outline" class="max-w-[190px] truncate text-[11px] font-medium">
                      {{ item.entry.domain }}
                    </Badge>
                  </div>
                  <p v-if="item.entry.snippet" class="line-clamp-1 text-xs text-muted-foreground">
                    <template
                      v-for="(part, idx) in splitHighlightParts(item.entry.snippet, debouncedQuery)"
                      :key="`snip-${item.entry.id}-${idx}-${part.match ? 'm' : 't'}`"
                    >
                      <mark
                        v-if="part.match"
                        class="rounded-xs bg-warning-soft px-0.5 text-foreground"
                      >{{ part.text }}</mark>
                      <template v-else>{{ part.text }}</template>
                    </template>
                  </p>
                </div>
              </CommandItem>
            </CommandGroup>

            <CommandSeparator v-if="termResults.length && docResults.length" />

            <CommandGroup v-if="docResults.length" :heading="`Materi & Studi Kasus (${docResults.length})`">
              <CommandItem
                v-for="doc in docResults"
                :key="doc.docId"
                :value="`doc-${doc.docId}`"
                class="items-start gap-2.5 py-2.5"
                @select="openDoc(doc)"
              >
                <BookOpen class="mt-0.5 text-muted-foreground" aria-hidden="true" />
                <div class="flex min-w-0 flex-1 flex-col gap-0.5">
                  <div class="flex flex-wrap items-center gap-1.5">
                    <span class="font-medium text-foreground">
                      <template
                        v-for="(part, idx) in splitHighlightParts(displayTitle(doc.title), debouncedQuery)"
                        :key="`doc-${doc.docId}-${idx}-${part.match ? 'm' : 't'}`"
                      >
                        <mark
                          v-if="part.match"
                          class="rounded-xs bg-warning-soft px-0.5 text-foreground"
                        >{{ part.text }}</mark>
                        <template v-else>{{ part.text }}</template>
                      </template>
                    </span>
                    <Badge variant="outline" class="text-[11px] font-medium">
                      {{ doc.section }}
                    </Badge>
                  </div>
                  <p v-if="doc.excerpt" class="line-clamp-1 text-xs text-muted-foreground">
                    {{ doc.excerpt }}
                  </p>
                </div>
              </CommandItem>
            </CommandGroup>
          </template>

          <Empty v-else class="border-0 py-10">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <Search aria-hidden="true" />
              </EmptyMedia>
              <EmptyTitle class="text-sm">Tidak ada istilah atau materi yang cocok</EmptyTitle>
              <EmptyDescription class="text-xs">
                Coba kata kunci yang lebih singkat atau istilah padanan bahasa Inggrisnya.
              </EmptyDescription>
            </EmptyHeader>
            <EmptyContent v-if="selectedDomain">
              <Button variant="outline" size="sm" @click="selectedDomain = ''">
                Reset filter domain
              </Button>
            </EmptyContent>
          </Empty>
        </CommandList>

        <div class="hidden items-center justify-between border-t border-border bg-muted/50 px-3 py-2 text-xs text-muted-foreground sm:flex">
          <div class="flex items-center gap-3">
            <span class="inline-flex items-center gap-1.5">
              <KbdGroup>
                <Kbd>↑</Kbd>
                <Kbd>↓</Kbd>
              </KbdGroup>
              <span>Navigasi</span>
            </span>
            <span class="inline-flex items-center gap-1.5">
              <Kbd>Enter</Kbd>
              <span>Buka</span>
            </span>
            <span class="inline-flex items-center gap-1.5">
              <Kbd>Esc</Kbd>
              <span>Tutup</span>
            </span>
          </div>
          <span class="tabular-nums">{{ totalTerms }} istilah</span>
        </div>
      </Command>
    </DialogContent>
  </Dialog>
</template>
