import { createRouter, createWebHistory } from 'vue-router';
import HomeView from '../views/HomeView.vue';
import TopicView from '../views/TopicView.vue';

const routes = [
  {
    path: '/',
    name: 'home',
    component: HomeView,
  },
  {
    path: '/topic/:id',
    name: 'topic',
    component: TopicView,
    props: true,
  },
  {
    path: '/chapter/:chapterSlug/:topicSlug',
    name: 'chapter-topic',
    component: TopicView,
    props: (route) => ({
      id: `${route.params.chapterSlug}--${route.params.topicSlug}`
    })
  },
  {
    path: '/:pathMatch(.*)*',
    redirect: '/'
  }
];

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior(to, from, savedPosition) {
    if (to.hash) {
      return {
        el: to.hash,
        behavior: 'smooth',
        top: 80
      };
    }
    if (savedPosition) {
      return savedPosition;
    }
    return { top: 0, behavior: 'smooth' };
  }
});

export default router;
