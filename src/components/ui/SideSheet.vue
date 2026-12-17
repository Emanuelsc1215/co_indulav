<script setup lang="ts">
import { useTemplateRef, watch } from 'vue'

/**
 * Panel lateral sobre <dialog> nativo: foco atrapado, Escape y fondo modal
 * los resuelve el navegador. Entra desde la derecha con una curva ease-out.
 */
const open = defineModel<boolean>({ required: true })
defineProps<{ title: string; subtitle?: string }>()

const dialog = useTemplateRef<HTMLDialogElement>('dialog')

watch(open, (isOpen) => {
  const el = dialog.value
  if (!el) return
  if (isOpen && !el.open) el.showModal()
  if (!isOpen && el.open) el.close()
})

function onClick(event: MouseEvent) {
  // Un clic sobre el fondo (el propio <dialog>) lo cierra
  if (event.target === dialog.value) open.value = false
}
</script>

<template>
  <dialog
    ref="dialog"
    class="sheet"
    aria-labelledby="sheet-title"
    @close="open = false"
    @click="onClick"
  >
    <div class="flex h-full flex-col">
      <header class="flex items-start justify-between gap-4 border-b border-acero-200 px-6 py-5">
        <div>
          <p v-if="subtitle" class="data text-xs text-tinta-suave">{{ subtitle }}</p>
          <h2 id="sheet-title" class="display-sm mt-1 text-xl">{{ title }}</h2>
        </div>
        <button
          type="button"
          class="grid size-9 shrink-0 cursor-pointer place-items-center rounded-sm transition-[background-color,transform] duration-150 hover:bg-acero-100 active:scale-90"
          aria-label="Cerrar"
          @click="open = false"
        >
          <svg
            viewBox="0 0 24 24"
            class="size-5"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            aria-hidden="true"
          >
            <path d="M6 6l12 12M18 6 6 18" />
          </svg>
        </button>
      </header>
      <div class="flex-1 overflow-y-auto px-6 py-6">
        <slot />
      </div>
    </div>
  </dialog>
</template>

<style scoped>
.sheet {
  margin: 0 0 0 auto;
  height: 100dvh;
  max-height: none;
  width: min(440px, 100vw);
  border: 0;
  padding: 0;
  background: var(--color-acero-50);
  color: var(--color-tinta);
  box-shadow: var(--shadow-pop);
  transform: translateX(100%);
  opacity: 0;
  transition:
    transform 280ms var(--ease-drawer),
    opacity 200ms var(--ease-out),
    overlay 280ms allow-discrete,
    display 280ms allow-discrete;
}
.sheet[open] {
  transform: none;
  opacity: 1;
}
@starting-style {
  .sheet[open] {
    transform: translateX(100%);
    opacity: 0;
  }
}
.sheet::backdrop {
  background: rgb(12 23 24 / 0);
  transition:
    background-color 280ms var(--ease-out),
    overlay 280ms allow-discrete,
    display 280ms allow-discrete;
}
.sheet[open]::backdrop {
  background: rgb(12 23 24 / 0.45);
}
@starting-style {
  .sheet[open]::backdrop {
    background: rgb(12 23 24 / 0);
  }
}
@media (prefers-reduced-motion: reduce) {
  .sheet {
    transform: none;
  }
}
</style>
