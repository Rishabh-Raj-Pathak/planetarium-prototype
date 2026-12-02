/* Motion for "Four reasons: the trip" (Trip.jsx). Everything is a pure function of the scroll inside the pin (P, 0 to
   PIN hundredths of a screen), so going back plays it backwards and nothing can drift (animation.md 1.6). The page's
   calm scrolling (smoothScroll.js) eases the wheel; this reads its position for the frame (`root.__smooth.at`), so
   the trip never draws a frame behind the page.

   One frame loop while the section is near the screen (stopped off screen, in hidden tabs, and when nothing changed):
   - every keyed element (data-k) gets transform + opacity from its tracks in tripData.js, and the camera's x for the
     stops that ride the track. Written only when they change; elements at 0 opacity are hidden.
   - the word row slides to the current word; the current word is white, the next one waits at 16%.
   - the dots of the public posts are one canvas (CPU-backed, so its first frame doesn't build a GPU pipeline): four
     clusters that drift in, shimmer at rest, then fall along arcs onto the track and gather into the audience node.
   Transform and opacity only (animation.md 10); the counters and typing are written straight to the DOM. */

import { ANSWERS, CAM, HEAD_ON, K, LITS, NODE_X, PIN, PLAY, PROMPT, RULER_X, STOP_AT, TOPICS, WORD_AT, stopOf } from './tripData.js'

export const still = () => typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

/* ---- curves (animation.md 2) */
function bezier(x1, y1, x2, y2) {
  const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx
  const cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by
  const sx = (t) => ((ax * t + bx) * t + cx) * t
  const sy = (t) => ((ay * t + by) * t + cy) * t
  const dx = (t) => (3 * ax * t + 2 * bx) * t + cx
  return (x) => {
    if (x <= 0) return 0
    if (x >= 1) return 1
    let t = x
    for (let i = 0; i < 8; i++) {
      const e = sx(t) - x
      if (Math.abs(e) < 1e-6) return sy(t)
      const d = dx(t)
      if (Math.abs(d) < 1e-6) break
      t -= e / d
    }
    let lo = 0, hi = 1
    t = x
    for (let i = 0; i < 30; i++) { const v = sx(t); if (Math.abs(v - x) < 1e-6) break; if (v < x) lo = t; else hi = t; t = (lo + hi) / 2 }
    return sy(t)
  }
}
const EASE = {
  lin: (t) => t,
  out: bezier(0.22, 1, 0.36, 1), // --ease-out
  fadeIn: bezier(0.25, 0.46, 0.45, 0.94),
  accel: bezier(0.4, 0, 1, 1), // leaving
  settle: bezier(0.45, 0, 0.55, 1),
  sway: bezier(0.37, 0, 0.63, 1),
  travel: bezier(0.45, 0, 0.25, 1), // sets off from rest, travels, settles
  pop: bezier(0.3, 1.4, 0.5, 1), // a small pop: about a pixel past
}
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x))
const lerp = (a, b, t) => a + (b - a) * t
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t) }
function sample(track, p, def) {
  if (!track) return def
  if (p <= track[0][0]) return track[0][1]
  for (let i = 1; i < track.length; i++) {
    const [p1, v1, e] = track[i]
    if (p <= p1) {
      const [p0, v0] = track[i - 1]
      return v0 + (v1 - v0) * (EASE[e] || EASE.lin)(p1 === p0 ? 1 : (p - p0) / (p1 - p0))
    }
  }
  return track[track.length - 1][1]
}
const span = (p, a, b, e = 'lin') => EASE[e](clamp((p - a) / (b - a)))

// seeded random (mulberry32): the same sky of dots on every visit
function seeded(n) { let a = n >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 } }
const gauss = (r) => { let s = 0; for (let i = 0; i < 4; i++) s += r(); return (s - 2) / 0.58 }

/* ---- the dots of the public posts, in world px (they land on the node's centre, NODE_X) */
function makeDots() {
  const r = seeded(437)
  const dots = []
  TOPICS.forEach((t, k) => {
    const streams = [-2, -1, 0, 1, 2].map((s) => t.cx + s * t.sx * 0.5 + (r() - 0.5) * 10)
    const add = (n, spread, haze) => {
      for (let i = 0; i < n; i++) {
        const hx = t.cx + gauss(r) * t.sx * spread, hy = t.cy + gauss(r) * t.sy * spread
        const q = r()
        const size = haze ? 2 : q < 0.68 ? 2 : q < 0.94 ? 3 : 4
        const w = r() * 0.45 // a little toward white
        const rgb = t.c.map((c) => Math.round(c + (255 - c) * w))
        // the stream it falls along: the nearest of five columns under the cluster, sometimes the next one
        let sIdx = 0, best = 1e9
        streams.forEach((s, j) => { const d = Math.abs(s - hx) + r() * 24; if (d < best) { best = d; sIdx = j } })
        const sx = streams[sIdx]
        const ny = 640, nx = NODE_X - 4 + r() * 6
        dots.push({
          k, hx, hy, size, rgb: `rgb(${rgb.join(',')})`,
          a: haze ? 0.1 + r() * 0.2 : 0.3 + r() * 0.55,
          // a cubic from home: drops toward its stream, curves onto the track, slides into the node
          p1x: lerp(hx, sx, 0.92), p1y: hy + (ny - hy) * 0.72,
          p2x: lerp(sx, nx, 0.42), p2y: ny - 1,
          nx, ny,
          d: 0.5 * (r() * 0.75 + clamp(Math.abs(hx - NODE_X) / 600) * 0.25),
          ph: r() * Math.PI * 2, f: 0.6 + r() * 1.4,
        })
      }
    }
    add(150, 1, false)
    add(36, 2.1, true)
  })
  return dots
}
const TRAIL = [1, 0.55, 0.32, 0.18, 0.08]
const cubic = (a, b, c, d, t) => { const m = 1 - t; return m * m * m * a + 3 * m * m * t * b + 3 * m * t * t * c + t * t * t * d }

// when each answer lands: the playhead (ruler px) has passed its column, lower rows first
const LAND = ANSWERS.map(([x, y]) => x + 6 + ((84 - y) / 14) * 8)
const word = (d) => (d <= -1 ? 0 : d < 0 ? Math.max(0, 1 + d * 1.6) : d <= 1 ? lerp(1, 0.16, d) : d < 2 ? lerp(0.16, 0, d - 1) : 0)

export function startTrip({ root, pin, onStop }) {
  const scroller = root.closest('.hm-root') || document.scrollingElement
  const stage = pin.querySelector('.tr-stage')
  const sky = pin.querySelector('.tr-sky')
  const track = pin.querySelector('.tr-track')
  const canvas = pin.querySelector('.tr-dots')
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  const navFill = pin.querySelector('.tr-nav-fill')
  const navFillIn = navFill.firstElementChild
  const head = pin.querySelector('.tr-head')
  const lits = [...pin.querySelectorAll('[data-lit]')]
  const row = pin.querySelector('.tr-words-row')
  const words = [...pin.querySelectorAll('[data-w]')]
  const els = [...pin.querySelectorAll('.tr-live [data-k], .tr-stage > [data-k], .tr-copy-at [data-k]')]
    .map((el) => ({ el, key: el.dataset.k, spec: K[el.dataset.k], last: '', lastO: -1, off: null }))
    .filter((e) => e.spec)
  const sqs = [...pin.querySelectorAll('[data-sq]')].map((el) => ({ el, at: LAND[+el.dataset.sq], yes: !!ANSWERS[+el.dataset.sq][2], last: '' }))
  const playEl = pin.querySelector('[data-play]')
  const T = Object.fromEntries([...pin.querySelectorAll('[data-t]')].map((el) => [el.dataset.t, el]))
  const text = {}
  const setText = (key, v) => { if (text[key] !== v && T[key]) { text[key] = v; T[key].textContent = v } }
  const dots = makeDots()

  // layout: the 1280x900 stage centred in the pin, scaled down to fit (never up)
  let W = 0, V = 0, s = 1, ox = 0, oy = 0, dpr = 1, top = 0
  let wordX = [0, 0, 0, 0]
  // the prompt's width up to each character (Priya's cursor rides the caret)
  let prefix = null
  const measureText = () => {
    const m = document.createElement('canvas').getContext('2d')
    m.font = '400 12px Geist, ui-sans-serif, system-ui, sans-serif'
    prefix = Array.from({ length: PROMPT.length + 1 }, (_, i) => m.measureText(PROMPT.slice(0, i)).width)
    // where each word starts in the row (the row slides so the current one sits at the column's edge)
    wordX = words.map((w) => w.offsetLeft)
    lastP = NaN
  }
  const layout = () => {
    W = pin.clientWidth; V = pin.clientHeight
    s = Math.min(1, W / 1280, V / 900)
    ox = Math.round((W - 1280 * s) / 2); oy = Math.round((V - 900 * s) / 2)
    dpr = Math.min(2, window.devicePixelRatio || 1)
    root.style.setProperty('--tr-v', `${V}px`)
    root.style.height = `${V * (1 + PIN / 100)}px`
    stage.style.transform = `translate(${ox}px, ${oy}px) scale(${s})`
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(V * dpr)
    canvas.style.width = `${W}px`; canvas.style.height = `${V}px`
    sky.style.backgroundSize = `${1280 * s}px ${900 * s}px`
    sky.style.backgroundPosition = `0 ${oy}px`
    track.style.transform = `translate3d(0,${(oy + 640 * s).toFixed(2)}px,0)`
    measure()
    lastP = NaN
  }
  const measure = () => {
    const r = root.getBoundingClientRect(), sr = scroller.getBoundingClientRect?.() || { top: 0 }
    top = r.top - sr.top + scroller.scrollTop
  }

  /* ---- one frame */
  let lastP = NaN, lastStop = -1, lastSky = '', lastRow = '', lastNav = -1, canvasClear = true
  const wordO = []
  const r1 = (v) => Math.round(v * dpr * s) / (dpr * s) // whole device pixels at rest

  const drawDots = (P, cam, t) => {
    if (!(P > -110 && P < 150)) {
      if (!canvasClear) { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, canvas.width, canvas.height); canvasClear = true }
      return false
    }
    canvasClear = false
    ctx.setTransform(1, 0, 0, 1, 0, 0)
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    ctx.setTransform(dpr * s, 0, 0, dpr * s, dpr * ox, dpr * oy)
    const g = clamp((P - 60) / 72)
    for (let i = 0; i < dots.length; i++) {
      const d = dots[i]
      // the clusters drift in from the right as the section arrives, one after another
      const inn = EASE.out(clamp((P + 110 - d.k * 10) / 90))
      if (inn <= 0) continue
      const u = clamp((g - d.d) / 0.5)
      if (u >= 1) continue
      let a = d.a * inn
      if (u <= 0) {
        // at rest: a slow shimmer and a pixel of drift
        a *= 0.72 + 0.28 * Math.sin(t * d.f + d.ph)
        const x = d.hx + 140 * (1 - inn) + Math.sin(t * 0.5 * d.f + d.ph) * 1.2 - cam
        const y = d.hy + Math.cos(t * 0.4 * d.f + d.ph) * 1.2
        ctx.globalAlpha = a; ctx.fillStyle = d.rgb
        ctx.fillRect(x, y, d.size, d.size)
        continue
      }
      a *= 1 - smooth(0.82, 1, u)
      ctx.fillStyle = d.rgb
      // the dot and a short dotted trail behind it along its arc
      for (let j = 0; j < 5; j++) {
        const uu = u - j * 0.028
        if (uu <= 0) break
        const e = EASE.travel(uu)
        const x = cubic(d.hx, d.p1x, d.p2x, d.nx, e) - cam, y = cubic(d.hy, d.p1y, d.p2y, d.ny, e)
        ctx.globalAlpha = a * TRAIL[j]
        const sz = j === 0 ? d.size : 2
        ctx.fillRect(x - sz / 2, y - sz / 2, sz, sz)
      }
    }
    ctx.globalAlpha = 1
    return true
  }

  const frame = (now) => {
    const y = scroller.__smooth?.at(now) ?? scroller.scrollTop
    const P = clamp(((y - top) / V) * 100, -120, PIN)
    const t = now / 1000
    const cam = sample(CAM, P, 0)
    const busy = drawDots(P, cam, t)
    if (P === lastP) return busy
    lastP = P

    // stars, far away (0.15x): a repeating tile
    const sk = `translate3d(${(-((cam * 0.15 * s) % (1280 * s))).toFixed(2)}px,0,0)`
    if (sk !== lastSky) { sky.style.transform = sk; lastSky = sk }

    // the word row: slides so the current word sits at the column's edge; the next one waits beside it
    const f = sample(WORD_AT, P, 0)
    const i0 = Math.min(2, Math.floor(f))
    const rx = `translate3d(${r1(-lerp(wordX[i0], wordX[i0 + 1], f - i0)).toFixed(2)}px,0,0)`
    if (rx !== lastRow) { row.style.transform = rx; lastRow = rx }
    words.forEach((w, i) => { const o = word(i - f).toFixed(3); if (wordO[i] !== o) { wordO[i] = o; w.style.opacity = o } })

    // the playhead runs 0:00 to 0:52 as you scroll; answers drop into their columns as it passes, and the result is
    // the share of those so far that would pay
    const play = sample(PLAY, P, 0)
    let arrived = 0, yes = 0
    for (const q of sqs) {
      const a = clamp((play - q.at) / 26)
      if (a > 0.5) { arrived++; if (q.yes) yes++ }
      const v = a <= 0 ? 'o0' : `${(-(1 - EASE.out(a)) * 22).toFixed(2)}|${Math.min(1, a * 2).toFixed(3)}`
      if (v !== q.last) {
        q.last = v
        if (a <= 0) q.el.style.opacity = '0'
        else { q.el.style.opacity = Math.min(1, a * 2).toFixed(3); q.el.style.transform = `translate3d(0,${(-(1 - EASE.out(a)) * 22).toFixed(2)}px,0)` }
      }
    }
    if (playEl) playEl.style.transform = `translate3d(${(play - 520).toFixed(2)}px,0,0)`
    setText('time', `0:${String(Math.round(play / 10)).padStart(2, '0')}`)
    setText('n', String(arrived))
    const share = arrived ? yes / arrived : 0
    setText('pct', `${Math.round(share * 100)}%`)
    if (T.bar) T.bar.style.transform = `scaleX(${share.toFixed(3)})`
    // Priya types
    const typed = Math.round(PROMPT.length * span(P, 434, 456))
    setText('typed', PROMPT.slice(0, typed))

    // the keyed elements
    for (const e of els) {
      const sp = e.spec
      let o = sample(sp.o, P, 1)
      let dx = sample(sp.dx, P, 0)
      const dy = sample(sp.dy, P, 0)
      const sc = sample(sp.s, P, 1)
      if (sp.c0 !== undefined) dx -= cam - sp.c0
      if (e.key === 'timer') dx += play - 520
      if (e.key === 'cur_priya' && prefix) dx += prefix[typed] - prefix[PROMPT.length]
      const tf = `translate3d(${r1(dx).toFixed(2)}px,${r1(dy).toFixed(2)}px,0)${sc !== 1 ? ` scale(${sc.toFixed(4)})` : ''}`
      if (tf !== e.last) { e.el.style.transform = tf; e.last = tf }
      o = Math.round(o * 1000) / 1000
      if (o !== e.lastO) {
        e.el.style.opacity = o
        const off = o <= 0.001
        if (off !== e.off) {
          // hidden ones aren't painted (or clicked); shown ones get their own layer while they can move
          e.off = off
          e.el.style.visibility = off ? 'hidden' : ''
          e.el.style.willChange = off ? '' : 'transform, opacity'
        }
        e.lastO = o
      }
    }

    // the lit thread: each stretch from its start to its head, in world px
    const edge = cam - ox / s - 8
    const node = NODE_X + sample(K.node.dx, P, 0)
    let bright = 0, brightHead = 0, brightRgb = LITS[0].rgb
    lits.forEach((el, i) => {
      const L = LITS[i]
      const o = sample(L.o, P, 0)
      let a = edge, b
      if (i === 0) b = node
      else if (i === 1) { a = node; b = Math.max(node, RULER_X + play) }
      else b = sample(L.head, P, 0)
      const w = Math.max(0, b - a)
      el.style.opacity = o.toFixed(3)
      el.style.transform = `translate3d(${(a - cam).toFixed(2)}px,0,0) scaleX(${(w / 1000).toFixed(4)})`
      if (o > bright) { bright = o; brightHead = b - cam; brightRgb = L.rgb }
    })
    // a small light where the thread is now, only while it travels
    const moving = HEAD_ON.some(([a, b]) => P > a && P < b)
    head.style.transform = `translate3d(${brightHead.toFixed(2)}px,0,0)`
    head.style.opacity = (moving ? bright : 0).toFixed(3)
    head.style.setProperty('--hc', brightRgb)

    // the progress nav
    const st = stopOf(P)
    if (st !== lastStop) { lastStop = st; onStop?.(st) }
    const fill = clamp(P / PIN)
    if (Math.abs(fill - lastNav) > 1e-4) {
      lastNav = fill
      navFill.style.transform = `translate3d(${(-(1 - fill) * 306).toFixed(2)}px,0,0)`
      navFillIn.style.transform = `translate3d(${((1 - fill) * 306).toFixed(2)}px,0,0)`
    }
    return true
  }

  /* ---- the loop: only while near the screen, the tab is shown, and something is moving (the scroll, or the dots'
     shimmer). It stops after a few still frames; a scroll starts it again. */
  let raf = 0, near = false, idle = 0
  const tick = (now) => {
    raf = 0
    idle = frame(now) ? 0 : idle + 1
    if (near && !document.hidden && idle < 4) raf = requestAnimationFrame(tick)
  }
  const kick = () => { idle = 0; if (!raf && near && !document.hidden) raf = requestAnimationFrame(tick) }
  scroller.addEventListener('scroll', kick, { passive: true })
  const io = new IntersectionObserver((es) => { near = es[es.length - 1].isIntersecting; if (near) { measure(); kick() } }, { root: scroller === document.scrollingElement ? null : scroller, rootMargin: '50% 0px 50% 0px' })
  io.observe(root)
  const onVis = () => kick()
  document.addEventListener('visibilitychange', onVis)
  const ro = new ResizeObserver(() => { layout(); kick() })
  ro.observe(pin)
  // the page above can change height (fonts, layouts): re-measure where the section starts
  const ro2 = new ResizeObserver(() => { measure(); lastP = NaN; kick() })
  if (root.parentElement) ro2.observe(root.parentElement)
  layout()
  measureText()
  document.fonts?.ready.then(() => { measureText(); kick() })

  return {
    // the nav: glide to where that stop has settled, at the page's calm pace
    goTo(i) {
      const y = top + (STOP_AT[i] / 100) * V
      if (scroller.__smooth?.to) scroller.__smooth.to(y)
      else scroller.scrollTo({ top: y, behavior: still() ? 'auto' : 'smooth' })
    },
    destroy() {
      cancelAnimationFrame(raf)
      io.disconnect(); ro.disconnect(); ro2.disconnect()
      document.removeEventListener('visibilitychange', onVis)
      scroller.removeEventListener('scroll', kick)
      root.style.height = ''
    },
  }
}
