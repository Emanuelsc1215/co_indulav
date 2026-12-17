<script setup lang="ts">
import type { Product } from '@shared/domain'
import { RouterLink } from 'vue-router'

import { formatPrice } from '@/lib/format'
import { partImage } from '@/lib/part-image'

import StockBadge from './StockBadge.vue'

defineProps<{ product: Product }>()
</script>

<template>
  <RouterLink
    :to="{ name: 'product', params: { sku: product.sku } }"
    class="group flex h-full flex-col overflow-hidden rounded-lg border border-acero-300 bg-acero-50 transition-[transform,box-shadow,border-color] duration-200 ease-(--ease-out) hover:-translate-y-0.5 hover:border-tinta/40 hover:shadow-lift active:translate-y-0 active:scale-[0.995]"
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
        :class="{ 'opacity-55 grayscale': product.stockStatus === 'agotado' }"
      />
    </div>

    <div class="flex flex-1 flex-col gap-3 p-4">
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
</template>
