<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { nextTick, ref, useTemplateRef, watch } from 'vue'
import { RouterLink } from 'vue-router'

import LogoMonogram from '@/components/brand/LogoMonogram.vue'
import { useAssistantStore } from '@/stores/assistant.store'

const assistant = useAssistantStore()
const { open, messages, pending, error } = storeToRefs(assistant)

const draft = ref('')
const list = useTemplateRef<HTMLElement>('list')
const input = useTemplateRef<HTMLInputElement>('input')

const suggestions = [
  'Mi secadora a gas gira pero no calienta, ¿qué repuesto necesito?',
  '¿Tienen empaque de puerta para una lavadora de 18 kg?',
  '¿Qué referencias están agotadas?',
]

const SKU = /(IL-[A-Z]{3}-\d{3})/g

/** Convierte las referencias del texto (IL-XXX-000) en enlaces a su ficha. */
function segments(text: string) {
  return text
    .split(SKU)
    .map((part, i) => ({ text: part, sku: i % 2 === 1 }))
    .filter((s) => s.text)
}

async function scrollToEnd() {
  await nextTick()
  list.value?.scrollTo({ top: list.value.scrollHeight, behavior: 'smooth' })
}

async function submit(text = draft.value) {
  const question = text
  draft.value = ''
  try {
    const sending = assistant.send(question)
    void scrollToEnd()
    await sending
  } catch {
    draft.value = question
  }
  void scrollToEnd()
}

// Al abrir con el teclado o con un botón, el foco va al campo de texto
watch(open, async (isOpen) => {
  if (!isOpen) return
  await nextTick()
  input.value?.focus({ preventScroll: true })
  void scrollToEnd()
})

function onKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape') open.value = false
}
</script>

<template>
  <div class="fixed right-4 bottom-4 z-40 flex flex-col items-end gap-3 sm:right-6 sm:bottom-6">
    <Transition name="panel">
      <section
        v-if="open"
        id="assistant-panel"
        aria-label="Asistente InduLav"
        class="panel flex h-[min(620px,calc(100dvh-7rem))] w-[min(400px,calc(100vw-2rem))] flex-col overflow-hidden rounded-lg bg-acero-50 shadow-pop ring-1 ring-tinta/15"
        @keydown="onKeydown"
      >
        <header class="on-plano flex items-center gap-3 bg-plano px-4 py-3.5 text-acero-50">
          <span class="grid size-9 place-items-center rounded-md bg-senal text-tinta">
            <LogoMonogram :size="24" />
          </span>
          <div class="flex-1">
            <h2 class="display-sm text-[0.95rem]">Asistente InduLav</h2>
            <p class="text-xs text-plano-100/80">Consulta el catálogo en vivo</p>
          </div>
          <button
            v-if="messages.length"
            type="button"
            class="rounded-sm px-2 py-1 text-xs text-plano-100 transition-colors hover:text-senal"
            @click="assistant.clear()"
          >
            Nueva consulta
          </button>
          <button
            type="button"
            class="grid size-8 place-items-center rounded-sm text-plano-100 transition-[color,transform] duration-150 hover:text-senal active:scale-90"
            aria-label="Cerrar el asistente"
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

        <div
          ref="list"
          class="flex-1 space-y-3 overflow-y-auto bg-acero-100 p-4"
          aria-live="polite"
        >
          <div v-if="messages.length === 0" class="space-y-2.5">
            <p class="pb-1 text-sm text-tinta-suave">
              Pregunta por una falla, una referencia, el precio o si una pieza le sirve a tu equipo.
            </p>
            <button
              v-for="suggestion in suggestions"
              :key="suggestion"
              type="button"
              class="block w-full cursor-pointer rounded-md border border-acero-300 bg-acero-50 px-3.5 py-2.5 text-left text-sm transition-[transform,border-color] duration-150 ease-(--ease-out) hover:border-tinta active:scale-[0.98]"
              @click="submit(suggestion)"
            >
              {{ suggestion }}
            </button>
          </div>

          <p
            v-for="(message, index) in messages"
            :key="index"
            class="msg max-w-[88%] rounded-lg px-3.5 py-2.5 text-[0.92rem] leading-relaxed whitespace-pre-line"
            :class="
              message.role === 'user'
                ? 'ml-auto rounded-br-sm bg-tinta text-acero-50'
                : 'rounded-bl-sm border border-acero-200 bg-acero-50'
            "
          >
            <template v-for="(part, i) in segments(message.content)" :key="i">
              <RouterLink
                v-if="part.sku"
                :to="{ name: 'product', params: { sku: part.text } }"
                class="data rounded-sm bg-senal px-1.5 py-0.5 text-[0.8rem] font-semibold text-tinta no-underline transition-colors hover:bg-senal-600"
                @click="open = false"
                >{{ part.text }}</RouterLink
              >
              <template v-else>{{ part.text }}</template>
            </template>
          </p>

          <p
            v-if="pending"
            class="flex items-center gap-1.5 text-sm text-tinta-suave"
            role="status"
          >
            <span class="sr-only">Consultando el catálogo</span>
            <span
              v-for="n in 3"
              :key="n"
              class="dotload size-1.5 rounded-full bg-tinta-suave"
              :style="{ animationDelay: `${n * 140}ms` }"
              aria-hidden="true"
            />
          </p>
          <p
            v-if="error"
            role="alert"
            class="rounded-md bg-peligro-100 px-3.5 py-2.5 text-sm text-peligro"
          >
            {{ error }}
          </p>
        </div>

        <form
          class="flex gap-2 border-t border-acero-200 bg-acero-50 p-3"
          @submit.prevent="submit()"
        >
          <label class="sr-only" for="assistant-input">Escribe tu pregunta</label>
          <input
            id="assistant-input"
            ref="input"
            v-model="draft"
            maxlength="1000"
            autocomplete="off"
            placeholder="Escribe tu pregunta"
            class="h-11 flex-1 rounded-md border border-acero-300 bg-acero-50 px-3.5 text-sm transition-colors hover:border-acero-500 focus:border-tinta focus:outline-none"
          />
          <button
            type="submit"
            :disabled="pending || !draft.trim()"
            class="btn btn-primary h-11 px-4 text-sm"
          >
            Enviar
          </button>
        </form>
      </section>
    </Transition>

    <button
      type="button"
      :aria-expanded="open"
      aria-controls="assistant-panel"
      class="btn flex h-12 items-center gap-2.5 rounded-full bg-senal pr-5 pl-2 text-sm text-tinta shadow-pop hover:bg-senal-600"
      @click="assistant.toggle()"
    >
      <span class="grid size-8 place-items-center rounded-full bg-plano text-senal">
        <LogoMonogram :size="22" />
      </span>
      {{ open ? 'Cerrar' : 'Preguntar al asistente' }}
    </button>
  </div>
</template>

<style scoped>
/* Se despliega desde la esquina del botón que lo abre (origin-aware) */
.panel {
  transform-origin: bottom right;
}
.panel-enter-active {
  transition:
    opacity 200ms var(--ease-out),
    transform 200ms var(--ease-out);
}
.panel-leave-active {
  transition:
    opacity 120ms var(--ease-out),
    transform 120ms var(--ease-out);
}
.panel-enter-from,
.panel-leave-to {
  opacity: 0;
  transform: scale(0.96) translateY(8px);
}
.msg {
  animation: rise 260ms var(--ease-out) backwards;
}
.dotload {
  animation: blink 1s ease-in-out infinite;
}
</style>
