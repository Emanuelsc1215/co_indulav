<script setup lang="ts">
import type { Product, StockMovement, StockStatus } from '@shared/domain'
import { storeToRefs } from 'pinia'
import { computed, onMounted, ref } from 'vue'

import SideSheet from '@/components/ui/SideSheet.vue'
import StockBadge from '@/features/catalog/components/StockBadge.vue'
import StockMeter from '@/features/catalog/components/StockMeter.vue'
import AdjustStockForm from '@/features/inventory/components/AdjustStockForm.vue'
import { formatPrice } from '@/lib/format'
import { partImage } from '@/lib/part-image'
import { useCatalogStore } from '@/stores/catalog.store'

const store = useCatalogStore()
const { all } = storeToRefs(store)

const loading = ref(true)
const loadError = ref<string | null>(null)
const selected = ref<Product | null>(null)
const sheetOpen = ref(false)
const lastMovement = ref<string | null>(null)
const query = ref('')
const filter = ref<'todos' | StockStatus>('todos')

const summary = computed(() => ({
  references: all.value.length,
  units: all.value.reduce((t, p) => t + p.stock, 0),
  low: all.value.filter((p) => p.stockStatus === 'bajo').length,
  out: all.value.filter((p) => p.stockStatus === 'agotado').length,
  value: all.value.reduce((t, p) => t + p.stock * p.price, 0),
}))

const filters = computed(
  () =>
    [
      { id: 'todos', label: 'Todas', n: summary.value.references },
      { id: 'bajo', label: 'Stock bajo', n: summary.value.low },
      { id: 'agotado', label: 'Agotadas', n: summary.value.out },
    ] as const,
)

const rows = computed(() => {
  const q = query.value.trim().toLowerCase()
  return all.value.filter(
    (p) =>
      (filter.value === 'todos' || p.stockStatus === filter.value) &&
      (!q || p.sku.toLowerCase().includes(q) || p.name.toLowerCase().includes(q)),
  )
})

// La escala del medidor es común a toda la tabla para poder comparar filas
const scaleMax = computed(() => Math.max(10, ...all.value.map((p) => p.stock)))

function pick(product: Product) {
  selected.value = product
  sheetOpen.value = true
}

function onAdjusted(movement: StockMovement) {
  store.applyMovement(movement)
  lastMovement.value = `${selected.value?.sku} · ${movement.stockBefore} → ${movement.stockAfter}`
  sheetOpen.value = false
}

onMounted(async () => {
  try {
    await store.loadAll()
  } catch {
    loadError.value = 'No se pudo cargar el inventario. Revisa tu conexión e inténtalo de nuevo.'
  } finally {
    loading.value = false
  }
})
</script>

<template>
  <section class="mx-auto flex max-w-6xl flex-col gap-8">
    <header>
      <h1 class="display text-4xl md:text-5xl">Inventario</h1>
      <p class="mt-3 max-w-xl text-tinta-suave">
        Existencias de cada referencia. Registra entradas, salidas y ajustes; todo queda en el
        historial.
      </p>
    </header>

    <dl class="flex flex-wrap gap-x-10 gap-y-5 border-y border-tinta/15 py-5">
      <div>
        <dt class="text-sm text-tinta-suave">Referencias</dt>
        <dd class="data mt-1 text-2xl font-semibold">{{ summary.references }}</dd>
      </div>
      <div>
        <dt class="text-sm text-tinta-suave">Unidades</dt>
        <dd class="data mt-1 text-2xl font-semibold">{{ summary.units }}</dd>
      </div>
      <div>
        <dt class="text-sm text-tinta-suave">Valor en bodega</dt>
        <dd class="data mt-1 text-2xl font-semibold">{{ formatPrice(summary.value) }}</dd>
      </div>
      <div v-if="summary.low + summary.out" class="self-center sm:ml-auto">
        <p class="rounded-md bg-aviso-100 px-3.5 py-2 text-sm font-medium text-aviso">
          {{ summary.low + summary.out }}
          {{ summary.low + summary.out === 1 ? 'referencia necesita' : 'referencias necesitan' }}
          reposición
        </p>
      </div>
    </dl>

    <p
      v-if="lastMovement"
      role="status"
      class="rounded-md bg-ok-100 px-4 py-3 text-sm font-medium text-ok"
    >
      Movimiento registrado · <span class="data">{{ lastMovement }}</span>
    </p>
    <p
      v-if="loadError"
      role="alert"
      class="rounded-md bg-peligro-100 px-4 py-3 text-sm text-peligro"
    >
      {{ loadError }}
    </p>

    <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div class="flex flex-wrap gap-2" role="radiogroup" aria-label="Filtrar por estado">
        <button
          v-for="f in filters"
          :key="f.id"
          type="button"
          role="radio"
          :aria-checked="filter === f.id"
          class="flex h-9 cursor-pointer items-center gap-2 rounded-sm border px-4 text-sm font-medium transition-[transform,background-color,border-color] duration-150 ease-(--ease-out) active:scale-[0.97]"
          :class="
            filter === f.id
              ? 'border-tinta bg-tinta text-acero-50'
              : 'border-acero-300 hover:border-tinta'
          "
          @click="filter = f.id"
        >
          {{ f.label }} <span class="data text-xs opacity-70">{{ f.n }}</span>
        </button>
      </div>
      <label class="block sm:w-72">
        <span class="sr-only">Buscar en el inventario</span>
        <input
          v-model="query"
          type="search"
          placeholder="Buscar por referencia o nombre"
          class="h-10 w-full rounded-md border border-acero-300 bg-acero-50 px-3.5 text-sm transition-colors hover:border-acero-500 focus:border-tinta focus:outline-none"
        />
      </label>
    </div>

    <div class="relative overflow-x-auto rounded-lg border border-acero-300 bg-acero-50">
      <table class="w-full min-w-[760px] text-sm">
        <thead class="border-b border-acero-300 bg-acero-100 text-left text-xs text-tinta-suave">
          <tr>
            <th scope="col" class="px-4 py-3 font-semibold">Repuesto</th>
            <th scope="col" class="px-4 py-3 font-semibold">Estado</th>
            <th scope="col" class="w-48 px-4 py-3 font-semibold">Existencias (marca = mínimo)</th>
            <th scope="col" class="px-4 py-3 text-right font-semibold">Unidades</th>
            <th scope="col" class="px-4 py-3"><span class="sr-only">Acciones</span></th>
          </tr>
        </thead>
        <tbody>
          <tr v-if="loading">
            <td colspan="5" class="px-4 py-10 text-center text-tinta-suave">
              Cargando inventario…
            </td>
          </tr>
          <tr v-else-if="rows.length === 0">
            <td colspan="5" class="px-4 py-10 text-center text-tinta-suave">
              Ninguna referencia coincide con el filtro.
            </td>
          </tr>
          <tr
            v-for="product in rows"
            :key="product.id"
            class="border-b border-acero-200 transition-colors duration-100 last:border-0 hover:bg-acero-100"
          >
            <td class="px-4 py-3">
              <div class="flex items-center gap-3">
                <img
                  :src="partImage(product.sku)"
                  alt=""
                  width="64"
                  height="48"
                  loading="lazy"
                  class="h-12 w-16 rounded-sm object-cover"
                />
                <div>
                  <p class="data text-xs text-tinta-suave">{{ product.sku }}</p>
                  <p class="font-medium">{{ product.name }}</p>
                </div>
              </div>
            </td>
            <td class="px-4 py-3">
              <StockBadge :status="product.stockStatus" :stock="product.stock" />
            </td>
            <td class="px-4 py-3">
              <StockMeter
                :stock="product.stock"
                :min-stock="product.minStock"
                :status="product.stockStatus"
                :scale-max="scaleMax"
              />
            </td>
            <td class="data px-4 py-3 text-right whitespace-nowrap">
              <span class="text-base font-semibold">{{ product.stock }}</span>
              <span class="text-tinta-suave"> / {{ product.minStock }}</span>
            </td>
            <td class="px-4 py-3 text-right">
              <button
                type="button"
                class="btn btn-line h-9 border-acero-300 px-3.5 text-sm text-tinta hover:border-tinta"
                @click="pick(product)"
              >
                Mover stock
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <SideSheet v-model="sheetOpen" :title="selected?.name ?? ''" :subtitle="selected?.sku">
      <AdjustStockForm
        v-if="selected"
        :key="selected.id"
        :product="selected"
        @adjusted="onAdjusted"
        @cancel="sheetOpen = false"
      />
    </SideSheet>
  </section>
</template>
