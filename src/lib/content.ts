import lazyDocMeta from 'virtual:learning-doc-meta'
import { parseOkfFrontmatter, type OkfTrustTier } from './frontmatter'

export type Section =
  | 'Mulai'
  | 'Computational Thinking'
  | 'Data Structure'
  | 'Algorithm'
  | 'Math'
  | 'Design Pattern'
  | 'Software Architecture'
  | 'System Design'
  | 'Database Engineering'
  | 'Data Engineering'
  | 'OS, Concurrency & Testing'
  | 'Frontend Engineering'
  | 'DevOps, Cloud & SRE'
  | 'Security Engineering'
  | 'AI & Agent Engineering'
  | 'Inference Engineering'
  | 'Compiler & Runtime'
  | 'Mobile Engineering'
  | 'Product Engineering'
  | 'DX & Monorepo Tooling'
  | 'Study Case'
  | 'Interview SWE'
  | 'Glossary'
  | 'Prompt Library'

export interface ArticleHeading {
  id: string
  text: string
  level: number
}

export interface DocumentPage {
  id: string
  path: string
  title: string
  section: Section
  markdown: string
  excerpt: string
  minutes: number
  okfType: string | null
  trustTier: OkfTrustTier
  frontmatter: Record<string, unknown>
}

// Glossary stays eager so Cmd+K term search remains instantaneous.
const eagerGlossaryFiles: Record<string, string> = import.meta.glob('../../glossary/**/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
})

// Long-form lessons are code-split per document and loaded lazily on open.
const lazyLessonLoaders = import.meta.glob<string>(
  [
    '../../README.md',
    '../../computational-thinking/**/*.md',
    '../../data-structure/**/*.md',
    '../../algorithm/**/*.md',
    '../../math/**/*.md',
    '../../design-pattern/**/*.md',
    '../../software-architecture/**/*.md',
    '../../system-design/**/*.md',
    '../../database-engineering/**/*.md',
    '../../data-engineering/**/*.md',
    '../../systems-concurrency-testing/**/*.md',
    '../../frontend-engineering/**/*.md',
    '../../devops-cloud-sre/**/*.md',
    '../../security-engineering/**/*.md',
    '../../ai-agent-engineering/**/*.md',
    '../../inference-engineering/**/*.md',
    '../../compiler-runtime/**/*.md',
    '../../mobile-engineering/**/*.md',
    '../../product-engineering/**/*.md',
    '../../dx-monorepo-tooling/**/*.md',
    '../../study-case/**/*.md',
    '../../interview-swe/**/*.md',
    '../../prompt-library/**/*.md',
  ],
  { query: '?raw', import: 'default' },
)

const markdownCache = new Map<string, string>()
const loaderByPath = new Map<string, () => Promise<string>>(
  Object.entries(lazyLessonLoaders).map(([key, loader]) => [
    key.replace(/^\.\.\/\.\.\//, ''),
    loader,
  ]),
)

function sectionFor(path: string): Section {
  if (path === 'README.md') return 'Mulai'
  if (path.startsWith('computational-thinking/')) return 'Computational Thinking'
  if (path.startsWith('data-structure/')) return 'Data Structure'
  if (path.startsWith('algorithm/')) return 'Algorithm'
  if (path.startsWith('math/')) return 'Math'
  if (path.startsWith('design-pattern/')) return 'Design Pattern'
  if (path.startsWith('software-architecture/')) return 'Software Architecture'
  if (path.startsWith('system-design/')) return 'System Design'
  if (path.startsWith('database-engineering/')) return 'Database Engineering'
  if (path.startsWith('data-engineering/')) return 'Data Engineering'
  if (path.startsWith('systems-concurrency-testing/')) return 'OS, Concurrency & Testing'
  if (path.startsWith('frontend-engineering/')) return 'Frontend Engineering'
  if (path.startsWith('devops-cloud-sre/')) return 'DevOps, Cloud & SRE'
  if (path.startsWith('security-engineering/')) return 'Security Engineering'
  if (path.startsWith('ai-agent-engineering/')) return 'AI & Agent Engineering'
  if (path.startsWith('inference-engineering/')) return 'Inference Engineering'
  if (path.startsWith('compiler-runtime/')) return 'Compiler & Runtime'
  if (path.startsWith('mobile-engineering/')) return 'Mobile Engineering'
  if (path.startsWith('product-engineering/')) return 'Product Engineering'
  if (path.startsWith('dx-monorepo-tooling/')) return 'DX & Monorepo Tooling'
  if (path.startsWith('interview-swe/')) return 'Interview SWE'
  if (path.startsWith('glossary/')) return 'Glossary'
  if (path.startsWith('prompt-library/')) return 'Prompt Library'
  return 'Study Case'
}

function titleFrom(markdown: string, path: string): string {
  const heading = markdown.match(/^#\s+(.+)$/m)?.[1]
  return (
    heading?.replace(/[`*_]/g, '').trim() || path.split('/').at(-1)?.replace(/\.md$/, '') || path
  )
}

function excerptFrom(markdown: string): string {
  const paragraph = markdown
    .split(/\n\s*\n/)
    .find(
      (part) =>
        !part.trim().startsWith('#') &&
        !part.trim().startsWith('|') &&
        !part.trim().startsWith('```'),
    )
  return (paragraph || '')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/[`*_>#]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 175)
}

function idFrom(path: string): string {
  return path
    .toLowerCase()
    .replace(/\.md$/, '')
    .replace(/[^a-z0-9]+/g, '-')
}

const sectionOrder: Section[] = [
  'Mulai',
  'Computational Thinking',
  'Data Structure',
  'Algorithm',
  'Math',
  'Design Pattern',
  'Software Architecture',
  'System Design',
  'Database Engineering',
  'Data Engineering',
  'OS, Concurrency & Testing',
  'Frontend Engineering',
  'DevOps, Cloud & SRE',
  'Security Engineering',
  'AI & Agent Engineering',
  'Inference Engineering',
  'Compiler & Runtime',
  'Mobile Engineering',
  'Product Engineering',
  'DX & Monorepo Tooling',
  'Study Case',
  'Interview SWE',
  'Glossary',
  'Prompt Library',
]

const glossaryDocs: DocumentPage[] = Object.entries(eagerGlossaryFiles).map(([key, markdown]) => {
  const path = key.replace(/^\.\.\/\.\.\//, '')
  const parsed = parseOkfFrontmatter(markdown)
  const fmTitle = typeof parsed.data.title === 'string' ? parsed.data.title.trim() : ''
  const fmDesc = typeof parsed.data.description === 'string' ? parsed.data.description.trim() : ''
  const okfType = typeof parsed.data.type === 'string' ? parsed.data.type.trim() : null
  markdownCache.set(path, markdown)
  return {
    id: idFrom(path),
    path,
    title: fmTitle || titleFrom(parsed.body, path),
    section: sectionFor(path),
    markdown,
    excerpt: fmDesc || excerptFrom(parsed.body),
    minutes: Math.max(1, Math.ceil(parsed.body.trim().split(/\s+/).length / 180)),
    okfType,
    trustTier: parsed.trustTier,
    frontmatter: parsed.data,
  }
})

const lazyDocs: DocumentPage[] = Object.entries(lazyDocMeta).map(([path, meta]) => ({
  id: idFrom(path),
  path,
  title: meta.title,
  section: sectionFor(path),
  markdown: '',
  excerpt: meta.excerpt,
  minutes: meta.minutes,
  okfType: meta.okfType,
  trustTier: meta.trustTier,
  frontmatter: meta.frontmatter,
}))

export const documents: DocumentPage[] = [...glossaryDocs, ...lazyDocs].sort((a, b) => {
  const bySection = sectionOrder.indexOf(a.section) - sectionOrder.indexOf(b.section)
  if (bySection) return bySection
  if (a.path.endsWith('/README.md') && !b.path.endsWith('/README.md')) return -1
  if (b.path.endsWith('/README.md') && !a.path.endsWith('/README.md')) return 1
  return a.path.localeCompare(b.path, 'id', { numeric: true })
})

export async function loadDocumentMarkdown(doc: DocumentPage): Promise<string> {
  if (doc.markdown) return doc.markdown
  const cached = markdownCache.get(doc.path)
  if (cached !== undefined) return cached
  const loader = loaderByPath.get(doc.path)
  if (!loader) return ''
  const raw = await loader()
  markdownCache.set(doc.path, raw)
  return raw
}

export const documentById = new Map(documents.map((doc) => [doc.id, doc]))
export const documentByPath = new Map(documents.map((doc) => [doc.path, doc]))
export const sections = sectionOrder.map((name) => ({
  name,
  pages: documents.filter((doc) => doc.section === name),
}))

const NUMBER_PREFIX_RE = /^\d{1,3}\s*(?:[—–-]+|\.)\s+/

export function displayTitle(title: string): string {
  return title.replace(NUMBER_PREFIX_RE, '').trim() || title
}

export function documentUrl(doc: DocumentPage, heading?: string, highlight?: string): string {
  const params = new URLSearchParams()
  if (heading) params.set('bagian', heading)
  if (highlight) params.set('cari', highlight)
  const qs = params.toString()
  return `/materi/${doc.id}${qs ? `?${qs}` : ''}`
}

export function sourceUrl(docId: string, anchor: string): string {
  const doc = documentById.get(docId)
  return doc ? `#${documentUrl(doc, anchor)}` : '#'
}

export function resolveDocumentLink(
  current: DocumentPage,
  href: string,
): { doc: DocumentPage; heading?: string } | null {
  let path: string
  let heading: string | undefined

  try {
    if (href.startsWith('file://')) {
      const url = new URL(href)
      const absolute = decodeURIComponent(url.pathname)
      const marker = [
        'computational-thinking/',
        'data-structure/',
        'algorithm/',
        'math/',
        'design-pattern/',
        'software-architecture/',
        'system-design/',
        'database-engineering/',
        'data-engineering/',
        'systems-concurrency-testing/',
        'frontend-engineering/',
        'devops-cloud-sre/',
        'security-engineering/',
        'ai-agent-engineering/',
        'study-case/',
        'interview-swe/',
        'glossary/',
        'prompt-library/',
      ].find((part) => absolute.includes(part))
      if (!marker) return null
      path = absolute.slice(absolute.indexOf(marker))
      heading = url.hash ? decodeURIComponent(url.hash.slice(1)) : undefined
    } else if (href.startsWith('#')) {
      path = current.path
      heading = decodeURIComponent(href.slice(1))
    } else if (!/^[a-z][a-z\d+.-]*:/i.test(href)) {
      const url = new URL(href, `https://reader.invalid/${current.path}`)
      path = decodeURIComponent(url.pathname.slice(1))
      heading = url.hash ? decodeURIComponent(url.hash.slice(1)) : undefined
    } else {
      return null
    }
  } catch {
    return null
  }

  const doc = documentByPath.get(path)
  return doc ? { doc, heading } : null
}
