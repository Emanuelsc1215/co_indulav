<script setup lang="ts">
import { ref } from 'vue'
import { RouterLink, useRouter } from 'vue-router'

import SideSheet from '@/components/ui/SideSheet.vue'
import { formatPrice } from '@/lib/format'
import { partImage } from '@/lib/part-image'
import { useQuoteStore } from '@/stores/quote.store'

const quote = useQuoteStore()
const router = useRouter()
const copied = ref(false)

const whatsappUrl = () => `https://wa.me/?text=${encodeURIComponent(quote.asText(formatPrice))}`

async function copy() {
  try {
    await navigator.clipboard.writeText(quote.asText(formatPrice))
    copied.value = true
    setTimeout(() => (copied.value = false), 1800)
  } catch {
    // Sin permiso de portapapeles: la opción de WhatsApp y la vista imprimible siguen disponibles
  }
}

function openDocument() {
  quote.open = false
  void router.push({ name: 'quote' })
}
</script>

<template>
  <SideSheet v-model="quote.open" title="Tu cotización" subtitle="SIMULACIÓN · SIN COBRO">
    <div v-if="quote.lines.length === 0" class="flex h-full flex-col items-start justify-center">
      <p class="display-sm text-2xl">Aún no hay piezas.</p>
      <p class="mt-3 max-w-xs text-tinta-suave">
        Agrega repuestos desde el catálogo y arma una cotización con IVA para enviarla o imprimirla.
      </p>
      <RouterLink
        :to="{ name: 'home', hash: '#catalogo' }"
        class="btn btn-dark mt-6"
        @click="quote.open = false"
      >
        Ver el catálogo
      </RouterLink>
    </div>

    <div v-else class="flex min-h-full flex-col">
      <ul class="flex-1 divide-y divide-acero-200">
        <li v-for="line in quote.lines" :key="line.product.sku" class="flex gap-4 py-4 first:pt-0">
          <RouterLink
            :to="{ name: 'product', params: { sku: line.product.sku } }"
            class="block size-20 shrink-0 overflow-hidden rounded-md border border-acero-300 bg-acero-100"
            @click="quote.open = false"
          >
            <img
              :src="partImage(line.product.sku)"
              :alt="line.product.name"
              width="160"
              height="120"
              class="size-full object-cover"
            />
          </RouterLink>
          <div class="min-w-0 flex-1">
            <p class="data text-xs text-tinta-suave">{{ line.product.sku }}</p>
            <p class="display-sm mt-0.5 text-[0.98rem] text-pretty">{{ line.product.name }}</p>
            <div class="mt-3 flex items-center justify-between gap-3">
              <div
                class="inline-flex items-center rounded-sm border border-acero-300 bg-acero-50"
                role="group"
                :aria-label="`Cantidad de ${line.product.name}`"
              >
                <button
                  type="button"
                  class="grid size-8 place-items-center text-lg transition-[background-color,transform] duration-150 hover:bg-acero-100 active:scale-90"
                  aria-label="Quitar una unidad"
                  @click="quote.setQty(line.product.sku, line.qty - 1)"
                >
                  −
                </button>
                <span class="data min-w-8 text-center text-sm font-semibold" aria-live="polite">{{
                  line.qty
                }}</span>
                <button
                  type="button"
                  class="grid size-8 place-items-center text-lg transition-[background-color,transform] duration-150 hover:bg-acero-100 active:scale-90 disabled:cursor-not-allowed disabled:opacity-35"
                  :disabled="line.qty >= line.product.stock"
                  aria-label="Añadir una unidad"
                  @click="quote.setQty(line.product.sku, line.qty + 1)"
                >
                  +
                </button>
              </div>
              <span class="data text-sm font-semibold">{{ formatPrice(line.subtotal) }}</span>
            </div>
            <p v-if="line.qty >= line.product.stock" class="mt-2 text-xs text-aviso">
              Máximo disponible en bodega.
            </p>
            <button
              type="button"
              class="mt-2 text-xs text-tinta-suave underline-offset-2 transition-colors hover:text-peligro hover:underline"
              @click="quote.remove(line.product.sku)"
            >
              Quitar
            </button>
          </div>
        </li>
      </ul>

      <div class="mt-6 border-t border-acero-300 pt-5">
        <dl class="space-y-2 text-sm">
          <div class="flex justify-between">
            <dt class="text-tinta-suave">Subtotal</dt>
            <dd class="data">{{ formatPrice(quote.subtotal) }}</dd>
          </div>
          <div class="flex justify-between">
            <dt class="text-tinta-suave">IVA 19 %</dt>
            <dd class="data">{{ formatPrice(quote.iva) }}</dd>
          </div>
          <div class="flex items-baseline justify-between border-t border-acero-200 pt-3">
            <dt class="font-semibold">Total</dt>
            <dd class="data text-2xl font-semibold tracking-tight">
              {{ formatPrice(quote.total) }}
            </dd>
          </div>
        </dl>

        <div class="mt-6 grid gap-2.5">
          <a
            :href="whatsappUrl()"
            target="_blank"
            rel="noopener noreferrer"
            class="btn btn-primary"
          >
            Enviar por WhatsApp
          </a>
          <button type="button" class="btn btn-dark" @click="openDocument">
            Ver documento e imprimir
          </button>
          <div class="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              class="btn btn-line border-acero-300 text-tinta hover:border-tinta"
              @click="copy"
            >
              {{ copied ? '¡Copiada!' : 'Copiar texto' }}
            </button>
            <button
              type="button"
              class="btn btn-line border-acero-300 text-tinta hover:border-peligro hover:text-peligro"
              @click="quote.clear()"
            >
              Vaciar
            </button>
          </div>
        </div>
        <p class="mt-4 text-xs leading-relaxed text-tinta-suave">
          Es una simulación: no genera pedido ni cobro. Los precios y las existencias se leen del
          catálogo en este momento.
        </p>
      </div>
    </div>
  </SideSheet>
</template>
