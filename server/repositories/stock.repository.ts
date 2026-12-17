import type {
  AdjustStockInput,
  MovementFilters,
  StockMovement,
  StockMovementWithProduct,
} from '../../shared/domain.js'
import type { Database } from '../db/database.types.js'
import { mapDbError } from '../lib/db-errors.js'
import type { Db } from '../lib/supabase.js'

export interface StockRepository {
  /** Ajuste atómico: actualiza stock y registra el movimiento en una transacción. */
  adjust(input: AdjustStockInput): Promise<StockMovement>
  listMovements(filters: MovementFilters): Promise<StockMovementWithProduct[]>
}

type MovementRow = Database['public']['Tables']['stock_movements']['Row']

function toMovement(row: MovementRow): StockMovement {
  return {
    id: row.id,
    productId: row.product_id,
    type: row.type,
    quantity: row.quantity,
    stockBefore: row.stock_before,
    stockAfter: row.stock_after,
    reason: row.reason,
    createdAt: row.created_at,
  }
}

export function createSupabaseStockRepository(db: Db): StockRepository {
  return {
    async adjust({ productId, type, quantity, reason }) {
      const { data, error } = await db.rpc('adjust_stock', {
        p_product_id: productId,
        p_type: type,
        p_quantity: quantity,
        p_reason: reason,
      })
      if (error) throw mapDbError(error, 'ajustar el stock')
      return toMovement(data)
    },

    async listMovements({ productId, limit }) {
      let query = db
        .from('stock_movements')
        .select('*, product:products!inner(sku, name)')
        .order('created_at', { ascending: false })
        .limit(limit)

      if (productId) query = query.eq('product_id', productId)

      const { data, error } =
        await query.returns<(MovementRow & { product: { sku: string; name: string } })[]>()
      if (error) throw mapDbError(error, 'listar movimientos')
      return data.map((row) => ({ ...toMovement(row), product: row.product }))
    },
  }
}
