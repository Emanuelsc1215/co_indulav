<script setup lang="ts">
import type { StockMovementType, StockMovementWithProduct } from '@shared/domain'
import { onMounted, ref } from 'vue'
import { RouterLink } from 'vue-router'

import { inventoryApi } from '@/features/inventory/inventory.api'
import { ApiError } from '@/lib/api-client'
import { formatDateTime } from '@/lib/format'

const movements = ref<StockMovementWithProduct[]>([])
const loading = ref(true)
const error = ref<string | null>(null)

const typeStyles: Record<StockMovementType, string> = {
  entrada: 'bg-ok-100 text-ok',
  salida: 'bg-peligro-100 text-peligro',
  ajuste: 'bg-aviso-100 text-aviso',
}

onMounted(async () => {
  try {
    movements.value = await inventoryApi.listMovements({ limit: 100 })
  } catch (e) {
    error.value = e instanceof ApiError ? e.message : 'No se pudo cargar el historial'
  } finally {
    loading.value = false
  }
})
</script>

<template>
  <section class="mx-auto flex max-w-6xl flex-col gap-8">
    <header>
      <h1 class="display text-4xl md:text-5xl">Movimientos</h1>
      <p class="mt-3 max-w-xl text-tinta-suave">
        Historial de cada cambio de existencias. Los registros no se pueden editar ni borrar.
      </p>
    </header>

    <p v-if="error" role="alert" class="rounded-md bg-peligro-100 px-4 py-3 text-sm text-peligro">
      {{ error }}
    </p>
    <p v-else-if="loading" class="text-tinta-suave">Cargando historial…</p>
    <div
      v-else-if="movements.length === 0"
      class="flex flex-col items-start gap-4 rounded-lg border border-dashed border-acero-300 p-8"
    >
      <p class="display-sm text-xl">Aún no hay movimientos.</p>
      <p class="text-tinta-suave">Cuando registres una entrada, salida o ajuste, aparecerá aquí.</p>
      <RouterLink :to="{ name: 'admin-inventory' }" class="btn btn-dark">
        Ir al inventario
      </RouterLink>
    </div>

    <div v-else class="overflow-x-auto rounded-lg border border-acero-300 bg-acero-50">
      <table class="w-full min-w-[720px] text-sm">
        <thead class="border-b border-acero-300 bg-acero-100 text-left text-xs text-tinta-suave">
          <tr>
            <th scope="col" class="px-4 py-3 font-semibold">Fecha</th>
            <th scope="col" class="px-4 py-3 font-semibold">Repuesto</th>
            <th scope="col" class="px-4 py-3 font-semibold">Tipo</th>
            <th scope="col" class="px-4 py-3 text-right font-semibold">Existencias</th>
            <th scope="col" class="px-4 py-3 font-semibold">Motivo</th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="m in movements"
            :key="m.id"
            class="border-b border-acero-200 last:border-0 hover:bg-acero-100"
          >
            <td class="px-4 py-3 whitespace-nowrap text-tinta-suave">
              {{ formatDateTime(m.createdAt) }}
            </td>
            <td class="px-4 py-3">
              <RouterLink :to="{ name: 'product', params: { sku: m.product.sku } }" class="group">
                <span class="data block text-xs text-tinta-suave">{{ m.product.sku }}</span>
                <span class="font-medium group-hover:underline">{{ m.product.name }}</span>
              </RouterLink>
            </td>
            <td class="px-4 py-3">
              <span
                class="rounded-sm px-2 py-1 text-xs font-semibold capitalize"
                :class="typeStyles[m.type]"
                >{{ m.type }}</span
              >
            </td>
            <td class="data px-4 py-3 text-right whitespace-nowrap">
              {{ m.stockBefore }} → <span class="font-semibold">{{ m.stockAfter }}</span>
            </td>
            <td class="px-4 py-3 text-tinta-suave">{{ m.reason }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>
</template>
