<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted } from 'vue'
import { RouterLink, RouterView, useRoute } from 'vue-router'

import BrandWordmark from '@/components/brand/BrandWordmark.vue'
import AssistantPanel from '@/features/assistant/components/AssistantPanel.vue'
import QuotePanel from '@/features/quote/components/QuotePanel.vue'
import { useCatalogStore } from '@/stores/catalog.store'
import { useQuoteStore } from '@/stores/quote.store'

import StoreFooter from './StoreFooter.vue'

const route = useRoute()
const quote = useQuoteStore()
const catalog = useCatalogStore()

// Existencias en vivo: al volver a la pestaña y cada 45 s mientras esté visible
let poll: ReturnType<typeof setInterval> | undefined
const refreshIfVisible = () => document.visibilityState === 'visible' && void catalog.refresh()
onMounted(() => {
  quote.hydrate()
  document.addEventListener('visibilitychange', refreshIfVisible)
  poll = setInterval(refreshIfVisible, 45_000)
})
onBeforeUnmount(() => {
  document.removeEventListener('visibilitychange', refreshIfVisible)
  clearInterval(poll)
})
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
      class="print:hidden"
      :class="
        dark
          ? 'on-plano bg-plano text-acero-50'
          : 'border-b border-acero-300 bg-acero-100 text-tinta'
      "
    >
      <div
        class="mx-auto flex h-20 max-w-7xl items-center justify-between gap-2 px-4 sm:gap-4 sm:px-5 md:px-8"
      >
        <RouterLink to="/" aria-label="InduLav, ir al inicio" class="shrink-0">
          <BrandWordmark :height="34" />
        </RouterLink>

        <nav class="flex items-center gap-1 sm:gap-2" aria-label="Principal">
          <RouterLink
            v-for="link in links"
            :key="link.label"
            :to="link.to"
            class="rounded-sm px-2 py-2 text-[0.95rem] font-medium opacity-80 sm:px-3 transition-opacity duration-150 hover:opacity-100"
            :class="[link.hideOnMobile ? 'max-sm:hidden' : 'max-[380px]:hidden']"
          >
            {{ link.label }}
          </RouterLink>
          <button
            type="button"
            class="relative grid size-10 cursor-pointer place-items-center rounded-sm opacity-90 transition-[opacity,transform] duration-150 hover:opacity-100 active:scale-90"
            :aria-label="`Abrir la cotización, ${quote.count} ${quote.count === 1 ? 'pieza' : 'piezas'}`"
            @click="quote.open = true"
          >
            <svg
              viewBox="0 0 24 24"
              class="size-[22px]"
              fill="none"
              stroke="currentColor"
              stroke-width="1.8"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
            >
              <path d="M6 3h9l4 4v14H6z" />
              <path d="M15 3v4h4M9 12h7M9 16h7" />
            </svg>
            <Transition name="bump" mode="out-in">
              <span
                v-if="quote.count > 0"
                :key="quote.count"
                class="data absolute -top-0.5 -right-0.5 grid min-w-[18px] place-items-center rounded-full bg-senal px-1 text-[0.68rem] leading-[18px] font-bold text-tinta"
                >{{ quote.count }}</span
              >
            </Transition>
          </button>
          <RouterLink
            :to="{ name: 'admin-inventory' }"
            class="btn btn-line h-10 px-3 text-sm sm:ml-1 sm:px-4"
          >
            <span class="max-sm:hidden">Panel de gestión</span
            ><span class="sm:hidden">Gestión</span>
          </RouterLink>
        </nav>
      </div>
    </header>

    <main id="contenido" class="flex-1">
      <RouterView />
    </main>

    <StoreFooter class="print:hidden" />
    <AssistantPanel class="print:hidden" />
    <QuotePanel />
  </div>
</template>

<style scoped>
.bump-enter-active {
  transition:
    transform 220ms var(--ease-out),
    opacity 160ms var(--ease-out);
}
.bump-enter-from {
  opacity: 0;
  transform: scale(0.4);
}
.bump-leave-active {
  transition: opacity 80ms linear;
}
.bump-leave-to {
  opacity: 0;
}
</style>
