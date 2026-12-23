import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'

const ROOT = resolve(process.cwd())
const QUIZ_DIR = join(ROOT, 'src/data/quiz')
const TRACKS_PATH = join(QUIZ_DIR, 'tracks.json')
const MANIFEST_PATH = join(QUIZ_DIR, 'manifest.json')

function fail(message) {
  console.error(`Sinkronisasi manifest quiz gagal: ${message}`)
  process.exit(1)
}

if (!existsSync(TRACKS_PATH)) {
  fail('src/data/quiz/tracks.json tidak ditemukan.')
}

let trackDefs
try {
  trackDefs = JSON.parse(readFileSync(TRACKS_PATH, 'utf8'))
} catch (err) {
  fail(`tracks.json tidak valid: ${err.message}`)
}

if (!Array.isArray(trackDefs) || trackDefs.length === 0) {
  fail('tracks.json harus berupa array non-kosong.')
}

const tracks = []
const docCounts = {}
const questionIds = []
const questionTracks = {}
const tagSet = new Set()
const typeCounts = { recall: 0, mcq: 0, debug: 0, compare: 0 }
const difficultyCounts = { 1: 0, 2: 0, 3: 0 }
const seenTrackIds = new Set()
const seenQuestionIds = new Set()

for (const def of trackDefs) {
  if (!def || typeof def.id !== 'string' || typeof def.file !== 'string') {
    fail(`Definisi trek tidak valid: ${JSON.stringify(def)}`)
  }
  if (seenTrackIds.has(def.id)) {
    fail(`ID trek duplikat: '${def.id}'`)
  }
  seenTrackIds.add(def.id)

  const filePath = join(QUIZ_DIR, def.file)
  if (!existsSync(filePath)) {
    fail(`File trek '${def.id}' tidak ditemukan: src/data/quiz/${def.file}`)
  }

  let items
  try {
    items = JSON.parse(readFileSync(filePath, 'utf8'))
  } catch (err) {
    fail(`File ${def.file} gagal di-parse: ${err.message}`)
  }

  if (!Array.isArray(items)) {
    fail(`File ${def.file} harus berupa array JSON.`)
  }

  for (const [index, q] of items.entries()) {
    if (!q || typeof q.id !== 'string') {
      fail(`${def.file}[${index}] tidak memiliki id string yang valid.`)
    }
    if (seenQuestionIds.has(q.id)) {
      fail(`ID soal duplikat: '${q.id}' (ditemukan di ${def.file}[${index}]).`)
    }
    seenQuestionIds.add(q.id)
    questionIds.push(q.id)
    questionTracks[q.id] = q.track
    if (typeof q.docId === 'string') {
      docCounts[q.docId] = (docCounts[q.docId] ?? 0) + 1
    }
    if (q.type in typeCounts) {
      typeCounts[q.type] += 1
    }
    if (q.difficulty === 1 || q.difficulty === 2 || q.difficulty === 3) {
      difficultyCounts[q.difficulty] += 1
    }
    if (Array.isArray(q.tags)) {
      for (const tag of q.tags) {
        if (typeof tag === 'string' && tag.trim()) tagSet.add(tag.trim())
      }
    }
  }

  tracks.push({
    id: def.id,
    label: def.label,
    description: def.description,
    file: def.file,
    count: items.length,
  })
}

const sortedDocCounts = Object.fromEntries(
  Object.keys(docCounts)
    .sort((a, b) => a.localeCompare(b))
    .map((key) => [key, docCounts[key]]),
)

const manifest = {
  version: 1,
  totalCount: questionIds.length,
  tracks,
  docCounts: sortedDocCounts,
  typeCounts,
  difficultyCounts,
  tags: Array.from(tagSet).sort((a, b) => a.localeCompare(b)),
  questionIds,
  questionTracks,
}

writeFileSync(MANIFEST_PATH, `${JSON.stringify(manifest, null, 2)}\n`, 'utf8')
console.log(
  `OK: manifest.json diperbarui (${manifest.totalCount} soal, ${tracks.length} trek, ${manifest.tags.length} tag).`,
)
