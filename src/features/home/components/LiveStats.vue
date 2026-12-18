<script setup lang="ts">
import { computed } from 'vue'

import { useCatalogStore } from '@/stores/catalog.store'

const catalog = useCatalogStore()

const stats = computed(() => {
  const all = catalog.all
  return [
    { value: all.length, label: 'referencias en catálogo' },
    { value: catalog.countByCategory.size, label: 'sistemas de la máquina' },
    { value: all.reduce((n, p) => n + p.stock, 0), label: 'unidades en bodega' },
    {
      value: all.filter((p) => p.stockStatus !== 'disponible').length,
      label: 'piezas por reponer',
      alert: true,
    },
  ]
})
</script>

<template>
  <section class="border-b border-acero-300 bg-acero-50" aria-label="Estado del inventario">
    <div class="mx-auto max-w-7xl px-5 py-7 md:px-8">
      <dl class="grid grid-cols-2 gap-x-6 gap-y-6 md:grid-cols-4">
        <div
          v-for="s in stats"
          :key="s.label"
          class="border-l-2 pl-4"
          :class="s.alert ? 'border-senal' : 'border-tinta/15'"
        >
          <dd class="data text-3xl font-semibold tracking-tight md:text-4xl">
            <template v-if="catalog.all.length">{{ s.value }}</template>
            <span
              v-else
              class="inline-block h-8 w-14 animate-pulse rounded bg-acero-200 align-middle"
            />
          </dd>
          <dt class="mt-1 text-sm text-tinta-suave">{{ s.label }}</dt>
        </div>
      </dl>
      <p class="mt-5 flex items-center gap-2 text-xs text-tinta-suave">
        <span class="relative flex size-2">
          <span class="absolute inline-flex size-full animate-ping rounded-full bg-ok opacity-60" />
          <span class="relative inline-flex size-2 rounded-full bg-ok" />
        </span>
        Datos en vivo desde la base de datos · se actualizan al volver a esta pestaña
      </p>
    </div>
  </section>
</template>
