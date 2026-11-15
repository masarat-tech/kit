import { createRouter, createWebHistory } from 'vue-router';

export const routes = [
  { path: '/', redirect: '/orders' },
  { path: '/orders', name: 'orders', component: () => import('@/pages/OrdersPage.vue') },
];

export const createAppRouter = (history = createWebHistory()) => createRouter({ history, routes });
