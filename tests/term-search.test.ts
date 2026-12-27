import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { describe, it } from 'node:test'
import { slugifyHeading } from '../src/lib/slugify.ts'
import {
  buildDocumentSearchIndex,
  buildTermIndex,
  damerauDistance,
  highlightPhraseForTerm,
  searchDocumentsRanked,
  searchTerms,
  splitHighlightParts,
  type IndexableDocument,
} from '../src/lib/term-search-core.ts'

function loadGlossaryDocs(): IndexableDocument[] {
  const dir = path.resolve(process.cwd(), 'glossary')
  const files = fs
    .readdirSync(dir)
    .filter((name) => name.endsWith('.md'))
    .sort()
  return files.map((name) => {
    const markdown = fs.readFileSync(path.join(dir, name), 'utf8')
    const title =
      markdown
        .match(/^#\s+(.+)$/m)?.[1]
        ?.replace(/[`*_]/g, '')
        .trim() || name
    return {
      id: `glossary-${name.replace(/\.md$/, '')}`,
      path: `glossary/${name}`,
      title,
      section: 'Glossary',
      markdown,
      excerpt: '',
    }
  })
}

describe('term-search-core indexing', () => {
  it('ignores README, fenced code blocks, category headings, and metadata bullets', () => {
    const docs: IndexableDocument[] = [
      {
        id: 'glossary-readme',
        path: 'glossary/README.md',
        title: 'Glosarium',
        section: 'Glossary',
        markdown: '## Should Not Index\n\n- **Ignored Term:** not a domain file.\n',
        excerpt: '',
      },
      {
        id: 'glossary-99-test',
        path: 'glossary/99-test.md',
        title: '99. Domain Uji',
        section: 'Glossary',
        markdown: [
          '# 99. Domain Uji',
          '',
          '## A. Kategori Besar',
          '',
          '### Alpha & Beta (*Gamma*)',
          '- **Inti Konsep:** Penjelasan ringkas untuk Alpha dan Beta.',
          '- **Konteks di Dunia Kerja:** Contoh pemakaian di tim engineering.',
          '  - **Delta (*Sub Italic*):** Sub-istilah dengan italic di dalam bold.',
          '```md',
          '## Fake Heading In Code',
          '- **Fake Term:** tidak boleh masuk indeks.',
          '```',
          '',
          '## Topik Duplikat',
          '- **Satu:** Pertama.',
          '',
          '## Topik Duplikat',
          '- **Dua:** Kedua.',
        ].join('\n'),
        excerpt: '',
      },
    ]

    const index = buildTermIndex(docs)
    const names = index.map((entry) => entry.term)

    assert.ok(!names.includes('Should Not Index'))
    assert.ok(!names.includes('A. Kategori Besar'))
    assert.ok(!names.includes('Inti Konsep'))
    assert.ok(!names.includes('Konteks di Dunia Kerja'))
    assert.ok(!names.includes('Fake Heading In Code'))
    assert.ok(!names.includes('Fake Term'))
    assert.ok(names.includes('Alpha & Beta (Gamma)'))
    assert.ok(names.includes('Delta (Sub Italic)'))

    const delta = index.find((entry) => entry.term === 'Delta (Sub Italic)')
    assert.equal(delta?.headingSlug, slugifyHeading('Alpha & Beta (Gamma)'))
    assert.equal(delta?.isSubTerm, true)

    const dups = index.filter((entry) => entry.term === 'Topik Duplikat')
    assert.equal(dups.length, 2)
    assert.equal(dups[0].headingSlug, 'topik-duplikat')
    assert.equal(dups[1].headingSlug, 'topik-duplikat-1')
  })

  it('indexes real glossary corpus with italic-in-bold terms and valid non-empty slugs', () => {
    const index = buildTermIndex(loadGlossaryDocs())
    assert.ok(index.length >= 800, `Expected >= 800 indexed terms, got ${index.length}`)
    for (const entry of index) {
      assert.ok(entry.headingSlug.length > 0, `Empty headingSlug for ${entry.term}`)
      assert.ok(entry.docId.startsWith('glossary-'))
    }

    assert.equal(
      searchTerms(index, 'clickjacking', 1)[0]?.entry.term,
      'Clickjacking (UI Redressing)',
    )
    assert.equal(
      searchTerms(index, 'ui redressing', 1)[0]?.entry.term,
      'Clickjacking (UI Redressing)',
    )
    assert.equal(searchTerms(index, 'ubiquitous', 1)[0]?.entry.term, 'Ubiquitous Language')
    assert.equal(searchTerms(index, 'soc', 1)[0]?.entry.term, 'Separation of Concerns (SoC)')
    assert.equal(
      searchTerms(index, 'lsm-tree', 1)[0]?.entry.term,
      'B-Tree vs LSM-Tree (Storage Engine)',
    )
    assert.equal(
      searchTerms(index, 'sticky header', 1)[0]?.entry.headingSlug,
      'density-container-bento-grid-masonry-sticky-header-floating-nav',
    )
    assert.equal(
      searchTerms(index, 'theme flash', 2)[1]?.entry.term,
      'Theme Flash (FOUC Dark Mode)',
    )
  })
})

describe('damerauDistance and fuzzy matching', () => {
  it('counts single transposition as edit distance 1 and short-circuits beyond maxDistance', () => {
    assert.equal(damerauDistance('clickjacking', 'clickjakcing', 2), 1)
    assert.equal(damerauDistance('ubiquitous', 'ubiqutous', 2), 1)
    assert.equal(damerauDistance('abc', 'xyz', 1), 2)
  })

  it('recovers common typos while avoiding noisy short-token fuzzy matches', () => {
    const index = buildTermIndex(loadGlossaryDocs())

    const typo1 = searchTerms(index, 'ubiqutous', 1)[0]
    assert.equal(typo1?.entry.term, 'Ubiquitous Language')
    assert.equal(typo1?.matchKind, 'fuzzy')

    const typo2 = searchTerms(index, 'clickjakcing', 1)[0]
    assert.equal(typo2?.entry.term, 'Clickjacking (UI Redressing)')
    assert.equal(typo2?.matchKind, 'fuzzy')

    const typo3 = searchTerms(index, 'full bled', 1)[0]
    assert.equal(typo3?.matchKind, 'fuzzy')
    assert.ok(typo3?.entry.term.includes('Full-Bleed'))

    const nonsense = searchTerms(index, 'zqx', 5)
    assert.equal(nonsense.length, 0)
  })
})

describe('document ranking, highlight splitting, and phrase selection', () => {
  it('ranks title match ahead of body mention', () => {
    const docIndex = buildDocumentSearchIndex([
      {
        id: 'body-only',
        path: 'notes/a.md',
        title: 'Catatan Umum',
        section: 'Study Case',
        markdown: 'Artikel ini hanya menyebut hydration sekali di tengah paragraf.',
        excerpt: '',
      },
      {
        id: 'title-hit',
        path: 'frontend-engineering/hydration.md',
        title: 'Hydration pada Vue SSR',
        section: 'Frontend Engineering',
        markdown: 'Penjelasan lengkap.',
        excerpt: '',
      },
    ])

    const hits = searchDocumentsRanked(docIndex, 'hydration', 5)
    assert.equal(hits[0]?.docId, 'title-hit')
    assert.ok(hits[0].score > hits[1].score)
  })

  it('splits highlight parts safely without losing characters or breaking on regex symbols', () => {
    const sample = 'C++ & Clickjacking (UI Redressing)'
    const parts = splitHighlightParts(sample, 'clickjacking (ui')
    assert.equal(parts.map((p) => p.text).join(''), sample)
    assert.ok(parts.some((p) => p.match && p.text.toLowerCase() === 'clickjacking'))

    const regexSafe = splitHighlightParts('Biaya $10 + (pajak) * 2', '$10 + (')
    assert.equal(regexSafe.map((p) => p.text).join(''), 'Biaya $10 + (pajak) * 2')
  })

  it('chooses clean primary term for fuzzy hits and preserves substring query for exact hits', () => {
    const index = buildTermIndex(loadGlossaryDocs())
    const fuzzyHit = searchTerms(index, 'clickjakcing', 1)[0]
    assert.equal(highlightPhraseForTerm(fuzzyHit, 'clickjakcing'), 'Clickjacking')

    const exactHit = searchTerms(index, 'ubiquitous', 1)[0]
    assert.equal(highlightPhraseForTerm(exactHit, 'ubiquitous'), 'ubiquitous')
  })

  it('filters term search results strictly to selected glossary domain', () => {
    const index = buildTermIndex(loadGlossaryDocs())
    const allHits = searchTerms(index, 'security', 20)
    assert.ok(allHits.length > 0)

    const targetDomain = 'Security & Supply Chain'
    const filtered = searchTerms(index, 'security', 20, targetDomain)
    assert.ok(filtered.length > 0)
    assert.ok(filtered.every((hit) => hit.entry.domain === targetDomain))
  })
})
