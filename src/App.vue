<script setup lang="ts">
import { onMounted, shallowRef, watch } from 'vue'
import { RouterLink, RouterView, useRoute } from 'vue-router'
import { BookOpenText, Brain, Code2, Layers, Menu, Moon, Search, Sun } from 'lucide-vue-next'
import SearchPalette from '@/components/SearchPalette.vue'
import SidebarNav from '@/components/SidebarNav.vue'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Kbd } from '@/components/ui/kbd'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import { Toaster } from '@/components/ui/sonner'
import { documents } from '@/lib/content'
import { useQuizState } from '@/lib/quiz-state'
import { useReaderState } from '@/lib/reader-state'
import { cn } from '@/lib/utils'

const route = useRoute()
const menuOpen = shallowRef(false)
const searchOpen = shallowRef(false)
const isMac = shallowRef(false)
const { theme, readStored, toggleTheme } = useReaderState()
const { dueReviewCount, readQuizStored } = useQuizState()

watch(
  () => route.fullPath,
  () => {
    menuOpen.value = false
  },
)

onMounted(() => {
  readStored()
  readQuizStored()
  isMac.value = /Mac|iPhone|iPad|iPod/i.test(navigator.userAgent)
})
</script>

<template>
  <div class="min-h-dvh bg-background text-foreground">
    <a
      href="#main-content"
      class="fixed -top-16 left-3 z-50 rounded-md border border-primary bg-card px-4 py-2 text-sm font-medium text-foreground focus:top-3"
    >
      Lewati ke konten
    </a>

    <header
      class="fixed inset-x-0 top-0 z-40 flex h-16 items-center gap-2 border-b border-border bg-card px-3 sm:gap-3 sm:px-4 lg:px-7"
    >
      <Button
        variant="outline"
        size="icon"
        class="size-11 lg:hidden"
        :aria-expanded="menuOpen"
        aria-label="Buka daftar materi"
        @click="menuOpen = true"
      >
        <Menu />
      </Button>

      <RouterLink
        to="/"
        class="inline-flex min-h-11 items-center gap-2.5 text-lg font-extrabold tracking-tight whitespace-nowrap text-foreground no-underline sm:min-h-0 sm:text-xl"
        aria-label="Ruang Belajar, beranda"
      >
        <span
          class="grid size-8 place-items-center rounded-lg bg-primary text-primary-foreground sm:size-8.5"
        >
          <BookOpenText class="size-5" aria-hidden="true" />
        </span>
        <span>ruang<span class="text-accent-foreground">belajar</span></span>
      </RouterLink>

      <div class="ml-auto flex items-center gap-1.5 sm:gap-3">
        <Button
          variant="outline"
          size="icon"
          class="size-11 sm:hidden"
          aria-label="Cari istilah dan materi"
          @click="searchOpen = true"
        >
          <Search aria-hidden="true" />
        </Button>

        <Button
          variant="outline"
          size="sm"
          class="hidden min-w-[172px] justify-between gap-2 text-muted-foreground sm:inline-flex md:min-w-[220px]"
          aria-label="Cari istilah dan materi"
          @click="searchOpen = true"
        >
          <span class="inline-flex items-center gap-1.5">
            <Search aria-hidden="true" />
            <span>Cari istilah...</span>
          </span>
          <Kbd>{{ isMac ? '⌘K' : 'Ctrl K' }}</Kbd>
        </Button>

        <Button
          as-child
          :variant="route.path === '/kuis' ? 'secondary' : 'outline'"
          size="sm"
          :class="
            cn(
              'min-h-11 min-w-11 px-3 sm:min-h-8 sm:min-w-0',
              route.path === '/kuis' && 'border border-primary/40 text-accent-foreground',
            )
          "
        >
          <RouterLink
            to="/kuis"
            :aria-label="dueReviewCount > 0 ? `Kuis (${dueReviewCount} jatuh tempo)` : 'Kuis'"
          >
            <Brain data-icon="inline-start" aria-hidden="true" />
            <span class="hidden sm:inline">Kuis</span>
            <Badge v-if="dueReviewCount > 0" class="tabular-nums" :aria-hidden="true">
              {{ dueReviewCount }}
            </Badge>
          </RouterLink>
        </Button>

        <Button
          as-child
          :variant="route.path === '/flashcard' ? 'secondary' : 'outline'"
          size="sm"
          class="hidden min-h-8 px-3 md:inline-flex"
        >
          <RouterLink to="/flashcard">
            <Layers data-icon="inline-start" aria-hidden="true" />
            <span>Flashcard</span>
          </RouterLink>
        </Button>

        <Button
          as-child
          :variant="route.path === '/latihan' ? 'secondary' : 'outline'"
          size="sm"
          class="hidden min-h-8 px-3 md:inline-flex"
        >
          <RouterLink to="/latihan">
            <Code2 data-icon="inline-start" aria-hidden="true" />
            <span>Latihan</span>
          </RouterLink>
        </Button>

        <span class="hidden text-sm text-muted-foreground sm:inline">
          {{ documents.length }} materi
        </span>

        <Button
          variant="outline"
          size="icon"
          class="size-11 sm:size-9"
          :aria-label="theme === 'light' ? 'Aktifkan tema gelap' : 'Aktifkan tema terang'"
          @click="toggleTheme"
        >
          <Moon v-if="theme === 'light'" aria-hidden="true" />
          <Sun v-else aria-hidden="true" />
        </Button>
      </div>
    </header>

    <Sheet v-model:open="menuOpen">
      <SheetContent side="left" class="flex w-[min(340px,88vw)] flex-col gap-0 p-0">
        <SheetHeader class="sr-only">
          <SheetTitle>Daftar materi</SheetTitle>
          <SheetDescription
            >Pilih materi fundamental Software Engineering untuk dibaca.</SheetDescription
          >
        </SheetHeader>
        <div class="flex gap-2 border-b border-border p-3 md:hidden">
          <Button as-child variant="outline" size="sm" class="flex-1" @click="menuOpen = false">
            <RouterLink to="/flashcard">
              <Layers data-icon="inline-start" aria-hidden="true" />
              Flashcard
            </RouterLink>
          </Button>
          <Button as-child variant="outline" size="sm" class="flex-1" @click="menuOpen = false">
            <RouterLink to="/latihan">
              <Code2 data-icon="inline-start" aria-hidden="true" />
              Latihan Kode
            </RouterLink>
          </Button>
        </div>
        <SidebarNav @navigate="menuOpen = false" />
      </SheetContent>
    </Sheet>

    <aside
      id="lesson-sidebar"
      class="fixed inset-y-0 left-0 top-16 z-30 hidden w-[286px] border-r border-sidebar-border bg-sidebar lg:block"
    >
      <SidebarNav />
    </aside>

    <div class="flex min-h-dvh flex-col pt-16 lg:pl-[286px]">
      <main id="main-content" class="flex min-w-0 flex-1 flex-col sm:px-4 sm:py-5 lg:px-6 lg:py-6">
        <div
          class="mx-auto flex w-full min-w-0 max-w-[1230px] flex-1 flex-col bg-card px-4 pt-6 pb-[calc(1.5rem+env(safe-area-inset-bottom))] text-card-foreground sm:rounded-2xl sm:border sm:border-border sm:px-8 sm:py-9 sm:shadow-xs lg:px-10 lg:py-10"
        >
          <RouterView />
        </div>
      </main>
    </div>

    <SearchPalette v-model:open="searchOpen" />
    <Toaster position="bottom-right" :theme="theme" />
  </div>
</template>
