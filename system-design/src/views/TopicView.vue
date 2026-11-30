<template>
  <div class="relative min-h-screen">
    <!-- Top Reading Progress Bar -->
    <div
      class="fixed top-16 left-0 right-0 h-1 z-40 bg-slate-200/40 dark:bg-slate-800/40 pointer-events-none"
    >
      <div
        class="h-full bg-emerald-500 transition-all duration-100 ease-out"
        :style="{ width: `${readingProgress}%` }"
      ></div>
    </div>

    <!-- Main Container -->
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex gap-8">
      
      <!-- Article Content Column -->
      <main class="flex-1 min-w-0 max-w-4xl mx-auto">
        
        <!-- Loading Skeleton -->
        <div v-if="loading" class="animate-pulse space-y-6 py-6">
          <div class="h-4 bg-slate-200 dark:bg-slate-800 rounded w-1/4"></div>
          <div class="h-10 bg-slate-200 dark:bg-slate-800 rounded w-3/4"></div>
          <div class="space-y-3">
            <div class="h-4 bg-slate-200 dark:bg-slate-800 rounded"></div>
            <div class="h-4 bg-slate-200 dark:bg-slate-800 rounded w-5/6"></div>
            <div class="h-4 bg-slate-200 dark:bg-slate-800 rounded w-4/6"></div>
          </div>
        </div>

        <article v-else-if="topicData" class="space-y-8">
          
          <!-- Header & Breadcrumbs -->
          <div class="border-b border-slate-200 dark:border-slate-800 pb-6">
            
            <div class="flex items-center justify-between gap-4 mb-3">
              <!-- Breadcrumb -->
              <nav class="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                <router-link to="/" class="hover:text-emerald-500 transition-colors">Course</router-link>
                <span>/</span>
                <span class="text-slate-700 dark:text-slate-300 font-medium">{{ topicData.chapterTitle }}</span>
              </nav>

              <!-- Action buttons: Bookmark & Completed -->
              <div class="flex items-center gap-2">
                <button
                  @click="courseStore.toggleBookmark(topicData.id)"
                  :class="[
                    'flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors',
                    courseStore.isBookmarked(topicData.id)
                      ? 'bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 border-amber-300 dark:border-amber-700'
                      : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                  ]"
                  title="Simpan ke Bookmarks"
                >
                  <Bookmark
                    class="w-4 h-4"
                    :class="{ 'fill-amber-500 text-amber-500': courseStore.isBookmarked(topicData.id) }"
                  />
                  <span>{{ courseStore.isBookmarked(topicData.id) ? 'Tersimpan' : 'Bookmark' }}</span>
                </button>

                <button
                  @click="courseStore.toggleComplete(topicData.id)"
                  :class="[
                    'flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all',
                    courseStore.isCompleted(topicData.id)
                      ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 border-emerald-300 dark:border-emerald-700'
                      : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-emerald-400 hover:text-emerald-500'
                  ]"
                >
                  <CheckCircle2
                    class="w-4 h-4"
                    :class="courseStore.isCompleted(topicData.id) ? 'text-emerald-500 fill-emerald-500/20' : 'text-slate-400'"
                  />
                  <span>{{ courseStore.isCompleted(topicData.id) ? 'Selesai Dibaca' : 'Tandai Selesai' }}</span>
                </button>
              </div>
            </div>

            <!-- Title & Metadata -->
            <h1 class="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              {{ topicData.title }}
            </h1>

            <div class="flex items-center gap-4 mt-3 text-xs text-slate-500 dark:text-slate-400">
              <span class="flex items-center gap-1">
                <Clock class="w-3.5 h-3.5 text-slate-400" />
                Estimasi baca: {{ topicData.readingTime }} menit
              </span>
              <span>•</span>
              <span class="flex items-center gap-1">
                <BookOpen class="w-3.5 h-3.5 text-slate-400" />
                {{ topicData.headings?.length || 0 }} Sub-bahasan
              </span>
            </div>

          </div>

          <!-- Markdown Content Body -->
          <div
            ref="contentRef"
            @click="handleContentClick"
            class="prose prose-slate dark:prose-invert max-w-none prose-headings:scroll-mt-24 prose-img:mx-auto prose-pre:relative"
            v-html="renderedHtml"
          ></div>

          <!-- Footer Chapter Navigation -->
          <div class="pt-8 mt-12 border-t border-slate-200 dark:border-slate-800 space-y-6">
            
            <!-- Quick Complete Callout -->
            <div class="p-6 rounded-2xl bg-gradient-to-r from-emerald-500/10 via-teal-500/10 to-slate-100/50 dark:to-slate-800/30 border border-emerald-500/20 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h4 class="font-bold text-slate-900 dark:text-white text-base">
                  Sudah memahami topik ini?
                </h4>
                <p class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Tandai selesai untuk menyimpan progres belajarmu ke dashboard.
                </p>
              </div>

              <button
                @click="courseStore.toggleComplete(topicData.id)"
                :class="[
                  'px-4 py-2 rounded-xl text-xs font-bold transition-all shadow-sm flex items-center justify-center gap-2',
                  courseStore.isCompleted(topicData.id)
                    ? 'bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                    : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-500/25'
                ]"
              >
                <CheckCircle2 class="w-4 h-4" />
                {{ courseStore.isCompleted(topicData.id) ? 'Tandai Belum Selesai' : 'Tandai Selesai' }}
              </button>
            </div>

            <!-- Adjacent Links (Prev / Next) -->
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <!-- Previous Topic -->
              <router-link
                v-if="adjacent.prev"
                :to="`/topic/${adjacent.prev.id}`"
                class="group p-4 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-emerald-500/40 bg-white dark:bg-slate-900/60 transition-all flex items-center gap-3"
              >
                <ArrowLeft class="w-5 h-5 text-slate-400 group-hover:-translate-x-1 group-hover:text-emerald-500 transition-all" />
                <div class="min-w-0">
                  <span class="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                    Sebelumnya (←)
                  </span>
                  <span class="text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-200 truncate block group-hover:text-emerald-500 transition-colors">
                    {{ adjacent.prev.title }}
                  </span>
                </div>
              </router-link>
              <div v-else></div>

              <!-- Next Topic -->
              <router-link
                v-if="adjacent.next"
                :to="`/topic/${adjacent.next.id}`"
                class="group p-4 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-emerald-500/40 bg-white dark:bg-slate-900/60 transition-all flex items-center justify-between text-right"
              >
                <div class="min-w-0 flex-1">
                  <span class="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                    Selanjutnya (→)
                  </span>
                  <span class="text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-200 truncate block group-hover:text-emerald-500 transition-colors">
                    {{ adjacent.next.title }}
                  </span>
                </div>
                <ArrowRight class="w-5 h-5 text-slate-400 group-hover:translate-x-1 group-hover:text-emerald-500 transition-all ml-3" />
              </router-link>
            </div>

          </div>

        </article>

      </main>

      <!-- Right Column: On This Page Table of Contents -->
      <OnThisPage :headings="topicData?.headings || []" />

    </div>

    <!-- Copy Toast Notification -->
    <div
      v-if="copiedToast"
      class="fixed bottom-6 right-6 z-50 px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-medium shadow-2xl flex items-center gap-2 animate-bounce"
    >
      <Check class="w-4 h-4 text-emerald-400" />
      Kode berhasil disalin ke clipboard!
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted, onUnmounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useCourseStore } from '@/stores/course';
import { renderMarkdown } from '@/services/markdown';
import OnThisPage from '@/components/OnThisPage.vue';
import {
  Clock,
  BookOpen,
  Bookmark,
  CheckCircle2,
  ArrowLeft,
  ArrowRight,
  Check
} from 'lucide-vue-next';

const props = defineProps({
  id: {
    type: String,
    required: true
  }
});

const route = useRoute();
const router = useRouter();
const courseStore = useCourseStore();

const topicData = ref(null);
const loading = ref(true);
const readingProgress = ref(0);
const copiedToast = ref(false);
const contentRef = ref(null);

const renderedHtml = computed(() => {
  if (!topicData.value?.markdown) return '';
  return renderMarkdown(topicData.value.markdown);
});

const adjacent = computed(() => {
  return courseStore.getAdjacentTopics(props.id);
});

async function loadTopic(id) {
  loading.value = true;
  try {
    const res = await fetch(`/content/topics/${id}.json`);
    if (!res.ok) throw new Error('Topic not found');
    topicData.value = await res.json();
    courseStore.setLastRead(id);
  } catch (err) {
    console.error(err);
  } finally {
    loading.value = false;
  }
}

function handleContentClick(e) {
  // Check if click was on image
  const img = e.target.closest('img');
  if (img) {
    courseStore.openLightbox(img.src, img.alt);
    return;
  }

  // Check if click was on copy button
  const copyBtn = e.target.closest('.copy-btn');
  if (copyBtn) {
    const encoded = copyBtn.getAttribute('data-code');
    if (encoded) {
      const code = decodeURIComponent(encoded);
      navigator.clipboard.writeText(code).then(() => {
        copiedToast.value = true;
        setTimeout(() => {
          copiedToast.value = false;
        }, 2000);
      });
    }
  }
}

function onScroll() {
  const doc = document.documentElement;
  const scrollTop = doc.scrollTop || document.body.scrollTop;
  const scrollHeight = doc.scrollHeight - doc.clientHeight;
  if (scrollHeight > 0) {
    readingProgress.value = Math.min(100, Math.round((scrollTop / scrollHeight) * 100));
  }
}

function handleKeydown(e) {
  // Avoid interfering when typing in input
  if (['input', 'textarea'].includes(document.activeElement?.tagName?.toLowerCase())) {
    return;
  }
  if (e.key === 'ArrowLeft' && adjacent.value.prev) {
    router.push(`/topic/${adjacent.value.prev.id}`);
  } else if (e.key === 'ArrowRight' && adjacent.value.next) {
    router.push(`/topic/${adjacent.value.next.id}`);
  }
}

watch(() => props.id, (newId) => {
  if (newId) {
    loadTopic(newId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}, { immediate: true });

onMounted(() => {
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('keydown', handleKeydown);
});

onUnmounted(() => {
  window.removeEventListener('scroll', onScroll);
  window.removeEventListener('keydown', handleKeydown);
});
</script>
<style>
.copy-btn {
  position: absolute;
  top: 0.75rem;
  right: 0.75rem;
  padding: 0.35rem 0.5rem;
  border-radius: 0.375rem;
  background-color: rgba(255, 255, 255, 0.1);
  color: #94a3b8;
  border: 1px solid rgba(255, 255, 255, 0.1);
  cursor: pointer;
  transition: all 0.2s;
  display: flex;
  align-items: center;
  justify-content: center;
}
.copy-btn:hover {
  background-color: rgba(255, 255, 255, 0.2);
  color: #ffffff;
}
</style>
