import { describe, expect, it } from 'vitest'

import { formatPrice } from './format'

describe('formatPrice', () => {
  it('formatea pesos colombianos sin decimales', () => {
    expect(formatPrice(185000).replace(/\s/g, ' ')).toBe('$ 185.000')
  })
})
