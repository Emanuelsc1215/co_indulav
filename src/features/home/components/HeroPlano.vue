<script setup lang="ts">
import { computed, onMounted, ref, useTemplateRef, watch } from 'vue'
import { useRouter } from 'vue-router'

import { formatPrice } from '@/lib/format'
import { useCatalogStore } from '@/stores/catalog.store'

import '../plano.generated.css'
import planoSvg from '../plano.svg?raw'
import { HOTSPOTS, PLANO_RATIO } from '../plano-hotspots.generated'

const store = useCatalogStore()
const router = useRouter()
const box = useTemplateRef<HTMLElement>('box')

const active = ref<string | null>(null)
const ready = ref(false)

const statusText = { disponible: 'Disponible', bajo: 'Stock bajo', agotado: 'Agotado' } as const

// La pieza activa se resalta dentro del SVG; el resto del plano baja de intensidad
watch(active, (sku) => {
  box.value?.querySelectorAll('.part').forEach((el) => {
    el.classList.toggle('is-active', el.getAttribute('data-sku') === sku)
  })
})

const points = computed(() =>
  HOTSPOTS.map((h) => ({
    ...h,
    product: store.bySku.get(h.sku),
    // El tooltip se ancla según la posición para no salirse del plano
    align: h.x < 14 ? 'left' : h.x > 86 ? 'right' : 'center',
    below: h.y < 24,
  })),
)

function open(sku: string) {
  void router.push({ name: 'product', params: { sku } })
}

/** El plano se dibuja una sola vez al cargar: trazo a trazo y luego aparecen los puntos. */
function drawOn() {
  const svg = box.value
  if (!svg || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    ready.value = true
    return
  }
  const shapes = svg.querySelectorAll<SVGGeometryElement>(
    '.l:not(.d):not(.c):not(.s), .k, .f, .y, .m',
  )
  shapes.forEach((el, i) => {
    if (typeof el.getTotalLength !== 'function') return
    const len = Math.ceil(el.getTotalLength()) + 1
    el.animate(
      [
        { strokeDasharray: `${len}`, strokeDashoffset: len, fillOpacity: 0 },
        { strokeDasharray: `${len}`, strokeDashoffset: 0, fillOpacity: 1 },
      ],
      {
        duration: 760,
        delay: 120 + Math.min(i * 3.2, 820),
        easing: 'cubic-bezier(0.23, 1, 0.32, 1)',
        fill: 'backwards',
      },
    )
  })
  svg.querySelectorAll<SVGElement>('.d, .c, .s').forEach((el) => {
    el.animate([{ opacity: 0 }], {
      duration: 500,
      delay: 900,
      easing: 'ease-out',
      fill: 'backwards',
    })
  })
  setTimeout(() => (ready.value = true), 900)
}

onMounted(drawOn)
</script>

<template>
  <div class="relative min-w-[640px] md:min-w-0" :style="{ aspectRatio: String(PLANO_RATIO) }">
    <!-- eslint-disable vue/no-v-html -- SVG propio generado en build (scripts/build-plano.mjs), sin entrada de usuario -->
    <div
      ref="box"
      class="plano-svg absolute inset-0 [&>svg]:size-full"
      :class="{ 'has-active': active }"
      aria-hidden="true"
      v-html="planoSvg"
    />
    <!-- eslint-enable vue/no-v-html -->

    <button
      v-for="p in points"
      :key="p.sku"
      type="button"
      class="hotspot group absolute z-10 -mt-[22px] -ml-[22px] grid size-11 cursor-pointer place-items-center rounded-full text-tinta"
      :class="{ 'is-ready': ready }"
      :style="{ left: `${p.x}%`, top: `${p.y}%`, '--i': p.n }"
      :aria-label="`${p.n}. ${p.product?.name ?? p.sku}`"
      @pointerenter="active = p.sku"
      @pointerleave="active = null"
      @focus="active = p.sku"
      @blur="active = null"
      @click="open(p.sku)"
    >
      <span
        class="dot grid size-[22px] place-items-center rounded-full bg-senal transition-transform duration-150 ease-(--ease-out) group-hover:scale-[1.18] group-focus-visible:scale-[1.18] group-active:scale-95"
        aria-hidden="true"
      >
        <span class="data text-[11px] leading-none font-bold">{{ p.n }}</span>
      </span>
      <span class="ring" aria-hidden="true" />

      <span
        role="tooltip"
        class="pointer-events-none absolute z-20 w-60 rounded-md bg-acero-50 p-3 text-left text-tinta opacity-0 shadow-pop transition-[opacity,transform] duration-150 ease-(--ease-out) group-hover:opacity-100 group-focus-visible:opacity-100"
        :class="[
          p.below ? 'top-[calc(100%-6px)] origin-top' : 'bottom-[calc(100%-6px)] origin-bottom',
          p.align === 'left'
            ? 'left-0'
            : p.align === 'right'
              ? 'right-0'
              : 'left-1/2 -translate-x-1/2',
          p.align === 'center'
            ? 'scale-95 group-hover:scale-100 group-focus-visible:scale-100'
            : '',
        ]"
      >
        <span class="data block text-xs text-tinta-suave">{{ p.sku }}</span>
        <span class="display-sm mt-0.5 block text-[0.95rem] leading-tight">{{
          p.product?.name ?? 'Cargando…'
        }}</span>
        <span v-if="p.product" class="mt-2 flex items-center justify-between gap-3 text-xs">
          <span class="data font-semibold">{{ formatPrice(p.product.price) }}</span>
          <span
            class="font-medium"
            :class="
              p.product.stockStatus === 'agotado'
                ? 'text-peligro'
                : p.product.stockStatus === 'bajo'
                  ? 'text-aviso'
                  : 'text-ok'
            "
          >
            {{ statusText[p.product.stockStatus] }}
          </span>
        </span>
      </span>
    </button>
  </div>
</template>

<style scoped>
.hotspot {
  opacity: 0;
  scale: 0.5;
}
.hotspot.is-ready {
  animation: hotspot-in 360ms var(--ease-out) forwards;
  animation-delay: calc(var(--i) * 45ms);
}
.hotspot .ring {
  position: absolute;
  inset: 11px;
  border-radius: 9999px;
  border: 1.5px solid var(--color-senal);
  opacity: 0;
}
.hotspot.is-ready .ring {
  animation: ping 1.8s var(--ease-out) 2;
  animation-delay: calc(700ms + var(--i) * 45ms);
}
@keyframes hotspot-in {
  to {
    opacity: 1;
    scale: 1;
  }
}
@media (prefers-reduced-motion: reduce) {
  .hotspot {
    opacity: 1;
    scale: 1;
  }
}
</style>
