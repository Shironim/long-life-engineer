<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, useTemplateRef, watch } from 'vue'
import renderMathInElement from 'katex/contrib/auto-render'
import { renderMarkdown } from '../lib/markdown'
import type { DocumentPage } from '../lib/content'
import { useReaderState } from '../lib/reader-state'

export interface ArticleHeading { id: string; text: string; level: number }

const props = defineProps<{ page: DocumentPage; section?: string; highlight?: string }>()
const emit = defineEmits<{ headings: [items: ArticleHeading[]] }>()
const article = useTemplateRef<HTMLElement>('article')
const renderedHtml = computed(() => renderMarkdown(props.page))
const { theme } = useReaderState()

let highlightTimer: number | undefined
let clearTimer: number | undefined
let unlockObserver: MutationObserver | undefined
let unlockTimer: number | undefined
let scrollRunId = 0

const SKIP_TAGS = new Set(['SCRIPT', 'STYLE', 'CODE', 'PRE', 'MARK', 'BUTTON', 'SVG'])

function clearTimers(): void {
  if (highlightTimer !== undefined) {
    window.clearTimeout(highlightTimer)
    highlightTimer = undefined
  }
  if (clearTimer !== undefined) {
    window.clearTimeout(clearTimer)
    clearTimer = undefined
  }
}

function clearUnlockWait(): void {
  unlockObserver?.disconnect()
  unlockObserver = undefined
  if (unlockTimer !== undefined) {
    window.clearTimeout(unlockTimer)
    unlockTimer = undefined
  }
}

function isBodyScrollLocked(): boolean {
  return (
    document.body.hasAttribute('data-scroll-locked')
    || document.body.style.overflow === 'hidden'
    || getComputedStyle(document.body).overflow === 'hidden'
  )
}

function waitForScrollUnlock(): Promise<void> {
  clearUnlockWait()
  if (!isBodyScrollLocked()) {
    return new Promise(resolve => window.requestAnimationFrame(() => resolve()))
  }
  return new Promise(resolve => {
    const finish = () => {
      clearUnlockWait()
      window.requestAnimationFrame(() => resolve())
    }
    unlockObserver = new MutationObserver(() => {
      if (!isBodyScrollLocked()) finish()
    })
    unlockObserver.observe(document.body, {
      attributes: true,
      attributeFilter: ['style', 'class', 'data-scroll-locked'],
    })
    unlockTimer = window.setTimeout(finish, 450)
  })
}

function clearHighlights(root: HTMLElement): void {
  clearTimers()
  const marks = root.querySelectorAll('mark.search-hit')
  for (const mark of marks) {
    const parent = mark.parentNode
    if (!parent) continue
    while (mark.firstChild) parent.insertBefore(mark.firstChild, mark)
    parent.removeChild(mark)
    parent.normalize()
  }
}

function collectSectionScope(root: HTMLElement, heading?: HTMLElement): Node[] {
  if (!heading) return [root]
  const level = /^H([1-6])$/.test(heading.tagName) ? Number(heading.tagName[1]) : 0
  if (!level) return [heading]
  const nodes: Node[] = [heading]
  let sibling = heading.nextSibling
  while (sibling) {
    if (sibling instanceof HTMLElement && /^H([1-6])$/.test(sibling.tagName)) {
      const siblingLevel = Number(sibling.tagName[1])
      if (siblingLevel <= level) break
    }
    nodes.push(sibling)
    sibling = sibling.nextSibling
  }
  return nodes
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function applyHighlight(root: HTMLElement, rawQuery: string, heading?: HTMLElement): HTMLElement | null {
  clearHighlights(root)
  const query = rawQuery.trim()
  if (query.length < 2) return null

  const testPattern = new RegExp(escapeRegExp(query), 'i')
  const pattern = new RegExp(escapeRegExp(query), 'gi')
  const scopeNodes = collectSectionScope(root, heading)
  const textNodes: Text[] = []

  for (const scopeNode of scopeNodes) {
    if (scopeNode.nodeType === Node.TEXT_NODE) {
      if (scopeNode.textContent && testPattern.test(scopeNode.textContent)) textNodes.push(scopeNode as Text)
      continue
    }
    const walker = document.createTreeWalker(scopeNode, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        const parent = node.parentElement
        if (!parent) return NodeFilter.FILTER_REJECT
        let cur: HTMLElement | null = parent
        while (cur && cur !== root) {
          if (SKIP_TAGS.has(cur.tagName) || cur.classList.contains('katex') || cur.classList.contains('mermaid')) {
            return NodeFilter.FILTER_REJECT
          }
          cur = cur.parentElement
        }
        return node.textContent && testPattern.test(node.textContent)
          ? NodeFilter.FILTER_ACCEPT
          : NodeFilter.FILTER_REJECT
      },
    })
    let current = walker.nextNode()
    while (current) {
      textNodes.push(current as Text)
      current = walker.nextNode()
    }
  }

  let firstMark: HTMLElement | null = null
  const createdMarks: HTMLElement[] = []

  for (const textNode of textNodes) {
    const content = textNode.textContent || ''
    pattern.lastIndex = 0
    if (!pattern.test(content)) continue
    pattern.lastIndex = 0

    const frag = document.createDocumentFragment()
    let lastIndex = 0
    for (const match of content.matchAll(pattern)) {
      const start = match.index ?? 0
      if (start > lastIndex) {
        frag.appendChild(document.createTextNode(content.slice(lastIndex, start)))
      }
      const mark = document.createElement('mark')
      mark.className = 'search-hit'
      mark.textContent = match[0]
      if (!firstMark) firstMark = mark
      createdMarks.push(mark)
      frag.appendChild(mark)
      lastIndex = start + match[0].length
    }
    if (lastIndex < content.length) {
      frag.appendChild(document.createTextNode(content.slice(lastIndex)))
    }
    textNode.parentNode?.replaceChild(frag, textNode)
  }

  if (createdMarks.length) {
    highlightTimer = window.setTimeout(() => {
      for (const mark of createdMarks) mark.classList.add('is-fading')
      clearTimer = window.setTimeout(() => {
        if (article.value) clearHighlights(article.value)
      }, 450)
    }, 4500)
  }

  return firstMark
}

async function scrollAndHighlight(): Promise<void> {
  const runId = ++scrollRunId
  await waitForScrollUnlock()
  if (runId !== scrollRunId) return

  const root = article.value
  if (!root) return
  const heading = props.section
    ? Array.from(root.querySelectorAll<HTMLElement>('[id]')).find(node => node.id === props.section)
    : undefined

  if (props.highlight) {
    const firstMark = applyHighlight(root, props.highlight, heading)
    if (firstMark) {
      if (heading && heading.contains(firstMark)) {
        heading.scrollIntoView({ block: 'start', behavior: 'smooth' })
      } else {
        firstMark.scrollIntoView({ block: 'center', behavior: 'smooth' })
      }
      return
    }
  } else {
    clearHighlights(root)
  }

  heading?.scrollIntoView({ block: 'start', behavior: 'smooth' })
}

async function renderDiagrams(root: HTMLElement, pageId: string): Promise<void> {
  const diagrams = Array.from(root.querySelectorAll<HTMLElement>('.mermaid'))
  if (!diagrams.length) return
  for (const node of diagrams) {
    if (!node.dataset.mermaidSource) {
      node.dataset.mermaidSource = node.textContent || ''
    } else {
      node.removeAttribute('data-processed')
      node.textContent = node.dataset.mermaidSource
    }
  }
  try {
    const { default: mermaid } = await import('mermaid')
    if (props.page.id !== pageId) return
    mermaid.initialize({
      startOnLoad: false,
      securityLevel: 'strict',
      theme: theme.value === 'dark' ? 'dark' : 'neutral',
    })
    await mermaid.run({ nodes: diagrams })
  } catch {
    // The source remains visible if a diagram cannot be rendered.
  }
}

watch(() => props.page.id, async (id) => {
  await nextTick()
  const root = article.value
  if (!root) return

  renderMathInElement(root, {
    delimiters: [
      { left: '$$', right: '$$', display: true },
      { left: '$', right: '$', display: false },
    ],
    ignoredTags: ['script', 'noscript', 'style', 'textarea', 'pre', 'code'],
    throwOnError: false,
    trust: false,
  })

  await renderDiagrams(root, id)

  if (props.page.id !== id) return
  emit('headings', Array.from(root.querySelectorAll<HTMLElement>('h2[id], h3[id]')).map(node => ({
    id: node.id,
    text: node.textContent?.trim() || '',
    level: Number(node.tagName.slice(1)),
  })))
  scrollAndHighlight()
}, { immediate: true, flush: 'post' })

watch(theme, async () => {
  await nextTick()
  if (!article.value) return
  await renderDiagrams(article.value, props.page.id)
})

watch([() => props.section, () => props.highlight], async () => {
  await nextTick()
  void scrollAndHighlight()
})

onBeforeUnmount(() => {
  scrollRunId += 1
  clearUnlockWait()
  clearTimers()
})

async function handleClick(event: MouseEvent): Promise<void> {
  const target = event.target
  if (!(target instanceof Element)) return
  const button = target.closest<HTMLButtonElement>('.copy-code')
  const code = button?.closest('.code-shell')?.querySelector('code')?.textContent
  if (!button || !code) return
  try {
    await navigator.clipboard.writeText(code)
    button.textContent = 'Tersalin'
    window.setTimeout(() => { button.textContent = 'Salin' }, 1800)
  } catch {
    button.textContent = 'Gagal menyalin'
  }
}
</script>

<template>
  <article ref="article" class="markdown-body" @click="handleClick" v-html="renderedHtml" />
</template>
