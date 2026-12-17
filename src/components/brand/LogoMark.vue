<script setup lang="ts">
import { MARK_PATH } from './brand-paths.generated'

withDefaults(defineProps<{ size?: number }>(), { size: 32 })
</script>

<template>
  <svg :width="size" :height="size" viewBox="0 0 64 64" role="img" aria-label="InduLav">
    <path fill="currentColor" fill-rule="evenodd" :d="MARK_PATH" />
  </svg>
</template>
