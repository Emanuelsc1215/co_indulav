<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'

import { watchDebounced } from '@/lib/watch-debounced'
import { useCatalogStore } from '@/stores/catalog.store'

import CatalogFilters from './components/CatalogFilters.vue'
import ProductCard from './components/ProductCard.vue'

const store = useCatalogStore()
const { products, all, categories, status, error, countByCategory } = storeToRefs(store)

// Los filtros viven en la URL: se pueden compartir y sobreviven a recargar
const route = useRoute()
const router = useRouter()
const param = (key: string) => (typeof route.query[key] === 'string' ? route.query[key] : '')

function updateQuery(patch: Record<string, string>) {
  const next = { ...route.query, ...patch }
  for (const key of Object.keys(next)) if (!next[key]) delete next[key]
  void router.replace({ query: next, hash: route.hash })
}

const search = ref(param('q'))
const category = computed({
  get: () => param('categoria'),
  set: (value: string) => updateQuery({ categoria: value }),
})
const onlyAvailable = computed({
  get: () => param('disp') === '1',
  set: (value: boolean) => updateQuery({ disp: value ? '1' : '' }),
})
const sort = computed({
  get: () => param('orden') || 'ref',
  set: (value: string) => updateQuery({ orden: value === 'ref' ? '' : value }),
})

watchDebounced(search, (value) => updateQuery({ q: value.trim() }), 250)
// Si la URL cambia desde fuera (p. ej. un enlace de "Sistemas"), reflejamos el buscador
watch(
  () => param('q'),
  (value) => {
    if (value !== search.value.trim()) search.value = value
  },
)

watch(
  () => [param('q'), param('categoria')] as const,
  ([q, categoria]) => store.fetchProducts({ q, category: categoria }),
  { immediate: true },
)

const visible = computed(() => {
  const list = onlyAvailable.value
    ? products.value.filter((p) => p.stockStatus !== 'agotado')
    : [...products.value]
  if (sort.value === 'ref') list.sort((a, b) => a.sku.localeCompare(b.sku))
  else if (sort.value === 'precio-asc') list.sort((a, b) => a.price - b.price)
  else if (sort.value === 'precio-desc') list.sort((a, b) => b.price - a.price)
  return list
})

const hasFilters = computed(() => !!(param('q') || param('categoria') || onlyAvailable.value))
function clearFilters() {
  search.value = ''
  void router.replace({ query: {}, hash: route.hash })
}

onMounted(() => store.fetchCategories())
</script>

<template>
  <section
    id="catalogo"
    class="scroll-mt-4 bg-acero-100 py-16 md:py-24"
    aria-labelledby="catalogo-titulo"
  >
    <div class="mx-auto max-w-7xl px-5 md:px-8">
      <header class="mb-8 flex flex-wrap items-end justify-between gap-x-8 gap-y-2">
        <h2 id="catalogo-titulo" class="display text-4xl md:text-6xl">Catálogo</h2>
        <p class="data text-sm text-tinta-suave" aria-live="polite">
          <template v-if="status === 'loading' && visible.length === 0">Cargando…</template>
          <template v-else>
            {{ visible.length }} de {{ all.length || visible.length }}
            {{ visible.length === 1 ? 'referencia' : 'referencias' }}
          </template>
        </p>
      </header>

      <CatalogFilters
        v-model:search="search"
        v-model:category="category"
        v-model:only-available="onlyAvailable"
        v-model:sort="sort"
        :categories="categories"
        :counts="countByCategory"
        :total="all.length"
      />

      <div class="mt-8">
        <div
          v-if="status === 'error'"
          role="alert"
          class="rounded-lg border border-peligro/30 bg-peligro-100 p-5 text-sm text-peligro"
        >
          <p class="font-semibold">No pudimos cargar el catálogo.</p>
          <p class="mt-1">{{ error }}</p>
          <button
            type="button"
            class="btn btn-dark mt-4 h-10"
            @click="store.fetchProducts({ q: param('q'), category: param('categoria') })"
          >
            Reintentar
          </button>
        </div>

        <ul
          v-else-if="status === 'loading' && visible.length === 0"
          class="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
          aria-hidden="true"
        >
          <li v-for="n in 6" :key="n" class="h-[22rem] animate-pulse rounded-lg bg-acero-200" />
        </ul>

        <ul
          v-else-if="visible.length"
          class="grid gap-5 transition-opacity duration-150 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
          :class="{ 'opacity-60': status === 'loading' }"
        >
          <li v-for="product in visible" :key="product.id">
            <ProductCard :product="product" />
          </li>
        </ul>

        <div
          v-else
          class="flex flex-col items-center gap-4 rounded-lg border border-dashed border-acero-300 px-6 py-20 text-center"
        >
          <p class="display-sm text-2xl">Ninguna referencia coincide.</p>
          <p class="max-w-md text-tinta-suave">
            Prueba con el nombre de la pieza, su referencia (IL-…) o la marca. También puedes
            preguntarle al asistente.
          </p>
          <button v-if="hasFilters" type="button" class="btn btn-dark" @click="clearFilters">
            Quitar los filtros
          </button>
        </div>
      </div>
    </div>
  </section>
</template>
