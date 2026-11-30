<template>
  <div class="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors">
    <!-- Header -->
    <HeaderNav @toggle-mobile-sidebar="mobileSidebarOpen = !mobileSidebarOpen" />

    <div class="flex-1 flex max-w-[1920px] w-full mx-auto">
      
      <!-- Desktop Sidebar -->
      <Sidebar
        class="hidden lg:flex"
      />

      <!-- Mobile Sidebar Overlay Drawer -->
      <Teleport to="body">
        <div
          v-if="mobileSidebarOpen"
          class="lg:hidden fixed inset-0 z-50 flex"
        >
          <!-- Backdrop -->
          <div
            @click="mobileSidebarOpen = false"
            class="fixed inset-0 bg-slate-900/60 backdrop-blur-sm"
          ></div>

          <!-- Drawer Content -->
          <div class="relative w-80 max-w-[85vw] bg-white dark:bg-slate-900 h-full shadow-2xl flex flex-col z-10">
            <div class="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <span class="font-bold text-slate-900 dark:text-white">Curriculum</span>
              <button
                @click="mobileSidebarOpen = false"
                class="p-1 rounded-md text-slate-400 hover:text-slate-700 dark:hover:text-white"
              >
                <X class="w-5 h-5" />
              </button>
            </div>
            <Sidebar
              class="flex-1 w-full border-r-0 !h-full !static"
              @topic-selected="mobileSidebarOpen = false"
            />
          </div>
        </div>
      </Teleport>

      <!-- Main Content Area -->
      <div class="flex-1 min-w-0">
        <router-view />
      </div>

    </div>

    <!-- Modals & Lightbox -->
    <SearchModal />
    <BookmarksModal />
    <ImageLightbox />
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useCourseStore } from '@/stores/course';
import { initSearchIndex } from '@/services/search';
import HeaderNav from '@/components/HeaderNav.vue';
import Sidebar from '@/components/Sidebar.vue';
import SearchModal from '@/components/SearchModal.vue';
import BookmarksModal from '@/components/BookmarksModal.vue';
import ImageLightbox from '@/components/ImageLightbox.vue';
import { X } from 'lucide-vue-next';

const courseStore = useCourseStore();
const mobileSidebarOpen = ref(false);

onMounted(async () => {
  courseStore.applyTheme();
  const manifest = await courseStore.fetchManifest();
  if (manifest?.topicsList) {
    initSearchIndex(manifest.topicsList);
  }
});
</script>
