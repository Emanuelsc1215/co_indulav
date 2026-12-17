<script setup lang="ts">
import { RouterLink } from 'vue-router'

import LogoMonogram from '@/components/brand/LogoMonogram.vue'
import { useAssistantStore } from '@/stores/assistant.store'

const assistant = useAssistantStore()
</script>

<template>
  <section class="bg-acero-50 text-tinta" aria-labelledby="asistente-titulo">
    <div
      class="mx-auto grid max-w-7xl items-center gap-12 px-5 py-16 md:px-8 md:py-24 lg:grid-cols-12 lg:gap-16"
    >
      <div class="lg:col-span-6">
        <h2 id="asistente-titulo" class="display text-4xl md:text-6xl">
          Cuéntale la falla como se la contarías a un técnico.
        </h2>
        <p class="mt-6 max-w-lg text-lg text-tinta-suave">
          El asistente consulta el catálogo en vivo: te dice qué pieza es, si hay existencias y a
          qué equipos le sirve.
        </p>
        <button type="button" class="btn btn-dark mt-8" @click="assistant.openWith()">
          Abrir el asistente
        </button>
      </div>

      <div class="lg:col-span-6">
        <div
          class="mx-auto max-w-lg rounded-lg border border-acero-300 bg-acero-100 p-5 shadow-lift md:p-6"
        >
          <div class="flex items-center gap-2.5 border-b border-acero-200 pb-4">
            <span class="grid size-8 place-items-center rounded-md bg-plano text-senal">
              <LogoMonogram :size="22" />
            </span>
            <span class="display-sm text-[0.95rem]">Asistente InduLav</span>
          </div>
          <div class="space-y-3 pt-5 text-[0.95rem]">
            <p
              class="ml-auto max-w-[85%] rounded-lg rounded-br-sm bg-tinta px-4 py-2.5 text-acero-50"
            >
              Mi secadora a gas gira pero no calienta, ¿qué repuesto necesito?
            </p>
            <p
              class="max-w-[90%] rounded-lg rounded-bl-sm border border-acero-200 bg-acero-50 px-4 py-2.5 leading-relaxed"
            >
              Para una secadora a gas que gira pero no calienta, el repuesto más común es el
              encendedor de quemador a gas (<RouterLink
                :to="{ name: 'product', params: { sku: 'IL-SEC-001' } }"
                class="data text-[0.82rem] font-semibold underline decoration-2 underline-offset-2 hover:decoration-senal"
                >IL-SEC-001</RouterLink
              >). ¿De qué capacidad es tu secadora, para confirmar la compatibilidad?
            </p>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
