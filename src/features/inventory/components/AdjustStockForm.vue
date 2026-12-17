<script setup lang="ts">
import {
  adjustStockSchema,
  STOCK_MOVEMENT_TYPES,
  type Product,
  type StockMovement,
  type StockMovementType,
} from '@shared/domain'
import { computed, ref } from 'vue'

import { ApiError } from '@/lib/api-client'

import { inventoryApi } from '../inventory.api'

const props = defineProps<{ product: Product }>()
const emit = defineEmits<{ adjusted: [movement: StockMovement]; cancel: [] }>()

const labels: Record<StockMovementType, { name: string; hint: string }> = {
  entrada: { name: 'Entrada', hint: 'Llega mercancía' },
  salida: { name: 'Salida', hint: 'Venta o consumo' },
  ajuste: { name: 'Ajuste', hint: 'Conteo físico' },
}

const type = ref<StockMovementType>('salida')
const quantity = ref<number>(1)
const reason = ref('')
const submitting = ref(false)
const errors = ref<Record<string, string[] | undefined>>({})
const formError = ref<string | null>(null)

const preview = computed(() => {
  const q = Number.isFinite(quantity.value) ? quantity.value : 0
  if (type.value === 'entrada') return props.product.stock + q
  if (type.value === 'salida') return props.product.stock - q
  return q
})

async function submit() {
  formError.value = null
  // Misma validación que el backend (esquema compartido): feedback inmediato
  const parsed = adjustStockSchema.safeParse({
    productId: props.product.id,
    type: type.value,
    quantity: quantity.value,
    reason: reason.value,
  })
  if (!parsed.success) {
    errors.value = Object.fromEntries(
      parsed.error.issues.map((issue) => [String(issue.path[0]), [issue.message]]),
    )
    return
  }
  errors.value = {}

  submitting.value = true
  try {
    emit('adjusted', await inventoryApi.adjust(parsed.data))
  } catch (e) {
    if (e instanceof ApiError && e.details) errors.value = e.details
    formError.value = e instanceof ApiError ? e.message : 'No se pudo registrar el movimiento'
  } finally {
    submitting.value = false
  }
}

const field =
  'h-11 w-full rounded-md border border-acero-300 bg-acero-50 px-3 text-[0.95rem] transition-colors duration-150 hover:border-acero-500 focus:border-tinta focus:outline-none aria-invalid:border-peligro'
</script>

<template>
  <form class="flex flex-col gap-5" novalidate @submit.prevent="submit">
    <fieldset>
      <legend class="mb-2 text-sm font-semibold">Tipo de movimiento</legend>
      <div class="grid grid-cols-3 gap-2">
        <label
          v-for="option in STOCK_MOVEMENT_TYPES"
          :key="option"
          class="cursor-pointer rounded-md border border-acero-300 px-3 py-2.5 text-center transition-[transform,border-color,background-color,color] duration-150 ease-(--ease-out) active:scale-[0.97] has-checked:border-tinta has-checked:bg-tinta has-checked:text-acero-50 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-tinta"
        >
          <input v-model="type" type="radio" :value="option" class="sr-only" />
          <span class="block text-sm font-semibold">{{ labels[option].name }}</span>
          <span class="block text-xs opacity-70">{{ labels[option].hint }}</span>
        </label>
      </div>
    </fieldset>

    <label class="flex flex-col gap-1.5 text-sm">
      <span class="font-semibold">{{ type === 'ajuste' ? 'Unidades contadas' : 'Cantidad' }}</span>
      <input
        v-model.number="quantity"
        type="number"
        min="0"
        step="1"
        inputmode="numeric"
        class="data"
        :class="field"
        :aria-invalid="!!errors.quantity"
      />
      <span v-if="errors.quantity" class="text-peligro">{{ errors.quantity[0] }}</span>
    </label>

    <label class="flex flex-col gap-1.5 text-sm">
      <span class="font-semibold">Motivo</span>
      <input
        v-model="reason"
        maxlength="200"
        placeholder="Ej.: venta en mostrador, llegada de proveedor"
        :class="field"
        :aria-invalid="!!errors.reason"
      />
      <span v-if="errors.reason" class="text-peligro">{{ errors.reason[0] }}</span>
    </label>

    <p class="flex items-center justify-between rounded-md bg-acero-100 px-4 py-3 text-sm">
      <span class="text-tinta-suave">Existencias resultantes</span>
      <span class="data text-base font-semibold" aria-live="polite">
        {{ product.stock }}
        <span aria-hidden="true">→</span><span class="sr-only">pasan a</span>
        <span :class="preview < 0 ? 'text-peligro' : 'text-tinta'">{{ preview }}</span>
      </span>
    </p>

    <p
      v-if="formError"
      role="alert"
      class="rounded-md bg-peligro-100 px-4 py-3 text-sm text-peligro"
    >
      {{ formError }}
    </p>

    <div class="flex justify-end gap-2">
      <button
        type="button"
        class="btn btn-line h-11 border-acero-300 text-tinta"
        @click="emit('cancel')"
      >
        Cancelar
      </button>
      <button type="submit" :disabled="submitting" class="btn btn-dark h-11">
        {{ submitting ? 'Guardando…' : 'Registrar movimiento' }}
      </button>
    </div>
  </form>
</template>
