<script setup lang="ts">
import type { Product } from '@shared/domain'
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { RouterLink, useRoute } from 'vue-router'

import { ApiError } from '@/lib/api-client'
import { formatPrice } from '@/lib/format'
import { hasDrawing, partDrawing, partImage } from '@/lib/part-image'
import { useAssistantStore } from '@/stores/assistant.store'
import { useCatalogStore } from '@/stores/catalog.store'
import { useQuoteStore } from '@/stores/quote.store'

import { catalogApi } from './catalog.api'
import ProductCard from './components/ProductCard.vue'
import StockBadge from './components/StockBadge.vue'

const route = useRoute()
const catalog = useCatalogStore()
const assistant = useAssistantStore()
const quote = useQuoteStore()
const inQuote = computed(() => (product.value ? quote.qtyOf(product.value.sku) : 0))

const sku = computed(() => String(route.params.sku ?? '').toUpperCase())
const product = ref<Product | null>(null)
const state = ref<'loading' | 'ready' | 'missing' | 'error'>('loading')
const view = ref<'foto' | 'plano'>('foto')
watch(sku, () => (view.value = 'foto'))

let controller: AbortController | undefined

watch(
  sku,
  async (value) => {
    controller?.abort()
    controller = new AbortController()
    // Si ya tenemos la pieza en memoria se muestra al instante y se refresca en segundo plano
    product.value = catalog.bySku.get(value) ?? null
    state.value = product.value ? 'ready' : 'loading'
    try {
      product.value = await catalogApi.getProduct(value, controller.signal)
      state.value = 'ready'
    } catch (e) {
      if (e instanceof DOMException && e.name === 'AbortError') return
      if (e instanceof ApiError && e.status === 404) state.value = 'missing'
      else if (!product.value) state.value = 'error'
    }
    if (state.value === 'ready') void catalog.loadAll().catch(() => undefined)
  },
  { immediate: true },
)
onBeforeUnmount(() => controller?.abort())

// El asistente sabe qué ficha estás viendo ("¿sirve para mi equipo?")
watch(
  () => (state.value === 'ready' ? product.value?.sku : undefined),
  (value) => (assistant.contextSku = value ?? null),
  { immediate: true },
)
onBeforeUnmount(() => (assistant.contextSku = null))

const related = computed(() =>
  product.value
    ? catalog.all
        .filter(
          (p) => p.category.slug === product.value?.category.slug && p.sku !== product.value.sku,
        )
        .slice(0, 3)
    : [],
)

const message = computed(() => {
  const p = product.value
  if (!p) return ''
  if (p.stockStatus === 'agotado')
    return 'Sin existencias por ahora. Consulta la disponibilidad con el asistente.'
  if (p.stockStatus === 'bajo')
    return `Quedan pocas unidades (${p.stock}). El mínimo de reposición es ${p.minStock}.`
  return `${p.stock} unidades en bodega.`
})

function ask() {
  if (!product.value) return
  void assistant.openWith(
    `¿La pieza ${product.value.sku} (${product.value.name}) es compatible con mi equipo? ¿Qué debo revisar antes de instalarla?`,
  )
}
</script>

<template>
  <div class="bg-acero-100">
    <div class="mx-auto max-w-7xl px-5 pt-6 pb-20 md:px-8 md:pb-28">
      <RouterLink
        :to="{ name: 'home', hash: '#catalogo' }"
        class="inline-flex items-center gap-2 rounded-sm py-2 text-sm font-medium text-tinta-suave transition-colors duration-150 hover:text-tinta"
      >
        <svg
          viewBox="0 0 24 24"
          class="size-4"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
        >
          <path d="M19 12H5M11 6l-6 6 6 6" />
        </svg>
        Volver al catálogo
      </RouterLink>

      <div v-if="state === 'loading'" class="mt-6 grid gap-10 lg:grid-cols-12" aria-busy="true">
        <div class="aspect-4/3 animate-pulse rounded-lg bg-acero-200 lg:col-span-7" />
        <div class="space-y-4 lg:col-span-5">
          <div class="h-6 w-32 animate-pulse rounded bg-acero-200" />
          <div class="h-16 animate-pulse rounded bg-acero-200" />
          <div class="h-32 animate-pulse rounded bg-acero-200" />
        </div>
      </div>

      <div v-else-if="state === 'missing' || state === 'error'" class="mt-10 max-w-xl">
        <h1 class="display text-4xl md:text-5xl">
          {{ state === 'missing' ? 'Esa referencia no existe.' : 'No pudimos cargar la pieza.' }}
        </h1>
        <p class="mt-4 text-tinta-suave">
          {{
            state === 'missing'
              ? `No encontramos ${sku} en el catálogo. Revisa la referencia o busca por nombre.`
              : 'Revisa tu conexión e inténtalo de nuevo.'
          }}
        </p>
        <RouterLink :to="{ name: 'home', hash: '#catalogo' }" class="btn btn-dark mt-8">
          Ver el catálogo
        </RouterLink>
      </div>

      <article v-else-if="product" class="mt-4 grid gap-10 lg:grid-cols-12 lg:gap-14">
        <div class="lg:col-span-7">
          <div class="overflow-hidden rounded-lg border border-acero-300 bg-acero-100">
            <img
              :key="view"
              :src="view === 'foto' ? partImage(product.sku) : partDrawing(product.sku)"
              :alt="
                view === 'foto'
                  ? `${product.name}, vista de estudio`
                  : `Plano técnico: ${product.name}`
              "
              width="1600"
              height="1200"
              class="swap aspect-4/3 w-full object-cover"
              :class="{ 'opacity-60 grayscale': product.stockStatus === 'agotado' }"
            />
          </div>
          <div
            v-if="hasDrawing(product.sku)"
            class="mt-3 flex gap-3"
            role="group"
            aria-label="Vista de la pieza"
          >
            <button
              v-for="v in ['foto', 'plano'] as const"
              :key="v"
              type="button"
              :aria-pressed="view === v"
              :aria-label="v === 'foto' ? 'Ver foto' : 'Ver plano técnico'"
              class="size-16 overflow-hidden rounded-md border bg-acero-100 transition-[border-color,transform] duration-150 ease-(--ease-out) active:scale-[0.97] md:size-[72px]"
              :class="view === v ? 'border-tinta' : 'border-acero-300 hover:border-tinta/50'"
              @click="view = v"
            >
              <img
                :src="v === 'foto' ? partImage(product.sku) : partDrawing(product.sku)"
                alt=""
                width="144"
                height="108"
                class="size-full object-cover"
              />
            </button>
          </div>
        </div>

        <div class="lg:col-span-5">
          <p class="data text-sm font-medium text-tinta-suave">{{ product.sku }}</p>
          <h1 class="display mt-3 text-4xl md:text-5xl">{{ product.name }}</h1>
          <p class="mt-3 text-tinta-suave">{{ product.brand }} · {{ product.category.name }}</p>

          <p class="data mt-8 text-4xl font-semibold tracking-tight">
            {{ formatPrice(product.price) }}
          </p>
          <div class="mt-4 flex flex-wrap items-center gap-3">
            <StockBadge :status="product.stockStatus" :stock="product.stock" />
            <p class="text-sm text-tinta-suave">{{ message }}</p>
          </div>

          <p class="mt-8 max-w-prose leading-relaxed text-pretty">{{ product.description }}</p>

          <div v-if="product.compatibility.length" class="mt-8">
            <h2 class="display-sm text-lg">Compatible con</h2>
            <ul class="mt-3 flex flex-wrap gap-2">
              <li
                v-for="c in product.compatibility"
                :key="c"
                class="rounded-sm border border-acero-300 bg-acero-50 px-3.5 py-1.5 text-sm"
              >
                {{ c }}
              </li>
            </ul>
          </div>

          <div class="mt-10 flex flex-wrap gap-3">
            <button
              type="button"
              class="btn btn-primary"
              :disabled="product.stockStatus === 'agotado' || inQuote >= product.stock"
              @click="quote.add(product)"
            >
              <template v-if="product.stockStatus === 'agotado'">Sin existencias</template>
              <template v-else-if="inQuote">Añadida ✓ · {{ inQuote }} en cotización</template>
              <template v-else>Agregar a cotización</template>
            </button>
            <button v-if="inQuote" type="button" class="btn btn-dark" @click="quote.open = true">
              Ver cotización
            </button>
            <button
              type="button"
              class="btn btn-line border-acero-300 text-tinta hover:border-tinta"
              @click="ask"
            >
              Consultar compatibilidad
            </button>
          </div>
        </div>
      </article>

      <section
        v-if="state === 'ready' && related.length"
        class="mt-20"
        aria-labelledby="relacionadas"
      >
        <h2 id="relacionadas" class="display text-3xl md:text-4xl">Del mismo sistema</h2>
        <ul class="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <li v-for="p in related" :key="p.id"><ProductCard :product="p" /></li>
        </ul>
      </section>
    </div>
  </div>
</template>
