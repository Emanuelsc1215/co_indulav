import type { ApiErrorCode } from '../../shared/domain.js'

/**
 * Error de aplicación con significado de negocio. Los servicios lanzan estos
 * errores sin saber nada de HTTP; la capa http los traduce a una respuesta.
 */
export class AppError extends Error {
  constructor(
    readonly code: ApiErrorCode,
    message: string,
    readonly status: number,
    readonly details?: Record<string, string[]>,
  ) {
    super(message)
    this.name = new.target.name
  }
}

export class ValidationError extends AppError {
  constructor(message: string, details?: Record<string, string[]>) {
    super('VALIDATION_ERROR', message, 400, details)
  }
}

export class NotFoundError extends AppError {
  constructor(message: string) {
    super('NOT_FOUND', message, 404)
  }
}

export class ConflictError extends AppError {
  constructor(message: string) {
    super('CONFLICT', message, 409)
  }
}

export class UpstreamError extends AppError {
  constructor(message: string, options?: { cause?: unknown }) {
    super('UPSTREAM_ERROR', message, 502)
    if (options?.cause) this.cause = options.cause
  }
}

export class PayloadTooLargeError extends AppError {
  constructor(maxBytes: number) {
    super(
      'PAYLOAD_TOO_LARGE',
      `La petición supera el máximo de ${Math.round(maxBytes / 1024)} KB`,
      413,
    )
  }
}

export class RateLimitError extends AppError {
  constructor(readonly retryAfterSeconds: number) {
    super('RATE_LIMITED', 'Demasiadas solicitudes. Espera un momento e inténtalo de nuevo.', 429)
  }
}
