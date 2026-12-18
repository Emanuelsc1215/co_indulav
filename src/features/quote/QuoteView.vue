<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { RouterLink } from 'vue-router'

import BrandWordmark from '@/components/brand/BrandWordmark.vue'
import { formatPrice } from '@/lib/format'
import { useQuoteStore } from '@/stores/quote.store'

const quote = useQuoteStore()
onMounted(() => quote.hydrate())

function printDocument() {
  window.print()
}

const now = new Date()
const date = new Intl.DateTimeFormat('es-CO', { dateStyle: 'long' }).format(now)
const valid = new Intl.DateTimeFormat('es-CO', { dateStyle: 'long' }).format(
  new Date(now.getTime() + 15 * 86_400_000),
)
// Número de documento estable por día y contenido: no es un consecutivo real
const number = computed(() => {
  const seed = quote.lines.reduce((n, l) => n + l.product.sku.charCodeAt(7) * l.qty, 0)
  const stamp = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}`
  return `COT-${stamp}-${String(seed % 1000).padStart(3, '0')}`
})
</script>

<template>
  <div class="bg-acero-100 px-5 py-8 md:px-8 md:py-12 print:bg-white print:p-0">
    <div class="mx-auto mb-5 flex max-w-3xl items-center justify-between gap-3 print:hidden">
      <RouterLink
        :to="{ name: 'home', hash: '#catalogo' }"
        class="text-sm font-medium text-tinta-suave hover:text-tinta"
      >
        ← Seguir cotizando
      </RouterLink>
      <button type="button" class="btn btn-dark h-10 text-sm" @click="printDocument">
        Imprimir o guardar en PDF
      </button>
    </div>

    <article
      class="mx-auto max-w-3xl rounded-lg border border-acero-300 bg-white p-5 shadow-lift sm:p-8 md:p-12 print:max-w-none print:rounded-none print:border-0 print:p-0 print:shadow-none"
    >
      <header class="flex flex-wrap items-start justify-between gap-6 border-b-2 border-tinta pb-6">
        <BrandWordmark :height="38" />
        <div class="sm:text-right">
          <p class="display-sm text-2xl">Cotización</p>
          <p class="data mt-1 text-sm text-tinta-suave">{{ number }}</p>
          <p class="mt-1 text-sm text-tinta-suave">{{ date }}</p>
        </div>
      </header>

      <div v-if="quote.lines.length === 0" class="py-16 text-center">
        <p class="display-sm text-2xl">La cotización está vacía.</p>
        <RouterLink
          :to="{ name: 'home', hash: '#catalogo' }"
          class="btn btn-dark mt-6 print:hidden"
        >
          Ver el catálogo
        </RouterLink>
      </div>

      <template v-else>
        <!-- Móvil: un bloque por ítem (la tabla no cabe en 360 px) -->
        <ul class="mt-6 divide-y divide-acero-200 border-b border-acero-200 sm:hidden print:hidden">
          <li v-for="l in quote.lines" :key="l.product.sku" class="py-3">
            <p class="data text-xs text-tinta-suave">{{ l.product.sku }}</p>
            <p class="mt-0.5 text-sm leading-snug font-medium">{{ l.product.name }}</p>
            <p class="text-xs text-tinta-suave">{{ l.product.brand }}</p>
            <p class="data mt-2 flex items-baseline justify-between gap-3 text-sm">
              <span class="text-tinta-suave">
                {{ l.qty }} × {{ formatPrice(l.product.price) }}
              </span>
              <span class="font-semibold">{{ formatPrice(l.subtotal) }}</span>
            </p>
          </li>
        </ul>

        <table class="mt-8 hidden w-full text-left text-sm sm:table print:table">
          <thead>
            <tr class="border-b border-acero-300 text-xs tracking-wide text-tinta-suave uppercase">
              <th class="py-2 pr-3 font-medium">Referencia</th>
              <th class="py-2 pr-3 font-medium">Descripción</th>
              <th class="py-2 pr-3 text-right font-medium">Cant.</th>
              <th class="py-2 pr-3 text-right font-medium">Precio</th>
              <th class="py-2 text-right font-medium">Subtotal</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="l in quote.lines" :key="l.product.sku" class="border-b border-acero-200">
              <td class="data py-3 pr-3 text-xs whitespace-nowrap">{{ l.product.sku }}</td>
              <td class="py-3 pr-3">
                {{ l.product.name }}
                <span class="block text-xs text-tinta-suave">{{ l.product.brand }}</span>
              </td>
              <td class="data py-3 pr-3 text-right">{{ l.qty }}</td>
              <td class="data py-3 pr-3 text-right">{{ formatPrice(l.product.price) }}</td>
              <td class="data py-3 text-right font-semibold">{{ formatPrice(l.subtotal) }}</td>
            </tr>
          </tbody>
        </table>

        <dl class="mt-6 ml-auto max-w-xs space-y-2 text-sm sm:max-w-sm">
          <div class="flex justify-between">
            <dt class="text-tinta-suave">Subtotal</dt>
            <dd class="data">{{ formatPrice(quote.subtotal) }}</dd>
          </div>
          <div class="flex justify-between">
            <dt class="text-tinta-suave">IVA 19 %</dt>
            <dd class="data">{{ formatPrice(quote.iva) }}</dd>
          </div>
          <div class="flex items-baseline justify-between border-t-2 border-tinta pt-3">
            <dt class="font-semibold">Total (COP)</dt>
            <dd class="data text-xl font-semibold sm:text-2xl">{{ formatPrice(quote.total) }}</dd>
          </div>
        </dl>

        <footer
          class="mt-10 border-t border-acero-300 pt-5 text-xs leading-relaxed text-tinta-suave"
        >
          <p>
            Válida hasta el {{ valid }}. Sujeta a disponibilidad de inventario al momento de
            confirmar el pedido.
          </p>
          <p class="mt-1">
            Documento de demostración generado por la tienda InduLav: no constituye factura ni
            compromiso de venta.
          </p>
        </footer>
      </template>
    </article>
  </div>
</template>
