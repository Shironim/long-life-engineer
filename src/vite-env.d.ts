/// <reference types="vite/client" />

declare module '*.vue' {
  import type { DefineComponent } from 'vue'
  const component: DefineComponent<Record<string, unknown>, Record<string, unknown>, unknown>
  export default component
}

declare module 'virtual:learning-doc-meta' {
  export interface VirtualDocMeta {
    title: string
    excerpt: string
    minutes: number
    okfType: string | null
    trustTier: 'unverified' | 'machine-confirmed' | 'human-reviewed'
    frontmatter: Record<string, unknown>
  }
  const docMeta: Record<string, VirtualDocMeta>
  export default docMeta
}
