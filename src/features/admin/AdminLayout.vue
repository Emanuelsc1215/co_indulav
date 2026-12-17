<script setup lang="ts">
import { RouterLink, RouterView } from 'vue-router'

import BrandWordmark from '@/components/brand/BrandWordmark.vue'

const links = [
  { to: { name: 'admin-inventory' }, label: 'Inventario' },
  { to: { name: 'admin-movements' }, label: 'Movimientos' },
]
</script>

<template>
  <div class="min-h-dvh bg-acero-100 md:grid md:grid-cols-[232px_1fr]">
    <aside
      class="on-plano flex flex-col gap-6 bg-tinta p-5 text-acero-50 md:sticky md:top-0 md:h-dvh md:gap-8 md:p-6"
    >
      <div class="flex items-center justify-between gap-4 md:block">
        <RouterLink to="/" aria-label="Volver a la tienda" class="block w-fit">
          <BrandWordmark :height="30" />
        </RouterLink>
        <p class="text-sm text-acero-300 md:mt-3">Panel de gestión</p>
      </div>

      <nav class="flex gap-1 md:flex-col" aria-label="Panel de gestión">
        <RouterLink
          v-for="link in links"
          :key="link.label"
          :to="link.to"
          class="rounded-sm px-3 py-2.5 text-[0.95rem] font-medium text-acero-300 transition-[background-color,color] duration-150 hover:bg-acero-50/10 hover:text-acero-50"
          active-class="bg-senal! text-tinta! hover:bg-senal!"
        >
          {{ link.label }}
        </RouterLink>
      </nav>

      <RouterLink
        to="/"
        class="mt-auto hidden text-sm text-acero-300 transition-colors hover:text-senal md:block"
      >
        ← Volver a la tienda
      </RouterLink>
    </aside>

    <main class="min-w-0 p-5 md:p-10">
      <RouterView />
    </main>
  </div>
</template>
