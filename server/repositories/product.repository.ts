import { getStockStatus, type Product, type ProductFilters } from '../../shared/domain.js'
import { mapDbError } from '../lib/db-errors.js'
import { toSearchTokens } from '../lib/search.js'
import type { Db } from '../lib/supabase.js'

/** Tope defensivo: el catálogo es pequeño, pero la API nunca devuelve sin límite. */
const MAX_RESULTS = 200

export interface ProductRepository {
  list(filters: ProductFilters): Promise<Product[]>
  findBySku(sku: string): Promise<Product | null>
}

const PRODUCT_COLUMNS =
  'id, sku, name, description, brand, price, stock, min_stock, compatibility, updated_at, category:categories!inner(slug, name)'

interface ProductRow {
  id: string
  sku: string
  name: string
  description: string
  brand: string
  price: number
  stock: number
  min_stock: number
  compatibility: string[]
  updated_at: string
  category: { slug: string; name: string }
}

export function toProduct(row: ProductRow): Product {
  return {
    id: row.id,
    sku: row.sku,
    name: row.name,
    description: row.description,
    brand: row.brand,
    category: { slug: row.category.slug, name: row.category.name },
    // numeric llega como number o string según el driver: lo normalizamos
    price: Number(row.price),
    stock: row.stock,
    minStock: row.min_stock,
    stockStatus: getStockStatus(row.stock, row.min_stock),
    compatibility: row.compatibility,
    updatedAt: row.updated_at,
  }
}

export function createSupabaseProductRepository(db: Db): ProductRepository {
  return {
    async list({ q, category }) {
      let query = db.from('products').select(PRODUCT_COLUMNS).order('sku')

      if (category) query = query.eq('category.slug', category)

      // Cada palabra debe aparecer (en cualquier orden) en search_text: columna
      // generada en minúsculas y sin tildes, con índice trigram.
      for (const token of q ? toSearchTokens(q) : []) {
        query = query.ilike('search_text', `%${token}%`)
      }

      const { data, error } = await query.limit(MAX_RESULTS).returns<ProductRow[]>()
      if (error) throw mapDbError(error, 'listar productos')
      return data.map(toProduct)
    },

    async findBySku(sku) {
      const { data, error } = await db
        .from('products')
        .select(PRODUCT_COLUMNS)
        .eq('sku', sku.toUpperCase())
        .returns<ProductRow[]>()
        .maybeSingle()
      if (error) throw mapDbError(error, 'buscar el producto')
      return data ? toProduct(data) : null
    },
  }
}
