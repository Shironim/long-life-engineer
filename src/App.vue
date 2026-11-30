<script setup lang="ts">
import { onMounted, onUnmounted, shallowRef, watch } from 'vue'
import { RouterLink, RouterView, useRoute } from 'vue-router'
import { BookOpenText, Menu, Moon, Sun, X } from 'lucide-vue-next'
import SidebarNav from './components/SidebarNav.vue'
import { documents } from './lib/content'
import { useReaderState } from './lib/reader-state'

const route = useRoute()
const menuOpen = shallowRef(false)
const { theme, readStored, toggleTheme } = useReaderState()

watch(() => route.fullPath, () => { menuOpen.value = false })

function onKeydown(event: KeyboardEvent): void {
  if (event.key === 'Escape') menuOpen.value = false
}

onMounted(() => {
  readStored()
  window.addEventListener('keydown', onKeydown)
})
onUnmounted(() => window.removeEventListener('keydown', onKeydown))
</script>

<template>
  <div class="app-shell">
    <a class="skip-link" href="#main-content">Lewati ke konten</a>
    <header class="topbar">
      <button type="button" class="icon-button menu-button" :aria-expanded="menuOpen" aria-controls="lesson-sidebar" aria-label="Buka daftar materi" @click="menuOpen = !menuOpen">
        <X v-if="menuOpen" :size="22" aria-hidden="true" /><Menu v-else :size="22" aria-hidden="true" />
      </button>
      <RouterLink to="/" class="brand" aria-label="Ruang Belajar, beranda">
        <span class="brand-icon"><BookOpenText :size="21" aria-hidden="true" /></span>
        <span>ruang<span class="brand-accent">belajar</span></span>
      </RouterLink>
      <div class="topbar-right">
        <span class="topbar-count">{{ documents.length }} materi</span>
        <button type="button" class="icon-button" :aria-label="theme === 'light' ? 'Aktifkan tema gelap' : 'Aktifkan tema terang'" @click="toggleTheme">
          <Moon v-if="theme === 'light'" :size="20" aria-hidden="true" /><Sun v-else :size="20" aria-hidden="true" />
        </button>
      </div>
    </header>

    <div v-if="menuOpen" class="mobile-scrim" @click="menuOpen = false" />
    <aside id="lesson-sidebar" class="sidebar" :class="{ 'sidebar-open': menuOpen }">
      <SidebarNav @navigate="menuOpen = false" />
    </aside>

    <div id="main-content" class="content-area">
      <RouterView />
    </div>
  </div>
</template>
