<script setup lang="ts">
import type { StockStatus } from '@shared/domain'
import { computed } from 'vue'

const props = defineProps<{ status: StockStatus; stock: number }>()

const styles = {
  disponible: { dot: 'bg-ok', box: 'bg-ok-100 text-ok' },
  bajo: { dot: 'bg-aviso', box: 'bg-aviso-100 text-aviso' },
  agotado: { dot: 'bg-peligro', box: 'bg-peligro-100 text-peligro' },
} as const

const label = computed(() => {
  if (props.status === 'agotado') return 'Agotado'
  if (props.status === 'bajo') return `Quedan ${props.stock}`
  return `${props.stock} disponibles`
})
</script>

<template>
  <span
    class="inline-flex items-center gap-1.5 rounded-sm px-2 py-1 text-xs font-semibold whitespace-nowrap"
    :class="styles[status].box"
  >
    <span class="size-1.5 rounded-full" :class="styles[status].dot" aria-hidden="true" />
    {{ label }}
  </span>
</template>
