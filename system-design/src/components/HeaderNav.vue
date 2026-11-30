<template>
  <header class="sticky top-0 z-30 w-full border-b border-slate-200/80 dark:border-slate-800 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md transition-colors">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
      
      <!-- Brand & Mobile Sidebar Toggle -->
      <div class="flex items-center gap-3">
        <button
          @click="$emit('toggle-mobile-sidebar')"
          class="lg:hidden p-2 rounded-lg text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800"
          aria-label="Toggle Navigation"
        >
          <Menu class="w-5 h-5" />
        </button>

        <router-link to="/" class="flex items-center gap-2.5 group">
          <div class="w-9 h-9 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-500 flex items-center justify-center text-white shadow-md shadow-emerald-500/20 group-hover:scale-105 transition-transform">
            <Layers class="w-5 h-5" />
          </div>
          <div>
            <span class="font-bold text-slate-900 dark:text-white tracking-tight flex items-center gap-1.5 text-base">
              System Design
              <span class="text-xs px-1.5 py-0.5 rounded-full font-semibold bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-400">Course</span>
            </span>
            <span class="text-[11px] text-slate-500 dark:text-slate-400 block -mt-0.5">Interactive Handbook</span>
          </div>
        </router-link>
      </div>

      <!-- Quick Search Bar (Desktop) -->
      <div class="flex-1 max-w-md hidden md:block">
        <button
          @click="courseStore.openSearch"
          class="w-full flex items-center justify-between px-3.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/60 text-slate-400 dark:text-slate-500 hover:border-slate-300 dark:hover:border-slate-700 hover:text-slate-600 dark:hover:text-slate-300 transition-all text-sm group"
        >
          <div class="flex items-center gap-2">
            <Search class="w-4 h-4 text-slate-400 group-hover:text-emerald-500 transition-colors" />
            <span>Search 55+ architecture topics...</span>
          </div>
          <kbd class="hidden sm:inline-flex items-center gap-0.5 px-1.5 py-0.5 text-[10px] font-mono font-medium text-slate-500 dark:text-slate-400 bg-slate-200/70 dark:bg-slate-800/80 rounded border border-slate-300/50 dark:border-slate-700">
            ⌘K
          </kbd>
        </button>
      </div>

      <!-- Right Controls: Progress, Bookmarks, Theme -->
      <div class="flex items-center gap-2 sm:gap-3">
        <!-- Search icon for mobile -->
        <button
          @click="courseStore.openSearch"
          class="md:hidden p-2 text-slate-500 hover:text-slate-900 dark:hover:text-white rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
          aria-label="Search"
        >
          <Search class="w-5 h-5" />
        </button>

        <!-- Course Progress Meter -->
        <div class="hidden sm:flex items-center gap-2.5 px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-800/80 border border-slate-200/70 dark:border-slate-700/60 text-xs font-medium">
          <div class="w-16 h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
            <div
              class="h-full bg-gradient-to-r from-emerald-500 to-teal-400 transition-all duration-500 rounded-full"
              :style="{ width: `${courseStore.progressPercentage}%` }"
            ></div>
          </div>
          <span class="text-slate-600 dark:text-slate-300 tabular-nums">
            {{ courseStore.progressPercentage }}%
          </span>
        </div>

        <!-- Bookmarks Button -->
        <button
          @click="courseStore.openBookmarks"
          class="relative p-2 text-slate-500 hover:text-slate-900 dark:hover:text-white rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          title="Bookmarks"
        >
          <Bookmark class="w-5 h-5" />
          <span
            v-if="courseStore.bookmarkedTopics.length"
            class="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-amber-500 ring-2 ring-white dark:ring-slate-900"
          ></span>
        </button>

        <!-- Theme Switcher Dropdown / Toggle -->
        <div class="relative flex items-center bg-slate-100 dark:bg-slate-800 p-0.5 rounded-lg border border-slate-200/70 dark:border-slate-700/60 text-xs">
          <button
            @click="courseStore.setTheme('light')"
            :class="[
              'p-1.5 rounded-md transition-colors',
              courseStore.theme === 'light' ? 'bg-white dark:bg-slate-700 text-amber-500 shadow-sm' : 'text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
            ]"
            title="Light Mode"
          >
            <Sun class="w-4 h-4" />
          </button>
          <button
            @click="courseStore.setTheme('dark')"
            :class="[
              'p-1.5 rounded-md transition-colors',
              courseStore.theme === 'dark' ? 'bg-white dark:bg-slate-700 text-indigo-400 shadow-sm' : 'text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
            ]"
            title="Dark Mode"
          >
            <Moon class="w-4 h-4" />
          </button>
          <button
            @click="courseStore.setTheme('sepia')"
            :class="[
              'p-1.5 rounded-md transition-colors',
              courseStore.theme === 'sepia' ? 'bg-[#f4edd9] text-[#7a4e21] shadow-sm font-semibold' : 'text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
            ]"
            title="Sepia Mode (Reader)"
          >
            <BookOpen class="w-4 h-4" />
          </button>
        </div>

      </div>

    </div>
  </header>
</template>

<script setup>
import { useCourseStore } from '@/stores/course';
import {
  Menu,
  Layers,
  Search,
  Bookmark,
  Sun,
  Moon,
  BookOpen
} from 'lucide-vue-next';

defineEmits(['toggle-mobile-sidebar']);
const courseStore = useCourseStore();
</script>
