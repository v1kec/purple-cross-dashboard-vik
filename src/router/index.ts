import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router'

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    name: 'employee-list',
    component: () => import('../views/EmployeeListView.vue'),
  },
  {
    path: '/employees/new',
    name: 'employee-create',
    component: () => import('../views/EmployeeFormView.vue'),
    props: { mode: 'create' },
  },
  {
    path: '/employees/:code',
    name: 'employee-detail',
    component: () => import('../views/EmployeeDetailView.vue'),
    props: true,
  },
  {
    path: '/employees/:code/edit',
    name: 'employee-edit',
    component: () => import('../views/EmployeeFormView.vue'),
    props: (route) => ({ mode: 'edit', code: route.params.code }),
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'not-found',
    component: () => import('../views/NotFoundView.vue'),
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior: () => ({ top: 0 }),
})

export default router
