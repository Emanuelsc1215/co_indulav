<script setup lang="ts">
import type { Category } from '@shared/domain'

defineProps<{ categories: Category[]; counts: Map<string, number>; total: number }>()

const search = defineModel<string>('search', { required: true })
const category = defineModel<string>('category', { required: true })
const onlyAvailable = defineModel<boolean>('onlyAvailable', { required: true })
const sort = defineModel<string>('sort', { required: true })
</script>

<template>
  <div class="flex flex-col gap-4">
    <div class="flex flex-col gap-3 md:flex-row md:items-center">
      <label class="relative block flex-1">
        <span class="sr-only">Buscar repuestos por nombre, referencia o marca</span>
        <svg
          class="pointer-events-none absolute top-1/2 left-3.5 size-[18px] -translate-y-1/2 text-tinta-suave"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="1.75"
          stroke-linecap="round"
          aria-hidden="true"
        >
          <circle cx="10.5" cy="10.5" r="6.5" />
          <path d="m15.5 15.5 5 5" />
        </svg>
        <input
          v-model="search"
          type="search"
          autocomplete="off"
          placeholder="Busca por nombre, referencia o marca"
          class="h-12 w-full rounded-md border border-acero-300 bg-acero-50 pr-4 pl-11 text-[0.95rem] transition-colors duration-150 hover:border-acero-500 focus:border-tinta focus:outline-none"
        />
      </label>

      <div class="flex flex-wrap items-center gap-3">
        <button
          type="button"
          role="switch"
          :aria-checked="onlyAvailable"
          class="flex h-12 cursor-pointer items-center gap-2.5 rounded-md border border-acero-300 bg-acero-50 px-4 text-sm font-medium transition-colors duration-150 hover:border-acero-500 active:scale-[0.97]"
          :class="{ 'border-tinta!': onlyAvailable }"
          @click="onlyAvailable = !onlyAvailable"
        >
          <span
            class="relative h-5 w-9 rounded-full transition-colors duration-200"
            :class="onlyAvailable ? 'bg-plano' : 'bg-acero-300'"
            aria-hidden="true"
          >
            <span
              class="absolute top-0.5 left-0.5 size-4 rounded-full bg-acero-50 transition-transform duration-200 ease-(--ease-out)"
              :class="{ 'translate-x-4': onlyAvailable }"
            />
          </span>
          Solo con stock
        </button>

        <label class="relative min-w-0 max-sm:flex-1">
          <span class="sr-only">Ordenar por</span>
          <select
            v-model="sort"
            class="h-12 w-full cursor-pointer appearance-none rounded-md border border-acero-300 bg-acero-50 pr-10 pl-4 text-sm font-medium transition-colors duration-150 hover:border-acero-500 focus:border-tinta focus:outline-none"
          >
            <option value="ref">Por referencia</option>
            <option value="precio-asc">Precio: menor a mayor</option>
            <option value="precio-desc">Precio: mayor a menor</option>
          </select>
          <svg
            class="pointer-events-none absolute top-1/2 right-3.5 size-4 -translate-y-1/2"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <path d="m6 9 6 6 6-6" />
          </svg>
        </label>
      </div>
    </div>

    <div
      class="-mx-5 overflow-x-auto px-5 pb-1 md:mx-0 md:px-0"
      role="radiogroup"
      aria-label="Filtrar por sistema de la máquina"
    >
      <div class="flex gap-2 md:flex-wrap">
        <button
          v-for="option in [{ slug: '', name: 'Todos los sistemas', id: 'all' }, ...categories]"
          :key="option.slug"
          type="button"
          role="radio"
          :aria-checked="category === option.slug"
          class="flex h-9 shrink-0 cursor-pointer items-center gap-2 rounded-sm border px-4 text-sm font-medium transition-[transform,background-color,border-color,color] duration-150 ease-(--ease-out) active:scale-[0.97]"
          :class="
            category === option.slug
              ? 'border-tinta bg-tinta text-acero-50'
              : 'border-acero-300 text-tinta-suave hover:border-tinta hover:text-tinta'
          "
          @click="category = option.slug"
        >
          {{ option.name }}
          <span class="data text-xs opacity-70">{{
            option.slug ? (counts.get(option.slug) ?? 0) : total
          }}</span>
        </button>
      </div>
    </div>
  </div>
</template>
