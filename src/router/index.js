// src/router/index.js
import { createRouter, createWebHistory } from 'vue-router'
import LandingPage from '../components/LandingPage.vue'
import LiveParking from '../components/LiveParking.vue'
import InsightsPage from '../components/InsightsPage.vue'
import GreenChoices from '../components/GreenChoices.vue'

const routes = [
  { path: '/', name: 'LandingPage', component: LandingPage },
  { path: '/live-parking', name: 'LiveParking', component: LiveParking },
  { path: '/insights', name: 'Insights', component: InsightsPage },
  { path: '/green-choices', name: 'GreenChoices', component: GreenChoices }
]

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior() {
    return { top: 0 }
  }
})

export default router
