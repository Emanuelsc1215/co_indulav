// Captura las pantallas del README con Chrome sin cabeza (puppeteer-core).
// Uso: node scripts/build-screens.mjs [URL_BASE]   (por defecto, la app en local: http://localhost:5173)
// Salida: docs/screens/*.jpg
import { mkdirSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

import puppeteer from 'puppeteer-core'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const out = resolve(root, 'docs/screens')
mkdirSync(out, { recursive: true })

const base = (process.argv[2] ?? 'http://localhost:5173').replace(/\/$/, '')
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe'

const browser = await puppeteer.launch({ executablePath: CHROME, headless: true })
try {
  const page = await browser.newPage()
  await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 })
  const shot = (name, opts = {}) =>
    page.screenshot({ path: resolve(out, `${name}.jpg`), type: 'jpeg', quality: 84, ...opts })
  const settle = (ms = 900) => new Promise((r) => setTimeout(r, ms))

  // Portada
  await page.goto(`${base}/`, { waitUntil: 'networkidle0' })
  await settle(1200)
  await shot('01-portada')

  // Catálogo
  await page.goto(`${base}/#catalogo`, { waitUntil: 'networkidle0' })
  await settle(1500)
  await shot('02-catalogo')

  // Ficha de producto
  await page.goto(`${base}/repuesto/IL-MOT-004`, { waitUntil: 'networkidle0' })
  await settle(1200)
  await shot('03-ficha')

  // Cotización: añade dos piezas y abre el panel
  await page.goto(`${base}/#catalogo`, { waitUntil: 'networkidle0' })
  await settle(1000)
  const add = await page.$$('button[aria-label^="Agregar"]')
  for (const b of add.slice(0, 3)) {
    await b.click()
    await settle(150)
  }
  await page.click('button[aria-label^="Abrir la cotización"]')
  await settle(900)
  await shot('04-cotizacion')

  // Documento de cotización
  await page.goto(`${base}/cotizacion`, { waitUntil: 'networkidle0' })
  await settle(1200)
  await shot('05-documento')

  // Panel de inventario
  await page.goto(`${base}/admin/inventario`, { waitUntil: 'networkidle0' })
  await settle(1200)
  await shot('06-inventario')

  console.log('OK', out)
} finally {
  await browser.close()
}
