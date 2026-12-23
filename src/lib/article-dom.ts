const SKIP_TAGS = new Set(['SCRIPT', 'STYLE', 'CODE', 'PRE', 'MARK', 'BUTTON', 'SVG'])

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function isBodyScrollLocked(): boolean {
  return (
    document.body.hasAttribute('data-scroll-locked') ||
    document.body.style.overflow === 'hidden' ||
    getComputedStyle(document.body).overflow === 'hidden'
  )
}

export interface ScrollUnlockWaiter {
  promise: Promise<void>
  cancel: () => void
}

export function createScrollUnlockWaiter(): ScrollUnlockWaiter {
  if (!isBodyScrollLocked()) {
    return {
      promise: new Promise((resolve) => {
        window.requestAnimationFrame(() => {
          resolve()
        })
      }),
      cancel: () => {
        // Nothing to disconnect when body scroll is not locked.
      },
    }
  }

  let observer: MutationObserver | undefined
  let timer: number | undefined

  const cancel = () => {
    observer?.disconnect()
    observer = undefined
    if (timer !== undefined) {
      window.clearTimeout(timer)
      timer = undefined
    }
  }

  const promise = new Promise<void>((resolve) => {
    const finish = () => {
      cancel()
      window.requestAnimationFrame(() => {
        resolve()
      })
    }
    observer = new MutationObserver(() => {
      if (!isBodyScrollLocked()) {
        finish()
      }
    })
    observer.observe(document.body, {
      attributes: true,
      attributeFilter: ['style', 'class', 'data-scroll-locked'],
    })
    timer = window.setTimeout(finish, 450)
  })

  return { promise, cancel }
}

export function clearHighlights(root: HTMLElement): void {
  const marks = root.querySelectorAll('mark.search-hit')
  for (const mark of marks) {
    const parent = mark.parentNode
    if (!parent) {
      continue
    }
    while (mark.firstChild) {
      parent.insertBefore(mark.firstChild, mark)
    }
    parent.removeChild(mark)
    parent.normalize()
  }
}

function collectSectionScope(root: HTMLElement, heading?: HTMLElement): Node[] {
  if (!heading) {
    return [root]
  }
  const level = /^H([1-6])$/.test(heading.tagName) ? Number(heading.tagName[1]) : 0
  if (!level) {
    return [heading]
  }
  const nodes: Node[] = [heading]
  let sibling = heading.nextSibling
  while (sibling) {
    if (sibling instanceof HTMLElement && /^H([1-6])$/.test(sibling.tagName)) {
      const siblingLevel = Number(sibling.tagName[1])
      if (siblingLevel <= level) {
        break
      }
    }
    nodes.push(sibling)
    sibling = sibling.nextSibling
  }
  return nodes
}

function isInsideSkippedElement(node: Node, root: HTMLElement): boolean {
  let cur: HTMLElement | null = node.parentElement
  while (cur && cur !== root) {
    if (
      SKIP_TAGS.has(cur.tagName) ||
      cur.classList.contains('katex') ||
      cur.classList.contains('mermaid')
    ) {
      return true
    }
    cur = cur.parentElement
  }
  return false
}

function collectMatchingTextNodes(root: HTMLElement, scopeNodes: Node[], pattern: RegExp): Text[] {
  const textNodes: Text[] = []
  for (const scopeNode of scopeNodes) {
    if (scopeNode.nodeType === Node.TEXT_NODE) {
      if (scopeNode.textContent && pattern.test(scopeNode.textContent)) {
        textNodes.push(scopeNode as Text)
      }
      continue
    }
    const walker = document.createTreeWalker(scopeNode, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        if (!node.parentElement || isInsideSkippedElement(node, root)) {
          return NodeFilter.FILTER_REJECT
        }
        return node.textContent && pattern.test(node.textContent)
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
  return textNodes
}

function wrapMatchesInNode(
  textNode: Text,
  pattern: RegExp,
  createdMarks: HTMLElement[],
): HTMLElement | null {
  const content = textNode.textContent || ''
  pattern.lastIndex = 0
  if (!pattern.test(content)) {
    return null
  }
  pattern.lastIndex = 0

  const frag = document.createDocumentFragment()
  let lastIndex = 0
  let firstMark: HTMLElement | null = null
  for (const match of content.matchAll(pattern)) {
    const start = match.index
    if (start > lastIndex) {
      frag.appendChild(document.createTextNode(content.slice(lastIndex, start)))
    }
    const mark = document.createElement('mark')
    mark.className = 'search-hit'
    mark.textContent = match[0]
    firstMark ??= mark
    createdMarks.push(mark)
    frag.appendChild(mark)
    lastIndex = start + match[0].length
  }
  if (lastIndex < content.length) {
    frag.appendChild(document.createTextNode(content.slice(lastIndex)))
  }
  textNode.parentNode?.replaceChild(frag, textNode)
  return firstMark
}

export function highlightQueryInDom(
  root: HTMLElement,
  rawQuery: string,
  heading?: HTMLElement,
): { firstMark: HTMLElement | null; marks: HTMLElement[] } {
  clearHighlights(root)
  const query = rawQuery.trim()
  if (query.length < 2) {
    return { firstMark: null, marks: [] }
  }

  const testPattern = new RegExp(escapeRegExp(query), 'i')
  const matchPattern = new RegExp(escapeRegExp(query), 'gi')
  const scopeNodes = collectSectionScope(root, heading)
  const textNodes = collectMatchingTextNodes(root, scopeNodes, testPattern)

  const marks: HTMLElement[] = []
  let firstMark: HTMLElement | null = null
  for (const textNode of textNodes) {
    const hit = wrapMatchesInNode(textNode, matchPattern, marks)
    if (!firstMark && hit) {
      firstMark = hit
    }
  }
  return { firstMark, marks }
}

export async function renderMermaidDiagrams(
  root: HTMLElement,
  themeMode: 'light' | 'dark',
  isCurrent: () => boolean,
): Promise<void> {
  const diagrams = Array.from(root.querySelectorAll<HTMLElement>('.mermaid'))
  if (!diagrams.length) {
    return
  }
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
    if (!isCurrent()) {
      return
    }
    mermaid.initialize({
      startOnLoad: false,
      securityLevel: 'strict',
      theme: themeMode === 'dark' ? 'dark' : 'neutral',
    })
    await mermaid.run({ nodes: diagrams })
  } catch {
    // Keep original mermaid source text visible if rendering fails.
  }
}
