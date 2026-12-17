<script setup lang="ts">
import { MONOGRAM_PATH } from './brand-paths.generated'

withDefaults(defineProps<{ size?: number }>(), { size: 32 })
</script>

<template>
  <svg :width="size" :height="size" viewBox="0 0 64 64" aria-hidden="true">
    <path fill="currentColor" fill-rule="evenodd" :d="MONOGRAM_PATH" />
  </svg>
</template>
