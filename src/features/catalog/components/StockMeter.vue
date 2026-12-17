<script setup lang="ts">
import type { StockStatus } from '@shared/domain'
import { computed } from 'vue'

/**
 * Medidor de existencias: la barra llena es el stock actual y la marca
 * vertical es el mínimo de reposición. Se lee de un vistazo en una tabla.
 */
const props = withDefaults(
  defineProps<{ stock: number; minStock: number; status: StockStatus; scaleMax?: number }>(),
  { scaleMax: undefined },
)

const max = computed(() => props.scaleMax ?? Math.max(props.stock, props.minStock * 3, 10))
const fill = computed(() => Math.min(100, (props.stock / max.value) * 100))
const mark = computed(() => Math.min(100, (props.minStock / max.value) * 100))

const color = { disponible: 'bg-ok', bajo: 'bg-aviso', agotado: 'bg-peligro' } as const
</script>

<template>
  <div
    class="relative h-2 w-full overflow-hidden rounded-full bg-acero-200"
    role="meter"
    :aria-valuenow="stock"
    :aria-valuemin="0"
    :aria-valuemax="max"
    :aria-label="`Existencias: ${stock} unidades, mínimo ${minStock}`"
  >
    <div
      class="h-full rounded-full transition-[width] duration-500 ease-(--ease-out)"
      :class="color[status]"
      :style="{ width: `${fill}%` }"
    />
    <span
      class="absolute inset-y-0 w-0.5 bg-tinta/70"
      :style="{ left: `${mark}%` }"
      aria-hidden="true"
    />
  </div>
</template>
