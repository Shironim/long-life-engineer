import { createRouter, createWebHashHistory } from 'vue-router'
import { displayTitle, documentById } from './lib/content'
import HomeView from './views/HomeView.vue'
import ReaderView from './views/ReaderView.vue'

const DEFAULT_TITLE = 'Ruang Belajar — Fundamental Software Engineering'

export const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    { path: '/', component: HomeView },
    { path: '/materi/:id', component: ReaderView },
    { path: '/kuis', component: () => import('./views/QuizHubView.vue') },
    { path: '/flashcard', component: () => import('./views/FlashcardView.vue') },
    { path: '/latihan', component: () => import('./views/PracticeHubView.vue') },
    { path: '/:pathMatch(.*)*', redirect: '/' },
  ],
  scrollBehavior(to, from, saved) {
    if (saved) return saved
    if (to.query.bagian || to.query.cari) return false
    if (to.path !== from.path) return { top: 0 }
    return undefined
  },
})

router.afterEach((to) => {
  if (to.path === '/kuis') {
    document.title = 'Kuis Active Recall — Ruang Belajar'
    return
  }
  if (to.path === '/flashcard') {
    document.title = 'Flashcard Istilah — Ruang Belajar'
    return
  }
  if (to.path === '/latihan') {
    document.title = 'Latihan Kode — Ruang Belajar'
    return
  }
  if (to.path.startsWith('/materi/')) {
    const doc = documentById.get(String(to.params.id || ''))
    if (doc) {
      document.title = `${displayTitle(doc.title)} — Ruang Belajar`
      return
    }
  }
  document.title = DEFAULT_TITLE
})
