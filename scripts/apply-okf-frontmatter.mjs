import { readdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { stringify as stringifyYaml } from 'yaml'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(__dirname, '..')
const IGNORE_DIRS = new Set(['node_modules', 'dist', '.git', 'books', 'okf-pilot'])
const SKIP_FILES = new Set(['README.md', 'index.md', 'DEPLOY.md'])
const GENERATED_AT = '2026-12-23T23:53:00+07:00'
const GENERATED_BY = 'process:okf-bootstrap'

const dryRun = process.argv.includes('--dry-run')

function inferOkfType(relPath) {
  if (relPath.startsWith('glossary/use-cases/')) return 'Playbook'
  if (relPath.startsWith('glossary/')) return 'Glossary Domain'
  if (relPath.startsWith('study-case/')) return 'Case Study'
  if (relPath.startsWith('prompt-library/')) return 'Prompt Guide'
  if (relPath.startsWith('interview-swe/')) return 'Interview Guide'
  if (relPath.endsWith('/README.md')) return 'Section Index'
  return 'Learning Lesson'
}

function extractTitle(body, relPath) {
  const match = body.match(/^#\s+(.+)$/m)
  if (match) {
    return match[1].replace(/[`*_]/g, '').trim()
  }
  return path.basename(relPath, '.md')
}

function extractDescription(body) {
  const paragraphs = body
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(
      (p) =>
        p.length > 0 &&
        !p.startsWith('#') &&
        !p.startsWith('|') &&
        !p.startsWith('```') &&
        !p.startsWith('---'),
    )

  const raw = paragraphs[0] || ''
  return raw
    .replace(/^>\s*/, '')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/[`*_]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 220)
}

async function collectMarkdownFiles(dir, baseDir = dir) {
  const entries = await readdir(dir, { withFileTypes: true })
  const out = []
  for (const entry of entries) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) {
      if (!IGNORE_DIRS.has(entry.name)) {
        out.push(...(await collectMarkdownFiles(full, baseDir)))
      }
    } else if (entry.isFile() && entry.name.endsWith('.md')) {
      const rel = path.relative(baseDir, full).replace(/\\/g, '/')
      if (!SKIP_FILES.has(rel)) {
        out.push({ full, rel })
      }
    }
  }
  return out
}

async function main() {
  const files = await collectMarkdownFiles(ROOT)
  let updated = 0
  let skippedExisting = 0

  for (const file of files) {
    const raw = await readFile(file.full, 'utf8')
    const normalized = raw.replace(/\r\n/g, '\n')
    if (normalized.startsWith('---\n')) {
      skippedExisting += 1
      continue
    }

    const title = extractTitle(normalized, file.rel)
    const description = extractDescription(normalized) || title
    const folder = file.rel.includes('/') ? file.rel.split('/')[0] : 'root'

    const fm = {
      type: inferOkfType(file.rel),
      title,
      description,
      tags: [folder],
      status: 'active',
      generated: {
        by: GENERATED_BY,
        at: GENERATED_AT,
      },
    }

    const nextContent = `---\n${stringifyYaml(fm, { lineWidth: 0 })}---\n\n${normalized}`
    if (!dryRun) {
      await writeFile(file.full, nextContent, 'utf8')
    }
    updated += 1
  }

  console.log(
    `${dryRun ? '[DRY RUN] ' : ''}OKF frontmatter bootstrap: ${updated} updated, ${skippedExisting} already had frontmatter (${files.length} total scanned).`,
  )
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
