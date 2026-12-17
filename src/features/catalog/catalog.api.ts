import type { Category, Product, ProductFilters } from '@shared/domain'

import { api } from '@/lib/api-client'

export const catalogApi = {
  listProducts: (filters: Partial<ProductFilters>, signal?: AbortSignal) =>
    api.get<Product[]>('/products', { query: { ...filters }, signal }),
  getProduct: (sku: string, signal?: AbortSignal) =>
    api.get<Product>('/product', { query: { sku }, signal }),
  listCategories: () => api.get<Category[]>('/categories'),
}
