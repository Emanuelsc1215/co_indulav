// Genera la imagen de vista previa para redes sociales (Open Graph / Twitter).
// Usa Chrome instalado (puppeteer-core). Uso: node scripts/build-og.mjs
// Salida: public/og-image.png (1200x630)
import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

import puppeteer from 'puppeteer-core'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const url = (...p) => pathToFileURL(resolve(root, ...p)).href

const CHROME = [
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
][0]

const logo = readFileSync(resolve(root, 'public/brand/indulav-logo-reverse.svg'), 'utf8')
const tiles = ['IL-MOT-001', 'IL-PTA-001', 'IL-CTL-001', 'IL-SEC-001']

const html = `<!doctype html>
<html><head><meta charset="utf-8"><style>
@font-face{font-family:Spectral;font-weight:500;src:url(${url('node_modules/@fontsource/spectral/files/spectral-latin-500-normal.woff2')})}
@font-face{font-family:Schibsted;font-weight:500;src:url(${url('node_modules/@fontsource/schibsted-grotesk/files/schibsted-grotesk-latin-500-normal.woff2')})}
@font-face{font-family:Schibsted;font-weight:700;src:url(${url('node_modules/@fontsource/schibsted-grotesk/files/schibsted-grotesk-latin-700-normal.woff2')})}
*{box-sizing:border-box;margin:0}
body{width:1200px;height:630px;background:#0B3B3A;color:#F3F5F4;font-family:Schibsted,sans-serif;position:relative;overflow:hidden}
.glow{position:absolute;inset:0;background:radial-gradient(900px 500px at 85% 20%,rgba(255,255,255,.09),transparent 70%)}
.left{position:absolute;left:72px;top:72px;bottom:72px;width:560px;display:flex;flex-direction:column;justify-content:space-between}
.logo svg{width:330px;height:auto;display:block}
h1{font-family:Spectral,serif;font-weight:500;font-size:62px;line-height:1.08;letter-spacing:-.01em}
.bar{width:84px;height:6px;background:#FFC400;border-radius:3px;margin:28px 0 22px}
p{font-size:25px;line-height:1.4;color:rgba(243,245,244,.82);font-weight:500}
.tag{font-size:19px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:#FFC400}
.grid{position:absolute;right:64px;top:64px;width:448px;display:grid;grid-template-columns:1fr 1fr;gap:16px}
.grid div{aspect-ratio:1/1.12;border-radius:18px;overflow:hidden;background:#E9EEED;box-shadow:0 18px 40px rgba(0,0,0,.35)}
.grid div:nth-child(even){transform:translateY(40px)}
.grid img{width:100%;height:100%;object-fit:cover}
</style></head><body>
<div class="glow"></div>
<div class="left">
  <div class="logo">${logo}</div>
  <div>
    <h1>Repuestos para lavandería industrial</h1>
    <div class="bar"></div>
    <p>Existencias al día y un asistente que te ayuda a elegir la pieza.</p>
  </div>
  <div class="tag">co-indulav.vercel.app</div>
</div>
<div class="grid">${tiles.map((t) => `<div><img src="${url(`public/parts/${t}.webp`)}"></div>`).join('')}</div>
</body></html>`

const tmp = resolve(root, 'scripts/.og.tmp.html')
writeFileSync(tmp, html)
const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: true,
  args: ['--no-sandbox', '--allow-file-access-from-files'],
})
try {
  const page = await browser.newPage()
  await page.setViewport({ width: 1200, height: 630, deviceScaleFactor: 1 })
  await page.goto(pathToFileURL(tmp).href, { waitUntil: 'networkidle0' })
  await page.evaluate(() => document.fonts.ready)
  await page.screenshot({ path: resolve(root, 'public/og-image.png'), type: 'png' })
  console.log('OK public/og-image.png')
} finally {
  await browser.close()
  try {
    ;(await import('node:fs')).unlinkSync(tmp)
  } catch {}
}
