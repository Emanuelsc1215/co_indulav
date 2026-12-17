import { ApiError, GoogleGenAI, type Content, type FunctionDeclaration } from '@google/genai'

import { getServerEnv } from '../config/env.js'
import { UpstreamError } from './errors.js'

export type { Content, FunctionDeclaration }

export interface ToolCall {
  id?: string
  name: string
  args: Record<string, unknown>
}

export interface GenerateResult {
  text: string
  toolCalls: ToolCall[]
  /** Turno del modelo tal cual: se reenvía en la siguiente vuelta (incluye firmas de razonamiento). */
  modelTurn: Content | undefined
}

/**
 * Puerto hacia el modelo de lenguaje. El servicio del asistente depende de esta
 * interfaz, no del SDK: en los tests se sustituye por un modelo falso.
 */
export interface LanguageModel {
  readonly name: string
  generate(input: {
    systemInstruction: string
    contents: Content[]
    tools: FunctionDeclaration[]
  }): Promise<GenerateResult>
}

export function createGeminiModel(): LanguageModel {
  const env = getServerEnv()
  const ai = new GoogleGenAI({
    apiKey: env.GEMINI_API_KEY,
    httpOptions: {
      // Por defecto el SDK reintenta 5 veces con esperas de hasta 60 s: ante un
      // 503 el usuario esperaría minutos. Preferimos fallar rápido y avisar.
      timeout: 20_000,
      retryOptions: { attempts: 2, initialDelay: 1, maxDelay: 2 },
    },
  })

  return {
    name: env.GEMINI_MODEL,
    async generate({ systemInstruction, contents, tools }) {
      try {
        const response = await ai.models.generateContent({
          model: env.GEMINI_MODEL,
          contents,
          config: {
            systemInstruction,
            tools: tools.length > 0 ? [{ functionDeclarations: tools }] : undefined,
            temperature: 0.2,
            maxOutputTokens: 1024,
          },
        })

        const parts = response.candidates?.[0]?.content?.parts ?? []
        return {
          // Leemos las partes de texto directamente: `response.text` avisa en
          // consola cada vez que la respuesta trae llamadas a herramientas
          text: parts
            .filter((part) => typeof part.text === 'string' && !part.thought)
            .map((part) => part.text)
            .join('')
            .trim(),
          toolCalls: (response.functionCalls ?? []).map((call) => ({
            id: call.id,
            name: call.name ?? '',
            args: call.args ?? {},
          })),
          modelTurn: response.candidates?.[0]?.content,
        }
      } catch (error) {
        if (error instanceof ApiError && error.status === 429) {
          throw new UpstreamError(
            'El asistente alcanzó el límite de uso gratuito. Intenta de nuevo en un minuto.',
            { cause: error },
          )
        }
        if (error instanceof ApiError && error.status === 503) {
          throw new UpstreamError(
            'El asistente tiene mucha demanda en este momento. Intenta de nuevo en unos segundos.',
            { cause: error },
          )
        }
        throw new UpstreamError('El asistente no está disponible en este momento', {
          cause: error,
        })
      }
    },
  }
}
