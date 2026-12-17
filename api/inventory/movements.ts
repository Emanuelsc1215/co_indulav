import { movementFiltersSchema } from '../../shared/domain.js'
import { getInventoryService } from '../../server/container.js'
import { json, parseWith, readQuery, withErrorHandling } from '../../server/lib/http.js'

/** GET /api/inventory/movements?productId=uuid&limit=50 */
export const GET = withErrorHandling(async (request) => {
  const filters = parseWith(movementFiltersSchema, readQuery(request))
  const movements = await getInventoryService().listMovements(filters)
  return json({ data: movements })
})
