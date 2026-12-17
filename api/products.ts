import { productFiltersSchema } from '../shared/domain.js'
import { getCatalogService } from '../server/container.js'
import { json, parseWith, readQuery, withErrorHandling } from '../server/lib/http.js'

/** GET /api/products?q=texto&category=slug */
export const GET = withErrorHandling(async (request) => {
  const filters = parseWith(productFiltersSchema, readQuery(request))
  const products = await getCatalogService().listProducts(filters)
  return json({ data: products })
})
