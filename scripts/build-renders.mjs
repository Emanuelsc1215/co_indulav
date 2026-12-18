// Renderiza cada repuesto (modelos 3D de scripts/render) a public/parts/IL-XXX-000.webp.
// Usa Chrome instalado (puppeteer-core) y un servidor Vite temporal.
// Uso: node scripts/build-renders.mjs [SKU ...]
import { mkdirSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

import puppeteer from 'puppeteer-core'
import { createServer } from 'vite'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const out = resolve(root, 'public/parts')
mkdirSync(out, { recursive: true })

const CHROME = [
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
].find((p) => process.platform === 'win32' && p)

const ALL = [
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
  'IL-MOT-004',
  'IL-MOT-005',
  'IL-PTA-004',
  'IL-CTL-005',
  'IL-CTL-006',
  'IL-SEC-005',
  'IL-AGU-002',
  'IL-AGU-003',
  'IL-AGU-004',
]
const skus = process.argv.slice(2).length ? process.argv.slice(2) : ALL

const server = await createServer({
  root,
  configFile: false,
  logLevel: 'error',
  optimizeDeps: { entries: ['scripts/render/index.html'] },
  server: { port: 5199, strictPort: true },
})
await server.listen()
const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: true,
  args: [
    '--use-angle=swiftshader',
    '--enable-unsafe-swiftshader',
    '--ignore-gpu-blocklist',
    '--no-sandbox',
  ],
})
try {
  const page = await browser.newPage()
  page.on('pageerror', (e) => console.error('  pageerror:', e.message))
  page.on('console', (m) => m.type() === 'error' && console.error('  console:', m.text()))
  await page.setViewport({ width: 800, height: 600, deviceScaleFactor: 2 })
  for (const sku of skus) {
    await page.goto(`http://localhost:5199/scripts/render/index.html?sku=${sku}`, {
      waitUntil: 'load',
    })
    await page.waitForFunction('window.__ready === true', { timeout: 120000 })
    await page.screenshot({ path: resolve(out, `${sku}.webp`), type: 'webp', quality: 86 })
    console.log('OK', sku)
  }
} finally {
  await browser.close()
  await server.close()
}
