import { describe, expect, it } from 'vitest'

import { sanitizeSearchTerm, toSearchTokens } from './search.js'

describe('sanitizeSearchTerm', () => {
  it('mantiene términos normales', () => {
    expect(sanitizeSearchTerm('Empaque Honeywell')).toBe('Empaque Honeywell')
    expect(sanitizeSearchTerm('IL-PTA-001')).toBe('IL-PTA-001')
  })

  it('elimina caracteres que alteran el filtro de PostgREST', () => {
    expect(sanitizeSearchTerm('freno),sku.eq.(x')).toBe('freno sku.eq. x')
  })

  it('elimina comodines de ILIKE', () => {
    expect(sanitizeSearchTerm('100%_off')).toBe('100 off')
  })

  it('limita la longitud', () => {
    expect(sanitizeSearchTerm('a'.repeat(200))).toHaveLength(80)
  })
})

describe('toSearchTokens', () => {
  it('quita tildes, pasa a minúsculas y separa palabras', () => {
    expect(toSearchTokens('Válvula  DESAGÜE')).toEqual(['valvula', 'desague'])
  })

  it('conserva las referencias', () => {
    expect(toSearchTokens('IL-PTA-001')).toEqual(['il-pta-001'])
  })

  it('devuelve vacío si solo hay símbolos', () => {
    expect(toSearchTokens(' ,() % ')).toEqual([])
  })

  it('limita el número de palabras', () => {
    expect(toSearchTokens('a b c d e f g h')).toHaveLength(6)
  })

  it('no deja pasar sintaxis de PostgREST', () => {
    expect(toSearchTokens('x),sku.eq.(y')).toEqual(['x', 'sku.eq.', 'y'])
  })
})
