import { z } from 'zod'

import { getCatalogService } from '../server/container.js'
import { json, parseWith, readQuery, withErrorHandling } from '../server/lib/http.js'

const querySchema = z.object({
  sku: z
    .string()
    .trim()
    .regex(/^IL-[A-Za-z]{3}-\d{3}$/, 'Referencia inválida (formato IL-XXX-000)'),
})

/** GET /api/product?sku=IL-MOT-001 */
export const GET = withErrorHandling(async (request) => {
  const { sku } = parseWith(querySchema, readQuery(request))
  const product = await getCatalogService().getProductBySku(sku)
  return json({ data: product })
})
