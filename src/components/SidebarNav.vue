<script setup lang="ts">
import { computed, shallowRef } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import { BookOpen, Check, Search } from 'lucide-vue-next'
import { documentUrl, searchDocuments, sections, type DocumentPage, type Section } from '../lib/content'
import { useReaderState } from '../lib/reader-state'

defineEmits<{ navigate: [] }>()

const route = useRoute()
const { completed } = useReaderState()
const query = shallowRef('')
const filtered = computed(() => new Set(searchDocuments(query.value).map(doc => doc.id)))
const visibleSections = computed(() => sections
  .map(section => ({ ...section, pages: section.pages.filter(doc => filtered.value.has(doc.id)) }))
  .filter(section => section.pages.length))

function progress(name: Section): string {
  const pages = sections.find(section => section.name === name)?.pages || []
  const done = pages.filter(page => completed.value.has(page.id)).length
  return `${done}/${pages.length}`
}

function isActive(page: DocumentPage): boolean {
  return route.params.id === page.id
}
</script>

<template>
  <div class="sidebar-content">
    <div class="sidebar-intro">
      <span class="eyebrow">PERPUSTAKAAN</span>
      <p>Belajar satu konsep, lalu lihat bagaimana konsep itu dipakai.</p>
    </div>

    <label class="search-field">
      <Search :size="18" aria-hidden="true" />
      <span class="sr-only">Cari materi</span>
      <input v-model="query" type="search" placeholder="Cari materi..." autocomplete="off" />
    </label>

    <nav aria-label="Daftar materi" class="section-list">
      <div v-for="section in visibleSections" :key="section.name" class="sidebar-section">
        <div class="sidebar-section-title">
          <span>{{ section.name }}</span>
          <span>{{ progress(section.name) }}</span>
        </div>
        <ul>
          <li v-for="page in section.pages" :key="page.id">
            <RouterLink
              :to="documentUrl(page)"
              class="lesson-link"
              :class="{ active: isActive(page) }"
              :aria-current="isActive(page) ? 'page' : undefined"
              @click="$emit('navigate')"
            >
              <Check v-if="completed.has(page.id)" :size="15" class="lesson-check" aria-label="Selesai" />
              <BookOpen v-else :size="15" class="lesson-book" aria-hidden="true" />
              <span>{{ page.title }}</span>
            </RouterLink>
          </li>
        </ul>
      </div>
      <p v-if="!visibleSections.length" class="empty-search">Tidak ada materi yang cocok.</p>
    </nav>
  </div>
</template>
