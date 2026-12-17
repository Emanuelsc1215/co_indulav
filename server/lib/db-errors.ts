import { ConflictError, NotFoundError, UpstreamError, ValidationError } from './errors.js'

interface PostgrestLikeError {
  code?: string
  message: string
}

/**
 * Traduce los SQLSTATE que lanza la base de datos (ver migraciones)
 * a errores de aplicación con su significado de negocio.
 */
export function mapDbError(error: PostgrestLikeError, context: string): Error {
  switch (error.code) {
    case 'P0002':
      return new NotFoundError(error.message)
    case 'P0001':
      return new ConflictError(error.message)
    case '22023':
    case '23514': // check_violation
      return new ValidationError(error.message)
    default:
      return new UpstreamError(`Error de base de datos al ${context}`, { cause: error })
  }
}
