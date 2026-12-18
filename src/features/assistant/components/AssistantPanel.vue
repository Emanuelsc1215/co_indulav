<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { computed, nextTick, onBeforeUnmount, reactive, ref, useTemplateRef, watch } from 'vue'
import { RouterLink } from 'vue-router'

import LogoMonogram from '@/components/brand/LogoMonogram.vue'
import StockBadge from '@/features/catalog/components/StockBadge.vue'
import { formatPrice } from '@/lib/format'
import { partImage } from '@/lib/part-image'
import { useAssistantStore, type DisplayMessage } from '@/stores/assistant.store'
import { useCatalogStore } from '@/stores/catalog.store'
import { useQuoteStore } from '@/stores/quote.store'

const assistant = useAssistantStore()
const catalog = useCatalogStore()
const quote = useQuoteStore()
const { open, messages, pending, error, contextSku } = storeToRefs(assistant)

const draft = ref('')
const list = useTemplateRef<HTMLElement>('list')
const input = useTemplateRef<HTMLInputElement>('input')

const generalSuggestions = [
  'Mi secadora a gas gira pero no calienta, ¿qué repuesto necesito?',
  '¿Tienen empaque de puerta para una lavadora de 18 kg?',
  '¿Qué referencias están agotadas?',
]
// Con una ficha abierta, las sugerencias hablan de esa pieza
const suggestions = computed(() => {
  const product = contextSku.value ? catalog.bySku.get(contextSku.value) : undefined
  return product
    ? [
        `¿${product.name} sirve para una lavadora de 24 kg?`,
        '¿Cada cuánto debo cambiarla y qué debo revisar antes?',
        '¿Qué otras piezas suelen cambiarse junto con esta?',
      ]
    : generalSuggestions
})

// Efecto de escritura: la respuesta aparece poco a poco (se omite con movimiento reducido)
const typed = reactive<Record<number, number>>({})
let timer: ReturnType<typeof setInterval> | undefined

function shown(message: DisplayMessage, index: number) {
  return message.animate ? message.content.slice(0, typed[index] ?? 0) : message.content
}

function startTyping(index: number) {
  const message = messages.value[index]
  if (!message?.animate) return
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
    message.animate = false
    return
  }
  clearInterval(timer)
  typed[index] = 0
  const total = message.content.length
  timer = setInterval(() => {
    typed[index] = Math.min(total, (typed[index] ?? 0) + 3)
    list.value?.scrollTo({ top: list.value.scrollHeight })
    if (typed[index] >= total) {
      clearInterval(timer)
      message.animate = false
      delete typed[index]
    }
  }, 16)
}

watch(
  () => messages.value.length,
  (length) => {
    if (length === 0) clearInterval(timer)
    const last = messages.value[length - 1]
    if (last?.role === 'assistant' && last.animate) {
      void catalog.loadAll().catch(() => undefined)
      startTyping(length - 1)
    }
  },
)
onBeforeUnmount(() => clearInterval(timer))

/** Piezas que el asistente mencionó, como tarjetas con acción directa. */
function cards(message: DisplayMessage) {
  if (message.role !== 'assistant' || message.animate) return []
  return (message.skus ?? [])
    .map((sku) => catalog.bySku.get(sku))
    .filter((p) => p !== undefined)
    .slice(0, 3)
}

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
              {{
                contextSku
                  ? `Estás viendo ${contextSku}. Pregúntame lo que necesites sobre esta pieza.`
                  : 'Pregunta por una falla, una referencia, el precio o si una pieza le sirve a tu equipo.'
              }}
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

          <template v-for="(message, index) in messages" :key="index">
            <p
              class="msg max-w-[88%] rounded-lg px-3.5 py-2.5 text-[0.92rem] leading-relaxed whitespace-pre-line"
              :class="
                message.role === 'user'
                  ? 'ml-auto rounded-br-sm bg-tinta text-acero-50'
                  : 'rounded-bl-sm border border-acero-200 bg-acero-50'
              "
            >
              <template v-for="(part, i) in segments(shown(message, index))" :key="i">
                <RouterLink
                  v-if="part.sku"
                  :to="{ name: 'product', params: { sku: part.text } }"
                  class="data rounded-sm bg-senal px-1.5 py-0.5 text-[0.8rem] font-semibold text-tinta no-underline transition-colors hover:bg-senal-600"
                  @click="open = false"
                  >{{ part.text }}</RouterLink
                >
                <template v-else>{{ part.text }}</template>
              </template>
              <span v-if="message.animate" class="caret" aria-hidden="true" />
            </p>

            <ul v-if="cards(message).length" class="msg max-w-[94%] space-y-2">
              <li
                v-for="p in cards(message)"
                :key="p.sku"
                class="flex items-center gap-3 rounded-md border border-acero-300 bg-acero-50 p-2 pr-3"
              >
                <RouterLink
                  :to="{ name: 'product', params: { sku: p.sku } }"
                  class="flex min-w-0 flex-1 items-center gap-3"
                  @click="open = false"
                >
                  <img
                    :src="partImage(p.sku)"
                    :alt="p.name"
                    width="112"
                    height="84"
                    class="h-[42px] w-14 shrink-0 rounded-sm border border-acero-200 bg-acero-100 object-cover"
                  />
                  <span class="min-w-0">
                    <span class="block truncate text-[0.82rem] font-semibold">{{ p.name }}</span>
                    <span class="mt-0.5 flex items-center gap-2">
                      <span class="data text-xs">{{ formatPrice(p.price) }}</span>
                      <StockBadge :status="p.stockStatus" :stock="p.stock" />
                    </span>
                  </span>
                </RouterLink>
                <button
                  type="button"
                  class="grid size-8 shrink-0 cursor-pointer place-items-center rounded-sm bg-senal text-tinta transition-[background-color,transform] duration-150 hover:bg-senal-600 active:scale-90 disabled:cursor-not-allowed disabled:opacity-40"
                  :disabled="p.stockStatus === 'agotado' || quote.qtyOf(p.sku) >= p.stock"
                  :aria-label="`Agregar ${p.name} a la cotización`"
                  @click="quote.add(p)"
                >
                  <svg
                    viewBox="0 0 24 24"
                    class="size-4"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2.4"
                    stroke-linecap="round"
                    aria-hidden="true"
                  >
                    <path v-if="quote.qtyOf(p.sku)" d="m5 12 5 5 9-10" stroke-linejoin="round" />
                    <path v-else d="M12 5v14M5 12h14" />
                  </svg>
                </button>
              </li>
            </ul>
          </template>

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
.caret {
  display: inline-block;
  width: 2px;
  height: 1em;
  margin-left: 2px;
  vertical-align: -0.15em;
  background: currentColor;
  animation: blink 0.8s steps(2, jump-none) infinite;
}
</style>
