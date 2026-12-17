import type {
  AdjustStockInput,
  MovementFilters,
  StockMovement,
  StockMovementWithProduct,
} from '@shared/domain'

import { api } from '@/lib/api-client'

export const inventoryApi = {
  adjust: (input: AdjustStockInput) => api.post<StockMovement>('/inventory/adjust', input),
  listMovements: (filters: Partial<MovementFilters> = {}) =>
    api.get<StockMovementWithProduct[]>('/inventory/movements', { query: { ...filters } }),
}
