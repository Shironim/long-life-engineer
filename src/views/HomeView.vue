<script setup lang="ts">
import { computed, type Component } from 'vue'
import { RouterLink } from 'vue-router'
import {
  ArrowRight,
  BookOpen,
  Bot,
  Boxes,
  Brain,
  BrainCircuit,
  BriefcaseBusiness,
  Building2,
  Calculator,
  CloudCog,
  Code2,
  Compass,
  Cpu,
  Database,
  FlaskConical,
  Gauge,
  Globe,
  Layers,
  Lock,
  Network,
  ShieldCheck,
  Smartphone,
  Terminal,
  Workflow,
  Wrench,
} from 'lucide-vue-next'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { Separator } from '@/components/ui/separator'
import {
  documentById,
  documentByPath,
  documentUrl,
  documents,
  sections,
  type DocumentPage,
  type Section,
} from '@/lib/content'
import { quizManifest } from '@/lib/quiz-content'
import { useQuizState } from '@/lib/quiz-state'
import { useReaderState } from '@/lib/reader-state'

interface LearningPathItem {
  title: string
  section: Section
  description: string
  icon: Component
  page: DocumentPage | undefined
}

const { completed, lastRead } = useReaderState()
const { dueReviewCount } = useQuizState()

const total = computed(() => documents.length)
const done = computed(() => documents.filter((doc) => completed.value.has(doc.id)).length)
const resume = computed(() => (lastRead.value ? documentById.get(lastRead.value) : null))

function sectionProgress(section: Section): { done: number; total: number; percent: number } {
  const sec = sections.find((s) => s.name === section)
  const pages = sec?.pages ?? []
  if (pages.length === 0) return { done: 0, total: 0, percent: 0 }
  const count = pages.filter((p) => completed.value.has(p.id)).length
  return { done: count, total: pages.length, percent: Math.round((count / pages.length) * 100) }
}

const paths: LearningPathItem[] = [
  {
    title: 'Computational Thinking',
    section: 'Computational Thinking',
    description:
      'Decomposition, pattern recognition, abstraction, algorithmic thinking, evaluasi, dan studi kasus lintas bidang.',
    icon: BrainCircuit,
    page: documentByPath.get('computational-thinking/README.md'),
  },
  {
    title: 'Data Structure',
    section: 'Data Structure',
    description:
      'Array, hash map, stack, queue, tree, heap, dan graph beserta studi kasus nyatanya.',
    icon: Boxes,
    page: documentByPath.get('data-structure/README.md'),
  },
  {
    title: 'Algorithm',
    section: 'Algorithm',
    description:
      'Big-O, search, two pointers, sliding window, graph, DP, hingga algoritma industri.',
    icon: Cpu,
    page: documentByPath.get('algorithm/README.md'),
  },
  {
    title: 'Math for SWE',
    section: 'Math',
    description:
      'Modulo, logaritma, kombinatorik, statistik, vektor, geometri, dan floating-point.',
    icon: Calculator,
    page: documentByPath.get('math/README.md'),
  },
  {
    title: 'Design Pattern',
    section: 'Design Pattern',
    description:
      'SOLID, factory, builder, DI, adapter, decorator, strategy, state machine, resilience, dan anti-patterns.',
    icon: Layers,
    page: documentByPath.get('design-pattern/README.md'),
  },
  {
    title: 'Software Architecture',
    section: 'Software Architecture',
    description:
      'DDD & bounded context, Clean/Hexagonal, Modular Monolith vs Microservices, EDA/CQRS/Saga, evolusi API, dan ADR/RFC.',
    icon: Compass,
    page: documentByPath.get('software-architecture/README.md'),
  },
  {
    title: 'System Design',
    section: 'System Design',
    description:
      'Alur HTTP, indexing SQL, ACID, caching, load balancing, queue, dan observability.',
    icon: Network,
    page: documentByPath.get('system-design/README.md'),
  },
  {
    title: 'Database Engineering',
    section: 'Database Engineering',
    description:
      'B-Tree vs LSM-Tree, WAL, MVCC, query planner & EXPLAIN ANALYZE, pooling, distributed SQL/sharding, hingga zero-downtime migration & DR.',
    icon: Database,
    page: documentByPath.get('database-engineering/README.md'),
  },
  {
    title: 'Data Engineering',
    section: 'Data Engineering',
    description:
      'OLTP vs OLAP, Parquet, star schema, ETL/ELT, CDC, Kafka/Flink streaming state, lakehouse, feature store, dan data governance.',
    icon: Workflow,
    page: documentByPath.get('data-engineering/README.md'),
  },
  {
    title: 'OS, Concurrency & Testing',
    section: 'OS, Concurrency & Testing',
    description:
      'Virtual memory, CPU cache, epoll, mutex/deadlock, worker pool, deterministic testing, distributed tracing/eBPF, dan chaos/fuzz testing.',
    icon: ShieldCheck,
    page: documentByPath.get('systems-concurrency-testing/README.md'),
  },
  {
    title: 'Frontend Engineering',
    section: 'Frontend Engineering',
    description:
      'Rendering pipeline, event loop, state/async flow, Core Web Vitals, security, SSR/RSC/edge, design systems/a11y/i18n, dan micro-frontends.',
    icon: Globe,
    page: documentByPath.get('frontend-engineering/README.md'),
  },
  {
    title: 'DevOps, Cloud & SRE',
    section: 'DevOps, Cloud & SRE',
    description:
      'Linux containers & cgroups, Kubernetes scheduling, CI/CD & GitOps, Terraform IaC, VPC/service mesh, SLI/SLO/incident, dan FinOps.',
    icon: CloudCog,
    page: documentByPath.get('devops-cloud-sre/README.md'),
  },
  {
    title: 'Security Engineering',
    section: 'Security Engineering',
    description:
      'Threat modeling STRIDE, applied cryptography & KMS, OAuth 2.1/OIDC/Passkeys, OWASP Top 10, Zero Trust secrets, dan supply chain SBOM.',
    icon: Lock,
    page: documentByPath.get('security-engineering/README.md'),
  },
  {
    title: 'AI & Agent Engineering',
    section: 'AI & Agent Engineering',
    description:
      'LLM internals, context engineering, hybrid RAG, AI agents & MCP, evaluasi RAGAS/CI, fine-tuning/LoRA, sandboxed execution, serta latensi & biaya.',
    icon: Bot,
    page: documentByPath.get('ai-agent-engineering/README.md'),
  },
  {
    title: 'Inference Engineering',
    section: 'Inference Engineering',
    description:
      'GPU Roofline, KV-Cache & PagedAttention, Continuous Batching & PD Disaggregation, Quantization & Speculative Decoding, Parallelism, CUDA Graphs, dan FinOps.',
    icon: Gauge,
    page: documentByPath.get('inference-engineering/README.md'),
  },
  {
    title: 'Compiler & Runtime',
    section: 'Compiler & Runtime',
    description:
      'Lexer, Parser & AST, Bytecode VM vs Tiered JIT, Garbage Collection (Generational & Tri-Color), serta Type Systems & Generics.',
    icon: Code2,
    page: documentByPath.get('compiler-runtime/README.md'),
  },
  {
    title: 'Mobile Engineering',
    section: 'Mobile Engineering',
    description:
      'Rendering 60/120 FPS & lifecycle, Offline-First SQLite sync & push notifications, serta store release, deep linking & OTA.',
    icon: Smartphone,
    page: documentByPath.get('mobile-engineering/README.md'),
  },
  {
    title: 'Product Engineering',
    section: 'Product Engineering',
    description:
      'Feature flags & progressive delivery, A/B testing & statistik eksperimen, serta product telemetry, funnel & retention.',
    icon: FlaskConical,
    page: documentByPath.get('product-engineering/README.md'),
  },
  {
    title: 'DX & Monorepo Tooling',
    section: 'DX & Monorepo Tooling',
    description:
      'Task graph & remote build caching (Turborepo/Bazel), AST codemods, architectural linting, serta optimasi kecepatan CI.',
    icon: Wrench,
    page: documentByPath.get('dx-monorepo-tooling/README.md'),
  },
  {
    title: 'Study Case',
    section: 'Study Case',
    description:
      'Bedah arsitektur WhatsApp, Discord, Gmail, Uber/Gojek, Stripe, Netflix, TikTok, Figma, Flash Sale, GitHub CI, dan LLM Inference Platform.',
    icon: Building2,
    page: documentByPath.get('study-case/README.md'),
  },
  {
    title: 'Interview SWE',
    section: 'Interview SWE',
    description:
      'Strategi live coding, work trial, system design playbook, code review, take-home/post-mortem, career leveling, dan STAR behavioral.',
    icon: BriefcaseBusiness,
    page: documentByPath.get('interview-swe/README.md'),
  },
  {
    title: 'Glossary',
    section: 'Glossary',
    description:
      'Kamus istilah teknis SWE lintas bidang: arsitektur kode, backend & data, DevOps, UI/UX, hingga kolaborasi tim.',
    icon: BookOpen,
    page: documentByPath.get('glossary/README.md'),
  },
  {
    title: 'Prompt Library',
    section: 'Prompt Library',
    description:
      'Kumpulan prompt konkret siap pakai (tanpa placeholder) untuk 25 skill global dan resep orkestrasi multi-skill.',
    icon: Terminal,
    page: documentByPath.get('prompt-library/README.md'),
  },
]
</script>

<template>
  <div class="mx-auto w-full max-w-[1080px] py-2 pb-10 sm:py-4 lg:py-6">
    <Badge
      variant="accent"
      class="rounded-full border border-border px-3 py-1.5 text-xs font-extrabold tracking-[0.15em]"
    >
      RUANG BELAJAR
    </Badge>

    <h1
      class="mt-5 max-w-[820px] text-4xl font-extrabold leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl"
    >
      Belajar pelan-pelan,<br />
      <span class="text-accent-foreground">kuatkan fundamental SWE.</span>
    </h1>

    <p class="mt-5 max-w-[660px] text-base leading-relaxed text-muted-foreground sm:text-lg">
      Teori, cara berpikir komputasional, mekanisme di balik layar, contoh pseudocode hingga kode
      nyata, dan studi kasus produksi.
    </p>

    <div class="mt-8 flex flex-wrap gap-3">
      <Button v-if="paths[0]?.page" as-child size="lg">
        <RouterLink :to="documentUrl(paths[0].page)">
          Mulai dari Computational Thinking
          <ArrowRight data-icon="inline-end" aria-hidden="true" />
        </RouterLink>
      </Button>

      <Button as-child variant="outline" size="lg">
        <RouterLink to="/kuis">
          <Brain data-icon="inline-start" aria-hidden="true" />
          {{ dueReviewCount > 0 ? `Review Kuis (${dueReviewCount} jatuh tempo)` : 'Latihan Kuis' }}
        </RouterLink>
      </Button>

      <Button as-child variant="outline" size="lg">
        <RouterLink to="/flashcard">
          <Layers data-icon="inline-start" aria-hidden="true" />
          Flashcard Istilah
        </RouterLink>
      </Button>

      <Button as-child variant="outline" size="lg">
        <RouterLink to="/latihan">
          <Code2 data-icon="inline-start" aria-hidden="true" />
          Latihan Kode
        </RouterLink>
      </Button>

      <Button v-if="resume" as-child variant="outline" size="lg">
        <RouterLink :to="documentUrl(resume)"> Lanjutkan bacaan </RouterLink>
      </Button>
    </div>

    <div class="mt-14 flex flex-col gap-6 sm:mt-20">
      <Separator />
      <div
        class="grid grid-cols-2 gap-6 sm:flex sm:flex-wrap sm:items-center sm:gap-14 lg:gap-20"
        aria-label="Progres belajar"
      >
        <div class="flex flex-col gap-0.5">
          <strong class="text-2xl font-extrabold tracking-tight tabular-nums sm:text-3xl">{{
            total
          }}</strong>
          <span class="text-xs text-muted-foreground sm:text-sm">materi tersedia</span>
        </div>
        <div class="flex flex-col gap-0.5">
          <strong class="text-2xl font-extrabold tracking-tight tabular-nums sm:text-3xl">{{
            done
          }}</strong>
          <span class="text-xs text-muted-foreground sm:text-sm">selesai dibaca</span>
        </div>
        <div class="flex flex-col gap-0.5">
          <strong class="text-2xl font-extrabold tracking-tight tabular-nums sm:text-3xl">{{
            quizManifest.totalCount
          }}</strong>
          <span class="text-xs text-muted-foreground sm:text-sm">soal kuis aktif</span>
        </div>
        <div class="flex flex-col gap-0.5">
          <strong class="text-2xl font-extrabold tracking-tight tabular-nums sm:text-3xl">{{
            paths.length
          }}</strong>
          <span class="text-xs text-muted-foreground sm:text-sm">jalur &amp; studi kasus</span>
        </div>
      </div>
      <Separator />
    </div>

    <section class="mt-16 flex flex-col gap-6" aria-labelledby="choose-title">
      <div class="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div class="flex flex-col gap-1.5">
          <span class="text-xs font-extrabold tracking-[0.16em] text-accent-foreground"
            >PILIH JALURMU</span
          >
          <h2 id="choose-title" class="text-3xl font-extrabold tracking-tight">Mulai dari mana?</h2>
        </div>
        <p class="max-w-xs text-sm leading-relaxed text-muted-foreground">
          Kamu bisa berpindah jalur kapan saja. Progres tersimpan di browser ini.
        </p>
      </div>

      <div class="grid grid-cols-1 gap-4 md:grid-cols-2">
        <RouterLink
          v-for="path in paths"
          :key="path.title"
          :to="path.page ? documentUrl(path.page) : '/'"
          class="group block no-underline focus-visible:outline-none"
        >
          <Card
            class="flex h-full min-h-[220px] flex-col transition-all group-hover:-translate-y-0.5 group-hover:border-primary group-focus-visible:ring-3 group-focus-visible:ring-ring/50"
          >
            <CardHeader class="gap-3">
              <div class="flex items-center justify-between gap-2">
                <div
                  class="grid size-12 place-items-center rounded-xl bg-accent text-accent-foreground"
                >
                  <component :is="path.icon" class="size-6" aria-hidden="true" />
                </div>
                <Badge variant="outline" class="tabular-nums text-[11px]">
                  {{ sectionProgress(path.section).done }}/{{ sectionProgress(path.section).total }}
                </Badge>
              </div>
              <CardTitle class="text-lg tracking-tight">{{ path.title }}</CardTitle>
              <CardDescription class="leading-relaxed">{{ path.description }}</CardDescription>
            </CardHeader>
            <CardFooter class="mt-auto flex flex-col items-stretch gap-3">
              <Progress
                v-if="sectionProgress(path.section).done > 0"
                :model-value="sectionProgress(path.section).percent"
                class="h-1.5"
              />
              <span
                class="inline-flex items-center gap-1.5 text-sm font-semibold text-accent-foreground"
              >
                Buka materi
                <ArrowRight
                  class="size-4 transition-transform group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </span>
            </CardFooter>
          </Card>
        </RouterLink>
      </div>
    </section>
  </div>
</template>
