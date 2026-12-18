// Contratos compartidos entre el frontend y la API.
// El backend valida con estos esquemas y el frontend usa los mismos tipos:
// una única fuente de verdad para la forma de los datos.
import { z } from 'zod'

import type { StockStatus } from './stock-status.js'

export { getStockStatus, type StockStatus } from './stock-status.js'

// ---------------------------------------------------------------------------
// Catálogo
// ---------------------------------------------------------------------------
export interface Category {
  id: string
  slug: string
  name: string
  code: string
}

export interface Product {
  id: string
  sku: string
  name: string
  description: string
  brand: string
  category: Pick<Category, 'slug' | 'name'>
  price: number
  stock: number
  minStock: number
  stockStatus: StockStatus
  compatibility: string[]
  updatedAt: string
}

export const productFiltersSchema = z.object({
  q: z
    .string()
    .trim()
    .max(80, 'La búsqueda admite como máximo 80 caracteres')
    .optional()
    .transform((value) => value || undefined),
  category: z
    .string()
    .trim()
    .regex(/^[a-z0-9-]*$/, 'Categoría inválida')
    .optional()
    .transform((value) => value || undefined),
})
export type ProductFilters = z.infer<typeof productFiltersSchema>

// ---------------------------------------------------------------------------
// Inventario
// ---------------------------------------------------------------------------
export const STOCK_MOVEMENT_TYPES = ['entrada', 'salida', 'ajuste'] as const
export type StockMovementType = (typeof STOCK_MOVEMENT_TYPES)[number]

export const adjustStockSchema = z
  .object({
    productId: z.uuid('Producto inválido'),
    type: z.enum(STOCK_MOVEMENT_TYPES, 'Tipo de movimiento inválido'),
    quantity: z
      .number('La cantidad debe ser un número')
      .int('La cantidad debe ser un número entero')
      .min(0, 'La cantidad no puede ser negativa')
      .max(100_000, 'Cantidad fuera de rango'),
    reason: z
      .string()
      .trim()
      .min(3, 'Indica un motivo (mínimo 3 caracteres)')
      .max(200, 'El motivo admite como máximo 200 caracteres'),
  })
  .refine((input) => input.type === 'ajuste' || input.quantity > 0, {
    message: 'La cantidad debe ser mayor que cero',
    path: ['quantity'],
  })
export type AdjustStockInput = z.infer<typeof adjustStockSchema>

export interface StockMovement {
  id: string
  productId: string
  type: StockMovementType
  quantity: number
  stockBefore: number
  stockAfter: number
  reason: string
  createdAt: string
}

export interface StockMovementWithProduct extends StockMovement {
  product: Pick<Product, 'sku' | 'name'>
}

export const movementFiltersSchema = z.object({
  productId: z.uuid('Producto inválido').optional(),
  limit: z.coerce.number().int().min(1).max(200).default(50),
})
export type MovementFilters = z.infer<typeof movementFiltersSchema>

// ---------------------------------------------------------------------------
// Asistente
// ---------------------------------------------------------------------------
export const chatMessageSchema = z.object({
  role: z.enum(['user', 'assistant']),
  content: z.string().trim().min(1).max(1_000),
})
export type ChatMessage = z.infer<typeof chatMessageSchema>

export const chatRequestSchema = z.object({
  // Historial limitado: controla el coste y el tamaño del contexto
  messages: z
    .array(chatMessageSchema)
    .min(1, 'Envía al menos un mensaje')
    .max(20, 'La conversación es demasiado larga')
    .refine((messages) => messages.at(-1)?.role === 'user', {
      message: 'El último mensaje debe ser del usuario',
    }),
  // Ficha que el usuario está viendo (opcional): permite entender "esta pieza"
  context: z
    .object({ sku: z.string().regex(/^IL-[A-Z]{3}-\d{3}$/, 'Referencia no válida') })
    .optional(),
})
export type ChatRequest = z.infer<typeof chatRequestSchema>
export type ChatContext = NonNullable<ChatRequest['context']>

export interface ChatResponse {
  reply: string
  /** SKUs que el asistente consultó, para enlazarlos en la interfaz */
  referencedSkus: string[]
}

// ---------------------------------------------------------------------------
// Errores de la API
// ---------------------------------------------------------------------------
export type ApiErrorCode =
  | 'VALIDATION_ERROR'
  | 'NOT_FOUND'
  | 'CONFLICT'
  | 'METHOD_NOT_ALLOWED'
  | 'PAYLOAD_TOO_LARGE'
  | 'RATE_LIMITED'
  | 'UPSTREAM_ERROR'
  | 'INTERNAL_ERROR'

export interface ApiErrorBody {
  error: {
    code: ApiErrorCode
    message: string
    details?: Record<string, string[]>
  }
}
