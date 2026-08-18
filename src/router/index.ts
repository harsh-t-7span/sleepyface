import { createRouter, createWebHistory } from 'vue-router'
import AppLayout from '@/layouts/app-layout.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      component: AppLayout,
      children: [
        {
          path: '',
          name: 'home',
          component: () => import('@/views/home.vue'),
          meta: { title: 'Home' },
        },
        {
          path: 'detection',
          name: 'detection',
          component: () => import('@/views/detection.vue'),
          meta: { title: 'Detection' },
        },
        {
          path: 'dashboard',
          name: 'dashboard',
          component: () => import('@/views/dashboard.vue'),
          meta: { title: 'Dashboard' },
        },
        {
          path: 'history',
          name: 'history',
          component: () => import('@/views/history.vue'),
          meta: { title: 'History' },
        },
        {
          path: 'history/:id',
          name: 'history-detail',
          component: () => import('@/views/history-detail.vue'),
          meta: { title: 'Session' },
        },
        {
          path: 'settings',
          name: 'settings',
          component: () => import('@/views/settings.vue'),
          meta: { title: 'Settings' },
        },
      ],
    },
    {
      path: '/:pathMatch(.*)*',
      redirect: '/',
    },
  ],
})

router.beforeEach((to) => {
  const title = typeof to.meta.title === 'string' ? to.meta.title : ''
  document.title = title ? `${title} · FaceSleep` : 'FaceSleep'
})

export default router
