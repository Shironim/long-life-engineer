<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import { ArrowRight, BookOpen, Boxes, BrainCircuit, BriefcaseBusiness, Building2, Calculator, Cpu, Database, Globe, Layers, Network, ShieldCheck, Workflow } from 'lucide-vue-next'
import { documentByPath, documentById, documentUrl, documents } from '../lib/content'
import { useReaderState } from '../lib/reader-state'

const { completed, lastRead } = useReaderState()
const total = computed(() => documents.length)
const done = computed(() => documents.filter(doc => completed.value.has(doc.id)).length)
const resume = computed(() => lastRead.value ? documentById.get(lastRead.value) : null)
const paths = [
  { title: 'Computational Thinking', description: 'Decomposition, pattern recognition, abstraction, algorithmic thinking, evaluasi, dan studi kasus lintas bidang.', icon: BrainCircuit, page: documentByPath.get('computational-thinking/README.md'), tone: 'cyan' },
  { title: 'Data Structure', description: 'Array, hash map, stack, queue, tree, heap, dan graph beserta studi kasus nyatanya.', icon: Boxes, page: documentByPath.get('data-structure/README.md'), tone: 'blue' },
  { title: 'Algorithm', description: 'Big-O, search, two pointers, sliding window, graph, DP, hingga algoritma industri.', icon: Cpu, page: documentByPath.get('algorithm/README.md'), tone: 'violet' },
  { title: 'Math for SWE', description: 'Modulo, logaritma, kombinatorik, statistik, vektor, geometri, dan floating-point.', icon: Calculator, page: documentByPath.get('math/README.md'), tone: 'rose' },
  { title: 'Design Pattern', description: 'SOLID, factory, builder, DI, adapter, decorator, strategy, observer, dan state machine.', icon: Layers, page: documentByPath.get('design-pattern/README.md'), tone: 'amber' },
  { title: 'System Design', description: 'Alur HTTP, indexing SQL, ACID, caching, load balancing, queue, dan observability.', icon: Network, page: documentByPath.get('system-design/README.md'), tone: 'teal' },
  { title: 'Database Engineering', description: 'B-Tree vs LSM-Tree, WAL & buffer pool, MVCC/vacuum, query planner, connection pooling, dan vector/TSDB.', icon: Database, page: documentByPath.get('database-engineering/README.md'), tone: 'cyan' },
  { title: 'Data Engineering', description: 'OLTP vs OLAP, Parquet, star schema & SCD, ETL/ELT, CDC, streaming, lakehouse, dan data quality.', icon: Workflow, page: documentByPath.get('data-engineering/README.md'), tone: 'amber' },
  { title: 'OS, Concurrency & Testing', description: 'Virtual memory, CPU cache, epoll/event loop, mutex/deadlock, worker pool, test doubles, dan deterministic testing.', icon: ShieldCheck, page: documentByPath.get('systems-concurrency-testing/README.md'), tone: 'rose' },
  { title: 'Frontend Engineering', description: 'Rendering pipeline, event loop & web workers, state/async flow, Core Web Vitals, dan browser security.', icon: Globe, page: documentByPath.get('frontend-engineering/README.md'), tone: 'indigo' },
  { title: 'Study Case', description: 'Bedah arsitektur WhatsApp, Discord, Gmail, Uber/Gojek, dan Stripe di skala industri.', icon: Building2, page: documentByPath.get('study-case/README.md'), tone: 'emerald' },
  { title: 'Interview SWE', description: 'Strategi coding interview, work trial, system design playbook, code review, dan STAR behavioral.', icon: BriefcaseBusiness, page: documentByPath.get('interview-swe/README.md'), tone: 'indigo' },
  { title: 'Glossary', description: 'Kamus istilah teknis SWE lintas bidang: arsitektur kode, backend & data, DevOps, UI/UX, hingga kolaborasi tim.', icon: BookOpen, page: documentByPath.get('glossary/README.md'), tone: 'slate' },
]
</script>

<template>
  <main class="home-page">
    <div class="hero-mark">RUANG BELAJAR</div>
    <h1>Belajar pelan-pelan,<br /><span>kuatkan fundamental SWE.</span></h1>
    <p class="hero-copy">Teori, cara berpikir komputasional, mekanisme di balik layar, contoh pseudocode hingga kode nyata, dan studi kasus produksi.</p>

    <div class="hero-actions">
      <RouterLink v-if="paths[0].page" :to="documentUrl(paths[0].page)" class="primary-button">
        Mulai dari Computational Thinking <ArrowRight :size="18" aria-hidden="true" />
      </RouterLink>
      <RouterLink v-if="resume" :to="documentUrl(resume)" class="secondary-button">
        Lanjutkan bacaan
      </RouterLink>
    </div>

    <div class="home-stats" aria-label="Progres belajar">
      <div><strong>{{ total }}</strong><span>materi tersedia</span></div>
      <div><strong>{{ done }}</strong><span>selesai dibaca</span></div>
      <div><strong>{{ paths.length }}</strong><span>jalur & studi kasus</span></div>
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
