import type { Json } from '../db/database.types.js'
import type { Db } from '../lib/supabase.js'

export interface AssistantLogEntry {
  question: string
  answer: string
  toolCalls: { name: string; args: Record<string, unknown> }[]
  model: string
  latencyMs: number
}

export interface AssistantLogRepository {
  save(entry: AssistantLogEntry): Promise<void>
}

export function createSupabaseAssistantLogRepository(db: Db): AssistantLogRepository {
  return {
    async save(entry) {
      const { error } = await db.from('assistant_logs').insert({
        question: entry.question,
        answer: entry.answer,
        tool_calls: entry.toolCalls as Json,
        model: entry.model,
        latency_ms: entry.latencyMs,
      })
      // Registrar es secundario: si falla, no debe romper la respuesta al usuario
      if (error) console.error('[assistant-log] No se pudo guardar el registro:', error.message)
    },
  }
}
