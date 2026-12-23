import { slugifyHeading } from './slugify.ts'

export interface IndexableDocument {
  id: string
  path: string
  title: string
  section: string
  markdown: string
  excerpt: string
}

export interface TermEntry {
  id: string
  term: string
  aliases: string[]
  docId: string
  docTitle: string
  domain: string
  category: string
  headingSlug: string
  headingLevel: 2 | 3
  isSubTerm: boolean
  snippet: string
  normalizedTerm: string
  normalizedAliases: string[]
  normalizedTokens: string[]
  normalizedSearchText: string
}

export interface TermSearchResult {
  entry: TermEntry
  score: number
  matchKind: 'exact' | 'prefix' | 'substring' | 'fuzzy' | 'definition'
}

export interface DocumentSearchEntry {
  docId: string
  path: string
  title: string
  section: string
  excerpt: string
  normalizedTitle: string
  normalizedMeta: string
  normalizedBody: string
  titleTokens: string[]
}

export interface DocumentSearchResult {
  docId: string
  path: string
  title: string
  section: string
  excerpt: string
  score: number
}

export interface HighlightPart {
  text: string
  match: boolean
}

const METADATA_LABELS = new Set([
  'inti konsep',
  'konteks di dunia kerja',
  'konteks prompting / dunia kerja',
  'konteks prompting',
  'konteks',
  'contoh nyata',
  'contoh',
  'contoh kode',
  'contoh prompt',
  'bedanya dengan istilah mirip',
  'bedanya',
  'istilah turunan yang sering muncul',
  'istilah turunan',
  'batas domain',
  'kapan dipakai',
  'kapan tidak dipakai',
  'anti-pattern',
  'sinyal',
  'mitigasi',
  'catatan',
  'catatan penting',
  'catatan performa',
  'mengapa penting',
  'aturan praktis',
  'dampak',
  'solusi',
  'akar masalah',
  'cara pakai',
  'gejala',
  'trade-off',
  'prinsip',
  'checklist',
  'ringkasan',
  'tips',
  'referensi',
  'prompt buruk',
  'prompt baik',
  'before',
  'after',
  'masalah',
  'perbaikan',
  'implikasi',
  'tujuan',
  'aturan',
  'pola',
  'teknik',
  'rumus',
  'kompleksitas',
  'langkah',
  'kelebihan',
  'kekurangan',
  'use case',
  'studi kasus',
  'hasil',
  'dampak ke ui',
  'cara memperbaiki',
  'cara kerja',
])

const CATEGORY_HEADING_RE = /^[A-Z]\.\s+/
const FENCE_RE = /^(`{3,}|~{3,})/
const HEADING_RE = /^(#{2,3})\s+(.+)$/
const BULLET_TERM_RE = /^(\s*)[-*+]\s+\*\*((?:(?!\*\*).)+?)(?::\*\*|\*\*\s*:)\s*(.*)$/

function normalizeText(value: string): string {
  return value
    .toLocaleLowerCase('id')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
}

function stripInlineMarkdown(value: string): string {
  return value
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/[`*_~]/g, '')
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ')
    .trim()
}

function extractAliases(term: string): string[] {
  const aliases = new Set<string>()
  const cleaned = term.trim()

  for (const match of cleaned.matchAll(/\(([^)]+)\)/g)) {
    const inner = match[1].trim()
    if (inner.length >= 2 && inner.length <= 60) {
      aliases.add(inner)
      for (const piece of inner.split(/\s*[,/&]\s*/)) {
        const trimmed = piece.trim()
        if (trimmed.length >= 2) aliases.add(trimmed)
      }
    }
  }

  const withoutParens = cleaned
    .replace(/\([^)]*\)/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
  if (withoutParens && withoutParens !== cleaned) {
    aliases.add(withoutParens)
  }

  const colonSplit = withoutParens.split(/:\s+/)
  const candidateBase = colonSplit.length > 1 ? colonSplit.slice(1).join(': ') : withoutParens

  for (const part of candidateBase.split(/\s+(?:vs\.?|dan)\s+|\s*[,&]\s*/i)) {
    const trimmed = part.trim()
    if (trimmed.length >= 2 && trimmed !== cleaned) {
      aliases.add(trimmed)
    }
  }

  if (/\s\/\s/.test(candidateBase)) {
    for (const part of candidateBase.split(/\s+\/\s+/)) {
      const trimmed = part.trim()
      if (trimmed.length >= 2 && trimmed !== cleaned) {
        aliases.add(trimmed)
      }
    }
  }

  return Array.from(aliases)
}

function uniqueTokens(parts: string[]): string[] {
  const tokens = new Set<string>()
  for (const part of parts) {
    const normalized = normalizeText(part)
    if (!normalized) continue
    for (const token of normalized.split(' ')) {
      if (token.length >= 2) tokens.add(token)
    }
  }
  return Array.from(tokens)
}

function findHeadingSnippet(lines: string[], startIndex: number): string {
  for (let i = startIndex; i < Math.min(lines.length, startIndex + 10); i++) {
    const raw = lines[i].trim()
    if (
      !raw ||
      raw.startsWith('#') ||
      raw.startsWith('---') ||
      raw.startsWith('```') ||
      raw.startsWith('|')
    )
      continue
    if (/^[-*+]\s+\*\*Inti Konsep:\*\*/i.test(raw)) {
      const rest = raw.replace(/^[-*+]\s+\*\*Inti Konsep:\*\*\s*/i, '')
      const cleaned = stripInlineMarkdown(rest)
      if (cleaned) return cleaned.slice(0, 160)
      continue
    }
    if (
      /^[-*+]\s+\*\*([^*]+?):\*\*/.test(raw) &&
      !/^[-*+]\s+\*\*(Konteks|Contoh|Bedanya)/i.test(raw)
    ) {
      const cleaned = stripInlineMarkdown(raw.replace(/^[-*+]\s+/, ''))
      if (cleaned) return cleaned.slice(0, 160)
    }
    if (!raw.startsWith('>') && !raw.startsWith('-')) {
      return stripInlineMarkdown(raw).slice(0, 160)
    }
  }
  return ''
}

function isDomainGlossaryFile(path: string): boolean {
  return /^glossary\/\d+-[^/]+\.md$/.test(path)
}

function shortDomainLabel(title: string, path: string): string {
  const cleaned = title.replace(/^\d+\.\s*/, '').trim()
  return cleaned || path.replace(/^glossary\/|\.md$/g, '')
}

function makeSlugWithDedupe(baseText: string, seen: Map<string, number>): string {
  const base = slugifyHeading(baseText)
  const count = seen.get(base) ?? 0
  seen.set(base, count + 1)
  return count === 0 ? base : `${base}-${count}`
}

function stripFrontmatterText(markdown: string): string {
  const normalized = markdown.replace(/\r\n/g, '\n')
  if (!normalized.startsWith('---\n')) return normalized
  const endIndex = normalized.indexOf('\n---\n', 4)
  return endIndex === -1 ? normalized : normalized.slice(endIndex + 5).replace(/^\n+/, '')
}

export function buildTermIndex(docs: IndexableDocument[]): TermEntry[] {
  const entries: TermEntry[] = []

  for (const doc of docs) {
    if (!isDomainGlossaryFile(doc.path)) continue

    const domain = shortDomainLabel(doc.title, doc.path)
    const lines = stripFrontmatterText(doc.markdown).split(/\r?\n/)
    const seenSlugs = new Map<string, number>()

    let inFence = false
    let fenceChar = ''
    let currentCategory = ''
    let currentHeadingSlug = ''
    let currentHeadingLevel: 2 | 3 = 2
    let currentHeadingText = ''
    let entrySeq = 0

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i]
      const fenceMatch = line.trim().match(FENCE_RE)
      if (fenceMatch) {
        const marker = fenceMatch[1][0]
        if (!inFence) {
          inFence = true
          fenceChar = marker
        } else if (marker === fenceChar) {
          inFence = false
          fenceChar = ''
        }
        continue
      }
      if (inFence) continue

      const headingMatch = line.match(HEADING_RE)
      if (headingMatch) {
        const level = headingMatch[1].length as 2 | 3
        const rawHeading = stripInlineMarkdown(headingMatch[2])
        const slug = makeSlugWithDedupe(rawHeading, seenSlugs)

        currentHeadingSlug = slug
        currentHeadingLevel = level
        currentHeadingText = rawHeading

        if (level === 2 && CATEGORY_HEADING_RE.test(rawHeading)) {
          currentCategory = rawHeading.replace(CATEGORY_HEADING_RE, '').trim()
          continue
        }

        if (level === 2) {
          currentCategory = ''
        }

        const aliases = extractAliases(rawHeading)
        const snippet = findHeadingSnippet(lines, i + 1)
        const normalizedTerm = normalizeText(rawHeading)
        const normalizedAliases = aliases.map(normalizeText).filter(Boolean)

        entries.push({
          id: `${doc.id}#${slug}`,
          term: rawHeading,
          aliases,
          docId: doc.id,
          docTitle: doc.title,
          domain,
          category: currentCategory,
          headingSlug: slug,
          headingLevel: level,
          isSubTerm: false,
          snippet,
          normalizedTerm,
          normalizedAliases,
          normalizedTokens: uniqueTokens([rawHeading, ...aliases]),
          normalizedSearchText: normalizeText(
            `${rawHeading} ${aliases.join(' ')} ${snippet} ${domain} ${currentCategory}`,
          ),
        })
        continue
      }

      if (!currentHeadingSlug) continue

      const bulletMatch = line.match(BULLET_TERM_RE)
      if (!bulletMatch) continue

      const rawLabel = stripInlineMarkdown(bulletMatch[2]).replace(/:+$/, '').trim()
      const normalizedLabel = normalizeText(rawLabel)
      if (!normalizedLabel || rawLabel.length < 2 || rawLabel.length > 90) continue
      if (
        METADATA_LABELS.has(rawLabel.toLocaleLowerCase('id')) ||
        METADATA_LABELS.has(normalizedLabel)
      )
        continue

      const rawDesc = stripInlineMarkdown(bulletMatch[3])
      if (!rawDesc || rawDesc.length < 8) continue

      // Avoid duplicating exact sub-bullet that repeats the enclosing heading name
      if (normalizedLabel === normalizeText(currentHeadingText)) continue

      const aliases = extractAliases(rawLabel)
      const normalizedAliases = aliases.map(normalizeText).filter(Boolean)
      entrySeq += 1

      entries.push({
        id: `${doc.id}#${currentHeadingSlug}~${entrySeq}`,
        term: rawLabel,
        aliases,
        docId: doc.id,
        docTitle: doc.title,
        domain,
        category: currentCategory || currentHeadingText,
        headingSlug: currentHeadingSlug,
        headingLevel: currentHeadingLevel,
        isSubTerm: true,
        snippet: rawDesc.slice(0, 160),
        normalizedTerm: normalizedLabel,
        normalizedAliases,
        normalizedTokens: uniqueTokens([rawLabel, ...aliases]),
        normalizedSearchText: normalizeText(
          `${rawLabel} ${aliases.join(' ')} ${rawDesc} ${currentHeadingText} ${domain}`,
        ),
      })
    }
  }

  return entries
}

export function buildDocumentSearchIndex(docs: IndexableDocument[]): DocumentSearchEntry[] {
  return docs.map((doc) => {
    const normalizedTitle = normalizeText(doc.title)
    const normalizedMeta = normalizeText(`${doc.section} ${doc.path}`)
    return {
      docId: doc.id,
      path: doc.path,
      title: doc.title,
      section: doc.section,
      excerpt: doc.excerpt,
      normalizedTitle,
      normalizedMeta,
      normalizedBody: normalizeText(stripFrontmatterText(doc.markdown)),
      titleTokens: uniqueTokens([doc.title, doc.section]),
    }
  })
}

/**
 * Bounded Damerau-Levenshtein distance (optimal string alignment)
 * returning maxDistance + 1 immediately when exceeded.
 */
export function damerauDistance(a: string, b: string, maxDistance: number): number {
  if (a === b) return 0
  const la = a.length
  const lb = b.length
  if (Math.abs(la - lb) > maxDistance) return maxDistance + 1
  if (la === 0) return lb <= maxDistance ? lb : maxDistance + 1
  if (lb === 0) return la <= maxDistance ? la : maxDistance + 1

  const prevPrev = new Array<number>(lb + 1).fill(0)
  const prev = Array.from({ length: lb + 1 }, (_, j) => j)
  const curr = new Array<number>(lb + 1).fill(0)

  for (let i = 1; i <= la; i++) {
    curr[0] = i
    let rowMin = curr[0]
    for (let j = 1; j <= lb; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1
      let val = Math.min(prev[j] + 1, curr[j - 1] + 1, prev[j - 1] + cost)
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        val = Math.min(val, prevPrev[j - 2] + 1)
      }
      curr[j] = val
      if (val < rowMin) rowMin = val
    }
    if (rowMin > maxDistance) return maxDistance + 1
    for (let j = 0; j <= lb; j++) {
      prevPrev[j] = prev[j]
      prev[j] = curr[j]
    }
  }

  return prev[lb]
}

function maxEditsFor(token: string): number {
  if (token.length <= 3) return 0
  if (token.length <= 6) return 1
  return 2
}

function bestTokenFuzzyDistance(queryToken: string, candidateTokens: string[]): number {
  const limit = maxEditsFor(queryToken)
  if (limit === 0) return limit + 1
  let best = limit + 1

  for (const candidate of candidateTokens) {
    if (candidate.length < 3) continue
    if (Math.abs(candidate.length - queryToken.length) > limit) continue
    // Prevent 4-char typos matching completely unrelated words with different first letters
    if (queryToken.length <= 4 && candidate[0] !== queryToken[0]) continue
    const d = damerauDistance(queryToken, candidate, Math.min(limit, best - 1))
    if (d < best) {
      best = d
      if (best === 0) return 0
    }
  }

  return best
}

function scoreTerm(
  entry: TermEntry,
  normalizedQuery: string,
  queryTokens: string[],
): { score: number; matchKind: TermSearchResult['matchKind'] } | null {
  let score = 0
  let matchKind: TermSearchResult['matchKind'] | null = null

  if (entry.normalizedTerm === normalizedQuery) {
    score = 1000
    matchKind = 'exact'
  } else if (entry.normalizedAliases.some((alias) => alias === normalizedQuery)) {
    score = 900
    matchKind = 'exact'
  } else if (entry.normalizedTerm.startsWith(normalizedQuery)) {
    score = 760
    matchKind = 'prefix'
  } else if (entry.normalizedAliases.some((alias) => alias.startsWith(normalizedQuery))) {
    score = 680
    matchKind = 'prefix'
  } else if (entry.normalizedTokens.some((token) => token.startsWith(normalizedQuery))) {
    score = 620
    matchKind = 'prefix'
  } else if (entry.normalizedTerm.includes(normalizedQuery)) {
    score = 520
    matchKind = 'substring'
  } else if (entry.normalizedAliases.some((alias) => alias.includes(normalizedQuery))) {
    score = 450
    matchKind = 'substring'
  } else if (
    queryTokens.length > 1 &&
    queryTokens.every(
      (token) =>
        entry.normalizedTerm.includes(token) ||
        entry.normalizedAliases.some((a) => a.includes(token)),
    )
  ) {
    score = 390
    matchKind = 'substring'
  } else if (
    queryTokens.every((token) =>
      entry.normalizedTokens.some((t) => t.startsWith(token) || t.includes(token)),
    )
  ) {
    score = 350
    matchKind = 'substring'
  } else {
    // Fuzzy typo matching across term/alias tokens
    let totalEdits = 0
    let allMatched = true
    let anyFuzzy = false

    for (const qToken of queryTokens) {
      if (
        entry.normalizedTerm.includes(qToken) ||
        entry.normalizedAliases.some((a) => a.includes(qToken))
      ) {
        continue
      }
      const dist = bestTokenFuzzyDistance(qToken, entry.normalizedTokens)
      if (dist <= maxEditsFor(qToken)) {
        totalEdits += dist
        anyFuzzy = true
      } else {
        allMatched = false
        break
      }
    }

    if (allMatched && anyFuzzy) {
      score = Math.max(180, 290 - totalEdits * 45)
      matchKind = 'fuzzy'
    } else if (queryTokens.every((token) => entry.normalizedSearchText.includes(token))) {
      score = 120
      matchKind = 'definition'
    }
  }

  if (matchKind === null) return null

  if (!entry.isSubTerm) score += 20
  if (entry.headingLevel === 2) score += 8
  score += Math.max(0, 16 - Math.floor(entry.term.length / 8))

  return { score, matchKind }
}

export function searchTerms(
  entries: TermEntry[],
  query: string,
  limit = 24,
  domainFilter?: string,
): TermSearchResult[] {
  const normalizedQuery = normalizeText(query)
  if (!normalizedQuery) return []

  const queryTokens = normalizedQuery.split(' ').filter(Boolean)
  const results: TermSearchResult[] = []

  for (const entry of entries) {
    if (domainFilter && entry.domain !== domainFilter) continue
    const scored = scoreTerm(entry, normalizedQuery, queryTokens)
    if (scored) {
      results.push({ entry, score: scored.score, matchKind: scored.matchKind })
    }
  }

  results.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score
    return a.entry.term.localeCompare(b.entry.term, 'id')
  })

  return results.slice(0, limit)
}

export function searchDocumentsRanked(
  entries: DocumentSearchEntry[],
  query: string,
  limit = 12,
): DocumentSearchResult[] {
  const normalizedQuery = normalizeText(query)
  if (!normalizedQuery) return []

  const queryTokens = normalizedQuery.split(' ').filter(Boolean)
  const results: DocumentSearchResult[] = []

  for (const entry of entries) {
    let score = 0
    if (entry.normalizedTitle === normalizedQuery) score = 1000
    else if (entry.normalizedTitle.startsWith(normalizedQuery)) score = 720
    else if (entry.normalizedTitle.includes(normalizedQuery)) score = 520
    else if (entry.normalizedMeta.includes(normalizedQuery)) score = 360
    else if (
      queryTokens.every(
        (t) => entry.normalizedTitle.includes(t) || entry.normalizedMeta.includes(t),
      )
    )
      score = 300
    else if (queryTokens.every((t) => entry.normalizedBody.includes(t))) score = 140
    else {
      const fuzzyOk = queryTokens.every((qToken) => {
        if (entry.normalizedTitle.includes(qToken) || entry.normalizedMeta.includes(qToken))
          return true
        return bestTokenFuzzyDistance(qToken, entry.titleTokens) <= maxEditsFor(qToken)
      })
      if (fuzzyOk) score = 200
    }

    if (score > 0) {
      results.push({
        docId: entry.docId,
        path: entry.path,
        title: entry.title,
        section: entry.section,
        excerpt: entry.excerpt,
        score,
      })
    }
  }

  results.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score
    return a.title.localeCompare(b.title, 'id')
  })

  return results.slice(0, limit)
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

export function splitHighlightParts(text: string, query: string): HighlightPart[] {
  const tokens = normalizeText(query)
    .split(' ')
    .filter((token) => token.length >= 2)
    .sort((a, b) => b.length - a.length)

  if (!tokens.length || !text) return [{ text, match: false }]

  const pattern = new RegExp(`(${tokens.map(escapeRegExp).join('|')})`, 'gi')
  const parts: HighlightPart[] = []
  let lastIndex = 0

  for (const match of text.matchAll(pattern)) {
    const start = match.index ?? 0
    if (start > lastIndex) {
      parts.push({ text: text.slice(lastIndex, start), match: false })
    }
    parts.push({ text: match[0], match: true })
    lastIndex = start + match[0].length
  }

  if (lastIndex < text.length) {
    parts.push({ text: text.slice(lastIndex), match: false })
  }

  return parts.length ? parts : [{ text, match: false }]
}

export function highlightPhraseForTerm(result: TermSearchResult, rawQuery: string): string {
  const primary = result.entry.term.split('(')[0].trim() || result.entry.term
  const q = rawQuery.trim()
  if (result.matchKind !== 'fuzzy' && q.length >= 2) {
    if (primary.toLocaleLowerCase('id').includes(q.toLocaleLowerCase('id'))) {
      return q
    }
  }
  return primary
}
