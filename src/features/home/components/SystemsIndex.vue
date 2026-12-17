<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink } from 'vue-router'

import { partImage } from '@/lib/part-image'
import { useCatalogStore } from '@/stores/catalog.store'

const store = useCatalogStore()

// Cada sistema de la máquina, con la pieza que mejor lo representa
const systems = [
  {
    slug: 'motor-transmision',
    name: 'Motor y transmisión',
    note: 'Correas, rodamientos, variadores',
    sku: 'IL-MOT-002',
  },
  {
    slug: 'puerta-sellos',
    name: 'Puerta y sellos',
    note: 'Empaques, cerraduras, bisagras',
    sku: 'IL-PTA-001',
  },
  {
    slug: 'control',
    name: 'Control y electrónica',
    note: 'Tarjetas, sensores, válvulas',
    sku: 'IL-CTL-001',
  },
  { slug: 'secado', name: 'Secado', note: 'Encendedores, termostatos, mallas', sku: 'IL-SEC-001' },
  { slug: 'agua-drenaje', name: 'Agua y drenaje', note: 'Válvulas de desagüe', sku: 'IL-AGU-001' },
]

const rows = computed(() =>
  systems.map((s) => ({ ...s, count: store.countByCategory.get(s.slug) })),
)
</script>

<template>
  <section class="bg-acero-50 py-16 md:py-24" aria-labelledby="sistemas-titulo">
    <div class="mx-auto grid max-w-7xl gap-10 px-5 md:px-8 lg:grid-cols-12 lg:gap-16">
      <div class="lg:col-span-4">
        <h2 id="sistemas-titulo" class="display text-4xl md:text-5xl lg:sticky lg:top-10">
          Busca por el sistema que falla.
        </h2>
      </div>

      <ul class="lg:col-span-8">
        <li v-for="s in rows" :key="s.slug" class="border-t border-tinta/20 last:border-b">
          <RouterLink
            :to="{ name: 'home', query: { categoria: s.slug }, hash: '#catalogo' }"
            class="group grid grid-cols-[88px_1fr_auto] items-center gap-5 py-4 transition-colors duration-200 ease-(--ease-out) hover:bg-plano hover:text-acero-50 md:grid-cols-[120px_1fr_auto] md:gap-8 md:px-4 md:py-5 md:-mx-4"
          >
            <span class="block aspect-4/3 overflow-hidden rounded-md bg-acero-100">
              <img
                :src="partImage(s.sku)"
                alt=""
                width="480"
                height="360"
                loading="lazy"
                decoding="async"
                class="size-full object-cover transition-transform duration-300 ease-(--ease-out) group-hover:scale-[1.06]"
              />
            </span>
            <span>
              <span class="display-sm block text-2xl md:text-3xl">{{ s.name }}</span>
              <span
                class="mt-1 block text-sm text-tinta-suave transition-colors group-hover:text-plano-100"
                >{{ s.note }}</span
              >
            </span>
            <span class="flex items-center gap-3">
              <span class="data text-sm">{{ s.count ?? '' }}</span>
              <svg
                class="size-6 transition-transform duration-200 ease-(--ease-out) group-hover:translate-x-1"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="1.75"
                stroke-linecap="round"
                stroke-linejoin="round"
                aria-hidden="true"
              >
                <path d="M5 12h14M13 6l6 6-6 6" />
              </svg>
            </span>
          </RouterLink>
        </li>
      </ul>
    </div>
  </section>
</template>
