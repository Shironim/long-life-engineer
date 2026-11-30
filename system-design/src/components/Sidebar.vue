<template>
  <aside class="w-72 sm:w-80 flex-shrink-0 flex flex-col h-[calc(100vh-4rem)] sticky top-16 border-r border-slate-200/80 dark:border-slate-800 bg-white/50 dark:bg-slate-900/40 backdrop-blur-sm overflow-hidden select-none">
    
    <!-- Sidebar Top Filter / Quick Stats -->
    <div class="p-3.5 border-b border-slate-200/70 dark:border-slate-800/80 bg-slate-50/50 dark:bg-slate-900/70 flex items-center justify-between text-xs text-slate-500">
      <span class="font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider text-[11px]">
        Course Curriculum
      </span>
      <span class="text-emerald-600 dark:text-emerald-400 font-medium">
        {{ courseStore.completedCount }}/{{ courseStore.totalTopics }} Done
      </span>
    </div>

    <!-- Chapter List Accordion -->
    <div class="flex-1 overflow-y-auto p-3 space-y-2">
      <div
        v-for="(chapter, cIdx) in courseStore.chapters"
        :key="chapter.slug"
        class="rounded-xl border border-slate-200/60 dark:border-slate-800/80 overflow-hidden bg-white/70 dark:bg-slate-900/60"
      >
        <!-- Chapter Header -->
        <button
          @click="toggleChapter(chapter.slug)"
          class="w-full px-3.5 py-2.5 flex items-center justify-between gap-2 text-left hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
        >
          <div class="min-w-0 flex-1">
            <div class="flex items-center gap-1.5">
              <span class="text-xs font-bold text-slate-800 dark:text-slate-200 truncate">
                {{ chapter.title }}
              </span>
            </div>
            
            <!-- Chapter Progress Indicator -->
            <div class="flex items-center gap-2 mt-1">
              <div class="flex-1 h-1 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                <div
                  class="h-full bg-emerald-500 transition-all duration-300 rounded-full"
                  :style="{ width: `${courseStore.chapterProgress(chapter.slug)}%` }"
                ></div>
              </div>
              <span class="text-[10px] text-slate-400 font-mono">
                {{ courseStore.chapterProgress(chapter.slug) }}%
              </span>
            </div>
          </div>

          <ChevronDown
            class="w-4 h-4 text-slate-400 transition-transform duration-200 flex-shrink-0"
            :class="{ 'rotate-180': openChapters.includes(chapter.slug) }"
          />
        </button>

        <!-- Topic Items -->
        <div
          v-show="openChapters.includes(chapter.slug)"
          class="border-t border-slate-100 dark:border-slate-800/70 divide-y divide-slate-100/60 dark:divide-slate-800/40 bg-slate-50/40 dark:bg-slate-950/20"
        >
          <router-link
            v-for="topic in chapter.topics"
            :key="topic.id"
            :to="`/topic/${topic.id}`"
            @click="$emit('topic-selected')"
            :class="[
              'group flex items-center justify-between px-3.5 py-2 text-xs transition-all',
              isCurrentTopic(topic.id)
                ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-semibold border-l-2 border-emerald-500 pl-3'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-100/70 dark:hover:bg-slate-800/40'
            ]"
          >
            <div class="flex items-center gap-2 min-w-0 flex-1 pr-2">
              <button
                @click.stop.prevent="courseStore.toggleComplete(topic.id)"
                class="flex-shrink-0 text-slate-300 dark:text-slate-600 hover:text-emerald-500 dark:hover:text-emerald-400 transition-colors"
                title="Tandai Selesai"
              >
                <CheckCircle2
                  v-if="courseStore.isCompleted(topic.id)"
                  class="w-4 h-4 text-emerald-500 fill-emerald-500/10"
                />
                <Circle v-else class="w-4 h-4" />
              </button>

              <span class="truncate">{{ topic.title }}</span>
            </div>

            <span class="text-[10px] text-slate-400 font-mono flex-shrink-0 opacity-70 group-hover:opacity-100">
              {{ topic.readingTime }}m
            </span>
          </router-link>
        </div>

      </div>
    </div>

  </aside>
</template>

<script setup>
import { ref, watch, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import { useCourseStore } from '@/stores/course';
import { ChevronDown, CheckCircle2, Circle } from 'lucide-vue-next';

defineEmits(['topic-selected']);

const route = useRoute();
const courseStore = useCourseStore();
const openChapters = ref([]);

function isCurrentTopic(topicId) {
  return route.params.id === topicId;
}

function toggleChapter(slug) {
  const index = openChapters.value.indexOf(slug);
  if (index > -1) {
    openChapters.value.splice(index, 1);
  } else {
    openChapters.value.push(slug);
  }
}

// Auto open chapter containing current topic
function autoExpandForRoute() {
  const currentId = route.params.id;
  if (!currentId || !courseStore.chapters.length) return;
  
  for (const chapter of courseStore.chapters) {
    if (chapter.topics.some(t => t.id === currentId)) {
      if (!openChapters.value.includes(chapter.slug)) {
        openChapters.value.push(chapter.slug);
      }
      break;
    }
  }
}

watch(() => route.params.id, () => {
  autoExpandForRoute();
});

onMounted(() => {
  // Open first 2 chapters by default if empty
  if (courseStore.chapters.length) {
    openChapters.value = [courseStore.chapters[0].slug, courseStore.chapters[1]?.slug].filter(Boolean);
  }
  autoExpandForRoute();
});
</script>
