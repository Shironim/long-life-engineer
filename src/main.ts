import { createApp } from 'vue'
import App from './App.vue'
import { router } from './router'
import 'vue-sonner/style.css'
import './style.css'
import 'highlight.js/styles/github-dark.css'
import 'katex/dist/katex.min.css'

createApp(App).use(router).mount('#app')
