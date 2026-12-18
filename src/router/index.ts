import { createRouter, createWebHistory } from 'vue-router'

import StoreLayout from '@/layouts/StoreLayout.vue'

export const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      component: StoreLayout,
      children: [
        {
          path: '',
          name: 'home',
          component: () => import('@/features/home/HomeView.vue'),
          meta: { title: 'Repuestos para lavandería industrial', dark: true },
        },
        {
          path: 'repuesto/:sku',
          name: 'product',
          component: () => import('@/features/catalog/ProductView.vue'),
          meta: { title: 'Repuesto' },
        },
        {
          path: 'cotizacion',
          name: 'quote',
          component: () => import('@/features/quote/QuoteView.vue'),
          meta: { title: 'Cotización' },
        },
        {
          path: 'marca',
          name: 'brand',
          component: () => import('@/features/brand/BrandView.vue'),
          meta: { title: 'Identidad de marca' },
        },
        {
          path: ':pathMatch(.*)*',
          name: 'not-found',
          component: () => import('@/features/NotFoundView.vue'),
          meta: { title: 'Página no encontrada' },
        },
      ],
    },
    {
      // El panel de gestión se carga aparte: no pesa en la tienda
      path: '/admin',
      component: () => import('@/features/admin/AdminLayout.vue'),
      children: [
        { path: '', redirect: { name: 'admin-inventory' } },
        {
          path: 'inventario',
          name: 'admin-inventory',
          component: () => import('@/features/admin/views/AdminInventoryView.vue'),
          meta: { title: 'Inventario' },
        },
        {
          path: 'movimientos',
          name: 'admin-movements',
          component: () => import('@/features/admin/views/AdminMovementsView.vue'),
          meta: { title: 'Movimientos' },
        },
      ],
    },
  ],
  scrollBehavior(to, from, saved) {
    if (saved) return saved
    // Cambiar un filtro no debe mover la página
    if (to.name === from.name && !to.hash) return false
    if (to.hash) return { el: to.hash, top: 8, behavior: 'smooth' }
    return { top: 0 }
  },
})

router.afterEach((to) => {
  const title = typeof to.meta.title === 'string' ? to.meta.title : undefined
  document.title = title ? `${title} · InduLav` : 'InduLav · Repuestos'
})
