<template>
  <Teleport to="body">
    <div
      v-if="courseStore.isSearchOpen"
      class="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in"
      @click.self="courseStore.closeSearch"
    >
      <div class="w-full max-w-2xl bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col max-h-[80vh]">
        
        <!-- Search Input Bar -->
        <div class="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center gap-3">
          <Search class="w-5 h-5 text-emerald-500 flex-shrink-0" />
          <input
            ref="inputRef"
            v-model="query"
            type="text"
            placeholder="Search architecture concepts, algorithms, databases, etc..."
            class="w-full bg-transparent border-none text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none text-base sm:text-lg"
            @keydown.esc="courseStore.closeSearch"
            @keydown.down.prevent="selectNext"
            @keydown.up.prevent="selectPrev"
            @keydown.enter.prevent="selectCurrent"
          />
          <button
            @click="courseStore.closeSearch"
            class="p-1 rounded-md text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X class="w-5 h-5" />
          </button>
        </div>

        <!-- Search Results List -->
        <div class="flex-1 overflow-y-auto p-2 divide-y divide-slate-100 dark:divide-slate-800/60">
          <div
            v-if="query && results.length === 0"
            class="p-8 text-center text-slate-400 text-sm"
          >
            Tidak ada materi yang cocok dengan pencarian "<span class="text-slate-700 dark:text-slate-200 font-semibold">{{ query }}</span>"
          </div>

          <div
            v-if="!query"
            class="p-6 text-center text-slate-400 text-xs"
          >
            Ketik kata kunci seperti <code class="text-emerald-500 font-mono">caching</code>, <code class="text-emerald-500 font-mono">sharding</code>, <code class="text-emerald-500 font-mono">cap theorem</code>, atau <code class="text-emerald-500 font-mono">uber</code>
          </div>

          <button
            v-for="(item, idx) in results"
            :key="item.id"
            @click="goToTopic(item.id)"
            :class="[
              'w-full text-left p-3.5 rounded-xl transition-all flex flex-col gap-1',
              idx === selectedIndex
                ? 'bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-500/20'
                : 'hover:bg-slate-50 dark:hover:bg-slate-800/50'
            ]"
          >
            <div class="flex items-center justify-between gap-2">
              <span class="text-xs font-semibold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">
                {{ item.chapterTitle }}
              </span>
              <span class="text-[11px] text-slate-400 font-mono">
                {{ item.readingTime }}m read
              </span>
            </div>

            <div class="font-bold text-slate-900 dark:text-white text-sm sm:text-base">
              {{ item.title }}
            </div>

            <p class="text-xs text-slate-500 dark:text-slate-400 line-clamp-2">
              {{ item.preview }}
            </p>
          </button>
        </div>

        <!-- Footer Shortcuts -->
        <div class="px-4 py-2.5 bg-slate-50 dark:bg-slate-950 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-[11px] text-slate-400">
          <div class="flex items-center gap-3">
            <span><kbd class="px-1 py-0.5 rounded bg-slate-200 dark:bg-slate-800 font-mono">↑↓</kbd> Navigasi</span>
            <span><kbd class="px-1 py-0.5 rounded bg-slate-200 dark:bg-slate-800 font-mono">Enter</kbd> Pilih</span>
            <span><kbd class="px-1 py-0.5 rounded bg-slate-200 dark:bg-slate-800 font-mono">ESC</kbd> Tutup</span>
          </div>
          <span>{{ results.length }} hasil</span>
        </div>

      </div>
    </div>
  </Teleport>
</template>

<script setup>
import { ref, watch, nextTick, onMounted, onUnmounted } from 'vue';
import { useRouter } from 'vue-router';
import { useCourseStore } from '@/stores/course';
import { searchTopics } from '@/services/search';
import { Search, X } from 'lucide-vue-next';

const router = useRouter();
const courseStore = useCourseStore();

const query = ref('');
const results = ref([]);
const selectedIndex = ref(0);
const inputRef = ref(null);

watch(query, (val) => {
  selectedIndex.value = 0;
  if (!val.trim()) {
    results.value = [];
    return;
  }
  results.value = searchTopics(val);
});

watch(() => courseStore.isSearchOpen, async (isOpen) => {
  if (isOpen) {
    query.value = '';
    results.value = [];
    selectedIndex.value = 0;
    await nextTick();
    inputRef.value?.focus();
  }
});

function selectNext() {
  if (selectedIndex.value < results.value.length - 1) {
    selectedIndex.value++;
  }
}

function selectPrev() {
  if (selectedIndex.value > 0) {
    selectedIndex.value--;
  }
}

function selectCurrent() {
  if (results.value[selectedIndex.value]) {
    goToTopic(results.value[selectedIndex.value].id);
  }
}

function goToTopic(topicId) {
  courseStore.closeSearch();
  router.push(`/topic/${topicId}`);
}

function handleGlobalKeydown(e) {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault();
    if (courseStore.isSearchOpen) {
      courseStore.closeSearch();
    } else {
      courseStore.openSearch();
    }
  }
}

onMounted(() => {
  window.addEventListener('keydown', handleGlobalKeydown);
});

onUnmounted(() => {
  window.removeEventListener('keydown', handleGlobalKeydown);
});
</script>
