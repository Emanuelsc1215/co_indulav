import { describe, expect, it, vi } from 'vitest'

import { makeProduct } from '../../tests/fixtures.js'
import { createCatalogService } from './catalog.service.js'

function setup() {
  const products = { list: vi.fn(), findBySku: vi.fn() }
  const categories = { list: vi.fn() }
  return { products, service: createCatalogService({ products, categories }) }
}

describe('CatalogService', () => {
  it('delega los filtros al repositorio', async () => {
    const { products, service } = setup()
    products.list.mockResolvedValue([makeProduct()])

    await service.listProducts({ q: 'empaque', category: 'puerta-sellos' })

    expect(products.list).toHaveBeenCalledWith({ q: 'empaque', category: 'puerta-sellos' })
  })

  it('lanza NotFoundError si la referencia no existe', async () => {
    const { products, service } = setup()
    products.findBySku.mockResolvedValue(null)

    await expect(service.getProductBySku('IL-XXX-999')).rejects.toMatchObject({
      code: 'NOT_FOUND',
      status: 404,
    })
  })
})
