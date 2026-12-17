/**
 * Limpia un término de búsqueda antes de usarlo en un filtro de PostgREST.
 * Los caracteres `,()` alteran la sintaxis de `.or()` y `%_\` son comodines
 * de ILIKE: se eliminan para que la búsqueda sea siempre literal y segura.
 */
export function sanitizeSearchTerm(raw: string): string {
  return raw
    .normalize('NFC')
    .replace(/[,()%_\\*:"']/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 80)
}

/** Máximo de palabras que se combinan con AND en una búsqueda. */
const MAX_TOKENS = 6

/**
 * Convierte la búsqueda del usuario en palabras comparables con
 * `products.search_text` (minúsculas y sin tildes): "Válvula  DESAGÜE" →
 * ["valvula", "desague"]. Cada palabra debe aparecer en el producto, en
 * cualquier orden, así "empaque puerta" encuentra "Empaque de puerta (fuelle)".
 */
export function toSearchTokens(raw: string): string[] {
  return sanitizeSearchTerm(raw)
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .split(' ')
    .filter(Boolean)
    .slice(0, MAX_TOKENS)
}
