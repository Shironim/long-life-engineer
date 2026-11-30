<template>
  <Teleport to="body">
    <div
      v-if="courseStore.isBookmarksOpen"
      class="fixed inset-0 z-50 flex items-start justify-center pt-20 p-4 bg-slate-900/60 backdrop-blur-sm"
      @click.self="courseStore.closeBookmarks"
    >
      <div class="w-full max-w-xl bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col max-h-[75vh]">
        
        <!-- Header -->
        <div class="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <div class="flex items-center gap-2">
            <Bookmark class="w-5 h-5 text-amber-500 fill-amber-500" />
            <h3 class="font-bold text-slate-900 dark:text-white text-base">
              Materi Tersimpan (Bookmarks)
            </h3>
            <span class="text-xs px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-mono">
              {{ bookmarkedList.length }}
            </span>
          </div>

          <button
            @click="courseStore.closeBookmarks"
            class="p-1 rounded-md text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X class="w-5 h-5" />
          </button>
        </div>

        <!-- Bookmarks List -->
        <div class="flex-1 overflow-y-auto p-3 divide-y divide-slate-100 dark:divide-slate-800/60">
          <div
            v-if="bookmarkedList.length === 0"
            class="p-12 text-center text-slate-400 text-sm flex flex-col items-center gap-2"
          >
            <Bookmark class="w-8 h-8 text-slate-300 dark:text-slate-600 stroke-[1.5]" />
            <p>Belum ada materi yang dibookmark.</p>
            <p class="text-xs text-slate-500">Klik ikon bookmark di pojok kanan atas materi saat membaca untuk menyimpannya di sini.</p>
          </div>

          <div
            v-for="item in bookmarkedList"
            :key="item.id"
            class="p-3 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/50 flex items-center justify-between gap-3 group transition-colors"
          >
            <button
              @click="goToTopic(item.id)"
              class="text-left flex-1 min-w-0"
            >
              <span class="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider block">
                {{ item.chapterTitle }}
              </span>
              <span class="font-bold text-slate-900 dark:text-white text-sm block truncate group-hover:text-emerald-500 transition-colors">
                {{ item.title }}
              </span>
            </button>

            <button
              @click="courseStore.toggleBookmark(item.id)"
              class="p-2 text-slate-400 hover:text-rose-500 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              title="Hapus bookmark"
            >
              <Trash2 class="w-4 h-4" />
            </button>
          </div>
        </div>

      </div>
    </div>
  </Teleport>
</template>

<script setup>
import { computed } from 'vue';
import { useRouter } from 'vue-router';
import { useCourseStore } from '@/stores/course';
import { Bookmark, X, Trash2 } from 'lucide-vue-next';

const router = useRouter();
const courseStore = useCourseStore();

const bookmarkedList = computed(() => {
  return courseStore.allTopics.filter(t => courseStore.bookmarkedTopics.includes(t.id));
});

function goToTopic(id) {
  courseStore.closeBookmarks();
  router.push(`/topic/${id}`);
}
</script>
