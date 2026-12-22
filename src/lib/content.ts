export type Section = 'Mulai' | 'Computational Thinking' | 'Data Structure' | 'Algorithm' | 'Math' | 'Design Pattern' | 'System Design' | 'Database Engineering' | 'Data Engineering' | 'OS, Concurrency & Testing' | 'Frontend Engineering' | 'Study Case' | 'Interview SWE' | 'Glossary'

export interface DocumentPage {
  id: string
  path: string
  title: string
  section: Section
  markdown: string
  excerpt: string
  minutes: number
}

const sourceFiles = {
  ...import.meta.glob('../../README.md', { query: '?raw', import: 'default', eager: true }),
  ...import.meta.glob('../../computational-thinking/**/*.md', { query: '?raw', import: 'default', eager: true }),
  ...import.meta.glob('../../data-structure/**/*.md', { query: '?raw', import: 'default', eager: true }),
  ...import.meta.glob('../../algorithm/**/*.md', { query: '?raw', import: 'default', eager: true }),
  ...import.meta.glob('../../math/**/*.md', { query: '?raw', import: 'default', eager: true }),
  ...import.meta.glob('../../design-pattern/**/*.md', { query: '?raw', import: 'default', eager: true }),
  ...import.meta.glob('../../system-design/**/*.md', { query: '?raw', import: 'default', eager: true }),
  ...import.meta.glob('../../database-engineering/**/*.md', { query: '?raw', import: 'default', eager: true }),
  ...import.meta.glob('../../data-engineering/**/*.md', { query: '?raw', import: 'default', eager: true }),
  ...import.meta.glob('../../systems-concurrency-testing/**/*.md', { query: '?raw', import: 'default', eager: true }),
  ...import.meta.glob('../../frontend-engineering/**/*.md', { query: '?raw', import: 'default', eager: true }),
  ...import.meta.glob('../../study-case/**/*.md', { query: '?raw', import: 'default', eager: true }),
  ...import.meta.glob('../../interview-swe/**/*.md', { query: '?raw', import: 'default', eager: true }),
  ...import.meta.glob('../../glossary/**/*.md', { query: '?raw', import: 'default', eager: true }),
} as Record<string, string>

function sectionFor(path: string): Section {
  if (path === 'README.md') return 'Mulai'
  if (path.startsWith('computational-thinking/')) return 'Computational Thinking'
  if (path.startsWith('data-structure/')) return 'Data Structure'
  if (path.startsWith('algorithm/')) return 'Algorithm'
  if (path.startsWith('math/')) return 'Math'
  if (path.startsWith('design-pattern/')) return 'Design Pattern'
  if (path.startsWith('system-design/')) return 'System Design'
  if (path.startsWith('database-engineering/')) return 'Database Engineering'
  if (path.startsWith('data-engineering/')) return 'Data Engineering'
  if (path.startsWith('systems-concurrency-testing/')) return 'OS, Concurrency & Testing'
  if (path.startsWith('frontend-engineering/')) return 'Frontend Engineering'
  if (path.startsWith('interview-swe/')) return 'Interview SWE'
  if (path.startsWith('glossary/')) return 'Glossary'
  return 'Study Case'
}

function titleFrom(markdown: string, path: string): string {
  const heading = markdown.match(/^#\s+(.+)$/m)?.[1]
  return heading?.replace(/[`*_]/g, '').trim() || path.split('/').at(-1)?.replace(/\.md$/, '') || path
}

function excerptFrom(markdown: string): string {
  const paragraph = markdown.split(/\n\s*\n/).find(part =>
    !part.trim().startsWith('#') && !part.trim().startsWith('|') && !part.trim().startsWith('```')
  )
  return (paragraph || '')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/[`*_>#]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 175)
}

function idFrom(path: string): string {
  return path.toLowerCase().replace(/\.md$/, '').replace(/[^a-z0-9]+/g, '-')
}

const sectionOrder: Section[] = ['Mulai', 'Computational Thinking', 'Data Structure', 'Algorithm', 'Math', 'Design Pattern', 'System Design', 'Database Engineering', 'Data Engineering', 'OS, Concurrency & Testing', 'Frontend Engineering', 'Study Case', 'Interview SWE', 'Glossary']

export const documents: DocumentPage[] = Object.entries(sourceFiles)
  .map(([key, markdown]) => {
    const path = key.replace(/^\.\.\/\.\.\//, '')
    return {
      id: idFrom(path),
      path,
      title: titleFrom(markdown, path),
      section: sectionFor(path),
      markdown,
      excerpt: excerptFrom(markdown),
      minutes: Math.max(1, Math.ceil(markdown.trim().split(/\s+/).length / 180)),
    }
  })
  .sort((a, b) => {
    const bySection = sectionOrder.indexOf(a.section) - sectionOrder.indexOf(b.section)
    if (bySection) return bySection
    if (a.path.endsWith('/README.md') && !b.path.endsWith('/README.md')) return -1
    if (b.path.endsWith('/README.md') && !a.path.endsWith('/README.md')) return 1
    return a.path.localeCompare(b.path, 'id', { numeric: true })
  })

export const documentById = new Map(documents.map(doc => [doc.id, doc]))
export const documentByPath = new Map(documents.map(doc => [doc.path, doc]))
export const sections = sectionOrder.map(name => ({ name, pages: documents.filter(doc => doc.section === name) }))

const NUMBER_PREFIX_RE = /^\d{1,3}\s*(?:[—–\-]+|\.)\s+/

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

export function resolveDocumentLink(current: DocumentPage, href: string): { doc: DocumentPage; heading?: string } | null {
  let path: string
  let heading: string | undefined

  try {
    if (href.startsWith('file://')) {
      const url = new URL(href)
      const absolute = decodeURIComponent(url.pathname)
      const marker = ['computational-thinking/', 'data-structure/', 'algorithm/', 'math/', 'design-pattern/', 'system-design/', 'database-engineering/', 'data-engineering/', 'systems-concurrency-testing/', 'frontend-engineering/', 'study-case/', 'interview-swe/', 'glossary/'].find(part => absolute.includes(part))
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

export function searchDocuments(query: string): DocumentPage[] {
  const terms = query.trim().toLocaleLowerCase('id').split(/\s+/).filter(Boolean)
  if (!terms.length) return documents
  return documents.filter(doc => {
    const haystack = `${doc.title} ${doc.path} ${doc.markdown}`.toLocaleLowerCase('id')
    return terms.every(term => haystack.includes(term))
  })
}
