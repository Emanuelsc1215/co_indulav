import type { ChatMessage } from '@shared/domain'
import { defineStore } from 'pinia'
import { ref } from 'vue'

import { assistantApi } from '@/features/assistant/assistant.api'
import { ApiError } from '@/lib/api-client'

/** Mensajes que se envían como contexto (el backend admite como máximo 20). */
const HISTORY_LIMIT = 12

export interface DisplayMessage extends ChatMessage {
  /** Referencias que el asistente consultó, para enlazarlas en la interfaz. */
  skus?: string[]
  /** Respuesta recién llegada: la interfaz la escribe poco a poco. */
  animate?: boolean
}

/**
 * Estado del asistente compartido por toda la app: se puede abrir desde la
 * portada, desde la ficha de un producto o desde el botón flotante.
 */
export const useAssistantStore = defineStore('assistant', () => {
  const open = ref(false)
  const messages = ref<DisplayMessage[]>([])
  const pending = ref(false)
  const error = ref<string | null>(null)
  /** Referencia de la ficha abierta (la fija ProductView). */
  const contextSku = ref<string | null>(null)

  async function send(text: string) {
    const content = text.trim()
    if (!content || pending.value) return

    messages.value.push({ role: 'user', content })
    pending.value = true
    error.value = null

    try {
      const history = messages.value
        .slice(-HISTORY_LIMIT)
        .map(({ role, content }) => ({ role, content }))
      const { reply, referencedSkus } = await assistantApi.chat(
        history,
        contextSku.value ?? undefined,
      )
      messages.value.push({
        role: 'assistant',
        content: reply,
        skus: referencedSkus,
        animate: true,
      })
    } catch (e) {
      error.value = e instanceof ApiError ? e.message : 'No se pudo contactar al asistente'
      // Quitamos la pregunta fallida para que el usuario pueda reintentarla
      messages.value.pop()
      throw e
    } finally {
      pending.value = false
    }
  }

  /** Abre el panel y, si se da una pregunta, la envía de inmediato. */
  async function openWith(question?: string) {
    open.value = true
    if (question) await send(question).catch(() => undefined)
  }

  function toggle() {
    open.value = !open.value
  }

  function clear() {
    messages.value = []
    error.value = null
  }

  return { open, messages, pending, error, contextSku, send, openWith, toggle, clear }
})
