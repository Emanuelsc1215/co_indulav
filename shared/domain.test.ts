import { describe, expect, it } from 'vitest'

import {
  adjustStockSchema,
  chatRequestSchema,
  getStockStatus,
  productFiltersSchema,
} from './domain.js'

const PRODUCT_ID = '00000000-0000-4000-8000-000000000001'

describe('getStockStatus', () => {
  it.each([
    [0, 5, 'agotado'],
    [3, 5, 'bajo'],
    [5, 5, 'bajo'],
    [6, 5, 'disponible'],
  ] as const)('stock %i con mínimo %i → %s', (stock, min, expected) => {
    expect(getStockStatus(stock, min)).toBe(expected)
  })
})

describe('adjustStockSchema', () => {
  const valid = { productId: PRODUCT_ID, type: 'salida', quantity: 2, reason: 'Venta mostrador' }

  it('acepta un movimiento válido y recorta el motivo', () => {
    expect(adjustStockSchema.parse({ ...valid, reason: '  Venta  ' }).reason).toBe('Venta')
  })

  it('rechaza cantidad 0 en entradas y salidas', () => {
    expect(adjustStockSchema.safeParse({ ...valid, quantity: 0 }).success).toBe(false)
  })

  it('permite fijar el stock en 0 con un ajuste (conteo físico)', () => {
    expect(adjustStockSchema.safeParse({ ...valid, type: 'ajuste', quantity: 0 }).success).toBe(
      true,
    )
  })

  it('rechaza cantidades decimales o negativas', () => {
    expect(adjustStockSchema.safeParse({ ...valid, quantity: 1.5 }).success).toBe(false)
    expect(adjustStockSchema.safeParse({ ...valid, quantity: -1 }).success).toBe(false)
  })

  it('exige un motivo', () => {
    expect(adjustStockSchema.safeParse({ ...valid, reason: ' ' }).success).toBe(false)
  })
})

describe('productFiltersSchema', () => {
  it('convierte cadenas vacías en undefined', () => {
    expect(productFiltersSchema.parse({ q: '  ', category: '' })).toEqual({
      q: undefined,
      category: undefined,
    })
  })

  it('rechaza categorías con caracteres no permitidos', () => {
    expect(productFiltersSchema.safeParse({ category: 'secado;drop' }).success).toBe(false)
  })
})

describe('chatRequestSchema', () => {
  it('exige que el último mensaje sea del usuario', () => {
    const result = chatRequestSchema.safeParse({
      messages: [{ role: 'assistant', content: 'Hola' }],
    })
    expect(result.success).toBe(false)
  })
})
