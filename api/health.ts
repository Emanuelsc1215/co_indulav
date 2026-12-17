import { json } from '../server/lib/http.js'

/** GET /api/health: comprobación rápida de que las funciones están desplegadas */
export function GET(): Response {
  return json({ status: 'ok' })
}
