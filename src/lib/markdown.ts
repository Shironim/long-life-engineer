import MarkdownIt from 'markdown-it'
import markdownItAnchor from 'markdown-it-anchor'
import DOMPurify from 'dompurify'
import hljs from 'highlight.js/lib/core'
import javascript from 'highlight.js/lib/languages/javascript'
import typescript from 'highlight.js/lib/languages/typescript'
import python from 'highlight.js/lib/languages/python'
import go from 'highlight.js/lib/languages/go'
import sql from 'highlight.js/lib/languages/sql'
import bash from 'highlight.js/lib/languages/bash'
import json from 'highlight.js/lib/languages/json'
import yaml from 'highlight.js/lib/languages/yaml'
import xml from 'highlight.js/lib/languages/xml'
import { documentUrl, resolveDocumentLink, type DocumentPage } from './content'
import { stripFrontmatter } from './frontmatter'
import { slugifyHeading } from './slugify'

for (const [name, grammar] of Object.entries({
  javascript,
  typescript,
  python,
  go,
  sql,
  bash,
  json,
  yaml,
  xml,
})) {
  hljs.registerLanguage(name, grammar)
}

const md = new MarkdownIt({ html: false, linkify: true, typographer: true, breaks: false })
md.use(markdownItAnchor, { slugify: slugifyHeading })

md.renderer.rules.fence = (tokens, index) => {
  const token = tokens[index]
  const language = token.info.trim().split(/\s+/)[0].toLowerCase()
  const escape = md.utils.escapeHtml
  if (language === 'mermaid') {
    return `<div class="diagram-scroll"><pre class="mermaid">${escape(token.content)}</pre></div>`
  }
  const aliases: Record<string, string> = {
    js: 'javascript',
    ts: 'typescript',
    py: 'python',
    sh: 'bash',
    html: 'xml',
  }
  const syntax = aliases[language] || language
  const code = hljs.getLanguage(syntax)
    ? hljs.highlight(token.content, { language: syntax }).value
    : escape(token.content)
  return `<div class="code-shell"><div class="code-toolbar"><span>${escape(language || 'text')}</span><button type="button" class="copy-code" aria-label="Salin kode">Salin</button></div><pre><code class="hljs language-${escape(syntax || 'text')}">${code}</code></pre></div>`
}

const defaultLinkOpen =
  md.renderer.rules.link_open ||
  ((tokens, index, options, _env, self) => self.renderToken(tokens, index, options))

export function renderMarkdown(page: DocumentPage, markdownOverride?: string): string {
  // Strip OKF v0.2 YAML frontmatter so metadata never leaks into rendered HTML.
  const body = stripFrontmatter(markdownOverride ?? page.markdown)
  // markdown-it rejects file:// links. Some older notes use them for lessons.
  const source = body.replace(/\]\((file:\/\/[^)\s]+)\)/g, (match, href: string) => {
    const local = resolveDocumentLink(page, href)
    if (!local) return match
    const section = local.heading ? slugifyHeading(local.heading) : undefined
    return '](#' + documentUrl(local.doc, section) + ')'
  })

  md.renderer.rules.link_open = (tokens, index, options, env, self) => {
    const token = tokens[index]
    const href = token.attrGet('href') || ''
    if (href.startsWith('#/materi/')) {
      return defaultLinkOpen(tokens, index, options, env, self)
    }
    const local = resolveDocumentLink(page, href)
    if (local) {
      const section = local.heading ? slugifyHeading(local.heading) : undefined
      token.attrSet('href', `#${documentUrl(local.doc, section)}`)
    } else if (/^https?:\/\//i.test(href)) {
      token.attrSet('target', '_blank')
      token.attrSet('rel', 'noopener noreferrer')
    } else if (!href.startsWith('mailto:')) {
      token.attrSet('href', '#')
      token.attrSet('title', 'Tautan materi tidak tersedia')
    }
    return defaultLinkOpen(tokens, index, options, env, self)
  }

  return DOMPurify.sanitize(md.render(source), {
    ADD_ATTR: ['target', 'rel'],
  })
}
