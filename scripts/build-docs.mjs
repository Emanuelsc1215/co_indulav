// Genera el PDF de la documentación técnica a partir de docs/DOCUMENTACION.md.
// Uso: node scripts/build-docs.mjs
// Salida: docs/InduLav-Documentacion-Tecnica.pdf  (requiere Chrome instalado)
import { readFileSync, unlinkSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

import { marked } from 'marked'
import puppeteer from 'puppeteer-core'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const docs = resolve(root, 'docs')
const url = (...p) => pathToFileURL(resolve(root, ...p)).href
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe'

const source = readFileSync(resolve(docs, 'DOCUMENTACION.md'), 'utf8')
// La portada se compone aparte: se descarta el título y la ficha inicial
const body = source.slice(source.indexOf('\n---\n') + 5)

const slug = (text) =>
  text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')

const toc = []
const renderer = new marked.Renderer()
renderer.heading = ({ tokens, depth }) => {
  const text = tokens.map((t) => t.raw ?? t.text ?? '').join('')
  const id = slug(text)
  if (depth === 2) toc.push({ id, text })
  return `<h${depth} id="${id}">${marked.Parser.parseInline(tokens)}</h${depth}>`
}
const content = marked.parse(body, { renderer, gfm: true })

const html = `<!doctype html>
<html lang="es"><head><meta charset="utf-8"><base href="${pathToFileURL(docs + '/').href}">
<title>InduLav · Documentación técnica</title>
<style>
@font-face{font-family:Spectral;font-weight:400;src:url(${url('node_modules/@fontsource/spectral/files/spectral-latin-400-normal.woff2')})}
@font-face{font-family:Spectral;font-weight:500;src:url(${url('node_modules/@fontsource/spectral/files/spectral-latin-500-normal.woff2')})}
@font-face{font-family:Schibsted;font-weight:400 700;src:url(${url('node_modules/@fontsource-variable/schibsted-grotesk/files/schibsted-grotesk-latin-wght-normal.woff2')})}
@font-face{font-family:GeistMono;font-weight:400 700;src:url(${url('node_modules/@fontsource-variable/geist-mono/files/geist-mono-latin-wght-normal.woff2')})}
@page{size:A4;margin:18mm 16mm 20mm}
@page :first{margin:0}
*{box-sizing:border-box}
html{font-family:Schibsted,sans-serif;font-size:10pt;line-height:1.5;color:#0c1718}
body{margin:0}
.cover{height:297mm;background:#0b3b3a;color:#f3f5f4;padding:26mm 22mm;display:flex;flex-direction:column;justify-content:space-between;break-after:page}
.cover img.logo{width:78mm}
.cover h1{font-family:Spectral,serif;font-weight:400;font-size:40pt;line-height:1.04;letter-spacing:-.02em;margin:0 0 8mm}
.cover .bar{width:26mm;height:1.6mm;background:#ffc400;margin:0 0 8mm}
.cover p{font-size:13pt;color:#d6efe8;max-width:130mm;margin:0}
.cover dl{display:grid;grid-template-columns:34mm 1fr;gap:2.5mm 6mm;font-size:10pt;margin:0}
.cover dt{color:#ffc400;font-weight:600}.cover dd{margin:0;color:#f3f5f4}
.toc{break-after:page;padding-top:6mm}
.toc h2{border:0;font-size:22pt;margin:0 0 6mm}
.toc ol{list-style:none;padding:0;margin:0;font-size:11.5pt}
.toc li{padding:2.2mm 0;border-bottom:1px solid #d6dcdb}
.toc a{color:#0c1718;text-decoration:none}
h1,h2,h3,h4{font-family:Spectral,serif;font-weight:500;letter-spacing:-.012em;break-after:avoid}
h2{font-size:20pt;line-height:1.1;margin:11mm 0 4mm;padding-top:4mm;border-top:2px solid #0c1718}
h3{font-size:13.5pt;margin:7mm 0 2.5mm}
p{margin:0 0 3mm}
a{color:#0b3b3a}
hr{border:0;border-top:1px solid #d6dcdb;margin:5mm 0}
code{font-family:GeistMono,monospace;font-size:8.6pt;background:#e7ebea;padding:.3mm 1.2mm;border-radius:1mm}
pre{background:#0c1718;color:#f3f5f4;padding:4mm;border-radius:1.5mm;overflow:hidden;break-inside:avoid;font-size:8.4pt;line-height:1.45}
pre code{background:none;padding:0;color:inherit;font-size:inherit;white-space:pre-wrap}
table{border-collapse:collapse;width:100%;margin:3mm 0 5mm;font-size:8.8pt;break-inside:auto}
thead{display:table-header-group}
tr{break-inside:avoid}
th{background:#0b3b3a;color:#fff;text-align:left;font-weight:600;padding:1.8mm 2.4mm}
th code{background:rgba(255,255,255,.2);color:#fff}
td{padding:1.8mm 2.4mm;border-bottom:1px solid #d6dcdb;vertical-align:top}
tbody tr:nth-child(even) td{background:#f3f5f4}
table:first-of-type th{background:transparent}
img{max-width:100%;border:1px solid #d6dcdb;border-radius:1.5mm;display:block;margin:3mm 0 5mm;break-inside:avoid}
blockquote{margin:3mm 0;padding:2mm 4mm;border-left:1mm solid #ffc400;background:#fff8dc}
ul,ol{margin:0 0 3mm;padding-left:6mm}
li{margin-bottom:1mm}
strong{font-weight:600}
</style></head><body>
<section class="cover">
  <img class="logo" src="${url('public/brand/indulav-logo-reverse.svg')}" alt="InduLav">
  <div>
    <div class="bar"></div>
    <h1>Documentación técnica<br>y funcional</h1>
    <p>Catálogo de repuestos para lavandería industrial con gestión de stock y asistente de IA.</p>
  </div>
  <dl>
    <dt>Versión</dt><dd>1.0 · 17 de diciembre de 2026</dd>
    <dt>Aplicación</dt><dd>co-indulav.vercel.app</dd>
    <dt>Repositorio</dt><dd>github.com/Emanuelsc1215/co_indulav</dd>
    <dt>Contexto</dt><dd>Prueba técnica de Lavanti · Desarrollador Full Stack Junior</dd>
    <dt>Stack</dt><dd>Vue 3 · TypeScript · Tailwind CSS 4 · Supabase · Gemini · Vercel</dd>
  </dl>
</section>
<section class="toc"><h2>Contenido</h2><ol>${toc.map((t) => `<li><a href="#${t.id}">${t.text}</a></li>`).join('')}</ol></section>
${content}
</body></html>`

const tmp = resolve(docs, '.docs.tmp.html')
writeFileSync(tmp, html)
const browser = await puppeteer.launch({ executablePath: CHROME, headless: true })
try {
  const page = await browser.newPage()
  await page.goto(pathToFileURL(tmp).href, { waitUntil: 'networkidle0' })
  await page.evaluate(() => document.fonts.ready)
  await page.pdf({
    path: resolve(docs, 'InduLav-Documentacion-Tecnica.pdf'),
    format: 'A4',
    printBackground: true,
    preferCSSPageSize: true,
    displayHeaderFooter: true,
    headerTemplate: '<span></span>',
    footerTemplate:
      '<div style="width:100%;font:8px Helvetica,Arial,sans-serif;color:#6c7a79;padding:0 16mm;display:flex;justify-content:space-between"><span>InduLav · Documentación técnica v1.0</span><span><span class="pageNumber"></span> / <span class="totalPages"></span></span></div>',
  })
  console.log('OK docs/InduLav-Documentacion-Tecnica.pdf')
} finally {
  await browser.close()
  unlinkSync(tmp)
}
