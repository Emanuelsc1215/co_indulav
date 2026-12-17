import { z } from 'zod'

import type { ApiErrorBody } from '../../shared/domain.js'
import { AppError, PayloadTooLargeError, RateLimitError, ValidationError } from './errors.js'

type Handler = (request: Request) => Promise<Response>

/** Respuesta JSON con cabeceras comunes. */
export function json<T>(data: T, init: ResponseInit = {}): Response {
  const headers = new Headers(init.headers)
  headers.set('Cache-Control', headers.get('Cache-Control') ?? 'no-store')
  return Response.json(data, { ...init, headers })
}

/**
 * Envuelve un handler: cualquier error se convierte en una respuesta con el
 * formato estándar `{ error: { code, message, details? } }`. Los errores
 * inesperados se registran en el servidor pero nunca se filtran al cliente.
 */
export function withErrorHandling(handler: Handler): Handler {
  return async (request) => {
    try {
      return await handler(request)
    } catch (error) {
      return errorResponse(error)
    }
  }
}

export function errorResponse(error: unknown): Response {
  if (error instanceof AppError) {
    const body: ApiErrorBody = {
      error: { code: error.code, message: error.message, details: error.details },
    }
    if (error.status >= 500) console.error(`[api] ${error.name}:`, error.message, error.cause ?? '')
    const headers: Record<string, string> = {}
    if (error instanceof RateLimitError) headers['Retry-After'] = String(error.retryAfterSeconds)
    return json(body, { status: error.status, headers })
  }

  console.error('[api] Error no controlado:', error)
  const body: ApiErrorBody = {
    error: { code: 'INTERNAL_ERROR', message: 'Ha ocurrido un error inesperado' },
  }
  return json(body, { status: 500 })
}

/** Valida datos con un esquema Zod y lanza ValidationError con detalle por campo. */
export function parseWith<S extends z.ZodType>(schema: S, data: unknown): z.output<S> {
  const result = schema.safeParse(data)
  if (result.success) return result.data

  const { fieldErrors, formErrors } = z.flattenError(result.error)
  const details: Record<string, string[]> = {}
  for (const [field, messages] of Object.entries(fieldErrors)) {
    if (Array.isArray(messages) && messages.length > 0) details[field] = messages as string[]
  }
  if (formErrors.length > 0) details._ = formErrors

  const first = result.error.issues[0]?.message ?? 'Datos inválidos'
  throw new ValidationError(first, details)
}

/** Tamaño máximo del cuerpo JSON. Ningún endpoint necesita más (el chat admite ~20 KB). */
export const MAX_BODY_BYTES = 32 * 1024

/** Lee el cuerpo JSON de la petición (con tope de tamaño) y lo valida. */
export async function readJsonBody<S extends z.ZodType>(
  request: Request,
  schema: S,
): Promise<z.output<S>> {
  const declared = Number(request.headers.get('content-length') ?? 0)
  if (declared > MAX_BODY_BYTES) throw new PayloadTooLargeError(MAX_BODY_BYTES)

  // Content-Length puede faltar o mentir: se comprueba también el texto real
  const text = await request.text()
  if (new TextEncoder().encode(text).length > MAX_BODY_BYTES) {
    throw new PayloadTooLargeError(MAX_BODY_BYTES)
  }

  let body: unknown
  try {
    body = JSON.parse(text)
  } catch {
    throw new ValidationError('El cuerpo de la petición debe ser JSON válido')
  }
  return parseWith(schema, body)
}

/** Convierte los parámetros de la URL en un objeto plano para validarlo. */
export function readQuery(request: Request): Record<string, string> {
  return Object.fromEntries(new URL(request.url).searchParams)
}
