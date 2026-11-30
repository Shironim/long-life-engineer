<template>
  <Teleport to="body">
    <div
      v-if="courseStore.lightboxImage"
      class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md select-none"
      @click.self="courseStore.closeLightbox"
    >
      <div class="relative max-w-5xl max-h-[90vh] flex flex-col items-center">
        
        <!-- Controls Bar -->
        <div class="absolute -top-12 right-0 flex items-center gap-2">
          <button
            @click="zoomIn"
            class="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white backdrop-blur transition-colors"
            title="Zoom In"
          >
            <ZoomIn class="w-5 h-5" />
          </button>
          <button
            @click="zoomOut"
            class="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white backdrop-blur transition-colors"
            title="Zoom Out"
          >
            <ZoomOut class="w-5 h-5" />
          </button>
          <button
            @click="resetZoom"
            class="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white backdrop-blur transition-colors"
            title="Reset Zoom"
          >
            <RotateCcw class="w-5 h-5" />
          </button>
          <button
            @click="courseStore.closeLightbox"
            class="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white backdrop-blur transition-colors"
            title="Close (ESC)"
          >
            <X class="w-5 h-5" />
          </button>
        </div>

        <!-- Image with Zoom Scale -->
        <div class="overflow-auto max-h-[80vh] rounded-xl flex items-center justify-center">
          <img
            :src="courseStore.lightboxImage.src"
            :alt="courseStore.lightboxImage.alt"
            :style="{ transform: `scale(${scale})` }"
            class="max-w-full max-h-[75vh] object-contain transition-transform duration-150 rounded-lg shadow-2xl bg-white p-2"
          />
        </div>

        <!-- Caption -->
        <div
          v-if="courseStore.lightboxImage.alt"
          class="mt-3 text-xs text-slate-300 font-medium px-4 py-1.5 rounded-full bg-black/40 backdrop-blur"
        >
          {{ courseStore.lightboxImage.alt }}
        </div>

      </div>
    </div>
  </Teleport>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue';
import { useCourseStore } from '@/stores/course';
import { ZoomIn, ZoomOut, RotateCcw, X } from 'lucide-vue-next';

const courseStore = useCourseStore();
const scale = ref(1);

function zoomIn() {
  if (scale.value < 2.5) scale.value += 0.25;
}

function zoomOut() {
  if (scale.value > 0.5) scale.value -= 0.25;
}

function resetZoom() {
  scale.value = 1;
}

function handleKeydown(e) {
  if (e.key === 'Escape' && courseStore.lightboxImage) {
    courseStore.closeLightbox();
  }
}

onMounted(() => {
  window.addEventListener('keydown', handleKeydown);
});

onUnmounted(() => {
  window.removeEventListener('keydown', handleKeydown);
});
</script>
