<script setup lang="ts">
import { shallowRef, watch } from 'vue'
import { RouterLink } from 'vue-router'
import { ChevronDown, List } from 'lucide-vue-next'
import { documentUrl, type ArticleHeading, type DocumentPage } from '@/lib/content'
import { cn } from '@/lib/utils'

const props = defineProps<{
  page: DocumentPage
  headings: ArticleHeading[]
  activeHeadingId: string
  variant: 'mobile' | 'desktop'
}>()

const mobileOpen = shallowRef(false)

watch(
  () => props.page.id,
  () => {
    mobileOpen.value = false
  },
)
</script>

<template>
  <div
    v-if="variant === 'mobile' && headings.length"
    class="mb-7 overflow-hidden rounded-xl border border-border bg-muted/40 xl:hidden"
  >
    <button
      type="button"
      :aria-expanded="mobileOpen"
      class="flex min-h-11 w-full items-center justify-between gap-2 px-4 py-2.5 text-left text-sm font-semibold text-foreground"
      @click="mobileOpen = !mobileOpen"
    >
      <span class="inline-flex items-center gap-2">
        <List class="size-4 text-accent-foreground" aria-hidden="true" />
        Di halaman ini ({{ headings.length }})
      </span>
      <ChevronDown
        :class="cn('size-4 text-muted-foreground transition-transform', mobileOpen && 'rotate-180')"
        aria-hidden="true"
      />
    </button>

    <nav
      v-show="mobileOpen"
      class="flex max-h-72 flex-col gap-0.5 overflow-y-auto border-t border-border px-2 py-2"
      aria-label="Isi halaman"
    >
      <RouterLink
        v-for="heading in headings"
        :key="heading.id"
        :to="documentUrl(page, heading.id)"
        :aria-current="activeHeadingId === heading.id ? 'true' : undefined"
        :class="
          cn(
            'flex min-h-10 items-center rounded-lg px-3 py-2 text-[13.5px] leading-snug no-underline transition-colors',
            heading.level === 3 && 'pl-6',
            activeHeadingId === heading.id
              ? 'bg-accent font-semibold text-accent-foreground'
              : 'text-muted-foreground hover:bg-muted hover:text-foreground',
          )
        "
        @click="mobileOpen = false"
      >
        {{ heading.text }}
      </RouterLink>
    </nav>
  </div>

  <aside
    v-else-if="variant === 'desktop' && headings.length"
    class="sticky top-24 hidden max-h-[calc(100dvh-8rem)] self-start overflow-y-auto border-l border-border pl-4 xl:block"
    aria-label="Isi halaman"
  >
    <div class="mb-3 text-xs font-extrabold tracking-[0.12em] text-muted-foreground">
      DI HALAMAN INI
    </div>
    <nav class="flex flex-col gap-0.5">
      <RouterLink
        v-for="heading in headings"
        :key="heading.id"
        :to="documentUrl(page, heading.id)"
        :aria-current="activeHeadingId === heading.id ? 'true' : undefined"
        :class="
          cn(
            'rounded-r-md py-1.5 pr-1 text-[13px] leading-snug no-underline transition-colors',
            heading.level === 3 && 'pl-3',
            activeHeadingId === heading.id
              ? '-ml-[17px] border-l-2 border-primary pl-[15px] font-semibold text-accent-foreground'
              : 'text-muted-foreground hover:text-accent-foreground',
            heading.level === 3 && activeHeadingId === heading.id && 'pl-[27px]',
          )
        "
      >
        {{ heading.text }}
      </RouterLink>
    </nav>
  </aside>
</template>
