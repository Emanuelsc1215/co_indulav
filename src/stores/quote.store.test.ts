import { createPinia, setActivePinia } from 'pinia'
import { beforeEach, describe, expect, it } from 'vitest'

import { makeProduct } from '../../tests/fixtures'
import { useCatalogStore } from './catalog.store'
import { IVA_RATE, useQuoteStore } from './quote.store'

function setup() {
  setActivePinia(createPinia())
  const catalog = useCatalogStore()
  const correa = makeProduct({ sku: 'IL-MOT-001', price: 100_000, stock: 5, minStock: 2 })
  const sensor = makeProduct({ sku: 'IL-CTL-002', price: 50_000, stock: 1, minStock: 1 })
  const agotada = makeProduct({ sku: 'IL-PTA-003', price: 10_000, stock: 0, minStock: 2 })
  catalog.all = [correa, sensor, agotada]
  return { quote: useQuoteStore(), correa, sensor, agotada }
}

describe('cotización', () => {
  beforeEach(() => setActivePinia(createPinia()))

  it('suma subtotal, IVA y total a partir del precio del catálogo', () => {
    const { quote, correa, sensor } = setup()
    quote.add(correa, 2)
    quote.add(sensor)

    expect(quote.count).toBe(3)
    expect(quote.subtotal).toBe(250_000)
    expect(quote.iva).toBe(Math.round(250_000 * IVA_RATE))
    expect(quote.total).toBe(250_000 + quote.iva)
  })

  it('nunca supera el stock disponible', () => {
    const { quote, correa } = setup()
    quote.add(correa, 3)
    quote.add(correa, 10)
    expect(quote.qtyOf('IL-MOT-001')).toBe(5)

    quote.setQty('IL-MOT-001', 99)
    expect(quote.qtyOf('IL-MOT-001')).toBe(5)
  })

  it('no admite piezas agotadas', () => {
    const { quote, agotada } = setup()
    quote.add(agotada)
    expect(quote.lines).toHaveLength(0)
  })

  it('quitar o poner la cantidad en cero elimina la línea', () => {
    const { quote, correa, sensor } = setup()
    quote.add(correa)
    quote.add(sensor)
    quote.setQty('IL-MOT-001', 0)
    quote.remove('IL-CTL-002')
    expect(quote.lines).toHaveLength(0)
  })

  it('si el stock baja desde el panel, la cantidad se ajusta sola', () => {
    const { quote, correa } = setup()
    quote.add(correa, 5)
    correa.stock = 2
    expect(quote.lines[0]?.qty).toBe(2)
  })

  it('genera un texto plano para compartir', () => {
    const { quote, correa } = setup()
    quote.add(correa, 2)
    const text = quote.asText((n) => `$${n}`)
    expect(text).toContain('2 × ')
    expect(text).toContain('IL-MOT-001')
    expect(text).toContain('Total: $238000')
  })
})
