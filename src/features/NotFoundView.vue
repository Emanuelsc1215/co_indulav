<script setup lang="ts">
import { RouterLink } from 'vue-router'
</script>

<template>
  <div class="bg-acero-100">
    <div class="mx-auto max-w-7xl px-5 py-24 md:px-8 md:py-36">
      <p class="data text-sm font-medium text-tinta-suave">ERROR 404</p>
      <h1 class="display mt-4 max-w-2xl text-5xl md:text-7xl">Esta página no está en el plano.</h1>
      <p class="mt-6 max-w-md text-lg text-tinta-suave">
        El enlace puede estar mal escrito o la pieza ya no existe. Busca en el catálogo o pregúntale
        al asistente.
      </p>
      <div class="mt-9 flex flex-wrap gap-3">
        <RouterLink :to="{ name: 'home', hash: '#catalogo' }" class="btn btn-primary">
          Ver el catálogo
        </RouterLink>
        <RouterLink to="/" class="btn btn-line border-acero-300 text-tinta hover:border-tinta">
          Ir al inicio
        </RouterLink>
      </div>
    </div>
  </div>
</template>
