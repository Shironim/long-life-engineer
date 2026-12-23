<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, shallowRef, useTemplateRef, watch } from 'vue'
import renderMathInElement from 'katex/contrib/auto-render'
import {
  clearHighlights,
  createScrollUnlockWaiter,
  highlightQueryInDom,
  renderMermaidDiagrams,
  type ScrollUnlockWaiter,
} from '../lib/article-dom'
import { renderMarkdown } from '../lib/markdown'
import { loadDocumentMarkdown, type ArticleHeading, type DocumentPage } from '../lib/content'
import { useReaderState } from '../lib/reader-state'

const props = defineProps<{ page: DocumentPage; section?: string; highlight?: string }>()
const emit = defineEmits<{ headings: [items: ArticleHeading[]] }>()
const article = useTemplateRef<HTMLElement>('article')
const rawMarkdown = shallowRef(props.page.markdown)
const isLoading = shallowRef(false)
const renderedHtml = computed(() =>
  rawMarkdown.value ? renderMarkdown(props.page, rawMarkdown.value) : '',
)
const { theme } = useReaderState()

let highlightTimer: number | undefined
let clearTimer: number | undefined
let scrollWaiter: ScrollUnlockWaiter | undefined
let copyResetTimer: number | undefined
let scrollRunId = 0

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

function clearCopyTimer(): void {
  if (copyResetTimer !== undefined) {
    window.clearTimeout(copyResetTimer)
    copyResetTimer = undefined
  }
}

function cancelScrollWait(): void {
  scrollWaiter?.cancel()
  scrollWaiter = undefined
}

async function scrollAndHighlight(): Promise<void> {
  const runId = ++scrollRunId
  cancelScrollWait()
  scrollWaiter = createScrollUnlockWaiter()
  await scrollWaiter.promise
  if (runId !== scrollRunId) {
    return
  }

  const root = article.value
  if (!root) {
    return
  }
  const heading = props.section
    ? Array.from(root.querySelectorAll<HTMLElement>('[id]')).find(
        (node) => node.id === props.section,
      )
    : undefined

  clearTimers()
  if (props.highlight) {
    const { firstMark, marks } = highlightQueryInDom(root, props.highlight, heading)
    if (marks.length) {
      highlightTimer = window.setTimeout(() => {
        for (const mark of marks) {
          mark.classList.add('is-fading')
        }
        clearTimer = window.setTimeout(() => {
          if (article.value) {
            clearHighlights(article.value)
          }
        }, 450)
      }, 4500)
    }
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

watch(
  () => props.page.id,
  async (id) => {
    isLoading.value = !props.page.markdown
    const loaded = await loadDocumentMarkdown(props.page)
    if (props.page.id !== id) {
      return
    }
    rawMarkdown.value = loaded
    isLoading.value = false
    await nextTick()
    const root = article.value
    if (!root) {
      return
    }

    renderMathInElement(root, {
      delimiters: [
        { left: '$$', right: '$$', display: true },
        { left: '$', right: '$', display: false },
      ],
      ignoredTags: ['script', 'noscript', 'style', 'textarea', 'pre', 'code'],
      throwOnError: false,
      trust: false,
    })

    await renderMermaidDiagrams(root, theme.value, () => props.page.id === id)
    if (props.page.id !== id) {
      return
    }

    emit(
      'headings',
      Array.from(root.querySelectorAll<HTMLElement>('h2[id], h3[id]')).map((node) => ({
        id: node.id,
        text: node.textContent.trim(),
        level: Number(node.tagName.slice(1)),
      })),
    )
    void scrollAndHighlight()
  },
  { immediate: true, flush: 'post' },
)

watch(theme, async () => {
  await nextTick()
  if (!article.value) {
    return
  }
  const activeId = props.page.id
  await renderMermaidDiagrams(article.value, theme.value, () => props.page.id === activeId)
})

watch([() => props.section, () => props.highlight], async () => {
  await nextTick()
  void scrollAndHighlight()
})

onBeforeUnmount(() => {
  scrollRunId += 1
  cancelScrollWait()
  clearTimers()
  clearCopyTimer()
})

async function handleClick(event: MouseEvent): Promise<void> {
  const target = event.target
  if (!(target instanceof Element)) {
    return
  }
  const button = target.closest<HTMLButtonElement>('.copy-code')
  const code = button?.closest('.code-shell')?.querySelector('code')?.textContent
  if (!button || !code) {
    return
  }
  try {
    await navigator.clipboard.writeText(code)
    button.textContent = 'Tersalin'
    clearCopyTimer()
    copyResetTimer = window.setTimeout(() => {
      button.textContent = 'Salin'
      copyResetTimer = undefined
    }, 1800)
  } catch {
    button.textContent = 'Gagal menyalin'
  }
}
</script>

<template>
  <p v-if="isLoading" class="py-10 text-sm text-muted-foreground" aria-live="polite">
    Memuat materi...
  </p>
  <article
    v-show="!isLoading"
    ref="article"
    class="markdown-body"
    @click="handleClick"
    v-html="renderedHtml"
  />
</template>
