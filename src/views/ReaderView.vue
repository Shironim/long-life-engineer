<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, shallowRef, watch } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import { useEventListener } from '@vueuse/core'
import { ArrowLeft, ArrowRight, ArrowUp, BookX, Brain, Check, Clock3, House } from 'lucide-vue-next'
import MarkdownArticle from '@/components/MarkdownArticle.vue'
import ReaderToc from '@/components/ReaderToc.vue'
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb'
import { Button } from '@/components/ui/button'
import { Card, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/components/ui/empty'
import { Separator } from '@/components/ui/separator'
import {
  type ArticleHeading,
  displayTitle,
  documentById,
  documentUrl,
  documents,
} from '@/lib/content'
import { getQuizCountForDoc } from '@/lib/quiz-content'
import { useReaderState } from '@/lib/reader-state'
import { cn } from '@/lib/utils'

const route = useRoute()
const { completed, toggleComplete, rememberRead } = useReaderState()

const page = computed(() => documentById.get(String(route.params.id || '')))
const quizCount = computed(() => (page.value ? getQuizCountForDoc(page.value.id) : 0))
const section = computed(() =>
  typeof route.query.bagian === 'string' ? route.query.bagian : undefined,
)
const highlight = computed(() =>
  typeof route.query.cari === 'string' ? route.query.cari : undefined,
)
const headings = shallowRef<ArticleHeading[]>([])
const activeHeadingId = shallowRef('')
const readProgress = shallowRef(0)
const showBackToTop = shallowRef(false)

const pageIndex = computed(() => documents.findIndex((doc) => doc.id === page.value?.id))
const previous = computed(() => (pageIndex.value > 0 ? documents[pageIndex.value - 1] : null))
const next = computed(() => (pageIndex.value >= 0 ? documents[pageIndex.value + 1] || null : null))
const isDone = computed(() => (page.value ? completed.value.has(page.value.id) : false))

let headingObserver: IntersectionObserver | undefined

function disconnectHeadingObserver(): void {
  headingObserver?.disconnect()
  headingObserver = undefined
}

function setupScrollSpy(): void {
  disconnectHeadingObserver()
  if (!headings.value.length) {
    activeHeadingId.value = ''
    return
  }
  const elements = headings.value
    .map((item) => document.getElementById(item.id))
    .filter((el): el is HTMLElement => el !== null)
  if (!elements.length) return

  if (!activeHeadingId.value) {
    activeHeadingId.value = elements[0].id
  }

  headingObserver = new IntersectionObserver(
    (entries) => {
      const visible = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)
      if (visible[0]?.target?.id) {
        activeHeadingId.value = visible[0].target.id
      }
    },
    { rootMargin: '-88px 0px -68% 0px', threshold: [0, 1] },
  )

  for (const el of elements) {
    headingObserver.observe(el)
  }
}

function updateScrollMetrics(): void {
  const scrollTop = window.scrollY || document.documentElement.scrollTop || 0
  const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight)
  readProgress.value = maxScroll > 0 ? Math.min(1, Math.max(0, scrollTop / maxScroll)) : 0
  showBackToTop.value = scrollTop > 520
}

function scrollToTop(): void {
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

useEventListener(window, 'scroll', updateScrollMetrics, { passive: true })
useEventListener(window, 'resize', updateScrollMetrics, { passive: true })

watch(
  page,
  (doc) => {
    headings.value = []
    activeHeadingId.value = ''
    if (doc) rememberRead(doc.id)
    void nextTick(updateScrollMetrics)
  },
  { immediate: true },
)

watch(
  section,
  (id) => {
    if (id) activeHeadingId.value = id
  },
  { immediate: true },
)

watch(headings, async () => {
  await nextTick()
  setupScrollSpy()
  updateScrollMetrics()
})

onMounted(() => {
  updateScrollMetrics()
})

onBeforeUnmount(() => {
  disconnectHeadingObserver()
})
</script>

<template>
  <div
    v-if="page"
    class="mx-auto grid w-full max-w-[1040px] grid-cols-1 justify-center gap-10 pb-10 xl:grid-cols-[minmax(0,780px)_210px] xl:gap-10"
  >
    <!-- Reading progress bar pinned right beneath fixed header -->
    <div
      class="pointer-events-none fixed inset-x-0 top-16 z-40 h-0.5 bg-transparent"
      role="progressbar"
      aria-label="Progres baca halaman"
      :aria-valuenow="Math.round(readProgress * 100)"
      aria-valuemin="0"
      aria-valuemax="100"
    >
      <div
        class="h-full w-full origin-left bg-primary transition-transform duration-150"
        :style="{ transform: `scaleX(${readProgress})` }"
      />
    </div>

    <div class="min-w-0">
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink as-child>
              <RouterLink to="/" class="inline-flex min-h-7 items-center gap-1.5 py-1">
                <House class="size-4" aria-hidden="true" />
                Beranda
              </RouterLink>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage class="inline-flex min-h-7 items-center py-1">{{
              page.section
            }}</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      <header class="my-8 flex flex-col gap-4 border-b border-border pb-7">
        <div
          class="text-xs font-extrabold tracking-[0.09em] text-accent-foreground uppercase [overflow-wrap:anywhere]"
        >
          {{ page.section }} <span class="mx-1" aria-hidden="true">·</span> {{ page.path }}
        </div>
        <h1
          class="text-3xl font-extrabold leading-[1.16] tracking-tight sm:text-4xl lg:text-[44px]"
        >
          {{ displayTitle(page.title) }}
        </h1>
        <div
          class="flex flex-wrap items-center justify-between gap-4 pt-1 text-sm text-muted-foreground"
        >
          <span class="inline-flex items-center gap-1.5">
            <Clock3 class="size-4" aria-hidden="true" />
            ± {{ page.minutes }} menit baca
          </span>

          <Button
            :variant="isDone ? 'outline' : 'secondary'"
            size="sm"
            :class="
              cn(
                'min-h-11 px-4 sm:min-h-8 sm:px-3',
                isDone &&
                  'border-success-border bg-success-soft text-success hover:bg-success-soft/80 hover:text-success',
              )
            "
            @click="toggleComplete(page.id)"
          >
            <Check data-icon="inline-start" aria-hidden="true" />
            {{ isDone ? 'Sudah dibaca' : 'Tandai selesai' }}
          </Button>
        </div>
      </header>

      <ReaderToc
        :page="page"
        :headings="headings"
        :active-heading-id="activeHeadingId"
        variant="mobile"
      />

      <MarkdownArticle
        :page="page"
        :section="section"
        :highlight="highlight"
        @headings="headings = $event"
      />

      <Card v-if="quizCount > 0" class="mt-11">
        <div class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <CardHeader class="flex-1 gap-1.5">
            <span class="text-xs font-extrabold tracking-[0.16em] text-accent-foreground"
              >ACTIVE RECALL</span
            >
            <CardTitle class="text-xl tracking-tight">Uji pemahaman materi ini</CardTitle>
            <CardDescription>
              Ada {{ quizCount }} soal recall &amp; skenario terhubung ke materi ini untuk mengecek
              ingatan tanpa mengintip catatan.
            </CardDescription>
          </CardHeader>
          <CardFooter class="pt-0 sm:pt-6">
            <Button as-child size="lg">
              <RouterLink :to="{ path: '/kuis', query: { doc: page.id } }">
                <Brain data-icon="inline-start" aria-hidden="true" />
                Mulai kuis ({{ quizCount }})
              </RouterLink>
            </Button>
          </CardFooter>
        </div>
      </Card>

      <Separator class="mt-14 mb-6" />

      <nav class="grid grid-cols-1 gap-3.5 sm:grid-cols-2" aria-label="Materi sebelum dan sesudah">
        <RouterLink v-if="previous" :to="documentUrl(previous)" class="group block no-underline">
          <Card
            class="flex min-h-20 flex-row items-center gap-3 p-4 transition-colors group-hover:border-primary"
          >
            <ArrowLeft class="size-4 shrink-0 text-accent-foreground" aria-hidden="true" />
            <div class="flex min-w-0 flex-col gap-1">
              <span class="text-xs text-muted-foreground">Sebelumnya</span>
              <strong class="truncate text-sm font-semibold text-foreground">{{
                displayTitle(previous.title)
              }}</strong>
            </div>
          </Card>
        </RouterLink>
        <div v-else />

        <RouterLink v-if="next" :to="documentUrl(next)" class="group block no-underline">
          <Card
            class="flex min-h-20 flex-row items-center justify-end gap-3 p-4 text-right transition-colors group-hover:border-primary"
          >
            <div class="flex min-w-0 flex-col gap-1">
              <span class="text-xs text-muted-foreground">Berikutnya</span>
              <strong class="truncate text-sm font-semibold text-foreground">{{
                displayTitle(next.title)
              }}</strong>
            </div>
            <ArrowRight class="size-4 shrink-0 text-accent-foreground" aria-hidden="true" />
          </Card>
        </RouterLink>
      </nav>
    </div>

    <ReaderToc
      :page="page"
      :headings="headings"
      :active-heading-id="activeHeadingId"
      variant="desktop"
    />

    <!-- Back to top floating button -->
    <Button
      v-show="showBackToTop"
      variant="outline"
      size="icon-lg"
      class="fixed right-5 bottom-[calc(1.25rem+env(safe-area-inset-bottom))] z-30 size-11 rounded-full bg-card shadow-md"
      aria-label="Kembali ke atas"
      @click="scrollToTop"
    >
      <ArrowUp aria-hidden="true" />
    </Button>
  </div>

  <div v-else class="mx-auto flex w-full max-w-2xl flex-1 items-center justify-center py-12">
    <Empty>
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <BookX aria-hidden="true" />
        </EmptyMedia>
        <EmptyTitle>Materi tidak ditemukan</EmptyTitle>
        <EmptyDescription
          >Tautan ini mungkin sudah berubah. Buka daftar materi untuk memilih bacaan
          lain.</EmptyDescription
        >
      </EmptyHeader>
      <EmptyContent>
        <Button as-child>
          <RouterLink to="/">Kembali ke beranda</RouterLink>
        </Button>
      </EmptyContent>
    </Empty>
  </div>
</template>
