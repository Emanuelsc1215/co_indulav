// Sin dependencias a propósito: lo usa el catálogo público y no debe arrastrar Zod.
export type StockStatus = 'disponible' | 'bajo' | 'agotado'

/** Regla de negocio única para el estado de stock (front y back). */
export function getStockStatus(stock: number, minStock: number): StockStatus {
  if (stock <= 0) return 'agotado'
  if (stock <= minStock) return 'bajo'
  return 'disponible'
}
