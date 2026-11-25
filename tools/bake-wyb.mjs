// Bakes the soft copies of the "What you get back" layout 1 dashboard (WybHandOver.jsx) into WebP, one pair per study:
// public/home/wyb/dash-<id>-soft.webp (blur 10px) and dash-<id>-mid.webp (blur 3.33px), 1280x800 incl. the window's shadow.
// Live CSS blur on two full-size copies cost ~20% of frames while the blur lifts (animation.md §6.2: never animate blur,
// and keep the copies cheap). Re-run after changing the dashboard's copy or look:
//   npm run dev  (or any server on the app)   then   node tools/bake-wyb.mjs [http://localhost:5173/]
import puppeteer from 'puppeteer-core'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const url = process.argv[2] || 'http://localhost:5173/'
const exe = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find((p) => fs.existsSync(p))
const wait = (ms) => new Promise((r) => setTimeout(r, ms))
const ids = ['price', 'offers', 'ads', 'site']

const b = await puppeteer.launch({ executablePath: exe, defaultViewport: { width: 1440, height: 900, deviceScaleFactor: 2 } })
const p = await b.newPage()
await p.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]) // end states, no motion
await p.goto(url, { waitUntil: 'networkidle0' })
await p.evaluate(() => localStorage.removeItem('pl-layout-wyb'))
await p.reload({ waitUntil: 'networkidle0' })
await wait(800)
for (let k = 0; k < ids.length; k++) {
  await p.evaluate((k) => {
    const sec = document.querySelector('.ho-root')
    sec.scrollIntoView({ block: 'start' })
    document.querySelectorAll('.ho-tab')[k].click()
  }, k)
  await wait(1600)
  const shot = await p.evaluate(async () => {
    const st = document.createElement('style')
    st.id = 'bake'
    st.textContent = `html, body, #root, .hm-root, .hm-below, .hm-below-in, .ho-root, .wb-pin { background: transparent !important; }
      body * { visibility: hidden !important; } .ho-layer.is-sharp-l, .ho-layer.is-sharp-l * { visibility: visible !important; }
      .ho-dash { -webkit-mask-image: none !important; mask-image: none !important; }
      .ho-stack { transform: none !important; } .ho-layer.is-sharp-l { opacity: 1 !important; mix-blend-mode: normal !important; }`
    document.head.appendChild(st)
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))
    const r = document.querySelector('.ho-dash').getBoundingClientRect()
    return { x: Math.round(r.left), y: Math.round(r.top), width: Math.round(r.width), height: Math.round(r.height) }
  })
  const png = await p.screenshot({ clip: shot, omitBackground: true, encoding: 'base64' })
  // blur and downscale in the browser (canvas filter = the CSS blur it replaces), write WebP
  const out = await p.evaluate(async (b64) => {
    const img = new Image()
    img.src = 'data:image/png;base64,' + b64
    await img.decode()
    const make = (blur) => {
      const c = document.createElement('canvas')
      c.width = 1280; c.height = 800
      const ctx = c.getContext('2d')
      ctx.filter = `blur(${blur}px)`
      ctx.drawImage(img, 0, 0, 1280, 800)
      return c.toDataURL('image/webp', 0.82).split(',')[1]
    }
    return { soft: make(10), mid: make(3.33) }
  }, png)
  for (const kind of ['soft', 'mid']) fs.writeFileSync(path.join(root, 'public/home/wyb', `dash-${ids[k]}-${kind}.webp`), Buffer.from(out[kind], 'base64'))
  await p.evaluate(() => document.getElementById('bake')?.remove())
  console.log('baked', ids[k], JSON.stringify(shot), await p.evaluate(() => document.querySelector('.ho-win.is-sharp h3')?.textContent))
}
await b.close()
