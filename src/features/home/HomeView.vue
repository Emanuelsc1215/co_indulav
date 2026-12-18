<script setup lang="ts">
import { onMounted } from 'vue'
import { RouterLink } from 'vue-router'

import CatalogSection from '@/features/catalog/CatalogSection.vue'
import { useAssistantStore } from '@/stores/assistant.store'
import { useCatalogStore } from '@/stores/catalog.store'

import AssistantBand from './components/AssistantBand.vue'
import HeroPlano from './components/HeroPlano.vue'
import LiveStats from './components/LiveStats.vue'
import SystemsIndex from './components/SystemsIndex.vue'

const assistant = useAssistantStore()
const catalog = useCatalogStore()

// El plano y los conteos por sistema necesitan el catálogo completo
onMounted(() => void catalog.loadAll().catch(() => undefined))
</script>

<template>
  <section class="on-plano bg-plano text-acero-50" aria-labelledby="hero-titulo">
    <div
      class="mx-auto grid max-w-7xl items-center gap-10 px-5 pt-4 pb-14 md:px-8 lg:min-h-[calc(100svh-5rem)] lg:grid-cols-12 lg:gap-12 lg:pb-12"
    >
      <div class="lg:col-span-5">
        <h1
          id="hero-titulo"
          class="display enter text-[clamp(2.7rem,4.9vw,4.6rem)]"
          style="--d: 0ms"
        >
          Repuestos para lavandería industrial.
        </h1>
        <p class="enter mt-6 max-w-md text-lg text-plano-100" style="--d: 90ms">
          Piezas para lavadoras y secadoras de 18 a 52 kg, con la existencia siempre al día.
        </p>
        <div class="enter mt-9 flex flex-wrap gap-3" style="--d: 180ms">
          <RouterLink :to="{ name: 'home', hash: '#catalogo' }" class="btn btn-primary">
            Ver el catálogo
          </RouterLink>
          <button type="button" class="btn btn-line text-acero-50" @click="assistant.openWith()">
            Preguntar al asistente
          </button>
        </div>
      </div>

      <div
        class="-mx-5 min-w-0 overflow-x-auto px-5 pt-2 pb-2 md:mx-0 md:px-0 lg:col-span-7 lg:overflow-visible"
      >
        <HeroPlano />
      </div>
    </div>
  </section>

  <LiveStats />
  <SystemsIndex />
  <CatalogSection />
  <AssistantBand />
</template>

<style scoped>
.enter {
  animation: rise 640ms var(--ease-out) backwards;
  animation-delay: var(--d, 0ms);
}
</style>
