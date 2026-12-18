/** Render de estudio de un repuesto (generado por scripts/build-renders.mjs). */
export const partImage = (sku: string) => `/parts/${sku}.webp`

/** Plano técnico de un repuesto (SVG generado por scripts/build-illustrations.mjs). */
export const partDrawing = (sku: string) => `/parts/plano/${sku}.svg`

/** Referencias que ya tienen plano técnico; las demás solo muestran el render. */
const WITH_DRAWING = new Set([
  'IL-MOT-001',
  'IL-MOT-002',
  'IL-MOT-003',
  'IL-PTA-001',
  'IL-PTA-002',
  'IL-PTA-003',
  'IL-CTL-001',
  'IL-CTL-002',
  'IL-CTL-003',
  'IL-CTL-004',
  'IL-SEC-001',
  'IL-SEC-002',
  'IL-SEC-003',
  'IL-SEC-004',
  'IL-AGU-001',
])
export const hasDrawing = (sku: string) => WITH_DRAWING.has(sku)
