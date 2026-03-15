import { createRouter, createWebHashHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import StudyView from '../views/StudyView.vue'
import QuizView from '../views/QuizView.vue'
import BrowseView from '../views/BrowseView.vue'

const routes = [
  { path: '/', name: 'home', component: HomeView },
  { path: '/study/:category', name: 'study', component: StudyView },
  { path: '/quiz/:category', name: 'quiz', component: QuizView },
  { path: '/browse', name: 'browse', component: BrowseView },
]

export default createRouter({
  history: createWebHashHistory(),
  routes,
})
