<template>
  <div v-if="headings && headings.length > 0" class="w-64 flex-shrink-0 hidden xl:block sticky top-24 self-start pl-6 text-xs select-none">
    <div class="font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider text-[11px] mb-3 flex items-center gap-1.5">
      <ListTree class="w-4 h-4 text-emerald-500" />
      <span>Di Halaman Ini</span>
    </div>

    <nav class="space-y-1.5 border-l border-slate-200 dark:border-slate-800 max-h-[calc(100vh-10rem)] overflow-y-auto pr-2">
      <a
        v-for="h in headings"
        :key="h.anchor"
        :href="`#${h.anchor}`"
        :class="[
          'block py-1 transition-colors border-l-2 -ml-[2px] truncate',
          h.level === 3 ? 'pl-5 text-slate-500 dark:text-slate-400' : 'pl-3 font-medium text-slate-700 dark:text-slate-300',
          activeAnchor === h.anchor
            ? 'border-emerald-500 text-emerald-600 dark:text-emerald-400 font-semibold'
            : 'border-transparent hover:text-slate-900 dark:hover:text-slate-100 hover:border-slate-400 dark:hover:border-slate-600'
        ]"
      >
        {{ h.text }}
      </a>
    </nav>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue';
import { ListTree } from 'lucide-vue-next';

const props = defineProps({
  headings: {
    type: Array,
    default: () => []
  }
});

const activeAnchor = ref('');

function onScroll() {
  if (!props.headings.length) return;
  const scrollY = window.scrollY + 100;

  for (let i = props.headings.length - 1; i >= 0; i--) {
    const el = document.getElementById(props.headings[i].anchor);
    if (el && el.offsetTop <= scrollY) {
      activeAnchor.value = props.headings[i].anchor;
      return;
    }
  }
  activeAnchor.value = props.headings[0]?.anchor || '';
}

onMounted(() => {
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
});

onUnmounted(() => {
  window.removeEventListener('scroll', onScroll);
});
</script>
