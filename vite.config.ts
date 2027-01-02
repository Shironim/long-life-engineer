import { readdirSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath, URL } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import vue from '@vitejs/plugin-vue'
import { defineConfig, type Plugin } from 'vite'
import { parse as parseYaml } from 'yaml'

const ROOT_DIR = fileURLToPath(new URL('.', import.meta.url))
const LAZY_DIRS = [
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
  'prompt-library',
]

function parseFrontmatterMeta(markdown: string): { data: Record<string, unknown>; body: string } {
  const emptyData: Record<string, unknown> = {}
  const normalized = markdown.replace(/\r\n/g, '\n')
  if (!normalized.startsWith('---\n')) {
    return { data: emptyData, body: normalized }
  }
  const endIndex = normalized.indexOf('\n---\n', 4)
  if (endIndex === -1) {
    return { data: emptyData, body: normalized }
  }
  const yamlText = normalized.slice(4, endIndex)
  const body = normalized.slice(endIndex + 5).replace(/^\n+/, '')
  try {
    const parsed: unknown = parseYaml(yamlText)
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      return { data: parsed as Record<string, unknown>, body }
    }
  } catch {
    // Fallback to empty frontmatter metadata
  }
  return { data: emptyData, body }
}

function titleFromBody(body: string, relPath: string): string {
  const heading = body.match(/^#\s+(.+)$/m)?.[1]
  if (heading) return heading.replace(/`/g, '').trim()
  return relPath.replace(/\.md$/, '').split('/').pop() || relPath
}

function excerptFromBody(body: string): string {
  return body
    .replace(/^#.*$/gm, '')
    .replace(/```[\s\S]*?```/g, '')
    .replace(/\|.*\|/g, '')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/[*_`>#-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 170)
}

function deriveTrustTier(
  data: Record<string, unknown>,
): 'unverified' | 'machine-confirmed' | 'human-reviewed' {
  const verified = data.verified
  if (!verified || typeof verified !== 'object' || Array.isArray(verified)) return 'unverified'
  const by = (verified as Record<string, unknown>).by
  if (typeof by !== 'string' || !by.trim()) return 'unverified'
  return by.trim().startsWith('human:') ? 'human-reviewed' : 'machine-confirmed'
}

function collectMarkdownRelPaths(absDir: string, relPrefix: string, out: string[]): void {
  let entries
  try {
    entries = readdirSync(absDir, { withFileTypes: true })
  } catch {
    return
  }
  for (const entry of entries) {
    const full = path.join(absDir, entry.name)
    const rel = relPrefix ? `${relPrefix}/${entry.name}` : entry.name
    if (entry.isDirectory()) {
      collectMarkdownRelPaths(full, rel, out)
    } else if (entry.isFile() && entry.name.endsWith('.md')) {
      out.push(rel.replace(/\\/g, '/'))
    }
  }
}

function learningDocMetaPlugin(): Plugin {
  const virtualId = 'virtual:learning-doc-meta'
  const resolvedId = `\0${virtualId}`

  const buildModuleSource = (): string => {
    const relPaths = ['README.md']
    for (const dir of LAZY_DIRS) {
      collectMarkdownRelPaths(path.join(ROOT_DIR, dir), dir, relPaths)
    }
    const meta: Record<string, unknown> = {}
    for (const relPath of relPaths) {
      let raw: string
      try {
        raw = readFileSync(path.join(ROOT_DIR, relPath), 'utf8')
      } catch {
        continue
      }
      const { data, body } = parseFrontmatterMeta(raw)
      const fmTitle = typeof data.title === 'string' ? data.title.trim() : ''
      const fmDesc = typeof data.description === 'string' ? data.description.trim() : ''
      const okfType = typeof data.type === 'string' ? data.type.trim() : null
      meta[relPath] = {
        title: fmTitle || titleFromBody(body, relPath),
        excerpt: fmDesc || excerptFromBody(body),
        minutes: Math.max(1, Math.ceil(body.trim().split(/\s+/).length / 180)),
        okfType,
        trustTier: deriveTrustTier(data),
        frontmatter: data,
      }
    }
    return `export default ${JSON.stringify(meta)}\n`
  }

  return {
    name: 'learning-doc-meta',
    resolveId(id) {
      if (id === virtualId) return resolvedId
      return null
    },
    load(id) {
      if (id === resolvedId) return buildModuleSource()
      return null
    },
    configureServer(server) {
      const invalidate = (file: string) => {
        if (!file.endsWith('.md')) return
        const mod = server.moduleGraph.getModuleById(resolvedId)
        if (mod) {
          server.moduleGraph.invalidateModule(mod)
          server.ws.send({ type: 'full-reload' })
        }
      }
      server.watcher.on('add', invalidate)
      server.watcher.on('change', invalidate)
      server.watcher.on('unlink', invalidate)
    },
  }
}

export default defineConfig({
  plugins: [vue(), tailwindcss(), learningDocMetaPlugin()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  base: './',
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules')) {
            if (id.includes('highlight.js')) return 'vendor-highlight'
            if (id.includes('katex')) return 'vendor-katex'
            if (id.includes('markdown-it') || id.includes('dompurify')) return 'vendor-markdown'
            if (id.includes('reka-ui') || id.includes('lucide-vue-next')) return 'vendor-ui'
            if (id.includes('vue-router') || id.includes('/vue/') || id.includes('@vue/'))
              return 'vendor-vue'
          }
        },
      },
    },
  },
})
