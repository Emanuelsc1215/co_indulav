// Mini librería de dibujo técnico para las ilustraciones de InduLav.
// Estilo: trazo de tinta, tramas para el tono, lavado verde azulado para el contexto
// y amarillo señal solo en la pieza protagonista.

export const f = (n) => Math.round(n * 10) / 10

const attrs = (o) =>
  Object.entries(o)
    .filter(([, v]) => v !== undefined && v !== '')
    .map(([k, v]) => `${k}="${typeof v === 'number' ? f(v) : v}"`)
    .join(' ')

export const circle = (cx, cy, r, c = 'l') => `<circle ${attrs({ class: c, cx, cy, r })}/>`
export const rect = (x, y, w, h, c = 'l', rx = 0) =>
  `<rect ${attrs({ class: c, x, y, width: w, height: h, rx: rx || undefined })}/>`
export const line = (x1, y1, x2, y2, c = 'l') => `<line ${attrs({ class: c, x1, y1, x2, y2 })}/>`
export const path = (d, c = 'l', extra = {}) => `<path ${attrs({ class: c, d, ...extra })}/>`
export const poly = (pts, c = 'l') =>
  path(`M${pts.map((p) => `${f(p[0])} ${f(p[1])}`).join('L')}Z`, c)
export const g = (inner, transform) => `<g transform="${transform}">${inner}</g>`

/** Anillo (corona circular) con regla evenodd. */
export const ring = (cx, cy, ro, ri, c = 'l') =>
  path(
    `M${f(cx - ro)} ${f(cy)}a${f(ro)} ${f(ro)} 0 1 0 ${f(2 * ro)} 0a${f(ro)} ${f(ro)} 0 1 0 ${f(-2 * ro)} 0Z` +
      `M${f(cx - ri)} ${f(cy)}a${f(ri)} ${f(ri)} 0 1 1 ${f(2 * ri)} 0a${f(ri)} ${f(ri)} 0 1 1 ${f(-2 * ri)} 0Z`,
    c,
    { 'fill-rule': 'evenodd' },
  )

/** Tornillo de cabeza ranurada visto de frente. */
export const screw = (cx, cy, r = 5, angle = -30) =>
  circle(cx, cy, r, 'f') +
  line(
    cx - r * 0.65 * Math.cos((angle * Math.PI) / 180),
    cy - r * 0.65 * Math.sin((angle * Math.PI) / 180),
    cx + r * 0.65 * Math.cos((angle * Math.PI) / 180),
    cy + r * 0.65 * Math.sin((angle * Math.PI) / 180),
    'l t',
  )

/** Cota horizontal: línea con topes en los extremos (sin números). */
export const dimH = (x1, x2, y) =>
  line(x1, y, x2, y, 'l d') +
  line(x1, y - 5, x1, y + 5, 'l d') +
  line(x2, y - 5, x2, y + 5, 'l d') +
  line(x1, y, x1 + 6, y - 3, 'l d') +
  line(x1, y, x1 + 6, y + 3, 'l d') +
  line(x2, y, x2 - 6, y - 3, 'l d') +
  line(x2, y, x2 - 6, y + 3, 'l d')

export const dimV = (x, y1, y2) =>
  line(x, y1, x, y2, 'l d') +
  line(x - 5, y1, x + 5, y1, 'l d') +
  line(x - 5, y2, x + 5, y2, 'l d') +
  line(x, y1, x - 3, y1 + 6, 'l d') +
  line(x, y1, x + 3, y1 + 6, 'l d') +
  line(x, y2, x - 3, y2 - 6, 'l d') +
  line(x, y2, x + 3, y2 - 6, 'l d')

/** Línea de eje (trazo y punto). */
export const axis = (x1, y1, x2, y2) => line(x1, y1, x2, y2, 'l c')

/** Tangentes externas entre dos poleas: contorno cerrado de la correa. */
export function beltPath([x1, y1], R1, [x2, y2], R2) {
  const dx = x2 - x1
  const dy = y2 - y1
  const d = Math.hypot(dx, dy)
  const th = Math.atan2(dy, dx)
  const phi = Math.acos((R1 - R2) / d)
  const a = th - phi
  const b = th + phi
  const pt = (cx, cy, R, ang) => `${f(cx + R * Math.cos(ang))} ${f(cy + R * Math.sin(ang))}`
  return (
    `M${pt(x1, y1, R1, a)}L${pt(x2, y2, R2, a)}A${f(R2)} ${f(R2)} 0 0 1 ${pt(x2, y2, R2, b)}` +
    `L${pt(x1, y1, R1, b)}A${f(R1)} ${f(R1)} 0 1 1 ${pt(x1, y1, R1, a)}Z`
  )
}

export const THEMES = {
  // Para las fichas de producto: placa clara de acero
  plate: {
    ink: '#0C1718',
    wash: 'rgba(11,59,58,.13)',
    fill: '#F3F5F4',
    bg: '#E7EBEA',
    grid: 'rgba(12,23,24,.07)',
    signal: '#FFC400',
  },
  // Para el plano de portada: cianotipo verde azulado
  plano: {
    ink: '#D6EFE8',
    wash: 'rgba(214,239,232,.10)',
    fill: '#0B3B3A',
    bg: '#0B3B3A',
    grid: 'rgba(214,239,232,.07)',
    signal: '#FFC400',
  },
}

/** Envuelve un dibujo en un SVG con estilos, tramas y (opcional) fondo de plano. */
export function sheet({
  w,
  h,
  body,
  theme = 'plate',
  title: rawTitle,
  background = true,
  scope = '',
}) {
  const t = THEMES[theme]
  const title = rawTitle.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')
  const rules = `
.l{fill:none;stroke:${t.ink};stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round}
.t{stroke-width:1}
.k{fill:${t.wash};stroke:${t.ink};stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round}
.f{fill:${t.fill};stroke:${t.ink};stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round}
.y{fill:${t.signal};stroke:${theme === 'plano' ? t.signal : t.ink};stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round}
.h{fill:url(#hatch);stroke:${t.ink};stroke-width:1.2;stroke-linecap:round;stroke-linejoin:round}
.m{fill:url(#mesh);stroke:${t.ink};stroke-width:1.6;stroke-linejoin:round}
.d{stroke-width:.9;opacity:.55}
.c{stroke-dasharray:7 3 1.5 3;stroke-width:.9;opacity:.5}
.s{stroke-dasharray:2.5 3}`
  const style = scope ? rules.replace(/(^|\n)(\.[a-z])/g, `$1${scope} $2`) : rules
  const defs = `<defs><style>${style}</style>
<pattern id="hatch" width="4.5" height="4.5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="4.5" stroke="${t.ink}" stroke-width=".8" opacity=".7"/></pattern>
<pattern id="mesh" width="6" height="6" patternUnits="userSpaceOnUse"><path d="M0 0H6M0 0V6" stroke="${t.ink}" stroke-width=".7" opacity=".6" fill="none"/></pattern>
<pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0V20" fill="none" stroke="${t.grid}" stroke-width="1"/></pattern></defs>`
  const bg = background
    ? `<rect width="${w}" height="${h}" fill="${t.bg}"/><rect width="${w}" height="${h}" fill="url(#grid)"/>` +
      // marcas de registro en las esquinas, como en un plano
      [
        [14, 14],
        [w - 14, 14],
        [14, h - 14],
        [w - 14, h - 14],
      ]
        .map(
          ([x, y]) =>
            `<path d="M${x - 5} ${y}H${x + 5}M${x} ${y - 5}V${y + 5}" stroke="${t.ink}" stroke-width="1" opacity=".4"/>`,
        )
        .join('')
    : ''
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" role="img" aria-label="${title}">${defs}<title>${title}</title>${bg}${body}</svg>\n`
}
