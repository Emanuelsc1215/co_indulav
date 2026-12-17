import { adjustStockSchema } from '../../shared/domain.js'
import { getInventoryService } from '../../server/container.js'
import { adjustLimiter, enforceRateLimit } from '../../server/lib/rate-limit.js'
import { json, readJsonBody, withErrorHandling } from '../../server/lib/http.js'

/** POST /api/inventory/adjust  { productId, type, quantity, reason } */
export const POST = withErrorHandling(async (request) => {
  enforceRateLimit(request, adjustLimiter)
  const input = await readJsonBody(request, adjustStockSchema)
  const movement = await getInventoryService().adjustStock(input)
  return json({ data: movement }, { status: 201 })
})
