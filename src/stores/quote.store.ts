import type { Product } from '@shared/domain'
import { defineStore } from 'pinia'
import { computed, ref, watch } from 'vue'

import { useCatalogStore } from '@/stores/catalog.store'

const STORAGE_KEY = 'indulav.quote.v1'
/** IVA general en Colombia. Es una simulación: no hay facturación real. */
export const IVA_RATE = 0.19

interface StoredLine {
  sku: string
  qty: number
}

export interface QuoteLine {
  product: Product
  qty: number
  subtotal: number
}

function readStorage(): StoredLine[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    const parsed: unknown = raw ? JSON.parse(raw) : []
    if (!Array.isArray(parsed)) return []
    return parsed.filter(
      (l): l is StoredLine =>
        typeof l?.sku === 'string' && Number.isInteger(l?.qty) && l.qty > 0 && l.qty < 1000,
    )
  } catch {
    return []
  }
}

/**
 * Cotización (carrito simulado). Guarda solo referencia y cantidad en el
 * navegador; precios y stock se leen siempre del catálogo, de modo que un
 * cambio de inventario se refleja al instante y la cantidad nunca supera el stock.
 */
export const useQuoteStore = defineStore('quote', () => {
  const catalog = useCatalogStore()
  const stored = ref<StoredLine[]>(readStorage())
  const open = ref(false)
  /** Última referencia añadida: la interfaz la usa para confirmar la acción. */
  const lastAdded = ref<string | null>(null)

  watch(
    stored,
    (value) => {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(value))
      } catch {
        // Modo privado o cuota llena: la cotización sigue funcionando en memoria
      }
    },
    { deep: true },
  )

  /** Cargamos el catálogo completo una vez para poder valorar las líneas. */
  function hydrate() {
    if (stored.value.length > 0) void catalog.loadAll().catch(() => undefined)
  }

  const lines = computed<QuoteLine[]>(() =>
    stored.value.flatMap(({ sku, qty }) => {
      const product = catalog.bySku.get(sku)
      if (!product || product.stock <= 0) return []
      const q = Math.min(qty, product.stock)
      return [{ product, qty: q, subtotal: q * product.price }]
    }),
  )
  const count = computed(() => lines.value.reduce((n, l) => n + l.qty, 0))
  const subtotal = computed(() => lines.value.reduce((n, l) => n + l.subtotal, 0))
  const iva = computed(() => Math.round(subtotal.value * IVA_RATE))
  const total = computed(() => subtotal.value + iva.value)

  function qtyOf(sku: string) {
    return stored.value.find((l) => l.sku === sku)?.qty ?? 0
  }

  function add(product: Product, qty = 1) {
    if (product.stock <= 0) return
    const line = stored.value.find((l) => l.sku === product.sku)
    if (line) line.qty = Math.min(line.qty + qty, product.stock)
    else stored.value.push({ sku: product.sku, qty: Math.min(qty, product.stock) })
    lastAdded.value = product.sku
  }

  function setQty(sku: string, qty: number) {
    const product = catalog.bySku.get(sku)
    const line = stored.value.find((l) => l.sku === sku)
    if (!line) return
    if (qty <= 0) return remove(sku)
    line.qty = Math.min(Math.floor(qty), product?.stock ?? qty)
  }

  function remove(sku: string) {
    stored.value = stored.value.filter((l) => l.sku !== sku)
  }

  function clear() {
    stored.value = []
  }

  /** Texto plano de la cotización, listo para WhatsApp o para copiar. */
  function asText(formatPrice: (n: number) => string): string {
    const rows = lines.value.map(
      (l) => `• ${l.qty} × ${l.product.name} (${l.product.sku}) — ${formatPrice(l.subtotal)}`,
    )
    return [
      'Cotización InduLav',
      '',
      ...rows,
      '',
      `Subtotal: ${formatPrice(subtotal.value)}`,
      `IVA 19 %: ${formatPrice(iva.value)}`,
      `Total: ${formatPrice(total.value)}`,
    ].join('\n')
  }

  return {
    open,
    lastAdded,
    lines,
    count,
    subtotal,
    iva,
    total,
    hydrate,
    qtyOf,
    add,
    setQty,
    remove,
    clear,
    asText,
  }
})
