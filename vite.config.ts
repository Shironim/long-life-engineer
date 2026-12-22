import { fileURLToPath, URL } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [vue(), tailwindcss()],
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
            if (id.includes('vue-router') || id.includes('/vue/') || id.includes('@vue/')) return 'vendor-vue'
          }
        },
      },
    },
  },
})
