import { RateLimitError } from './errors.js'

/**
 * Limitador de ventana deslizante en memoria.
 *
 * Es de "mejor esfuerzo": en Vercel cada instancia serverless tiene su propia
 * memoria, así que el límite efectivo es por instancia. Basta para frenar un
 * script que martillea el asistente (y agota la cuota gratuita de Gemini) o
 * el ajuste de stock; para un límite global exacto haría falta un almacén
 * compartido (p. ej. Redis/Upstash), que queda fuera del alcance de la prueba.
 */
export interface RateLimiter {
  /** Registra un intento. Devuelve 0 si está permitido o los segundos hasta poder reintentar. */
  hit(key: string): number
}

export function createRateLimiter(options: {
  limit: number
  windowMs: number
  now?: () => number
  /** Tope de claves en memoria, para que un atacante no pueda inflarla. */
  maxKeys?: number
}): RateLimiter {
  const now = options.now ?? (() => Date.now())
  const maxKeys = options.maxKeys ?? 5_000
  const hits = new Map<string, number[]>()

  return {
    hit(key) {
      const t = now()
      const recent = (hits.get(key) ?? []).filter((time) => t - time < options.windowMs)

      if (recent.length >= options.limit) {
        hits.set(key, recent)
        return Math.max(1, Math.ceil((recent[0]! + options.windowMs - t) / 1000))
      }

      recent.push(t)
      // Reinserta para mantener el orden de uso y poder expulsar la clave más antigua
      hits.delete(key)
      hits.set(key, recent)
      if (hits.size > maxKeys) hits.delete(hits.keys().next().value as string)
      return 0
    },
  }
}

/** IP del cliente según los encabezados que añade la plataforma (Vercel). */
export function clientKey(request: Request): string {
  const forwarded = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim()
  return forwarded || request.headers.get('x-real-ip') || 'local'
}

/** Lanza RateLimitError (429) si el cliente superó el límite. */
export function enforceRateLimit(request: Request, ...limiters: RateLimiter[]): void {
  const key = clientKey(request)
  for (const limiter of limiters) {
    const retryAfter = limiter.hit(key)
    if (retryAfter > 0) throw new RateLimitError(retryAfter)
  }
}

// Límites por endpoint (por IP), definidos junto al mecanismo para verlos de un vistazo
export const chatLimiter = createRateLimiter({ limit: 8, windowMs: 60_000 })
/** Tope global del asistente: protege la cuota de Gemini aunque el tráfico llegue de muchas IPs. */
export const chatGlobalLimiter = createRateLimiter({ limit: 60, windowMs: 60_000, maxKeys: 1 })
export const adjustLimiter = createRateLimiter({ limit: 30, windowMs: 60_000 })
