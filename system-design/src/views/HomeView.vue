<template>
  <div class="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
    
    <!-- Hero Section -->
    <section class="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-slate-900 to-emerald-950 text-white p-8 sm:p-12 border border-slate-800 shadow-2xl">
      <div class="relative z-10 max-w-2xl space-y-5">
        <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-xs font-semibold uppercase tracking-wider">
          <Sparkles class="w-3.5 h-3.5 text-emerald-400" />
          Interactive Learning Platform
        </div>

        <h1 class="text-3xl sm:text-5xl font-black tracking-tight leading-tight">
          System Design <br />
          <span class="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-teal-300">
            From Zero to Scale
          </span>
        </h1>

        <p class="text-slate-300 text-sm sm:text-base leading-relaxed">
          Pelajari arsitektur sistem skala besar, jaringan, basis data terdistribusi, message queues, microservices, hingga studi kasus nyata (WhatsApp, Netflix, Uber, Twitter).
        </p>

        <!-- CTA Buttons -->
        <div class="pt-2 flex flex-wrap items-center gap-3">
          <router-link
            :to="resumeRoute"
            class="px-6 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm shadow-lg shadow-emerald-500/25 transition-all flex items-center gap-2 hover:scale-[1.02]"
          >
            <Play class="w-4 h-4 fill-slate-950" />
            <span>{{ courseStore.lastReadTopicId ? 'Lanjutkan Belajar' : 'Mulai dari Awal' }}</span>
          </router-link>

          <button
            @click="courseStore.openSearch"
            class="px-5 py-3 rounded-xl bg-white/10 hover:bg-white/15 text-white font-semibold text-sm border border-white/10 transition-colors flex items-center gap-2"
          >
            <Search class="w-4 h-4" />
            <span>Cari Topik (⌘K)</span>
          </button>
        </div>
      </div>

      <!-- Decorative Background Grid Pattern -->
      <div class="absolute -right-10 -bottom-10 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none"></div>
    </section>

    <!-- Stats Row -->
    <section class="grid grid-cols-2 lg:grid-cols-4 gap-4">
      <div class="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm flex items-center gap-4">
        <div class="w-12 h-12 rounded-xl bg-blue-50 dark:bg-blue-950/50 text-blue-500 flex items-center justify-center">
          <BookOpen class="w-6 h-6" />
        </div>
        <div>
          <span class="text-2xl font-black text-slate-900 dark:text-white">{{ courseStore.totalTopics }}</span>
          <span class="text-xs text-slate-500 block">Total Materi</span>
        </div>
      </div>

      <div class="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm flex items-center gap-4">
        <div class="w-12 h-12 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-500 flex items-center justify-center">
          <CheckCircle2 class="w-6 h-6" />
        </div>
        <div>
          <span class="text-2xl font-black text-slate-900 dark:text-white">{{ courseStore.completedCount }}</span>
          <span class="text-xs text-slate-500 block">Selesai ({{ courseStore.progressPercentage }}%)</span>
        </div>
      </div>

      <div class="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm flex items-center gap-4">
        <div class="w-12 h-12 rounded-xl bg-amber-50 dark:bg-amber-950/50 text-amber-500 flex items-center justify-center">
          <Bookmark class="w-6 h-6" />
        </div>
        <div>
          <span class="text-2xl font-black text-slate-900 dark:text-white">{{ courseStore.bookmarkedTopics.length }}</span>
          <span class="text-xs text-slate-500 block">Bookmarks</span>
        </div>
      </div>

      <div class="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm flex items-center gap-4">
        <div class="w-12 h-12 rounded-xl bg-purple-50 dark:bg-purple-950/50 text-purple-500 flex items-center justify-center">
          <Clock class="w-6 h-6" />
        </div>
        <div>
          <span class="text-2xl font-black text-slate-900 dark:text-white">~4.5 Jam</span>
          <span class="text-xs text-slate-500 block">Estimasi Baca</span>
        </div>
      </div>
    </section>

    <!-- Curriculum Explorer -->
    <section class="space-y-6">
      <div class="flex items-center justify-between">
        <div>
          <h2 class="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
            Kurikulum Pembelajaran
          </h2>
          <p class="text-xs sm:text-sm text-slate-500">
            Jelajahi setiap bab dan pantau pencapaian belajar Anda secara mandiri.
          </p>
        </div>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div
          v-for="chapter in courseStore.chapters"
          :key="chapter.slug"
          class="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 flex flex-col justify-between hover:shadow-md transition-shadow"
        >
          <div>
            <div class="flex items-center justify-between gap-2 mb-3">
              <h3 class="font-bold text-slate-900 dark:text-white text-base">
                {{ chapter.title }}
              </h3>
              <span class="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                {{ chapter.topicsCount }} Topik
              </span>
            </div>

            <!-- Chapter progress bar -->
            <div class="space-y-1 mb-4">
              <div class="flex items-center justify-between text-[11px] text-slate-400">
                <span>Penyelesaian</span>
                <span>{{ courseStore.chapterProgress(chapter.slug) }}%</span>
              </div>
              <div class="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                <div
                  class="h-full bg-emerald-500 transition-all rounded-full"
                  :style="{ width: `${courseStore.chapterProgress(chapter.slug)}%` }"
                ></div>
              </div>
            </div>

            <!-- List of topics preview -->
            <div class="divide-y divide-slate-100 dark:divide-slate-800/60 max-h-48 overflow-y-auto pr-1">
              <router-link
                v-for="topic in chapter.topics"
                :key="topic.id"
                :to="`/topic/${topic.id}`"
                class="py-2 flex items-center justify-between text-xs text-slate-600 dark:text-slate-400 hover:text-emerald-500 transition-colors group"
              >
                <div class="flex items-center gap-2 truncate">
                  <CheckCircle2
                    v-if="courseStore.isCompleted(topic.id)"
                    class="w-3.5 h-3.5 text-emerald-500 flex-shrink-0"
                  />
                  <span v-else class="w-1.5 h-1.5 rounded-full bg-slate-300 dark:bg-slate-600 flex-shrink-0"></span>
                  <span class="truncate">{{ topic.title }}</span>
                </div>
                <span class="text-[10px] text-slate-400 font-mono">{{ topic.readingTime }}m</span>
              </router-link>
            </div>
          </div>

          <div class="pt-4 mt-4 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between">
            <span class="text-xs text-slate-400">Siap dipelajari</span>
            <router-link
              :to="`/topic/${chapter.topics[0]?.id}`"
              class="text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:underline flex items-center gap-1"
            >
              Buka Bab Ini →
            </router-link>
          </div>
        </div>
      </div>
    </section>

  </div>
</template>

<script setup>
import { computed } from 'vue';
import { useCourseStore } from '@/stores/course';
import {
  Sparkles,
  Play,
  Search,
  BookOpen,
  CheckCircle2,
  Bookmark,
  Clock
} from 'lucide-vue-next';

const courseStore = useCourseStore();

const resumeRoute = computed(() => {
  if (courseStore.lastReadTopicId) {
    return `/topic/${courseStore.lastReadTopicId}`;
  }
  const firstTopic = courseStore.allTopics[0];
  return firstTopic ? `/topic/${firstTopic.id}` : '/';
});
</script>
