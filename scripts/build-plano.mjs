// Plano de despiece de portada: una lavadora y una secadora en corte lateral, con las
// 15 piezas del catálogo marcadas. El SVG y las coordenadas de los puntos salen del
// mismo script, así nunca se desalinean.
// Uso: node scripts/build-plano.mjs
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

import { axis, beltPath, circle, g, line, path, poly, rect, ring, sheet } from './lib/draw.mjs'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const W = 1200
const H = 700

const part = (sku, inner) => `<g class="part" data-sku="${sku}">${inner}</g>`
const triangles = (xs, yTop, yBottom, h = 24, w = 14) =>
  xs
    .map(
      (x) =>
        poly(
          [
            [x - w, yTop],
            [x + w, yTop],
            [x, yTop + h],
          ],
          'f',
        ) +
        poly(
          [
            [x - w, yBottom],
            [x + w, yBottom],
            [x, yBottom - h],
          ],
          'f',
        ),
    )
    .join('')
const dashesH = (x1, x2, y) => line(x1, y, x2, y, 'l t s')

// ---------------------------------------------------------------------------
// LAVADORA FRONTAL (corte lateral, frente a la izquierda)
// ---------------------------------------------------------------------------
function washer() {
  const fins = Array.from({ length: 6 }, (_, i) =>
    line(526, 548 + i * 9, 538, 548 + i * 9, 'l t'),
  ).join('')
  return (
    // gabinete y patas
    rect(80, 100, 560, 510, 'k', 10) +
    rect(110, 610, 44, 10, 'f') +
    rect(566, 610, 44, 10, 'f') +
    // panel frontal con la ventana de la puerta
    rect(80, 100, 250, 60, 'f', 6) +
    circle(290, 130, 12, 'f') +
    circle(258, 130, 8, 'f') +
    rect(80, 226, 22, 268, 'f') +
    // tina, tambor y aletas
    rect(140, 196, 340, 328, 'l', 8) +
    rect(156, 212, 310, 296, 'k', 4) +
    triangles([226, 311, 396], 212, 508) +
    dashesH(160, 462, 226) +
    dashesH(160, 462, 494) +
    // eje del tambor
    rect(466, 340, 130, 40, 'f') +
    // polea grande
    circle(590, 360, 36, 'k') +
    circle(590, 360, 26, 'l t') +
    circle(590, 360, 10, 'f') +
    axis(110, 360, 640, 360) +
    // --- piezas ---
    part(
      'IL-CTL-001',
      rect(108, 110, 130, 38, 'k', 3) +
        rect(122, 118, 30, 22, 'f', 2) +
        rect(166, 120, 56, 7, 'f', 1) +
        rect(166, 132, 40, 7, 'f', 1),
    ) +
    part(
      'IL-PTA-001',
      path('M102 224L112 210L122 228L132 210L142 228L152 214L158 228V242H102Z', 'k') +
        path('M102 496L112 510L122 492L132 510L142 492L152 506L158 492V478H102Z', 'k'),
    ) +
    part(
      'IL-PTA-002',
      rect(66, 194, 40, 28, 'k', 4) + rect(74, 200, 16, 8, 'f', 1) + line(98, 208, 98, 226, 'l t'),
    ) +
    part(
      'IL-PTA-003',
      rect(66, 498, 40, 28, 'k', 4) + circle(86, 512, 5, 'f') + line(86, 498, 86, 526, 'l t'),
    ) +
    part(
      'IL-CTL-004',
      circle(360, 152, 22, 'k') + circle(360, 152, 13, 'f') + line(360, 174, 360, 196, 'l'),
    ) +
    part(
      'IL-CTL-003',
      rect(404, 112, 38, 52, 'k', 3) +
        rect(452, 112, 38, 52, 'k', 3) +
        rect(394, 164, 106, 28, 'k', 4) +
        rect(500, 172, 44, 12, 'k', 2) +
        line(408, 124, 438, 124, 'l t') +
        line(408, 134, 438, 134, 'l t') +
        line(456, 124, 486, 124, 'l t') +
        line(456, 134, 486, 134, 'l t'),
    ) +
    part('IL-CTL-002', rect(292, 524, 20, 28, 'f', 2) + rect(298, 504, 8, 22, 'k')) +
    part(
      'IL-MOT-002',
      rect(480, 316, 66, 88, 'k', 4) +
        rect(486, 322, 14, 76, 'f', 2) +
        rect(526, 322, 14, 76, 'f', 2) +
        [340, 360, 380]
          .map((y) => circle(493, y, 3.6, 'l t') + circle(533, y, 3.6, 'l t'))
          .join(''),
    ) +
    part(
      'IL-MOT-001',
      rect(556, 480, 76, 96, 'k', 6) +
        circle(590, 500, 16, 'f') +
        circle(590, 500, 5, 'l t') +
        path(
          beltPath([590, 360], 43, [590, 500], 23) + beltPath([590, 360], 37, [590, 500], 17),
          'k',
          { 'fill-rule': 'evenodd' },
        ),
    ) +
    part(
      'IL-MOT-003',
      rect(424, 536, 112, 68, 'k', 5) +
        rect(436, 546, 60, 30, 'f', 2) +
        fins +
        circle(448, 592, 5, 'f') +
        circle(470, 592, 5, 'f'),
    ) +
    part(
      'IL-AGU-001',
      rect(232, 524, 16, 42, 'k') +
        rect(200, 566, 80, 34, 'k', 8) +
        rect(280, 576, 44, 14, 'k', 2) +
        rect(214, 600, 40, 14, 'f', 2) +
        circle(240, 583, 9, 'f'),
    )
  )
}

// ---------------------------------------------------------------------------
// SECADORA A GAS (corte lateral)
// ---------------------------------------------------------------------------
function dryer() {
  const louvers = Array.from({ length: 8 }, (_, i) =>
    line(1100, 304 + i * 18, 1150, 304 + i * 18, 'l t'),
  ).join('')
  const ports = Array.from({ length: 12 }, (_, i) =>
    line(940 + i * 10, 548, 940 + i * 10, 542, 'l t'),
  ).join('')
  return (
    rect(760, 100, 410, 510, 'k', 10) +
    rect(790, 610, 44, 10, 'f') +
    rect(1096, 610, 44, 10, 'f') +
    // panel de mandos
    rect(760, 100, 410, 60, 'f', 6) +
    circle(800, 130, 13, 'f') +
    circle(848, 130, 13, 'f') +
    rect(906, 114, 100, 32, 'f', 3) +
    // puerta y tambor
    rect(760, 226, 22, 268, 'f') +
    rect(800, 212, 290, 296, 'k', 4) +
    triangles([866, 946, 1026], 212, 508) +
    dashesH(804, 1084, 226) +
    dashesH(804, 1084, 494) +
    // conducto trasero
    rect(1090, 180, 70, 300, 'k', 4) +
    louvers +
    axis(740, 360, 1170, 360) +
    // calor
    path('M1000 534V500M1000 500l-5 9M1000 500l5 9', 'l t s') +
    path('M960 534V508M960 508l-5 9M960 508l5 9', 'l t s') +
    path('M1040 534V508M1040 508l-5 9M1040 508l5 9', 'l t s') +
    // --- piezas ---
    part('IL-SEC-004', rect(786, 164, 100, 20, 'm', 3) + rect(880, 166, 18, 16, 'f', 3)) +
    part(
      'IL-SEC-002',
      rect(1098, 242, 54, 16, 'f', 8) + circle(1125, 250, 20, 'k') + circle(1125, 250, 9, 'f'),
    ) +
    part('IL-SEC-001', rect(1006, 518, 9, 32, 'k', 3) + rect(994, 548, 33, 8, 'f', 1)) +
    part(
      'IL-SEC-003',
      rect(1076, 494, 22, 36, 'k', 2) +
        rect(1106, 494, 22, 36, 'k', 2) +
        rect(1068, 530, 78, 40, 'k', 4) +
        rect(1146, 542, 24, 16, 'k', 2),
    ) +
    // quemador
    rect(930, 550, 120, 14, 'k', 3) +
    ports
  )
}

// ---------------------------------------------------------------------------
// Composición
// ---------------------------------------------------------------------------
const doorW = (ox) =>
  path(`M${ox + 16} 226Q${ox - 54} 360 ${ox + 16} 494Z`, 'f') +
  path(`M${ox + 16} 246Q${ox - 30} 360 ${ox + 16} 474Z`, 'k')

const frame = rect(20, 20, W - 40, H - 40, 'l d') + line(20, 620, W - 20, 620, 'l')
const body = frame + washer() + doorW(80) + dryer() + doorW(760)

export const HOTSPOTS = [
  ['IL-CTL-001', 173, 129],
  ['IL-PTA-001', 130, 223],
  ['IL-PTA-002', 86, 208],
  ['IL-PTA-003', 86, 512],
  ['IL-CTL-004', 360, 152],
  ['IL-CTL-003', 449, 178],
  ['IL-CTL-002', 302, 538],
  ['IL-MOT-002', 513, 360],
  ['IL-MOT-001', 624, 430],
  ['IL-MOT-003', 480, 572],
  ['IL-AGU-001', 240, 583],
  ['IL-SEC-004', 836, 174],
  ['IL-SEC-002', 1125, 250],
  ['IL-SEC-001', 1010, 534],
  ['IL-SEC-003', 1098, 512],
].map(([sku, x, y], i) => ({
  sku,
  n: i + 1,
  x: Math.round((x / W) * 10000) / 100,
  y: Math.round((y / H) * 10000) / 100,
}))

const rawSvg = sheet({
  w: W,
  h: H,
  body,
  theme: 'plano',
  title: 'Plano de despiece de una lavadora y una secadora industriales',
  scope: '.plano-svg',
})

// CSP: la página no admite <style> en línea. Las reglas del plano salen a un CSS aparte
// (con los tokens de la marca, así el plano sigue a la paleta) y el SVG solo lleva atributos.
const inline = rawSvg.match(/<style>([\s\S]*?)<\/style>/)
if (!inline) throw new Error('El plano no trae <style>: revisa scripts/lib/draw.mjs')
const tokens = (css) =>
  css
    .replaceAll(
      'rgba(214,239,232,.10)',
      'color-mix(in srgb, var(--color-plano-100) 10%, transparent)',
    )
    .replaceAll('#D6EFE8', 'var(--color-plano-100)')
    .replaceAll('#0B3B3A', 'var(--color-plano)')
    .replaceAll('#FFC400', 'var(--color-senal)')
const css = `/* GENERADO por scripts/build-plano.mjs. No editar a mano. */
.plano-svg {
  color: var(--color-plano-100);
}
.plano-svg .plano-bg {
  fill: var(--color-plano);
}
${tokens(inline[1]).trim()}
`
const svg = rawSvg
  .replace(/<style>[\s\S]*?<\/style>\n?/, '')
  .replace('fill="#0B3B3A"', 'class="plano-bg"')
  .replaceAll('stroke="#D6EFE8"', 'stroke="currentColor"')
  .replace('stroke="rgba(214,239,232,.07)"', 'stroke="currentColor" stroke-opacity=".07"')

const outDir = resolve(root, 'src/features/home')
mkdirSync(outDir, { recursive: true })
writeFileSync(resolve(outDir, 'plano.svg'), svg)
writeFileSync(resolve(outDir, 'plano.generated.css'), css)
writeFileSync(
  resolve(outDir, 'plano-hotspots.generated.ts'),
  `// GENERADO por scripts/build-plano.mjs. No editar a mano.
// x e y en % del lienzo del plano (1200 × 700).
export const PLANO_RATIO = ${W} / ${H}
export const HOTSPOTS: { sku: string; n: number; x: number; y: number }[] = ${JSON.stringify(HOTSPOTS)}
`,
)
console.log('OK · plano de portada')
