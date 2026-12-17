import type { Category, Product, ProductFilters } from '../../shared/domain.js'
import { NotFoundError } from '../lib/errors.js'
import type { CategoryRepository } from '../repositories/category.repository.js'
import type { ProductRepository } from '../repositories/product.repository.js'

export interface CatalogService {
  listProducts(filters: ProductFilters): Promise<Product[]>
  getProductBySku(sku: string): Promise<Product>
  listCategories(): Promise<Category[]>
}

export function createCatalogService(deps: {
  products: ProductRepository
  categories: CategoryRepository
}): CatalogService {
  return {
    listProducts: (filters) => deps.products.list(filters),

    async getProductBySku(sku) {
      const product = await deps.products.findBySku(sku.trim())
      if (!product) throw new NotFoundError(`No existe un producto con la referencia ${sku}`)
      return product
    },

    listCategories: () => deps.categories.list(),
  }
}
