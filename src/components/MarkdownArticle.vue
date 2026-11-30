<script setup lang="ts">
import { computed, nextTick, useTemplateRef, watch } from 'vue'
import renderMathInElement from 'katex/contrib/auto-render'
import { renderMarkdown } from '../lib/markdown'
import type { DocumentPage } from '../lib/content'

export interface ArticleHeading { id: string; text: string; level: number }

const props = defineProps<{ page: DocumentPage; section?: string }>()
const emit = defineEmits<{ headings: [items: ArticleHeading[]] }>()
const article = useTemplateRef<HTMLElement>('article')
const renderedHtml = computed(() => renderMarkdown(props.page))

function scrollToSection(): void {
  if (!props.section) return
  const heading = Array.from(article.value?.querySelectorAll<HTMLElement>('[id]') || [])
    .find(node => node.id === props.section)
  heading?.scrollIntoView({ block: 'start', behavior: 'smooth' })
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

  const diagrams = Array.from(root.querySelectorAll<HTMLElement>('.mermaid'))
  if (diagrams.length) {
    try {
      const { default: mermaid } = await import('mermaid')
      if (props.page.id !== id) return
      mermaid.initialize({ startOnLoad: false, securityLevel: 'strict', theme: 'neutral' })
      await mermaid.run({ nodes: diagrams })
    } catch {
      // The source remains visible if a diagram cannot be rendered.
    }
  }

  if (props.page.id !== id) return
  emit('headings', Array.from(root.querySelectorAll<HTMLElement>('h2[id], h3[id]')).map(node => ({
    id: node.id,
    text: node.textContent?.trim() || '',
    level: Number(node.tagName.slice(1)),
  })))
  scrollToSection()
}, { immediate: true, flush: 'post' })

watch(() => props.section, async () => {
  await nextTick()
  scrollToSection()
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
