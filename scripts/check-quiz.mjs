import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'

const ROOT = resolve(process.cwd())
const QUIZ_DIR = join(ROOT, 'src/data/quiz')
const TRACKS_PATH = join(QUIZ_DIR, 'tracks.json')
const MANIFEST_PATH = join(QUIZ_DIR, 'manifest.json')
const CONTENT_DIRS = [
  'computational-thinking',
  'data-structure',
  'algorithm',
  'math',
  'design-pattern',
  'software-architecture',
  'system-design',
  'database-engineering',
  'data-engineering',
  'systems-concurrency-testing',
  'frontend-engineering',
  'devops-cloud-sre',
  'security-engineering',
  'ai-agent-engineering',
  'inference-engineering',
  'compiler-runtime',
  'mobile-engineering',
  'product-engineering',
  'dx-monorepo-tooling',
  'study-case',
  'interview-swe',
  'glossary',
]

function idFrom(path) {
  return path
    .toLowerCase()
    .replace(/\.md$/, '')
    .replace(/[^a-z0-9]+/g, '-')
}

function slugifyHeading(value) {
  return value
    .toLocaleLowerCase('id')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^\p{L}\p{N}\s-]/gu, '')
    .trim()
    .replace(/\s+/g, '-')
}

function collectDocs() {
  const docs = new Map()
  const addFile = (relPath) => {
    const abs = join(ROOT, relPath)
    if (!existsSync(abs)) return
    const md = readFileSync(abs, 'utf8')
    const headings = new Set()
    for (const match of md.matchAll(/^#{1,6}\s+(.+)$/gm)) {
      const cleaned = match[1].replace(/[`*_]/g, '').trim()
      headings.add(slugifyHeading(cleaned))
    }
    docs.set(idFrom(relPath), { path: relPath, headings })
  }

  addFile('README.md')
  for (const dir of CONTENT_DIRS) {
    const absDir = join(ROOT, dir)
    if (!existsSync(absDir)) continue
    const walk = (current) => {
      for (const entry of readdirSync(current, { withFileTypes: true })) {
        const next = join(current, entry.name)
        if (entry.isDirectory()) walk(next)
        else if (entry.isFile() && entry.name.endsWith('.md')) {
          addFile(next.slice(ROOT.length + 1).replace(/\\/g, '/'))
        }
      }
    }
    walk(absDir)
  }
  return docs
}

function fail(errors) {
  console.error(`Validasi quiz gagal (${errors.length} error):`)
  for (const err of errors) console.error(`- ${err}`)
  process.exit(1)
}

const errors = []
if (!existsSync(TRACKS_PATH)) {
  fail(['src/data/quiz/tracks.json tidak ditemukan.'])
}
if (!existsSync(MANIFEST_PATH)) {
  fail(['src/data/quiz/manifest.json tidak ditemukan. Jalankan npm run sync:quiz.'])
}

let trackDefs
try {
  trackDefs = JSON.parse(readFileSync(TRACKS_PATH, 'utf8'))
} catch (err) {
  fail([`tracks.json tidak valid: ${err.message}`])
}

let manifest
try {
  manifest = JSON.parse(readFileSync(MANIFEST_PATH, 'utf8'))
} catch (err) {
  fail([`manifest.json tidak valid: ${err.message}`])
}

const docs = collectDocs()
const seenIds = new Set()
const actualTrackCounts = new Map()
const actualDocCounts = new Map()
const actualQuestionTracks = new Map()
const actualTypeCounts = { recall: 0, mcq: 0, debug: 0, compare: 0 }
const actualDifficultyCounts = { 1: 0, 2: 0, 3: 0 }
const actualTags = new Set()
const actualIds = []

const expectedTrackIds = trackDefs.map((t) => t.id)
const manifestTrackIds = manifest.tracks.map((t) => t.id)
if (JSON.stringify(expectedTrackIds) !== JSON.stringify(manifestTrackIds)) {
  errors.push('manifest.tracks tidak sinkron dengan tracks.json. Jalankan npm run sync:quiz.')
}

const validTracks = new Set(manifest.tracks.map((t) => t.id))
const validDifficulties = new Set([1, 2, 3])
const validOrigins = new Set(['cek-pemahaman', 'curated'])
const selfGradedTypes = new Set(['recall', 'debug', 'compare'])

for (const trackMeta of manifest.tracks) {
  const filePath = join(QUIZ_DIR, trackMeta.file)
  if (!existsSync(filePath)) {
    errors.push(`File trek '${trackMeta.id}' tidak ditemukan: src/data/quiz/${trackMeta.file}`)
    continue
  }

  let items
  try {
    items = JSON.parse(readFileSync(filePath, 'utf8'))
  } catch (err) {
    errors.push(`File ${trackMeta.file} gagal di-parse: ${err.message}`)
    continue
  }

  if (!Array.isArray(items)) {
    errors.push(`File ${trackMeta.file} harus berupa array JSON.`)
    continue
  }

  actualTrackCounts.set(trackMeta.id, items.length)
  if (trackMeta.count !== items.length) {
    errors.push(
      `manifest.tracks[${trackMeta.id}].count = ${trackMeta.count}, tetapi isi file = ${items.length}`,
    )
  }

  for (const [index, q] of items.entries()) {
    const label = `${trackMeta.file}[${index}] (${q?.id ?? 'no-id'})`
    if (!q || typeof q !== 'object') {
      errors.push(`${label}: entri harus objek.`)
      continue
    }

    if (typeof q.id !== 'string' || !/^[a-z0-9][a-z0-9-]*$/.test(q.id)) {
      errors.push(`${label}: id tidak valid.`)
    } else if (seenIds.has(q.id)) {
      errors.push(`${label}: id duplikat '${q.id}'.`)
    } else {
      seenIds.add(q.id)
      actualIds.push(q.id)
      actualQuestionTracks.set(q.id, q.track)
    }

    if (!validTracks.has(q.track) || q.track !== trackMeta.id) {
      errors.push(`${label}: track '${q.track}' tidak cocok dengan '${trackMeta.id}'.`)
    }

    const doc = docs.get(q.docId)
    if (!doc) {
      errors.push(`${label}: docId '${q.docId}' tidak ditemukan di materi.`)
    } else {
      actualDocCounts.set(q.docId, (actualDocCounts.get(q.docId) ?? 0) + 1)
      if (typeof q.sectionAnchor !== 'string' || !doc.headings.has(q.sectionAnchor)) {
        errors.push(`${label}: sectionAnchor '${q.sectionAnchor}' tidak ada di ${doc.path}.`)
      }
    }

    if (!validDifficulties.has(q.difficulty)) {
      errors.push(`${label}: difficulty harus 1, 2, atau 3.`)
    } else {
      actualDifficultyCounts[q.difficulty] += 1
    }

    if (!validOrigins.has(q.sourceOrigin)) {
      errors.push(`${label}: sourceOrigin tidak valid.`)
    }

    if (typeof q.prompt !== 'string' || q.prompt.trim().length < 10) {
      errors.push(`${label}: prompt terlalu pendek atau kosong.`)
    }

    if (typeof q.explanation !== 'string' || q.explanation.trim().length < 20) {
      errors.push(`${label}: explanation terlalu pendek atau kosong.`)
    }

    if (
      !Array.isArray(q.keyPoints) ||
      q.keyPoints.length < 2 ||
      q.keyPoints.some((p) => typeof p !== 'string' || !p.trim())
    ) {
      errors.push(`${label}: keyPoints minimal 2 poin non-kosong.`)
    }

    if (
      !Array.isArray(q.tags) ||
      q.tags.length < 1 ||
      q.tags.some((t) => typeof t !== 'string' || !t.trim())
    ) {
      errors.push(`${label}: tags minimal 1 tag non-kosong.`)
    } else {
      for (const tag of q.tags) actualTags.add(tag.trim())
    }

    if (q.hints !== undefined) {
      if (
        !Array.isArray(q.hints) ||
        q.hints.length < 1 ||
        q.hints.length > 2 ||
        q.hints.some((h) => typeof h !== 'string' || h.trim().length < 8)
      ) {
        errors.push(`${label}: hints harus berisi 1–2 petunjuk non-kosong (minimal 8 karakter).`)
      }
    }

    if (q.type === 'mcq') {
      actualTypeCounts.mcq += 1
      if (!Array.isArray(q.options) || q.options.length < 3 || q.options.length > 5) {
        errors.push(`${label}: mcq options harus 3–5 opsi.`)
      } else {
        const trimmed = q.options.map((o) => (typeof o === 'string' ? o.trim() : ''))
        if (trimmed.some((o) => !o) || new Set(trimmed).size !== trimmed.length) {
          errors.push(`${label}: mcq options tidak boleh kosong atau duplikat.`)
        }
        if (
          !Number.isInteger(q.correctIndex) ||
          q.correctIndex < 0 ||
          q.correctIndex >= q.options.length
        ) {
          errors.push(`${label}: correctIndex di luar rentang opsi.`)
        }
      }
    } else if (selfGradedTypes.has(q.type)) {
      actualTypeCounts[q.type] += 1
      if (q.options !== undefined || q.correctIndex !== undefined) {
        errors.push(`${label}: tipe ${q.type} tidak boleh punya options/correctIndex.`)
      }
      if (q.type === 'debug') {
        if (typeof q.codeSnippet !== 'string' || q.codeSnippet.trim().length < 10) {
          errors.push(`${label}: tipe debug wajib memiliki codeSnippet non-kosong.`)
        }
      }
      if (q.type === 'compare') {
        if (
          !Array.isArray(q.compareSides) ||
          q.compareSides.length !== 2 ||
          q.compareSides.some((side) => typeof side !== 'string' || !side.trim())
        ) {
          errors.push(
            `${label}: tipe compare wajib memiliki compareSides berupa 2 string non-kosong.`,
          )
        }
      }
    } else {
      errors.push(
        `${label}: type '${q.type}' tidak valid (harus 'recall', 'mcq', 'debug', atau 'compare').`,
      )
    }
  }
}

if (manifest.totalCount !== actualIds.length) {
  errors.push(
    `manifest.totalCount = ${manifest.totalCount}, tetapi total aktual = ${actualIds.length}.`,
  )
}

const manifestDocKeys = Object.keys(manifest.docCounts || {}).sort()
const actualDocKeys = Array.from(actualDocCounts.keys()).sort()
if (JSON.stringify(manifestDocKeys) !== JSON.stringify(actualDocKeys)) {
  errors.push('manifest.docCounts keys tidak sinkron dengan isi file soal.')
} else {
  for (const key of actualDocKeys) {
    if (manifest.docCounts[key] !== actualDocCounts.get(key)) {
      errors.push(
        `manifest.docCounts[${key}] = ${manifest.docCounts[key]}, aktual = ${actualDocCounts.get(key)}.`,
      )
    }
  }
}

const sortedManifestIds = [...(manifest.questionIds || [])].sort()
const sortedActualIds = [...actualIds].sort()
if (JSON.stringify(sortedManifestIds) !== JSON.stringify(sortedActualIds)) {
  errors.push('manifest.questionIds tidak sinkron dengan ID soal aktual.')
}

if (JSON.stringify(manifest.typeCounts || {}) !== JSON.stringify(actualTypeCounts)) {
  errors.push('manifest.typeCounts tidak sinkron dengan isi file soal. Jalankan npm run sync:quiz.')
}

if (JSON.stringify(manifest.difficultyCounts || {}) !== JSON.stringify(actualDifficultyCounts)) {
  errors.push(
    'manifest.difficultyCounts tidak sinkron dengan isi file soal. Jalankan npm run sync:quiz.',
  )
}

const sortedActualTags = Array.from(actualTags).sort((a, b) => a.localeCompare(b))
if (JSON.stringify(manifest.tags || []) !== JSON.stringify(sortedActualTags)) {
  errors.push('manifest.tags tidak sinkron dengan isi file soal. Jalankan npm run sync:quiz.')
}

const manifestTracksObj = manifest.questionTracks || {}
for (const [id, track] of actualQuestionTracks.entries()) {
  if (manifestTracksObj[id] !== track) {
    errors.push(`manifest.questionTracks[${id}] = ${manifestTracksObj[id]}, aktual = ${track}.`)
  }
}

if (errors.length > 0) fail(errors)

const summary = Array.from(actualTrackCounts.entries())
  .map(([t, c]) => `${t}: ${c}`)
  .join(', ')
console.log(
  `OK: ${actualIds.length} soal kuis valid di ${manifest.tracks.length} trek (${summary}).`,
)
