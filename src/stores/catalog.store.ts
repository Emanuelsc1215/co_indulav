import type { Category, Product, ProductFilters, StockMovement } from '@shared/domain'
import { getStockStatus } from '@shared/stock-status'
import { defineStore } from 'pinia'
import { computed, ref } from 'vue'

import { catalogApi } from '@/features/catalog/catalog.api'
import { ApiError } from '@/lib/api-client'

/**
 * Estado del catálogo compartido entre la tienda y el panel de gestión:
 * un ajuste de stock en /admin se refleja al instante en el catálogo.
 *
 *  · `all`      catálogo completo, se carga una vez (plano, conteos, relacionados)
 *  · `products` resultado de la búsqueda; con filtros lo resuelve el servidor
 */
export const useCatalogStore = defineStore('catalog', () => {
  const all = ref<Product[]>([])
  const products = ref<Product[]>([])
  const categories = ref<Category[]>([])
  const status = ref<'idle' | 'loading' | 'success' | 'error'>('idle')
  const error = ref<string | null>(null)

  let controller: AbortController | undefined
  let allRequest: Promise<void> | null = null

  const bySku = computed(() => new Map(all.value.map((p) => [p.sku, p])))
  const countByCategory = computed(() => {
    const counts = new Map<string, number>()
    for (const p of all.value) counts.set(p.category.slug, (counts.get(p.category.slug) ?? 0) + 1)
    return counts
  })

  function loadAll(): Promise<void> {
    allRequest ??= catalogApi
      .listProducts({})
      .then((list) => {
        all.value = list
      })
      .catch((e: unknown) => {
        allRequest = null
        throw e
      })
    return allRequest
  }

  /**
   * Vuelve a leer el stock sin parpadeos (al volver a la pestaña): actualiza en sitio
   * lo que ya se está mostrando. Si falla, se conserva lo que hay.
   */
  async function refresh() {
    if (all.value.length === 0) return
    try {
      const fresh = await catalogApi.listProducts({})
      all.value = fresh
      const bySkuFresh = new Map(fresh.map((p) => [p.sku, p]))
      products.value = products.value.map((p) => bySkuFresh.get(p.sku) ?? p)
    } catch {
      // Sin conexión: se mantiene el último estado conocido
    }
  }

  async function fetchProducts(filters: Partial<ProductFilters> = {}) {
    // Cancela la búsqueda anterior: evita que una respuesta lenta pise a la nueva
    controller?.abort()
    controller = new AbortController()
    status.value = 'loading'
    error.value = null
    try {
      if (filters.q || filters.category) {
        products.value = await catalogApi.listProducts(filters, controller.signal)
      } else {
        await loadAll()
        products.value = all.value
      }
      status.value = 'success'
    } catch (e) {
      if (e instanceof DOMException && e.name === 'AbortError') return
      error.value = e instanceof ApiError ? e.message : 'No se pudo cargar el catálogo'
      status.value = 'error'
    }
  }

  async function fetchCategories() {
    if (categories.value.length > 0) return
    try {
      categories.value = await catalogApi.listCategories()
    } catch {
      // El catálogo sigue siendo usable sin el filtro de categorías
      categories.value = []
    }
  }

  /** Aplica el resultado de un movimiento sin recargar todo el catálogo. */
  function applyMovement(movement: StockMovement) {
    for (const list of [all.value, products.value]) {
      const product = list.find((p) => p.id === movement.productId)
      if (!product) continue
      product.stock = movement.stockAfter
      product.stockStatus = getStockStatus(product.stock, product.minStock)
    }
  }

  return {
    all,
    products,
    categories,
    status,
    error,
    bySku,
    countByCategory,
    loadAll,
    refresh,
    fetchProducts,
    fetchCategories,
    applyMovement,
  }
})
