<script setup lang="ts">
import { BookOpen, Hash } from 'lucide-vue-next'
import { Badge } from '@/components/ui/badge'
import { CommandGroup, CommandItem, CommandSeparator } from '@/components/ui/command'
import { displayTitle } from '@/lib/content'
import {
  splitHighlightParts,
  type DocumentSearchResult,
  type TermSearchResult,
} from '@/lib/term-search'

defineProps<{
  query: string
  termResults: TermSearchResult[]
  docResults: DocumentSearchResult[]
}>()

const emit = defineEmits<{
  selectTerm: [item: TermSearchResult]
  selectDoc: [doc: DocumentSearchResult]
}>()
</script>

<template>
  <CommandGroup v-if="termResults.length" :heading="`Istilah Glosarium (${termResults.length})`">
    <CommandItem
      v-for="item in termResults"
      :key="item.entry.id"
      :value="`term-${item.entry.id}`"
      class="items-start gap-2.5 py-2.5"
      @select="emit('selectTerm', item)"
    >
      <Hash class="mt-0.5 text-accent-foreground" aria-hidden="true" />
      <div class="flex min-w-0 flex-1 flex-col gap-0.5">
        <div class="flex flex-wrap items-center gap-1.5">
          <span class="font-medium text-foreground">
            <template
              v-for="(part, idx) in splitHighlightParts(item.entry.term, query)"
              :key="`term-${item.entry.id}-${idx}-${part.match ? 'm' : 't'}`"
            >
              <mark v-if="part.match" class="rounded-xs bg-warning-soft px-0.5 text-foreground">{{
                part.text
              }}</mark>
              <template v-else>{{ part.text }}</template>
            </template>
          </span>
          <Badge v-if="item.matchKind === 'fuzzy'" variant="secondary" class="text-[11px]">
            Cocok mirip
          </Badge>
          <Badge
            v-else-if="item.matchKind === 'definition'"
            variant="outline"
            class="text-[11px] text-muted-foreground"
          >
            Di definisi
          </Badge>
          <Badge variant="outline" class="max-w-[190px] truncate text-[11px] font-medium">
            {{ item.entry.domain }}
          </Badge>
        </div>
        <p v-if="item.entry.snippet" class="line-clamp-1 text-xs text-muted-foreground">
          <template
            v-for="(part, idx) in splitHighlightParts(item.entry.snippet, query)"
            :key="`snip-${item.entry.id}-${idx}-${part.match ? 'm' : 't'}`"
          >
            <mark v-if="part.match" class="rounded-xs bg-warning-soft px-0.5 text-foreground">{{
              part.text
            }}</mark>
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
      @select="emit('selectDoc', doc)"
    >
      <BookOpen class="mt-0.5 text-muted-foreground" aria-hidden="true" />
      <div class="flex min-w-0 flex-1 flex-col gap-0.5">
        <div class="flex flex-wrap items-center gap-1.5">
          <span class="font-medium text-foreground">
            <template
              v-for="(part, idx) in splitHighlightParts(displayTitle(doc.title), query)"
              :key="`doc-${doc.docId}-${idx}-${part.match ? 'm' : 't'}`"
            >
              <mark v-if="part.match" class="rounded-xs bg-warning-soft px-0.5 text-foreground">{{
                part.text
              }}</mark>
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
