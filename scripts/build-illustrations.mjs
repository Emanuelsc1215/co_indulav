// Genera los planos técnicos de los repuestos en public/parts/plano/*.svg
// Uso: node scripts/build-illustrations.mjs
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

import { sheet } from './lib/draw.mjs'
import { PARTS } from './lib/parts.mjs'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const out = resolve(root, 'public/parts/plano')
mkdirSync(out, { recursive: true })

for (const [sku, { title, body }] of Object.entries(PARTS)) {
  writeFileSync(resolve(out, `${sku}.svg`), sheet({ w: 320, h: 240, body, title }))
}
console.log(`OK · ${Object.keys(PARTS).length} ilustraciones en public/parts/plano`)
