// Bakes Figma SVG exports that contain feGaussianBlur (glows) into WebP bitmaps beside them.
// Chrome renders the SVG itself, so the bitmap matches what the browser drew. Then point the code at
// the .webp (tools/check-motion.mjs fails the build while a blurred .svg is still referenced).
//
//   node tools/bake-svg.mjs                    every blurred SVG under public/figma
//   node tools/bake-svg.mjs public/figma/x.svg one file
//
// Scale: glows (no hard edges) 1.5x, icons up to 64px 4x, up to 420px 3x, larger 2x.
import puppeteer from 'puppeteer-core'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const CHROME = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe'
const walk = (d, out = []) => { for (const f of fs.readdirSync(d)) { const p = path.join(d, f); fs.statSync(p).isDirectory() ? walk(p, out) : out.push(p) } return out }
const files = process.argv[2] ? [path.resolve(process.argv[2])]
  : walk(path.join(root, 'public/figma')).filter((f) => f.endsWith('.svg') && fs.readFileSync(f, 'utf8').includes('feGaussianBlur'))

const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--enable-gpu', '--allow-file-access-from-files'] })
const page = await browser.newPage()
await page.setViewport({ width: 4400, height: 4400, deviceScaleFactor: 1 })
const tmp = path.join(os.tmpdir(), 'bake-svg.html')
for (const f of files) {
  const svg = fs.readFileSync(f, 'utf8')
  const w = parseFloat(svg.match(/width="([\d.]+)"/)[1]), h = parseFloat(svg.match(/height="([\d.]+)"/)[1])
  const isGlow = /glow|atmosphere|corner|spot|wash/i.test(path.basename(f))
  const s = isGlow ? 1.5 : Math.max(w, h) <= 64 ? 4 : Math.max(w, h) <= 420 ? 3 : 2
  fs.writeFileSync(tmp, `<html><body style="margin:0;background:transparent"><img id="i" src="${pathToFileURL(f).href}" style="display:block;width:${Math.ceil(w * s)}px;height:${Math.ceil(h * s)}px"></body></html>`)
  await page.goto(pathToFileURL(tmp).href)
  await page.waitForFunction(() => { const i = document.getElementById('i'); return i.complete && i.naturalWidth > 0 })
  const dest = f.replace(/\.svg$/, '.webp')
  await (await page.$('#i')).screenshot({ path: dest, type: 'webp', quality: isGlow ? 86 : 92, omitBackground: true })
  console.log(`${path.relative(root, f)} @${s}x -> ${path.basename(dest)} ${(fs.statSync(dest).size / 1024).toFixed(1)}KB`)
}
await browser.close()
