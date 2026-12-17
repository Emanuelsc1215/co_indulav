import { getCatalogService } from '../server/container.js'
import { json, withErrorHandling } from '../server/lib/http.js'

/** GET /api/categories */
export const GET = withErrorHandling(async () => {
  const categories = await getCatalogService().listCategories()
  return json({ data: categories })
})
