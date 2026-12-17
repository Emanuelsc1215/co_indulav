<script setup lang="ts">
import { RouterLink } from 'vue-router'

const systems = [
  ['motor-transmision', 'Motor y transmisión'],
  ['puerta-sellos', 'Puerta y sellos'],
  ['control', 'Control y electrónica'],
  ['secado', 'Secado'],
  ['agua-drenaje', 'Agua y drenaje'],
] as const

const link =
  'rounded-sm text-[0.95rem] text-plano-100/85 transition-colors duration-150 hover:text-senal'
</script>

<template>
  <footer class="on-plano bg-plano text-acero-50">
    <div class="mx-auto grid max-w-7xl gap-12 px-5 py-16 md:px-8 lg:grid-cols-12">
      <div class="lg:col-span-5">
        <img
          src="/brand/indulav-logo-stacked-reverse.svg"
          alt="InduLav, repuestos para lavandería industrial"
          width="360"
          height="201"
          class="h-32 w-auto"
        />
      </div>

      <nav class="grid grid-cols-2 gap-8 lg:col-span-5" aria-label="Pie de página">
        <div>
          <p class="display-sm mb-4 text-base">Sistemas</p>
          <ul class="space-y-2.5">
            <li v-for="[slug, name] in systems" :key="slug">
              <RouterLink
                :to="{ name: 'home', query: { categoria: slug }, hash: '#catalogo' }"
                :class="link"
              >
                {{ name }}
              </RouterLink>
            </li>
          </ul>
        </div>
        <div>
          <p class="display-sm mb-4 text-base">InduLav</p>
          <ul class="space-y-2.5">
            <li>
              <RouterLink :to="{ name: 'home', hash: '#catalogo' }" :class="link"
                >Catálogo</RouterLink
              >
            </li>
            <li>
              <RouterLink :to="{ name: 'brand' }" :class="link">Identidad de marca</RouterLink>
            </li>
            <li>
              <RouterLink :to="{ name: 'admin-inventory' }" :class="link"
                >Panel de gestión</RouterLink
              >
            </li>
          </ul>
        </div>
      </nav>

      <div class="flex lg:col-span-2 lg:justify-end">
        <img
          src="/brand/indulav-sello-reverse.svg"
          alt=""
          width="160"
          height="160"
          class="size-36"
          loading="lazy"
        />
      </div>
    </div>

    <div class="border-t border-plano-100/15">
      <p class="mx-auto max-w-7xl px-5 py-6 text-sm text-plano-100/70 md:px-8">
        InduLav es un proyecto de demostración creado para una prueba técnica de Lavanti. Los
        productos, precios y existencias son ficticios.
      </p>
    </div>
  </footer>
</template>
