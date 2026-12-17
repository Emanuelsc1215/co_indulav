import type {
  AdjustStockInput,
  MovementFilters,
  StockMovement,
  StockMovementWithProduct,
} from '../../shared/domain.js'
import type { StockRepository } from '../repositories/stock.repository.js'

export interface InventoryService {
  adjustStock(input: AdjustStockInput): Promise<StockMovement>
  listMovements(filters: MovementFilters): Promise<StockMovementWithProduct[]>
}

/**
 * La regla crítica (no dejar stock negativo, registrar cada cambio) vive en la
 * función transaccional de Postgres `adjust_stock`: así se cumple incluso con
 * peticiones concurrentes. Este servicio orquesta y es el punto de extensión
 * (p. ej. notificar cuando un producto baja del stock mínimo).
 */
export function createInventoryService(deps: { stock: StockRepository }): InventoryService {
  return {
    adjustStock: (input) => deps.stock.adjust({ ...input, reason: input.reason.trim() }),
    listMovements: (filters) => deps.stock.listMovements(filters),
  }
}
