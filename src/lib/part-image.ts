/** Render de estudio de un repuesto (generado por scripts/build-renders.mjs). */
export const partImage = (sku: string) => `/parts/${sku}.webp`

/** Plano técnico de un repuesto (SVG generado por scripts/build-illustrations.mjs). */
export const partDrawing = (sku: string) => `/parts/plano/${sku}.svg`
