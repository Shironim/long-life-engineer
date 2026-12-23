import { readdirSync, readFileSync, statSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'

const ROOT = resolve(process.cwd())
const IGNORE_DIRS = new Set(['node_modules', 'dist', '.git', 'books', 'okf-pilot'])

function collectMarkdownFiles(dir) {
  const files = []
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      if (!IGNORE_DIRS.has(entry.name)) {
        files.push(...collectMarkdownFiles(join(dir, entry.name)))
      }
    } else if (entry.isFile() && entry.name.endsWith('.md')) {
      files.push(join(dir, entry.name))
    }
  }
  return files
}

function stripFrontmatter(content) {
  const normalized = content.replace(/\r\n/g, '\n')
  if (!normalized.startsWith('---\n')) return normalized
  const endIndex = normalized.indexOf('\n---\n', 4)
  return endIndex === -1 ? normalized : normalized.slice(endIndex + 5)
}

function stripCodeBlocks(content) {
  return stripFrontmatter(content).replace(/```[\s\S]*?```/g, '')
}

const mdFiles = collectMarkdownFiles(ROOT)
const linkRegex = /\[[^\]]*\]\(([^)]+)\)/g
const broken = []
let checkedCount = 0

for (const file of mdFiles) {
  const raw = stripCodeBlocks(readFileSync(file, 'utf8'))
  for (const match of raw.matchAll(linkRegex)) {
    const rawTarget = match[1].trim().split(/\s+/)[0]
    if (
      !rawTarget ||
      rawTarget.startsWith('#') ||
      /^(https?:|mailto:|tel:|data:)/i.test(rawTarget)
    ) {
      continue
    }

    const cleanTarget = decodeURIComponent(rawTarget.split('#')[0])
    if (!cleanTarget) continue

    checkedCount++
    const resolved = resolve(dirname(file), cleanTarget)
    try {
      statSync(resolved)
    } catch {
      broken.push({
        source: file.slice(ROOT.length + 1),
        target: rawTarget,
      })
    }
  }
}

if (broken.length > 0) {
  console.error(`Ditemukan ${broken.length} broken link(s):`)
  for (const item of broken) {
    console.error(`- ${item.source} -> ${item.target}`)
  }
  process.exit(1)
}

console.log(`OK: ${checkedCount} tautan internal di ${mdFiles.length} file Markdown valid.`)
