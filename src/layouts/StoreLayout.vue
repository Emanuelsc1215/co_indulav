<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink, RouterView, useRoute } from 'vue-router'

import BrandWordmark from '@/components/brand/BrandWordmark.vue'
import AssistantPanel from '@/features/assistant/components/AssistantPanel.vue'

import StoreFooter from './StoreFooter.vue'

const route = useRoute()
// La portada es un plano verde: su cabecera se funde con él
const dark = computed(() => route.meta.dark === true)

const links = [
  { label: 'Catálogo', to: { name: 'home', hash: '#catalogo' }, hideOnMobile: true },
  { label: 'Marca', to: { name: 'brand' }, hideOnMobile: false },
]
</script>

<template>
  <div class="flex min-h-dvh flex-col">
    <a
      href="#contenido"
      class="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-sm focus:bg-senal focus:px-4 focus:py-2 focus:font-semibold"
    >
      Saltar al contenido
    </a>

    <header
      :class="
        dark
          ? 'on-plano bg-plano text-acero-50'
          : 'border-b border-acero-300 bg-acero-100 text-tinta'
      "
    >
      <div class="mx-auto flex h-20 max-w-7xl items-center justify-between gap-4 px-5 md:px-8">
        <RouterLink to="/" aria-label="InduLav, ir al inicio" class="shrink-0">
          <BrandWordmark :height="34" />
        </RouterLink>

        <nav class="flex items-center gap-1 sm:gap-2" aria-label="Principal">
          <RouterLink
            v-for="link in links"
            :key="link.label"
            :to="link.to"
            class="rounded-sm px-3 py-2 text-[0.95rem] font-medium opacity-80 transition-opacity duration-150 hover:opacity-100"
            :class="{ 'max-sm:hidden': link.hideOnMobile }"
          >
            {{ link.label }}
          </RouterLink>
          <RouterLink :to="{ name: 'admin-inventory' }" class="btn btn-line ml-1 h-10 px-4 text-sm">
            <span class="max-sm:hidden">Panel de gestión</span
            ><span class="sm:hidden">Gestión</span>
          </RouterLink>
        </nav>
      </div>
    </header>

    <main id="contenido" class="flex-1">
      <RouterView />
    </main>

    <StoreFooter />
    <AssistantPanel />
  </div>
</template>
