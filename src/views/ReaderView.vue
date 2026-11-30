<script setup lang="ts">
import { computed, shallowRef, watch } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import { ArrowLeft, ArrowRight, Check, Clock3, House } from 'lucide-vue-next'
import MarkdownArticle, { type ArticleHeading } from '../components/MarkdownArticle.vue'
import { documentById, documentUrl, documents } from '../lib/content'
import { useReaderState } from '../lib/reader-state'

const route = useRoute()
const { completed, toggleComplete, rememberRead } = useReaderState()
const page = computed(() => documentById.get(String(route.params.id || '')))
const section = computed(() => typeof route.query.bagian === 'string' ? route.query.bagian : undefined)
const headings = shallowRef<ArticleHeading[]>([])
const pageIndex = computed(() => documents.findIndex(doc => doc.id === page.value?.id))
const previous = computed(() => pageIndex.value > 0 ? documents[pageIndex.value - 1] : null)
const next = computed(() => pageIndex.value >= 0 ? documents[pageIndex.value + 1] || null : null)

watch(page, doc => {
  headings.value = []
  if (doc) rememberRead(doc.id)
}, { immediate: true })
</script>

<template>
  <main v-if="page" class="reader-page">
    <div class="reader-main">
      <nav aria-label="Breadcrumb" class="breadcrumb">
        <RouterLink to="/"><House :size="16" aria-hidden="true" /> Beranda</RouterLink>
        <span aria-hidden="true">/</span>
        <span>{{ page.section }}</span>
      </nav>

      <header class="reader-header">
        <div class="reader-kicker">{{ page.section }} <span aria-hidden="true">·</span> {{ page.path }}</div>
        <h1>{{ page.title }}</h1>
        <div class="reader-meta">
          <span><Clock3 :size="16" aria-hidden="true" /> ± {{ page.minutes }} menit baca</span>
          <button type="button" class="complete-button" :class="{ done: completed.has(page.id) }" @click="toggleComplete(page.id)">
            <Check :size="16" aria-hidden="true" />
            {{ completed.has(page.id) ? 'Sudah dibaca' : 'Tandai selesai' }}
          </button>
        </div>
      </header>

      <MarkdownArticle :page="page" :section="section" @headings="headings = $event" />

      <nav class="reader-pagination" aria-label="Materi sebelum dan sesudah">
        <RouterLink v-if="previous" :to="documentUrl(previous)" class="page-step previous">
          <ArrowLeft :size="18" aria-hidden="true" /><span><small>Sebelumnya</small><strong>{{ previous.title }}</strong></span>
        </RouterLink>
        <div v-else />
        <RouterLink v-if="next" :to="documentUrl(next)" class="page-step next">
          <span><small>Berikutnya</small><strong>{{ next.title }}</strong></span><ArrowRight :size="18" aria-hidden="true" />
        </RouterLink>
      </nav>
    </div>

    <aside v-if="headings.length" class="toc" aria-label="Isi halaman">
      <div class="toc-title">DI HALAMAN INI</div>
      <nav>
        <RouterLink v-for="heading in headings" :key="heading.id" :to="documentUrl(page, heading.id)" :class="{ nested: heading.level === 3 }">
          {{ heading.text }}
        </RouterLink>
      </nav>
    </aside>
  </main>

  <main v-else class="not-found">
    <h1>Materi tidak ditemukan</h1>
    <p>Tautan ini mungkin sudah berubah. Buka daftar materi untuk memilih bacaan lain.</p>
    <RouterLink to="/" class="primary-button">Kembali ke beranda</RouterLink>
  </main>
</template>
