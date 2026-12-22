import { documents } from './content'
import {
  buildDocumentSearchIndex,
  buildTermIndex,
  searchDocumentsRanked,
  searchTerms,
  type DocumentSearchResult,
  type TermEntry,
  type TermSearchResult,
} from './term-search-core'

export type { HighlightPart, TermEntry, TermSearchResult, DocumentSearchResult } from './term-search-core'
export { highlightPhraseForTerm, splitHighlightParts } from './term-search-core'

let cachedTermEntries: TermEntry[] | null = null
let cachedDocEntries: ReturnType<typeof buildDocumentSearchIndex> | null = null
let cachedDomains: string[] | null = null
let cachedTermById: Map<string, TermEntry> | null = null

export function getTermIndex(): TermEntry[] {
  if (!cachedTermEntries) {
    cachedTermEntries = buildTermIndex(documents)
  }
  return cachedTermEntries
}

export function getTermById(id: string): TermEntry | undefined {
  if (!cachedTermById) {
    cachedTermById = new Map(getTermIndex().map(entry => [entry.id, entry]))
  }
  return cachedTermById.get(id)
}

export function getGlossaryDomains(): string[] {
  if (!cachedDomains) {
    const seen = new Set<string>()
    const list: string[] = []
    for (const entry of getTermIndex()) {
      if (!seen.has(entry.domain)) {
        seen.add(entry.domain)
        list.push(entry.domain)
      }
    }
    cachedDomains = list
  }
  return cachedDomains
}

function getDocSearchIndex(): ReturnType<typeof buildDocumentSearchIndex> {
  if (!cachedDocEntries) {
    cachedDocEntries = buildDocumentSearchIndex(documents)
  }
  return cachedDocEntries
}

export function findTerms(query: string, limit = 24, domain?: string): TermSearchResult[] {
  return searchTerms(getTermIndex(), query, limit, domain)
}

export function findDocuments(query: string, limit = 10): DocumentSearchResult[] {
  return searchDocumentsRanked(getDocSearchIndex(), query, limit)
}
