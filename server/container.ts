// Composición de dependencias (inyección manual, sin framework).
// Cada función crea su servicio una sola vez por instancia de la función
// serverless y lo reutiliza entre peticiones.
import { createGeminiModel } from './lib/gemini.js'
import { getSupabase } from './lib/supabase.js'
import { createSupabaseAssistantLogRepository } from './repositories/assistant-log.repository.js'
import { createSupabaseCategoryRepository } from './repositories/category.repository.js'
import { createSupabaseProductRepository } from './repositories/product.repository.js'
import { createSupabaseStockRepository } from './repositories/stock.repository.js'
import { createAssistantService, type AssistantService } from './services/assistant.service.js'
import { createCatalogService, type CatalogService } from './services/catalog.service.js'
import { createInventoryService, type InventoryService } from './services/inventory.service.js'

function lazy<T>(factory: () => T): () => T {
  let instance: T | undefined
  return () => (instance ??= factory())
}

export const getCatalogService = lazy<CatalogService>(() => {
  const db = getSupabase()
  return createCatalogService({
    products: createSupabaseProductRepository(db),
    categories: createSupabaseCategoryRepository(db),
  })
})

export const getInventoryService = lazy<InventoryService>(() =>
  createInventoryService({ stock: createSupabaseStockRepository(getSupabase()) }),
)

export const getAssistantService = lazy<AssistantService>(() =>
  createAssistantService({
    model: createGeminiModel(),
    catalog: getCatalogService(),
    logs: createSupabaseAssistantLogRepository(getSupabase()),
  }),
)
