// Captura la tienda real con distintas paletas para comparar direcciones de color.
// Sobrescribe solo los tokens de color (src/styles/main.css) sobre la app en marcha.
// Uso (con `npm run dev` activo): node scripts/design-options.mjs
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

import puppeteer from 'puppeteer-core'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const out = resolve(root, 'design-options')
mkdirSync(out, { recursive: true })
const BASE = process.env.BASE_URL ?? 'http://localhost:5173'

const cool = {
  'acero-50': '#f4f5f5',
  'acero-100': '#e8eaeb',
  'acero-200': '#d8dbdc',
  'acero-300': '#bfc4c6',
  'acero-500': '#6f777b',
  'acero-700': '#3e4549',
  tinta: '#0f1214',
  'tinta-suave': '#4d5559',
}

/** Cada paleta redefine los mismos tokens: verde de plano → campo de marca, amarillo → acento. */
const PALETTES = [
  {
    id: 'A-plano-verde',
    name: 'A · Plano verde (actual)',
    t: {},
    plano: '#0B3B3A',
    ink: '#D6EFE8',
    accent: '#FFC400',
  },
  {
    id: 'B-grafito-lima',
    name: 'B · Grafito y lima',
    t: {
      ...cool,
      plano: '#15181b',
      'plano-600': '#1f2428',
      'plano-400': '#4b555c',
      'plano-100': '#dfe5e8',
      senal: '#cfee3a',
      'senal-600': '#bcdb25',
      'senal-100': '#f1fbbd',
    },
    plano: '#15181b',
    ink: '#DFE5E8',
    accent: '#CFEE3A',
  },
  {
    id: 'C-vino-laton',
    name: 'C · Vino y latón',
    t: {
      'acero-50': '#f6f4f4',
      'acero-100': '#ebe7e7',
      'acero-200': '#dcd6d6',
      'acero-300': '#c4bcbc',
      'acero-500': '#7a7070',
      'acero-700': '#473f3f',
      tinta: '#1a1113',
      'tinta-suave': '#5a4f50',
      plano: '#3b1220',
      'plano-600': '#511a2d',
      'plano-400': '#7d3a50',
      'plano-100': '#f1dde0',
      senal: '#d8b45f',
      'senal-600': '#c49f48',
      'senal-100': '#f6ead0',
    },
    plano: '#3B1220',
    ink: '#F1DDE0',
    accent: '#D8B45F',
  },
  {
    id: 'D-pizarra-coral',
    name: 'D · Pizarra y coral',
    t: {
      ...cool,
      tinta: '#10181d',
      plano: '#22313b',
      'plano-600': '#2d4250',
      'plano-400': '#567485',
      'plano-100': '#dbe6ec',
      senal: '#ff7a59',
      'senal-600': '#f2663f',
      'senal-100': '#ffe0d6',
    },
    plano: '#22313B',
    ink: '#DBE6EC',
    accent: '#FF7A59',
  },
  {
    id: 'E-carbon-naranja',
    name: 'E · Carbón y naranja seguridad',
    t: {
      ...cool,
      plano: '#101112',
      'plano-600': '#1b1d1f',
      'plano-400': '#484c50',
      'plano-100': '#e6e8ea',
      senal: '#ff5a1f',
      'senal-600': '#ec4a10',
      'senal-100': '#ffd9c8',
    },
    plano: '#101112',
    ink: '#E6E8EA',
    accent: '#FF5A1F',
  },
]

const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(',')

const browser = await puppeteer.launch({
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true,
  args: ['--no-sandbox', '--allow-file-access-from-files'],
})

async function paint(page, p) {
  const css = `:root{${Object.entries(p.t)
    .map(([k, v]) => `--color-${k}:${v}`)
    .join(';')}}`
  await page.addStyleTag({ content: css })
  await page.evaluate(
    (o) => {
      // Los colores del plano están en la hoja <style> y en atributos (fill/stroke): se reescribe todo el SVG
      const box = document.querySelector('.plano-svg')
      if (box) {
        box.innerHTML = box.innerHTML
          .replace(/#D6EFE8/gi, o.ink)
          .replace(/#0B3B3A/gi, o.plano)
          .replace(/#FFC400/gi, o.accent)
          .replace(/rgba\(214,\s*239,\s*232/gi, `rgba(${o.inkRgb}`)
      }
    },
    { ink: p.ink, plano: p.plano, accent: p.accent, inkRgb: rgb(p.ink) },
  )
}

async function shoot(p, path, file, { w = 1440, h = 900, full = false, scrollTo } = {}) {
  const page = await browser.newPage()
  await page.setViewport({ width: w, height: h })
  await page.goto(`${BASE}${path}`, { waitUntil: 'networkidle0' })
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += 500) {
      scrollTo(0, y)
      await new Promise((r) => setTimeout(r, 100))
    }
    scrollTo(0, 0)
  })
  await new Promise((r) => setTimeout(r, 1300))
  await paint(page, p)
  if (scrollTo) await page.evaluate((s) => document.querySelector(s)?.scrollIntoView(), scrollTo)
  await new Promise((r) => setTimeout(r, 500))
  await page.screenshot({ path: resolve(out, file), fullPage: full })
  await page.close()
}

for (const p of PALETTES) {
  await shoot(p, '/', `${p.id}__1-portada.png`)
  await shoot(p, '/', `${p.id}__2-catalogo.png`, { scrollTo: '#catalogo' })
  await shoot(p, '/repuesto/IL-CTL-003', `${p.id}__3-ficha.png`)
  await shoot(p, '/admin/inventario', `${p.id}__4-admin.png`)
  console.log('OK', p.name)
}

// Tablero comparativo: la portada de cada paleta
const board = await browser.newPage()
await board.setViewport({ width: 1900, height: 1000 })
const html = `<body style="margin:0;padding:24px;background:#fff;font:600 20px system-ui;display:grid;grid-template-columns:repeat(2,1fr);gap:24px">${PALETTES.map((p) => `<figure style="margin:0"><figcaption style="margin-bottom:8px">${p.name}</figcaption><img style="width:100%;display:block;border:1px solid #ccc" src="${p.id}__1-portada.png"></figure>`).join('')}</body>`
writeFileSync(resolve(out, 'comparativa.html'), html)
await board.goto(`file:///${out.replace(/\\/g, '/')}/comparativa.html`)
await new Promise((r) => setTimeout(r, 800))
await board.screenshot({ path: resolve(out, 'comparativa-portadas.png'), fullPage: true })
await browser.close()
