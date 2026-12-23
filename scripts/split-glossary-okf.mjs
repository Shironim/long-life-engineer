import { mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { parse as parseYaml, stringify as stringifyYaml } from 'yaml'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(__dirname, '..')
const GLOSSARY_DIR = path.join(ROOT, 'glossary')
const PILOT_OUT = path.join(ROOT, 'okf-pilot', 'glossary')
const GENERATED_AT = '2026-12-23T23:53:00+07:00'

const DEFAULT_PILOT_FILES = [
  '15-algoritma-dan-struktur-data.md',
  '19-agentic-seo-dan-discoverability.md',
]

function slugify(input) {
  return input
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

function stripFrontmatter(markdown) {
  const normalized = markdown.replace(/\r\n/g, '\n')
  if (!normalized.startsWith('---\n')) return { data: {}, body: normalized }
  const endIndex = normalized.indexOf('\n---\n', 4)
  if (endIndex === -1) return { data: {}, body: normalized }
  const yamlText = normalized.slice(4, endIndex)
  const body = normalized.slice(endIndex + 5).replace(/^\n+/, '')
  try {
    const parsed = parseYaml(yamlText)
    return {
      data: parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {},
      body,
    }
  } catch {
    return { data: {}, body }
  }
}

function extractDescription(body, fallback) {
  const match = body.match(/-\s+\*\*Inti Konsep:\*\*\s*(.+)/)
  const raw = match
    ? match[1]
    : body.split(/\n\s*\n/).find((p) => p.trim() && !p.trim().startsWith('#')) || fallback
  return raw
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/[`*_]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 220)
}

function nonWsLength(text) {
  return text.replace(/\s+/g, '').length
}

/**
 * Deterministically splits a domain glossary Markdown file into atomic OKF v0.2 concept files.
 * Handles both `## Concept` style (files 15, 19) and `## A. Category` + `### Concept` style.
 * Zero AI required — preserves 100% of every concept section verbatim.
 */
function splitGlossaryFile(fileName, rawContent) {
  const { body } = stripFrontmatter(rawContent)
  const lines = body.split('\n')

  const domainTitleLine = lines.find((l) => l.startsWith('# ')) || `# ${fileName}`
  const domainTitle = domainTitleLine.replace(/^#\s+/, '').trim()
  const domainSlug = slugify(fileName.replace(/^\d+-/, '').replace(/\.md$/, ''))

  const hasH3Terms = lines.some((l) => l.startsWith('### '))
  const CATEGORY_RE = /^[A-Z]\.\s+/

  const introLines = []
  const concepts = []
  let currentCategory = 'General'
  let current = null
  let seenIntro = true

  const flush = () => {
    if (!current) return
    concepts.push({
      title: current.title,
      category: current.category,
      body: current.lines.join('\n').trim(),
    })
    current = null
  }

  for (const line of lines) {
    if (line.startsWith('# ') && seenIntro) {
      introLines.push(line)
      continue
    }

    if (line.startsWith('## ')) {
      const heading = line.slice(3).trim()
      if (hasH3Terms && CATEGORY_RE.test(heading)) {
        flush()
        seenIntro = false
        currentCategory = heading.replace(CATEGORY_RE, '').trim()
        continue
      }
      if (!hasH3Terms) {
        flush()
        seenIntro = false
        current = {
          title: heading.replace(/[`*_]/g, '').trim(),
          category: currentCategory,
          lines: [line],
        }
        continue
      }
      flush()
      seenIntro = false
      currentCategory = heading
      continue
    }

    if (line.startsWith('### ')) {
      flush()
      seenIntro = false
      current = {
        title: line.slice(4).trim().replace(/[`*_]/g, ''),
        category: currentCategory,
        lines: [line],
      }
      continue
    }

    if (current) {
      current.lines.push(line)
    } else if (seenIntro) {
      introLines.push(line)
    }
  }
  flush()

  // Strip horizontal-rule separators from parity comparison
  const cleanOriginal = body.replace(/^---$/gm, '')
  const originalChars = nonWsLength(cleanOriginal)
  const splitIntro = introLines.join('\n').replace(/^---$/gm, '')
  const splitConceptText = concepts.map((c) => c.body.replace(/^---$/gm, '')).join('\n')
  const splitChars = nonWsLength(splitIntro) + nonWsLength(splitConceptText)

  // Deduplicate slugs deterministically
  const usedSlugs = new Map()
  const finalConcepts = concepts.map((c) => {
    const base = slugify(c.title) || 'concept'
    const count = usedSlugs.get(base) ?? 0
    usedSlugs.set(base, count + 1)
    const slug = count === 0 ? base : `${base}-${count}`
    return { ...c, slug }
  })

  return {
    fileName,
    domainTitle,
    domainSlug,
    intro: introLines.join('\n').trim(),
    concepts: finalConcepts,
    parity: {
      originalChars,
      splitChars,
      ratio: originalChars > 0 ? Number((splitChars / originalChars).toFixed(4)) : 1,
      conceptCount: finalConcepts.length,
    },
  }
}

async function main() {
  const args = process.argv.slice(2)
  const runAll = args.includes('--all')
  const fileIdx = args.indexOf('--file')
  const singleFile = fileIdx !== -1 ? args[fileIdx + 1] : null

  let targets = DEFAULT_PILOT_FILES
  if (singleFile) {
    targets = [singleFile]
  } else if (runAll) {
    const entries = await readdir(GLOSSARY_DIR)
    targets = entries
      .filter((f) => /^\d+-.+\.md$/.test(f))
      .toSorted((a, b) => a.localeCompare(b, 'en', { numeric: true }))
  }

  await rm(PILOT_OUT, { recursive: true, force: true })
  await mkdir(PILOT_OUT, { recursive: true })

  let totalConcepts = 0
  const indexLinks = []

  for (const fileName of targets) {
    const full = path.join(GLOSSARY_DIR, fileName)
    const raw = await readFile(full, 'utf8')
    const result = splitGlossaryFile(fileName, raw)
    const domainOut = path.join(PILOT_OUT, result.domainSlug)
    await mkdir(domainOut, { recursive: true })

    const domainIndexFm = {
      type: 'Glossary Domain',
      title: result.domainTitle,
      description: extractDescription(result.intro, result.domainTitle),
      'x-source-file': `glossary/${fileName}`,
      status: 'active',
      generated: {
        by: 'process:split-glossary-okf',
        at: GENERATED_AT,
      },
    }

    const domainIndexBody = [
      result.intro,
      '',
      '## Concepts',
      '',
      ...result.concepts.map((c) => `- [${c.title}](${c.slug}.md)`),
      '',
    ].join('\n')

    await writeFile(
      path.join(domainOut, 'index.md'),
      `---\n${stringifyYaml(domainIndexFm, { lineWidth: 0 })}---\n\n${domainIndexBody}`,
      'utf8',
    )

    for (const c of result.concepts) {
      const fm = {
        type: 'Glossary Term',
        title: c.title,
        description: extractDescription(c.body, c.title),
        tags: [result.domainSlug, 'glossary'],
        status: 'active',
        generated: {
          by: 'process:split-glossary-okf',
          at: GENERATED_AT,
        },
        'x-glossary': {
          domain: result.domainSlug,
          category: c.category,
          source_file: `glossary/${fileName}`,
        },
      }
      const normalizedBody = c.body
        .replace(/^##\s+/, '# ')
        .replace(/^###\s+/, '# ')
        .replace(/\n+---\s*$/, '')
        .trim()
      await writeFile(
        path.join(domainOut, `${c.slug}.md`),
        `---\n${stringifyYaml(fm, { lineWidth: 0 })}---\n\n${normalizedBody}\n`,
        'utf8',
      )
    }

    indexLinks.push(
      `- [${result.domainTitle}](${result.domainSlug}/index.md) (${result.concepts.length} concepts)`,
    )
    totalConcepts += result.concepts.length
    console.log(
      `[OKF L2 Pilot] ${fileName} -> okf-pilot/glossary/${result.domainSlug}/ | concepts=${result.parity.conceptCount} | charRatio=${result.parity.ratio}`,
    )
  }

  const pilotRoot = [
    '---',
    'okf_version: "0.2"',
    '---',
    '',
    '# Glossary OKF L2 Pilot Bundle',
    '',
    'Hasil pemecahan deterministik tanpa AI untuk uji coba Jalur L2 (`1 istilah = 1 file`).',
    '',
    '## Pilot Domains',
    '',
    ...indexLinks,
    '',
  ].join('\n')

  await writeFile(path.join(PILOT_OUT, 'index.md'), pilotRoot, 'utf8')
  console.log(
    `Done: ${targets.length} domain(s), ${totalConcepts} atomic concept files written to okf-pilot/glossary/.`,
  )
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
