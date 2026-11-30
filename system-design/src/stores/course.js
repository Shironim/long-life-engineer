import { defineStore } from 'pinia';

export const useCourseStore = defineStore('course', {
  state: () => ({
    manifest: null,
    loading: false,
    error: null,
    completedTopics: JSON.parse(localStorage.getItem('sd_completed_topics') || '[]'),
    bookmarkedTopics: JSON.parse(localStorage.getItem('sd_bookmarks') || '[]'),
    theme: localStorage.getItem('sd_theme') || 'dark',
    lastReadTopicId: localStorage.getItem('sd_last_read') || null,
    isSearchOpen: false,
    isBookmarksOpen: false,
    lightboxImage: null, // { src, alt }
  }),

  getters: {
    totalTopics(state) {
      return state.manifest?.totalTopics || 0;
    },
    completedCount(state) {
      return state.completedTopics.length;
    },
    progressPercentage(state) {
      if (!this.totalTopics) return 0;
      return Math.round((this.completedCount / this.totalTopics) * 100);
    },
    allTopics(state) {
      return state.manifest?.topicsList || [];
    },
    chapters(state) {
      return state.manifest?.chapters || [];
    },
    isCompleted: (state) => (topicId) => {
      return state.completedTopics.includes(topicId);
    },
    isBookmarked: (state) => (topicId) => {
      return state.bookmarkedTopics.includes(topicId);
    },
    chapterProgress: (state) => (chapterSlug) => {
      const chapter = state.manifest?.chapters?.find(c => c.slug === chapterSlug);
      if (!chapter || !chapter.topics?.length) return 0;
      const completed = chapter.topics.filter(t => state.completedTopics.includes(t.id)).length;
      return Math.round((completed / chapter.topics.length) * 100);
    },
    getAdjacentTopics: (state) => (topicId) => {
      const list = state.manifest?.topicsList || [];
      const index = list.findIndex(t => t.id === topicId);
      if (index === -1) return { prev: null, next: null };
      return {
        prev: index > 0 ? list[index - 1] : null,
        next: index < list.length - 1 ? list[index + 1] : null
      };
    }
  },

  actions: {
    async fetchManifest() {
      if (this.manifest) return this.manifest;
      this.loading = true;
      try {
        const res = await fetch('/content/manifest.json');
        if (!res.ok) throw new Error('Failed to load course manifest');
        this.manifest = await res.json();
      } catch (err) {
        this.error = err.message;
        console.error(err);
      } finally {
        this.loading = false;
      }
      return this.manifest;
    },

    toggleComplete(topicId) {
      const idx = this.completedTopics.indexOf(topicId);
      if (idx > -1) {
        this.completedTopics.splice(idx, 1);
      } else {
        this.completedTopics.push(topicId);
      }
      localStorage.setItem('sd_completed_topics', JSON.stringify(this.completedTopics));
    },

    toggleBookmark(topicId) {
      const idx = this.bookmarkedTopics.indexOf(topicId);
      if (idx > -1) {
        this.bookmarkedTopics.splice(idx, 1);
      } else {
        this.bookmarkedTopics.push(topicId);
      }
      localStorage.setItem('sd_bookmarks', JSON.stringify(this.bookmarkedTopics));
    },

    setTheme(newTheme) {
      this.theme = newTheme;
      localStorage.setItem('sd_theme', newTheme);
      this.applyTheme();
    },

    applyTheme() {
      const root = document.documentElement;
      root.classList.remove('dark', 'theme-sepia');
      if (this.theme === 'dark') {
        root.classList.add('dark');
      } else if (this.theme === 'sepia') {
        root.classList.add('theme-sepia');
      }
    },

    setLastRead(topicId) {
      this.lastReadTopicId = topicId;
      localStorage.setItem('sd_last_read', topicId);
    },

    openSearch() {
      this.isSearchOpen = true;
    },
    closeSearch() {
      this.isSearchOpen = false;
    },

    openBookmarks() {
      this.isBookmarksOpen = true;
    },
    closeBookmarks() {
      this.isBookmarksOpen = false;
    },

    openLightbox(src, alt) {
      this.lightboxImage = { src, alt };
    },
    closeLightbox() {
      this.lightboxImage = null;
    }
  }
});
