<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import { ArrowRight, BookMarked, Boxes, Network } from 'lucide-vue-next'
import { documentByPath, documentById, documentUrl, documents } from '../lib/content'
import { useReaderState } from '../lib/reader-state'

const { completed, lastRead } = useReaderState()
const total = computed(() => documents.length)
const done = computed(() => documents.filter(doc => completed.value.has(doc.id)).length)
const resume = computed(() => lastRead.value ? documentById.get(lastRead.value) : null)
const paths = [
  { title: 'DSA per materi', description: 'Mulai dari kompleksitas, lanjut ke struktur data dan pola algoritma.', icon: Boxes, page: documentByPath.get('DSA/README.md'), tone: 'blue' },
  { title: 'Jalur empat minggu', description: 'Hubungkan DSA dengan alur request, database, dan transaksi.', icon: BookMarked, page: documentByPath.get('belajar/README.md'), tone: 'violet' },
  { title: 'System Design', description: 'Pelajari fondasi jaringan, database, dan latihan studi kasus.', icon: Network, page: documentByPath.get('System Design/panduan-belajar/README.md'), tone: 'teal' },
]
</script>

<template>
  <main class="home-page">
    <div class="hero-mark">RUANG BELAJAR</div>
    <h1>Belajar pelan-pelan,<br /><span>pahami sampai akar.</span></h1>
    <p class="hero-copy">Materi DSA dan System Design dalam satu tempat. Baca konsepnya, ikuti contoh yang berubah, lalu uji pemahamanmu dengan latihan.</p>

    <div class="hero-actions">
      <RouterLink v-if="paths[0].page" :to="documentUrl(paths[0].page)" class="primary-button">
        Mulai dari DSA <ArrowRight :size="18" aria-hidden="true" />
      </RouterLink>
      <RouterLink v-if="resume" :to="documentUrl(resume)" class="secondary-button">
        Lanjutkan bacaan
      </RouterLink>
    </div>

    <div class="home-stats" aria-label="Progres belajar">
      <div><strong>{{ total }}</strong><span>materi tersedia</span></div>
      <div><strong>{{ done }}</strong><span>selesai dibaca</span></div>
      <div><strong>3</strong><span>jalur belajar</span></div>
    </div>

    <section class="home-section" aria-labelledby="choose-title">
      <div class="section-heading">
        <div><span class="eyebrow">PILIH JALURMU</span><h2 id="choose-title">Mulai dari mana?</h2></div>
        <p>Kamu bisa berpindah jalur kapan saja. Progres tersimpan di browser ini.</p>
      </div>
      <div class="path-grid">
        <RouterLink v-for="path in paths" :key="path.title" :to="path.page ? documentUrl(path.page) : '/'" class="path-card" :class="`tone-${path.tone}`">
          <div class="path-icon"><component :is="path.icon" :size="24" aria-hidden="true" /></div>
          <h3>{{ path.title }}</h3>
          <p>{{ path.description }}</p>
          <span class="path-action">Buka materi <ArrowRight :size="16" aria-hidden="true" /></span>
        </RouterLink>
      </div>
    </section>
  </main>
</template>
