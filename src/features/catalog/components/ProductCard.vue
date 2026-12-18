<script setup lang="ts">
import type { Product } from '@shared/domain'
import { computed } from 'vue'
import { RouterLink } from 'vue-router'

import { formatPrice } from '@/lib/format'
import { partImage } from '@/lib/part-image'
import { useQuoteStore } from '@/stores/quote.store'

import StockBadge from './StockBadge.vue'

const props = defineProps<{ product: Product }>()

const quote = useQuoteStore()
const inQuote = computed(() => quote.qtyOf(props.product.sku))
const soldOut = computed(() => props.product.stockStatus === 'agotado')
</script>

<template>
  <div
    class="group flex h-full flex-col overflow-hidden rounded-lg border border-acero-300 bg-acero-50 transition-[transform,box-shadow,border-color] duration-200 ease-(--ease-out) hover:-translate-y-0.5 hover:border-tinta/40 hover:shadow-lift"
  >
    <RouterLink
      :to="{ name: 'product', params: { sku: product.sku } }"
      class="flex flex-1 flex-col rounded-t-lg active:scale-[0.995]"
    >
      <div class="relative aspect-4/3 overflow-hidden bg-acero-100">
        <img
          :src="partImage(product.sku)"
          :alt="product.name"
          width="800"
          height="600"
          loading="lazy"
          decoding="async"
          class="size-full object-cover transition-transform duration-300 ease-(--ease-out) group-hover:scale-[1.03]"
          :class="{ 'opacity-55 grayscale': soldOut }"
        />
      </div>

      <div class="flex flex-1 flex-col gap-3 p-4 pb-3">
        <div class="flex items-baseline justify-between gap-3">
          <span class="data text-xs font-medium text-tinta-suave">{{ product.sku }}</span>
          <span class="text-xs text-tinta-suave">{{ product.category.name }}</span>
        </div>

        <div class="flex-1">
          <h3 class="display-sm text-[1.0625rem] text-pretty">{{ product.name }}</h3>
          <p class="mt-1 text-sm text-tinta-suave">{{ product.brand }}</p>
        </div>

        <div class="flex items-end justify-between gap-3 border-t border-acero-200 pt-3">
          <StockBadge :status="product.stockStatus" :stock="product.stock" />
          <span class="data text-[0.95rem] font-semibold">{{ formatPrice(product.price) }}</span>
        </div>
      </div>
    </RouterLink>

    <div class="px-4 pb-4">
      <button
        type="button"
        :disabled="soldOut || inQuote >= product.stock"
        class="flex h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-sm border text-sm font-semibold transition-[transform,background-color,border-color,color] duration-150 ease-(--ease-out) active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-50"
        :class="
          inQuote
            ? 'border-ok bg-ok-100 text-ok'
            : 'border-acero-300 bg-acero-50 text-tinta hover:border-tinta hover:bg-senal'
        "
        :aria-label="`Agregar ${product.name} a la cotización`"
        @click="quote.add(product)"
      >
        <svg
          viewBox="0 0 24 24"
          class="size-4"
          fill="none"
          stroke="currentColor"
          stroke-width="2.2"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
        >
          <path v-if="inQuote" d="m5 12 5 5 9-10" />
          <path v-else d="M12 5v14M5 12h14" />
        </svg>
        <template v-if="soldOut">Sin existencias</template>
        <template v-else-if="inQuote">En cotización · {{ inQuote }}</template>
        <template v-else>Agregar a cotización</template>
      </button>
    </div>
  </div>
</template>
