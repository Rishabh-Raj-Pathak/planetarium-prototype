import { useEffect, useRef, useState } from 'react'
import PIXEL_CELLS from './pixelCells.json'

/* Live pixels: makes the Figma pixel skies feel alive without changing them.
   A small, changing set of the existing pixels slowly brightens and fades with a
   soft blue glow (about 1 in 60 lit at a time, each 3–6 s). Nothing moves, so
   it reads as "live", not busy. Respects reduced motion and pauses when hidden.

   - <LivePixelOverlay src fit /> sits on top of a raster pixel image (stage, panel)
     and twinkles the pixels it finds in that image.
   - <PixelSkyField src /> redraws the Start screen's SVG pixel pattern at any
     width (mirror-tiled, Figma's radial mask re-applied), plus the same twinkle. */

const reduceMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

function useCanvasBox(ref, onSize) {
  useEffect(() => {
    const el = ref.current?.parentElement // measure the box the canvas fills, not the canvas
    if (!el) return
    const ro = new ResizeObserver(() => onSize(el.clientWidth, el.clientHeight))
    ro.observe(el)
    return () => ro.disconnect()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
}

/* Twinkle engine (compositor only). A few group layers fade 0 -> 1 -> 0 on a fixed CSS
   keyframe (opacity only, no var() in the keyframe, so it never falls back to the main thread).
   Each group holds a handful of static glowing dots; when a group's cycle ends (fully faded out)
   it is refilled with new pixels, so the sky keeps changing. 6 layers instead of one per pixel:
   one layer per twinkling pixel (and var() keyframes) was what kept the main thread and GPU busy. */
const GROUPS = 6
export function mountTwinkle(box, getCells, { count = 48, period = 4.8 } = {}) {
  const per = Math.max(1, Math.ceil(count / GROUPS))
  const fill = (g) => {
    const cells = getCells()
    g.textContent = ''
    if (!cells.length) return
    const frag = document.createDocumentFragment()
    for (let k = 0; k < per; k++) {
      // weighted pick: brighter source pixels twinkle more often
      let c = cells[(Math.random() * cells.length) | 0]
      for (let i = 0; i < 3 && Math.random() > c.w; i++) c = cells[(Math.random() * cells.length) | 0]
      const d = document.createElement('i')
      d.className = 'pl-tw-dot'
      d.style.cssText = `left:${c.x}px;top:${c.y}px;width:${c.s}px;height:${c.s}px;opacity:${(0.5 + Math.random() * 0.5).toFixed(2)}`
      frag.appendChild(d)
    }
    g.appendChild(frag)
  }
  const groups = []
  for (let i = 0; i < GROUPS; i++) {
    const g = document.createElement('div')
    g.className = 'pl-twg'
    const dur = period + (i % 3) * 0.9
    g.style.animationDuration = `${dur.toFixed(2)}s`
    g.style.animationDelay = `${(-(i / GROUPS) * dur).toFixed(2)}s`
    g.addEventListener('animationiteration', () => fill(g))
    box.appendChild(g)
    groups.push(g)
  }
  return { refill: () => groups.forEach(fill), destroy: () => groups.forEach((g) => g.remove()) }
}

function sizeCanvas(canvas, w, h) {
  // CSS zoom on large screens (useAppZoom) scales the box without changing devicePixelRatio
  const dpr = Math.min(2, window.devicePixelRatio || 1) * (window.__plZoom || 1)
  canvas._dpr = dpr
  canvas.width = Math.round(w * dpr)
  canvas.height = Math.round(h * dpr)
}

const loadImage = (src) => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src })

/* ---------- overlay on a raster pixel image ---------- */

// find lit pixel cells in a 2x image whose pixels are 2px squares on a 4px grid (8 source px)
async function scanRaster(src) {
  const img = await loadImage(src)
  const iw = img.naturalWidth, ih = img.naturalHeight
  const c = document.createElement('canvas')
  c.width = iw; c.height = ih
  const g = c.getContext('2d', { willReadFrequently: true })
  g.drawImage(img, 0, 0)
  const d = g.getImageData(0, 0, iw, ih).data
  const at = (x, y) => { const i = (y * iw + x) * 4; return [d[i], d[i + 1], d[i + 2], d[i + 3]] }
  const lum = (p) => (0.3 * p[0] + 0.59 * p[1] + 0.11 * p[2]) * (p[3] / 255)
  const scan = (ox, oy) => {
    const cells = []
    for (let y = oy; y + 6 < ih; y += 8) {
      for (let x = ox; x + 6 < iw; x += 8) {
        const diff = lum(at(x + 1, y + 1)) - lum(at(x + 5, y + 5)) // pixel vs the gap beside it
        if (diff > 14) cells.push({ sx: x, sy: y, w: Math.min(1, diff / 120) })
      }
    }
    return cells
  }
  // images aren't all on the same grid phase (the panel is shifted 4 source px), so use the phase with most hits
  let cells = []
  for (const [ox, oy] of [[0, 0], [4, 0], [0, 4], [4, 4]]) {
    const c = scan(ox, oy)
    if (c.length > cells.length) cells = c
  }
  return { iw, ih, cells }
}

/* Compositor-only twinkle on top of a raster pixel image (panel, stage), via mountTwinkle.
   fit: 'cover-top' (object-cover object-top), 'width-bottom' (w-full h-auto, bottom aligned)
   exclude(x, y, w, h) -> true drops cells (e.g. under the browser window, where they'd be hidden). */
export function LivePixelOverlay({ src, fit = 'cover-top', className = '', share = 1 / 36, max = 72, min = 10, exclude }) {
  const ref = useRef(null)
  const state = useRef({ scan: null, cells: [], w: 0, h: 0 })

  const layout = () => {
    const box0 = ref.current
    if (box0 && (!state.current.w || !state.current.h)) { state.current.w = box0.clientWidth; state.current.h = box0.clientHeight }
    const { scan, w, h } = state.current
    if (!scan || !w || !h) return
    let k, ox = 0, oy = 0
    if (fit === 'width-bottom') { k = w / scan.iw; oy = h - scan.ih * k }
    else { k = Math.max(w / scan.iw, h / scan.ih); ox = (w - scan.iw * k) / 2 }
    const s = Math.max(2, Math.round(4 * k)) // a 2px square at the Figma scale
    state.current.cells = scan.cells
      .map((c) => ({ x: Math.round(ox + c.sx * k), y: Math.round(oy + c.sy * k), s, w: c.w }))
      .filter((c) => c.x > -4 && c.y > -4 && c.x < w && c.y < h && !(exclude && exclude(c.x, c.y, w, h)))
    const box = ref.current
    if (!box || !state.current.cells.length) return
    const want = Math.max(min, Math.min(max, Math.round(state.current.cells.length * share)))
    if (!state.current.tw) state.current.tw = mountTwinkle(box, () => state.current.cells, { count: want })
    state.current.tw.refill()
  }

  useEffect(() => {
    const box = ref.current
    if (!box) return
    const ro = new ResizeObserver(() => { state.current.w = box.clientWidth; state.current.h = box.clientHeight; layout() })
    ro.observe(box)
    return () => { ro.disconnect(); state.current.tw?.destroy(); state.current.tw = null }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (reduceMotion()) return
    let alive = true
    const pre = PIXEL_CELLS[src] // precomputed by tools/pixel_cells.py: no image read on mount
    const got = pre ? Promise.resolve({ iw: pre.iw, ih: pre.ih, cells: pre.cells.map(([sx, sy, w]) => ({ sx, sy, w })) }) : scanRaster(src)
    got.then((scan) => { if (alive) { state.current.scan = scan; layout() } }).catch(() => {})
    return () => { alive = false }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [src, fit])

  return <div ref={ref} aria-hidden className={`absolute inset-0 overflow-hidden pointer-events-none ${className}`} />
}

/* ---------- Start screen pixel sky (SVG pattern, any width) ---------- */

const SKY_W = 1042, SKY_H = 360
// Figma mask: radial at (521,180), radii 840.323 x 163.636; alpha 0.08 → 0.3 at 45% → 1 at the edge
function skyMask(x, y, w) {
  const rx = 840.323 * (w / SKY_W)
  const d = Math.hypot((x - w / 2) / rx, (y - 180) / 163.636)
  if (d <= 0.45) return 0.08 + (0.3 - 0.08) * (d / 0.45)
  if (d <= 1) return 0.3 + 0.7 * ((d - 0.45) / 0.55)
  return 1
}

async function parseSky(src) {
  const text = await fetch(src).then((r) => r.text())
  const doc = new DOMParser().parseFromString(text, 'image/svg+xml')
  const px = []
  doc.querySelectorAll('path').forEach((p) => {
    const fill = p.getAttribute('fill') || '#5EABFF'
    const op = parseFloat(p.getAttribute('fill-opacity') || '1')
    const re = /M(-?[\d.]+) (-?[\d.]+)H/g
    let m
    const dAttr = p.getAttribute('d') || ''
    while ((m = re.exec(dAttr))) {
      const x = +m[1], y = +m[2]
      if (x >= 0 && x < SKY_W && y >= 0 && y < SKY_H) px.push({ x, y, fill, op })
    }
  })
  return px
}

// sky pixels bucketed for the sweep's lit copy (alpha = the pixel's masked strength)
const SWEEP_PALETTE = [0.03, 0.06, 0.1, 0.16, 0.24]
// one wide window with a soft gradient mask: no visible slice edges, and only one lit copy in memory
const SKY_SWEEP = [0.9]
function sweepPx(px, w) {
  const out = []
  const tiles = Math.ceil(w / SKY_W)
  for (let t = 0; t < tiles; t++) {
    for (const p of px) {
      const x = t % 2 === 0 ? t * SKY_W + p.x : (t + 1) * SKY_W - p.x - 2
      if (x >= w) continue
      const a = p.op * skyMask(x, p.y, w)
      if (a < 0.01) continue
      let c = 0
      for (let i = 0; i < SWEEP_PALETTE.length; i++) if (a >= SWEEP_PALETTE[i]) c = i
      out.push([x, p.y, c])
    }
  }
  return out
}

export function PixelSkyField({ src, className = '' }) {
  const base = useRef(null)
  const live = useRef(null)
  const state = useRef({ px: null, cells: [], w: 0 })
  const [sweep, setSweep] = useState(null)

  const draw = () => {
    const { px, w } = state.current
    const cv = base.current
    if (!px || !w || !cv) return
    const ctx = cv.getContext('2d')
    const dpr = cv._dpr || 1
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.clearRect(0, 0, w, SKY_H)
    const cells = []
    const tiles = Math.ceil(w / SKY_W)
    for (let t = 0; t < tiles; t++) {
      for (const p of px) {
        // mirror every other tile so the seams line up
        const x = t % 2 === 0 ? t * SKY_W + p.x : (t + 1) * SKY_W - p.x - 2
        if (x >= w) continue
        const a = p.op * skyMask(x, p.y, w)
        if (a < 0.01) continue
        ctx.globalAlpha = a
        ctx.fillStyle = p.fill
        ctx.fillRect(x, p.y, 2, 2)
        if (a > 0.06) cells.push({ x, y: p.y, s: 2, w: Math.min(1, a * 3) })
      }
    }
    ctx.globalAlpha = 1
    state.current.cells = cells
    // the sweep's lit copy: the same pixels at the same strength (white, see PixelSweep)
    setSweep({ w, h: SKY_H, size: 2, palette: SWEEP_PALETTE.map((op) => ['#fff', op]), px: sweepPx(px, w) })
  }

  useCanvasBox(base, (w) => {
    if (!base.current) return // a resize callback can land after unmount
    state.current.w = w
    sizeCanvas(base.current, w, SKY_H)
    draw()
    state.current.tw?.refill()
  })

  useEffect(() => {
    let alive = true
    parseSky(src).then((px) => {
      if (!alive) return
      state.current.px = px
      draw()
      if (!reduceMotion() && live.current) {
        const n = Math.min(60, Math.round(state.current.cells.length / 45))
        state.current.tw = mountTwinkle(live.current, () => state.current.cells, { count: Math.max(12, n), period: 5.2 })
        state.current.tw.refill()
      }
    }).catch(() => {})
    return () => { alive = false; state.current.tw?.destroy(); state.current.tw = null }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [src])

  return (
    <div aria-hidden className={`absolute left-0 top-0 w-full h-[360px] pointer-events-none ${className}`}>
      <canvas ref={base} className="absolute left-0 top-0 w-full h-[360px]" />
      {sweep && (
        /* Start only: a slow pass of starlight through the sky pixels, on a loop. Each pass still
           takes 11s (duration x travel); Nov 22 cut the rest between passes from 9s to 1s and the
           first-pass wait from 2.4s to none, so the light is always moving. Never runs on Setup. */
        <div className="absolute inset-0 opacity-60">
          <PixelSweep data={sweep} className="left-0 top-0 w-full h-[360px]" duration={12000} travel={11000 / 12000} delay={0} tint="#ffffff" slice={0.22} steps={SKY_SWEEP} soft />
        </div>
      )}
      <div ref={live} className="absolute left-0 top-0 w-full h-[360px]" />
    </div>
  )
}

/* ---------- Pixel pattern on a canvas (panel) ----------
   The Figma pixel pattern (panelPixels.json, from tools/panel_pixels.py) drawn once at the exact
   device-pixel size of its box, so it stays crisp at any panel scale and costs nothing per frame.
   As an SVG <img> (~4000 subpaths) it cost the GPU ~250ms to rasterise on entering Setup. */
function devicePixelScale(el) {
  const r = el.getBoundingClientRect()
  const ancestor = el.offsetWidth ? r.width / el.offsetWidth : 1 // the panel box is scaled by CSS
  return ancestor * Math.min(2, window.devicePixelRatio || 1)
}

function drawPixels(canvas, data, { bright = false, tint = '#d6e9ff' } = {}) {
  const k = devicePixelScale(canvas)
  const W = Math.round(data.w * k), H = Math.round(data.h * k)
  if (canvas.width !== W) canvas.width = W
  if (canvas.height !== H) canvas.height = H
  const ctx = canvas.getContext('2d')
  ctx.clearRect(0, 0, W, H)
  const s = Math.max(1, Math.round(data.size * k))
  for (let p = 0; p < data.palette.length; p++) {
    const [fill, op] = data.palette[p]
    ctx.fillStyle = bright ? tint : fill
    ctx.globalAlpha = bright ? Math.min(0.85, op * 3.4) : op
    for (const [x, y, c] of data.px) if (c === p) ctx.fillRect(Math.round(x * k), Math.round(y * k), s, s)
  }
  ctx.globalAlpha = 1
}

export function PixelCanvas({ data, className = '' }) {
  const ref = useRef(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    let raf = 0
    const draw = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => drawPixels(el, data)) }
    draw()
    const ro = new ResizeObserver(draw)
    ro.observe(el)
    window.addEventListener('resize', draw)
    return () => { ro.disconnect(); window.removeEventListener('resize', draw); cancelAnimationFrame(raf) }
  }, [data])
  return <canvas ref={ref} aria-hidden className={`absolute pointer-events-none ${className}`} data-name="pixel pattern" />
}

/* Light sweep through the pixel pattern without a mask: a band of 3 clipped windows (soft, bright,
   soft) slides across while the bright copy inside each window slides the other way by the same
   amount, so the pixels stay put and only light up as the band passes. Every moving part is a
   transform played by the compositor (WAAPI, shared start time), so nothing re-rasters.
   (The old version masked a moving gradient with the pixel image: the mask re-composited every frame.) */
const SWEEP = [0.4, 0.9, 0.4] // slice opacities: a stepped soft edge
export function PixelSweep({ data, className = '', duration = 10000, travel = 0.7, delay = 0, tint, slice: sliceShare = 0.12, steps = SWEEP, soft = false }) {
  const box = useRef(null)
  useEffect(() => {
    const el = box.current
    if (!el || reduceMotion()) return
    let anims = []
    const start = () => {
      anims.forEach((a) => a.cancel())
      anims = []
      const W = el.clientWidth
      if (!W) return
      const slice = Math.round(W * sliceShare)
      const from = -slice * steps.length, to = W
      const t0 = document.timeline.currentTime
      const opts = { duration, iterations: Infinity, easing: 'linear', fill: 'backwards' }
      const ease = 'cubic-bezier(0.45, 0, 0.55, 1)'
      el.querySelectorAll('[data-win]').forEach((win, i) => {
        const inner = win.firstChild
        drawPixels(inner, data, { bright: true, tint })
        const a = win.animate([
          { transform: `translate3d(${from + i * slice}px,0,0)`, easing: ease },
          { transform: `translate3d(${to + i * slice}px,0,0)`, offset: travel },
          { transform: `translate3d(${to + i * slice}px,0,0)` },
        ], opts)
        const b = inner.animate([
          { transform: `translate3d(${-from - i * slice}px,0,0)`, easing: ease },
          { transform: `translate3d(${-to - i * slice}px,0,0)`, offset: travel },
          { transform: `translate3d(${-to - i * slice}px,0,0)` },
        ], opts)
        a.startTime = b.startTime = t0 + delay
        anims.push(a, b)
      })
    }
    // the sweep is ambient: start it once the screen has settled, not on its first frame
    // (drawing the 3 bright copies is ~4k rects each and would add to the mount)
    const ric = window.requestIdleCallback || ((f) => setTimeout(f, 400))
    const cic = window.cancelIdleCallback || clearTimeout
    let ro
    const id = ric(() => { ro = new ResizeObserver(start); ro.observe(el) }, { timeout: 1200 }) // observe() fires once right away
    return () => { cic(id); ro?.disconnect(); anims.forEach((a) => a.cancel()) }
  }, [data, duration, travel, delay, tint, sliceShare, steps, soft])
  return (
    <div ref={box} aria-hidden className={`absolute overflow-hidden pointer-events-none ${className}`}>
      {steps.map((o, i) => (
        <div key={i} data-win="" className="absolute top-0 h-full overflow-hidden" style={{ left: 0, width: `${sliceShare * 100}%`, opacity: o, willChange: 'transform', ...(soft ? { maskImage: 'linear-gradient(to right, transparent, #000 50%, transparent)' } : null) }}>
          <canvas className="absolute left-0 top-0 h-full max-w-none" style={{ width: `${100 / sliceShare}%`, willChange: 'transform' }} />
        </div>
      ))}
    </div>
  )
}
