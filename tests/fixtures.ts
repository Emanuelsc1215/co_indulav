import { getStockStatus, type Product } from '../shared/domain.js'

export function makeProduct(overrides: Partial<Product> = {}): Product {
  const stock = overrides.stock ?? 10
  const minStock = overrides.minStock ?? 5
  return {
    id: '00000000-0000-4000-8000-000000000001',
    sku: 'IL-PTA-001',
    name: 'Empaque de puerta (fuelle) EPDM',
    description: 'Resistente a químicos de lavado',
    brand: 'InduLav Select',
    category: { slug: 'puerta-sellos', name: 'Puerta y sellos' },
    price: 420000,
    compatibility: ['Lavadoras frontales 18–24 kg'],
    updatedAt: '2026-12-17T00:00:00.000Z',
    ...overrides,
    stock,
    minStock,
    stockStatus: getStockStatus(stock, minStock),
  }
}
