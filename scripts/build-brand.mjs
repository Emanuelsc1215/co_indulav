// Genera la familia de logos de InduLav como SVG con el texto convertido a trazados.
// Uso: node scripts/build-brand.mjs
// Salida: public/brand/*.svg  +  src/components/brand/brand-paths.generated.ts
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

import opentype from 'opentype.js'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const font = (pkg, file) => {
  const buf = readFileSync(resolve(root, 'node_modules', pkg, 'files', file))
  return opentype.parse(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength))
}
const black = font('@fontsource/spectral', 'spectral-latin-500-normal.woff')
const medium = font('@fontsource/schibsted-grotesk', 'schibsted-grotesk-latin-500-normal.woff')
const bold = font('@fontsource/schibsted-grotesk', 'schibsted-grotesk-latin-700-normal.woff')

// Colores de marca (los mismos tokens que usa la interfaz)
const C = {
  ink: '#0C1718',
  paper: '#F3F5F4',
  signal: '#FFC400',
  plano: '#0B3B3A',
  steel: '#DDE3E2',
}

const r = (n) => Math.round(n * 100) / 100

/** Texto → trazado SVG. `tracking` en milésimas de em. Devuelve d, ancho y caja. */
function text(f, str, size, { tracking = 0, x = 0, y = 0 } = {}) {
  const path = f.getPath(str, x, y, size, { kerning: true, tracking })
  const box = path.getBoundingBox()
  return {
    d: path.toPathData(2),
    width: f.getAdvanceWidth(str, size, { kerning: true, tracking }),
    box,
  }
}

// ---------------------------------------------------------------------------
// Isotipo: tuerca hexagonal (industria) con una gota (agua) como agujero
// ---------------------------------------------------------------------------
const HEX = 'M32 3 57.1 17.5v29L32 61 6.9 46.5v-29Z'
const RING =
  'M32 10.5a21.5 21.5 0 1 0 0 43 21.5 21.5 0 1 0 0-43Zm0 1.6a19.9 19.9 0 1 1 0 39.8 19.9 19.9 0 1 1 0-39.8Z'
const DROP = 'M32 16.5C32 16.5 22.5 27.4 22.5 36.4a9.5 9.5 0 0 0 19 0C41.5 27.4 32 16.5 32 16.5Z'
const MARK = `${HEX}${RING}${DROP}`

const svg = (w, h, body, title) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${r(w)} ${r(h)}" width="${r(w)}" height="${r(h)}" role="img" aria-label="${title}"><title>${title}</title>${body}</svg>\n`

const markPath = (fill, tx = 0, ty = 0, s = 1) =>
  `<path transform="translate(${r(tx)} ${r(ty)}) scale(${s})" fill="${fill}" fill-rule="evenodd" d="${MARK}"/>`

// ---------------------------------------------------------------------------
// Logotipo horizontal
// ---------------------------------------------------------------------------
const WM_SIZE = 50
const wm = text(black, 'InduLav', WM_SIZE, { tracking: -6 })
const capH = WM_SIZE * 0.66
const baseline = 32 + capH / 2
const wmX = 64 + 13
const wmText = text(black, 'InduLav', WM_SIZE, { tracking: -6, x: wmX, y: baseline })
const dotX = wmX + wm.width + 3.5
const hWidth = dotX + 9
const hHeight = 64

function horizontal(ink, dot) {
  return svg(
    hWidth,
    hHeight,
    `${markPath(ink)}<path fill="${ink}" d="${wmText.d}"/><circle cx="${r(dotX + 4.4)}" cy="${r(baseline - 4.4)}" r="4.4" fill="${dot}"/>`,
    'InduLav',
  )
}

// ---------------------------------------------------------------------------
// Logotipo vertical con descriptor
// ---------------------------------------------------------------------------
const stackSize = 54
const sw = text(black, 'InduLav', stackSize, { tracking: -6 })
const descr = 'REPUESTOS PARA LAVANDERÍA INDUSTRIAL'
const dw = text(medium, descr, 12.5, { tracking: 140 })
const sW = Math.max(sw.width + 13, dw.width) + 24
const markS = 92
const sMarkX = (sW - markS) / 2
const sBase = 14 + markS + 14 + stackSize * 0.69
const sTextX = (sW - (sw.width + 13)) / 2
const sText = text(black, 'InduLav', stackSize, { tracking: -6, x: sTextX, y: sBase })
const sDescr = text(medium, descr, 12.5, { tracking: 140, x: (sW - dw.width) / 2, y: sBase + 30 })
const sH = sBase + 30 + 14

function stacked(ink, dot, sub) {
  return svg(
    sW,
    sH,
    `${markPath(ink, sMarkX, 14, markS / 64)}<path fill="${ink}" d="${sText.d}"/><circle cx="${r(sTextX + sw.width + 3.5 + 5.2)}" cy="${r(sBase - 5.2)}" r="5.2" fill="${dot}"/><path fill="${sub}" d="${sDescr.d}"/>`,
    'InduLav, repuestos para lavandería industrial',
  )
}

// ---------------------------------------------------------------------------
// Monograma IL en tuerca (ícono de perfil, avatar del asistente)
// ---------------------------------------------------------------------------
const mono = text(black, 'IL', 30, { tracking: 10 })
const monoBase = 32 + (30 * 0.69) / 2
const monoText = text(black, 'IL', 30, { tracking: 10, x: 32 - mono.width / 2, y: monoBase })
const MONO = `${HEX}${monoText.d}`
const monogram = (fill) =>
  svg(64, 64, `<path fill="${fill}" fill-rule="evenodd" d="${MONO}"/>`, 'InduLav monograma')

// ---------------------------------------------------------------------------
// Ícono de app / favicon: cuadrado tinta con la tuerca en amarillo señal
// ---------------------------------------------------------------------------
const appIcon = svg(
  64,
  64,
  `<rect width="64" height="64" rx="14" fill="${C.ink}"/>${markPath(C.signal, 8, 8, 0.75)}`,
  'InduLav ícono',
)

// ---------------------------------------------------------------------------
// Placa de servicio: la placa metálica que va en cada máquina
// ---------------------------------------------------------------------------
function plate() {
  const W = 420
  const H = 168
  const wm1 = text(black, 'InduLav', 40, { tracking: -6 })
  const plateBase = 78
  const tx = 156
  const wmP = text(black, 'InduLav', 40, { tracking: -6, x: tx, y: plateBase })
  const l1 = text(medium, 'SERVICIO Y REPUESTOS', 11, { tracking: 150, x: tx, y: 102 })
  const l2 = text(bold, 'LAVADORAS Y SECADORAS · 18–52 KG', 9.5, { tracking: 90, x: tx, y: 124 })
  const l3 = text(medium, 'PLACA DE SERVICIO', 8.5, { tracking: 170, x: 40, y: 152 })
  const l4 = text(bold, 'REF. IL-0001', 8.5, {
    tracking: 120,
    x: W - 40 - text(bold, 'REF. IL-0001', 8.5, { tracking: 120 }).width,
    y: 152,
  })
  const screw = (cx, cy) =>
    `<circle cx="${cx}" cy="${cy}" r="9" fill="${C.paper}" stroke="${C.ink}" stroke-width="2"/><path d="M${cx - 5} ${cy + 3.5}L${cx + 5} ${cy - 3.5}" stroke="${C.ink}" stroke-width="2" stroke-linecap="round"/>`
  return svg(
    W,
    H,
    `<rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="16" fill="${C.steel}" stroke="${C.ink}" stroke-width="2"/>` +
      `<rect x="9" y="9" width="${W - 18}" height="${H - 18}" rx="10" fill="none" stroke="${C.ink}" stroke-opacity=".35" stroke-width="1"/>` +
      screw(28, 84) +
      screw(W - 28, 84) +
      markPath(C.ink, 62, 30, 1.0) +
      `<path fill="${C.ink}" d="${wmP.d}"/><circle cx="${r(tx + wm1.width + 3 + 4)}" cy="${r(plateBase - 4)}" r="4" fill="${C.signal}" stroke="${C.ink}" stroke-width="1.4"/>` +
      `<path fill="${C.ink}" d="${l1.d}"/><path fill="${C.ink}" d="${l2.d}"/><path fill="${C.ink}" fill-opacity=".7" d="${l3.d}"/><path fill="${C.ink}" fill-opacity=".7" d="${l4.d}"/>` +
      `<path d="M40 138H${W - 40}" stroke="${C.ink}" stroke-opacity=".35"/>`,
    'Placa de servicio InduLav',
  )
}

// ---------------------------------------------------------------------------
// Sello circular: texto sobre una circunferencia
// ---------------------------------------------------------------------------
function seal(ink, bg) {
  const S = 260
  const c = S / 2
  const R = 92
  const size = 15
  const phrase = 'REPUESTOS PARA LAVANDERÍA INDUSTRIAL · INDULAV · '
  const chars = [...phrase]
  const widths = chars.map((ch) => bold.getAdvanceWidth(ch, size, { kerning: false }))
  const gap = (2 * Math.PI * R - widths.reduce((a, b) => a + b, 0)) / chars.length
  let acc = 0
  const glyphs = chars
    .map((ch, i) => {
      const mid = acc + widths[i] / 2
      acc += widths[i] + gap
      if (ch === ' ') return ''
      const angle = (mid / (2 * Math.PI * R)) * 360
      const p = bold.getPath(ch, c - widths[i] / 2, c - R, size)
      return `<path transform="rotate(${r(angle)} ${c} ${c})" d="${p.toPathData(2)}"/>`
    })
    .join('')
  return svg(
    S,
    S,
    `<circle cx="${c}" cy="${c}" r="${c - 3}" fill="${bg}" stroke="${ink}" stroke-width="3"/>` +
      `<circle cx="${c}" cy="${c}" r="${c - 12}" fill="none" stroke="${ink}" stroke-width="1"/>` +
      `<circle cx="${c}" cy="${c}" r="${R - 24}" fill="none" stroke="${ink}" stroke-width="1"/>` +
      `<g fill="${ink}">${glyphs}</g>` +
      markPath(ink, c - 36, c - 36, 72 / 64),
    'Sello InduLav, repuestos para lavandería industrial',
  )
}

// ---------------------------------------------------------------------------
// Escritura
// ---------------------------------------------------------------------------
const out = resolve(root, 'public/brand')
mkdirSync(out, { recursive: true })
const files = {
  'indulav-logo.svg': horizontal(C.ink, C.signal),
  'indulav-logo-reverse.svg': horizontal(C.paper, C.signal),
  'indulav-logo-mono.svg': horizontal(C.ink, C.ink),
  'indulav-logo-stacked.svg': stacked(C.ink, C.signal, C.ink),
  'indulav-logo-stacked-reverse.svg': stacked(C.paper, C.signal, C.paper),
  'indulav-mark.svg': svg(64, 64, markPath(C.ink), 'InduLav isotipo'),
  'indulav-mark-reverse.svg': svg(64, 64, markPath(C.paper), 'InduLav isotipo'),
  'indulav-mark-signal.svg': svg(64, 64, markPath(C.signal), 'InduLav isotipo'),
  'indulav-monogram.svg': monogram(C.ink),
  'indulav-monogram-signal.svg': monogram(C.signal),
  'indulav-app-icon.svg': appIcon,
  'indulav-placa.svg': plate(),
  'indulav-sello.svg': seal(C.ink, C.paper),
  'indulav-sello-reverse.svg': seal(C.paper, C.plano),
}
for (const [name, content] of Object.entries(files)) writeFileSync(resolve(out, name), content)
writeFileSync(resolve(root, 'public/favicon.svg'), appIcon)

// Trazados para usar en línea desde Vue (heredan color con currentColor)
writeFileSync(
  resolve(root, 'src/components/brand/brand-paths.generated.ts'),
  `// GENERADO por scripts/build-brand.mjs. No editar a mano.
export const MARK_PATH = '${MARK}'
export const MONOGRAM_PATH = '${MONO}'
export const LOGO = {
  width: ${r(hWidth)},
  height: 64,
  d: '${wmText.d}',
  dotCx: ${r(dotX + 4.4)},
  dotCy: ${r(baseline - 4.4)},
  dotR: 4.4,
}
`,
)
console.log(`OK · ${Object.keys(files).length} logos en public/brand`)
