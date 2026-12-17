<script setup lang="ts">
import { LOGO, MARK_PATH } from './brand-paths.generated'

/** Logotipo horizontal. Hereda el color del texto; el punto es siempre amarillo señal. */
withDefaults(defineProps<{ height?: number; monoDot?: boolean }>(), { height: 32, monoDot: false })
</script>

<template>
  <svg
    :height="height"
    :width="(height * LOGO.width) / LOGO.height"
    :viewBox="`0 0 ${LOGO.width} ${LOGO.height}`"
    role="img"
    aria-label="InduLav"
  >
    <path fill="currentColor" fill-rule="evenodd" :d="MARK_PATH" />
    <path fill="currentColor" :d="LOGO.d" />
    <circle
      :cx="LOGO.dotCx"
      :cy="LOGO.dotCy"
      :r="LOGO.dotR"
      :fill="monoDot ? 'currentColor' : 'var(--color-senal)'"
    />
  </svg>
</template>
