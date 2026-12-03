/* Motion for "Called before the answers came in" (Proof.jsx), from the notes under Figma section 684:177:
   - Autoplay, 7 s a chapter. The line under the current label fills as it plays (a compositor scaleX), hover pauses
     it, a click jumps there. It only runs once the section has been seen, while it is on screen and the tab is shown.
   - A, 1,500 A/B tests: the tests pour in from the left (--ease-out, 900 ms) and stop at the line. The ones it names
     cross and light up, the wrong calls turn coral last (--ease-ui, 240 ms). The dots are one canvas while they move
     (the exact places of the Figma render, a-dots.json); once they're in, it hands over to the render itself, both on
     plus-lighter so the crossfade never dips (animation.md 6.2), and the canvas stops.
   - B, Amazon's October sale: the forecast leaves the lock as one bright point and draws out into six strands
     (--ease-pen, 0.42 s plus length/1600), 160 ms apart; each lane's numbers fade in as its strand lands. A strand is
     its own render, uncovered by a soft-edged window (two opposite translates, so only transforms move) with its
     light running at the tip.
   - C, six AI models: seven comets circle the sealed comments, one turn every 24 s, the inner ring lit. The rings
     are renders; the comets are a small canvas drawn only while the chapter is on screen. Labels fade in once, 160 ms
     apart, and stay put.
   - Reduced motion: no entrances, the comets hold still and the chapters crossfade in 240 ms.
   Layers of a chapter combine on `screen`, which is exactly how the render added its light (1 - e^-x per layer), so
   the split layers look like the one Figma image. Transform and opacity only (animation.md 10). */

import { A, ART, B, C, FILES, LAYERS, ASSET } from './proofData.js'

export const still = () => typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
export const TURN = 7000

/* ---- curves (animation.md 2) */
const CURVE = {
  ui: [0.215, 0.61, 0.355, 1],
  out: [0.22, 1, 0.36, 1],
  pen: [0.45, 0.05, 0.35, 1],
  fade: [0.25, 0.46, 0.45, 0.94],
  accel: [0.4, 0, 1, 1],
  travel: [0.45, 0, 0.25, 1],
  dissolve: [0.4, 0, 0.6, 1],
  pop: [0.3, 1.25, 0.5, 1], // the project's --ease-pop-soft (index.css): about a pixel past
}
export const ease = (k) => `cubic-bezier(${CURVE[k].join(', ')})`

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
// the frame loop reads curves from tables (no Newton steps per dot per frame)
const N_LUT = 512
const lut = (b) => { const f = bezier(...b), a = new Float32Array(N_LUT + 1); for (let i = 0; i <= N_LUT; i++) a[i] = f(i / N_LUT); return a }
const ev = (L, t) => { if (t <= 0) return 0; if (t >= 1) return 1; const x = t * N_LUT, i = x | 0; return L[i] + (L[i + 1] - L[i]) * (x - i) }
let E_OUT, E_TRAVEL, E_UI
const PEN = bezier(...CURVE.pen)

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x))
function seeded(n) { let a = n >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 } }

/* ---- light, the way the renders made it: 1 - e^(-1.5 I c) per channel (lib.py to_rgba after the core blur) */
const AQUA = [79 / 255, 209 / 255, 1], WHITE = [1, 1, 1]
const GREY = [0.55, 0.63, 0.75], CORAL = [1, 128 / 255, 102 / 255]
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t)
const hue = (c, I) => { const v = c.map((x) => 1 - Math.exp(-1.5 * I * x)); const m = Math.max(...v); return v.map((x) => Math.round((x / m) * 255)).join(',') }
const lit = (I, c) => 1 - Math.exp(-1.5 * I * Math.max(...c))

// a dot of light: a soft disc and a faint halo (the render's 3S glow), baked once per colour, 2x
const HALF = 8 // css px from the centre to the sprite's edge
function sprite(rgb, { core = 1.2, halo = 3, peak = 0.08, half = HALF } = {}) {
  const px = half * 4
  const cv = document.createElement('canvas')
  cv.width = cv.height = px
  const g = cv.getContext('2d')
  const c = px / 2
  const grad = g.createRadialGradient(c, c, 0, c, c, c)
  for (const rho of [0, 0.3, 0.6, 0.9, 1.2, 1.5, 1.8, 2.2, 2.8, 3.5, 4.5, 5.5, 6.5, half]) {
    const disc = clamp(core + 0.5 - rho)
    const f = Math.min(1, disc + peak * Math.exp(-(rho * rho) / (2 * halo * halo)))
    grad.addColorStop(rho / half, `rgba(${rgb},${rho >= half ? 0 : f.toFixed(4)})`)
  }
  g.fillStyle = grad
  g.fillRect(0, 0, px, px)
  return cv
}

/* ---- A: the 1,500 tests, from the render's own places (a-dots.json: held x y r I | named x y r I u wrong) */
const POUR = 900, CROSS = 820, CORAL_MS = 240
const A_SWAP = 2780, A_END = 3100 // the canvas hands over to the render, and is done
function buildDots(d) {
  const nh = d.h.length / 4, nn = d.n.length / 6, n = nh + nn
  const r = seeded(1500)
  const D = {
    n, xs: new Float32Array(n), y0: new Float32Array(n), x1: new Float32Array(n), xf: new Float32Array(n), y: new Float32Array(n),
    d1: new Float32Array(n), s2: new Float32Array(n), s3: new Float32Array(n), size: new Float32Array(n),
    aG: new Float32Array(n), aT: new Float32Array(n), aC: new Float32Array(n), kind: new Uint8Array(n), tint: new Uint8Array(n),
  }
  const heldI = 0.16 // a named test waiting at the line: as quiet as the faintest held back, so the queue doesn't glare
  for (let i = 0; i < n; i++) {
    const held = i < nh
    const o = held ? i * 4 : (i - nh) * 6
    const src = held ? d.h : d.n
    const x = src[o], y = src[o + 1], rr = src[o + 2], I = src[o + 3]
    // they pour in from the art's left edge (whole sprites inside the canvas, so none is cut on its edge), from a
    // narrower stream that fans out to its place
    D.xs[i] = ART.x + 14 + r() * 20
    D.y[i] = y
    D.y0[i] = A.cy + (y - A.cy) * 0.55
    D.xf[i] = x
    D.size[i] = rr / 1.2
    D.d1[i] = r() * 300 + (Math.min(x, A.line) - A.x0) * 0.4
    if (held) {
      D.kind[i] = 0
      D.x1[i] = x
      D.aG[i] = lit(I, GREY)
    } else {
      const u = src[o + 4], wrong = src[o + 5] > 0.5
      D.kind[i] = wrong ? 2 : 1
      // stopped at the line: a queue in front of it, densest at the line
      D.x1[i] = A.line - 4 - Math.pow(r(), 1.5) * 84
      D.aG[i] = lit(heldI, GREY)
      D.aT[i] = lit(I, AQUA)
      D.aC[i] = lit(I, CORAL)
      D.tint[i] = Math.min(3, (u * 4) | 0)
      D.s2[i] = Math.max(D.d1[i] + POUR + 60, 1250 + r() * 380)
      D.s3[i] = 2250 + r() * 220
    }
  }
  return D
}

/* ---- B: each lane's middle strand (proof_bc.py's bezier without the jitter), where its light runs */
function laneCurve(i) {
  const [nx, ny] = B.node, ly = B.lanes[i], ey = B.ends[i]
  const P = [[nx, ny], [nx + 120, ny + (ly - ny) * 0.15], [B.sale, ly], [B.land, ey]]
  const xs = [], ys = []
  let len = 0
  for (let k = 0; k <= 96; k++) {
    const t = k / 96, m = 1 - t
    const w = [m * m * m, 3 * m * m * t, 3 * m * t * t, t * t * t]
    const x = w[0] * P[0][0] + w[1] * P[1][0] + w[2] * P[2][0] + w[3] * P[3][0]
    const y = w[0] * P[0][1] + w[1] * P[1][1] + w[2] * P[2][1] + w[3] * P[3][1]
    if (k) len += Math.hypot(x - xs[k - 1], y - ys[k - 1])
    xs.push(x); ys.push(y)
  }
  const yAt = (x) => { let k = 1; while (k < xs.length - 1 && xs[k] < x) k++; const f = clamp((x - xs[k - 1]) / (xs[k] - xs[k - 1] || 1)); return ys[k - 1] + (ys[k] - ys[k - 1]) * f }
  return { len, yAt }
}

/* ---- C: the comets (drawn live; the rings and the sealed comments are renders) */
const TURN_C = 24000 // one turn every 24 s
const W_C = (2 * Math.PI) / TURN_C // rad per ms
const RAMP_C = 1400 // they gather speed from rest (animation.md 1.5)
const TAIL = [[0, 0], [0.4, 0.133], [0.65, 0.388], [0.85, 0.7], [1, 1]] // t^2.2, the render's tail
function makeComets() {
  return C.models.map((m) => {
    const me = !!m.me
    const rgb = me ? hue(mix(AQUA, WHITE, 0.35), 1) : hue([0.62, 0.7, 0.85], 0.6)
    return {
      r: m.err * C.perErr, a0: (m.at * Math.PI) / 180, L: me ? 1.3 : 0.6, me,
      stops: TAIL.map(([o, a]) => [o, `rgba(${rgb},${a})`]),
      core: me ? 0.86 : 0.46, glowA: me ? 0.12 : 0.05,
      head: me ? sprite(hue(mix(AQUA, WHITE, 0.6), 2.4), { core: 3, halo: 3, peak: 0.6, half: 10 }) : sprite(hue([0.75, 0.8, 0.9], 0.8), { core: 2, halo: 3, peak: 0.1, half: 8 }),
      half: me ? 10 : 8, headA: me ? 1 : lit(0.8, [0.75, 0.8, 0.9]),
    }
  })
}
function drawComets(ctx, k, comets, phase) {
  const { x: bx, y: by } = C.box
  ctx.setTransform(1, 0, 0, 1, 0, 0)
  ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height)
  ctx.setTransform(k, 0, 0, k, -bx * k, -by * k)
  ctx.globalCompositeOperation = 'lighter'
  ctx.lineCap = 'butt'
  for (let i = 0; i < comets.length; i++) {
    const c = comets[i]
    const th = c.a0 + phase
    const hx = C.cx + c.r * Math.cos(th), hy = C.cy + c.r * C.tilt * Math.sin(th)
    const tx = C.cx + c.r * Math.cos(th - c.L), ty = C.cy + c.r * C.tilt * Math.sin(th - c.L)
    // the tail fades back along its arc; a gradient on its chord is monotonic along an arc this short
    const g = ctx.createLinearGradient(tx, ty, hx, hy)
    for (let j = 0; j < c.stops.length; j++) g.addColorStop(c.stops[j][0], c.stops[j][1])
    ctx.strokeStyle = g
    ctx.beginPath()
    ctx.ellipse(C.cx, C.cy, c.r, c.r * C.tilt, 0, th - c.L, th)
    ctx.globalAlpha = c.glowA
    ctx.lineWidth = 6
    ctx.stroke()
    ctx.globalAlpha = c.core
    ctx.lineWidth = 1.2
    ctx.stroke()
    ctx.globalAlpha = c.headA
    ctx.drawImage(c.head, hx - c.half, hy - c.half, c.half * 2, c.half * 2)
  }
  ctx.globalAlpha = 1
}
// phones: the comets where the frame has them, once
export function drawCometsStill(canvas, k) {
  if (!canvas) return
  canvas.width = Math.round(C.box.w * k)
  canvas.height = Math.round(C.box.h * k)
  drawComets(canvas.getContext('2d'), k, makeComets(), 0)
}

/* ---- WAAPI helpers: an entrance holds its first frame through its delay, then lets go (the CSS is the end state) */
const play = (list, el, kf, o) => { if (!el) return null; const a = el.animate(kf, { fill: 'backwards', ...o }); list.push(a); return a }
const rise = (list, el, delay, { dur = 320, dx = 0, dy = 4 } = {}) =>
  play(list, el, [{ opacity: 0, transform: `translate3d(${dx}px, ${dy}px, 0)` }, { opacity: 1, transform: 'none' }], { delay, duration: dur, easing: ease('out') })

export function startProof({ root, stage, onChapter }) {
  E_OUT ||= lut(CURVE.out); E_TRAVEL ||= lut(CURVE.travel); E_UI ||= lut(CURVE.ui)
  const reduced = still()
  const N = 3
  const scenes = [...stage.querySelectorAll('.pf-ch')].map((el) => ({ el, anims: [], exit: null, end: 0 }))
  const fills = [...root.querySelectorAll('.pf-fill')]
  const q = (sc, k) => sc.el.querySelector(`[data-k="${k}"]`)
  const qa = (sc, k) => [...sc.el.querySelectorAll(`[data-k="${k}"]`)]
  root.classList.add('is-live')

  let cur = 0, started = false, seen = false, inView = false, hover = false
  let s = 1, dpr = 1, k = 1

  /* ---- canvases */
  const aCanvas = q(scenes[0], 'dots'), aCtx = aCanvas.getContext('2d')
  const cCanvas = q(scenes[2], 'comets'), cCtx = cCanvas.getContext('2d')
  let dots = null, sprites = null
  let aT0 = 0, aOn = false
  const comets = makeComets()
  let cRun = false, cT = 0, cLast = 0, cPhase = 0
  const sizeCanvases = () => {
    k = Math.min(2, dpr * s)
    aCanvas.width = Math.round(ART.w * k); aCanvas.height = Math.round(ART.h * k)
    cCanvas.width = Math.round(C.box.w * k); cCanvas.height = Math.round(C.box.h * k)
    drawComets(cCtx, k, comets, cPhase)
  }

  const drawDots = (now) => {
    const t = now - aT0
    aCtx.setTransform(1, 0, 0, 1, 0, 0)
    aCtx.clearRect(0, 0, aCanvas.width, aCanvas.height)
    if (!dots || t >= A_END) return t < A_END
    aCtx.setTransform(k, 0, 0, k, -ART.x * k, -ART.y * k)
    aCtx.globalCompositeOperation = 'lighter'
    const D = dots, { grey, tints, coral } = sprites
    const line = A.line
    const put = (spr, a, x, y, h) => { aCtx.globalAlpha = a; aCtx.drawImage(spr, x - h, y - h, h * 2, h * 2) }
    for (let i = 0; i < D.n; i++) {
      const tt = t - D.d1[i]
      if (tt <= 0) continue
      const e = ev(E_OUT, tt / POUR)
      let x = D.xs[i] + (D.x1[i] - D.xs[i]) * e
      const y = D.y0[i] + (D.y[i] - D.y0[i]) * e
      const fade = tt < 220 ? tt / 220 : 1
      const h = HALF * D.size[i]
      if (D.kind[i] === 0) { put(grey, D.aG[i] * fade, x, y, h); continue }
      const t2 = t - D.s2[i]
      if (t2 > 0) x = D.x1[i] + (D.xf[i] - D.x1[i]) * ev(E_TRAVEL, t2 / CROSS)
      // it lights up as it crosses the line
      const kl = clamp((x - line + 2) / 38)
      const lk = kl * kl * (3 - 2 * kl)
      let aT = D.aT[i] * lk
      if (D.kind[i] === 2) {
        const t3 = t - D.s3[i]
        if (t3 > 0) { const kc = ev(E_UI, t3 / CORAL_MS); put(coral, D.aC[i] * kc, x, y, h); aT *= 1 - kc }
      }
      const aG = D.aG[i] * fade * (1 - lk)
      if (aG > 0.004) put(grey, aG, x, y, h)
      if (aT > 0.004) put(tints[D.tint[i]], aT, x, y, h)
    }
    aCtx.globalAlpha = 1
    return true
  }

  const stepComets = (now) => {
    const dt = cLast ? Math.min(100, now - cLast) : 16
    cLast = now
    cT += dt
    cPhase = cT < RAMP_C ? (W_C * cT * cT) / (2 * RAMP_C) : W_C * (cT - RAMP_C / 2)
    drawComets(cCtx, k, comets, cPhase)
  }

  /* ---- one frame loop, only while something moves, the section is near the screen and the tab is shown */
  let raf = 0
  const tick = (now) => {
    raf = 0
    let busy = false
    if (aOn) { aOn = drawDots(now); busy = busy || aOn }
    if (cRun) { stepComets(now); busy = true }
    if (busy && inView && !document.hidden) raf = requestAnimationFrame(tick)
    else cLast = 0
  }
  const kick = () => { if (!raf && inView && !document.hidden && (aOn || cRun)) raf = requestAnimationFrame(tick) }

  /* ---- scenes */
  const clear = (sc) => {
    sc.anims.forEach((a) => a.cancel())
    sc.anims = []
    sc.exit?.cancel()
    sc.exit = null
  }
  const lanes = B.lanes.map((_, i) => laneCurve(i))
  const F = 56 // the window's soft edge

  const BUILD = [
    // A: 1,500 A/B tests
    (sc, D0) => {
      const L = sc.anims
      rise(L, q(sc, 'cap'), D0, { dur: 360 })
      play(L, q(sc, 'axis'), [{ opacity: 0, transform: 'scaleX(0)' }, { opacity: 1, transform: 'none' }], { delay: D0, duration: 700, easing: ease('out') })
      rise(L, q(sc, 'less'), D0 + 60)
      rise(L, q(sc, 'more'), D0 + 120)
      // the line where it names a winner grows from its middle
      play(L, q(sc, 'line'), [{ opacity: 0, transform: 'scaleY(0.3)' }, { opacity: 1, transform: 'none' }], { delay: D0 + 120, duration: 760, easing: ease('out') })
      rise(L, q(sc, 'lineLabel'), D0 + 520)
      rise(L, q(sc, 'tag-held'), D0 + 1150)
      rise(L, q(sc, 'tag-right'), D0 + 2050)
      rise(L, q(sc, 'tag-wrong'), D0 + 2480)
      // the crowd's haze comes up once most of the named ones are across (never ahead of them)
      play(L, q(sc, 'haze'), [{ opacity: 0 }, { opacity: 0, offset: 1900 / 2760, easing: ease('fade') }, { opacity: 1 }], { delay: D0, duration: 2760 })
      // the live layers hand over to the render once everything is in
      const x = A_SWAP / A_END
      play(L, q(sc, 'live'), [{ opacity: 1 }, { opacity: 1, offset: x, easing: ease('dissolve') }, { opacity: 0 }], { delay: D0, duration: A_END })
      play(L, q(sc, 'full'), [{ opacity: 0 }, { opacity: 0, offset: x, easing: ease('dissolve') }, { opacity: 1 }], { delay: D0, duration: A_END })
      aT0 = performance.now() + D0
      aOn = true
      aCtx.setTransform(1, 0, 0, 1, 0, 0)
      aCtx.clearRect(0, 0, aCanvas.width, aCanvas.height)
      return D0 + A_END
    },
    // B: Amazon's October sale
    (sc, D0) => {
      const L = sc.anims
      rise(L, q(sc, 'cap'), D0, { dur: 360 })
      play(L, q(sc, 'node'), [{ opacity: 0, transform: 'scale(0.4)' }, { opacity: 1, transform: 'none' }], { delay: D0, duration: 420, easing: ease('pop') })
      rise(L, q(sc, 'time-locked'), D0 + 160)
      play(L, q(sc, 'band'), [{ opacity: 0 }, { opacity: 1 }], { delay: D0 + 240, duration: 640, easing: ease('fade') })
      rise(L, q(sc, 'time-sale'), D0 + 280)
      rise(L, q(sc, 'time-real'), D0 + 340)
      qa(sc, 'mark').forEach((el, i) => play(L, el, [{ opacity: 0, transform: 'scaleY(0)' }, { opacity: 1, transform: 'none' }], { delay: D0 + 380 + i * 40, duration: 360, easing: ease('out') }))
      const wins = qa(sc, 'lane'), heads = qa(sc, 'bhead'), meas = qa(sc, 'measure')
      let end = 0
      wins.forEach((win, i) => {
        const [lx, , lw] = LAYERS.bLanes[i]
        const T = 420 + (lanes[i].len / 1600) * 1000
        const at = D0 + 520 + i * 160
        const s0 = lx + lw + F - B.node[0]
        const sT = lx + lw + F / 2 - (B.land - F / 4)
        const o = T / (T + 180)
        const tr = (v) => `translate3d(${v.toFixed(2)}px, 0, 0)`
        play(L, win, [{ transform: tr(-s0), easing: ease('pen') }, { transform: tr(-sT), offset: o, easing: ease('out') }, { transform: 'none' }], { delay: at, duration: T + 180 })
        play(L, win.firstElementChild, [{ transform: tr(s0), easing: ease('pen') }, { transform: tr(sT), offset: o, easing: ease('out') }, { transform: 'none' }], { delay: at, duration: T + 180 })
        // its light runs at the tip, a little ahead of the window's edge, and goes out as it lands
        const kf = [], n = 32, total = T + 220
        for (let j = 0; j <= n; j++) {
          const x = B.node[0] + PEN(j / n) * (B.land - B.node[0])
          kf.push({ transform: `translate3d(${x.toFixed(2)}px, ${lanes[i].yAt(x).toFixed(2)}px, 0)`, opacity: j === 0 ? 0 : j < 3 ? 0.7 : 1, offset: (j / n) * (T / total) })
        }
        kf.push({ transform: kf[n].transform, opacity: 0, offset: 1 })
        play(L, heads[i], kf, { delay: at, duration: total, easing: 'linear' })
        rise(L, meas[i], at + T - 60, { dur: 360, dx: -6, dy: 0 })
        end = Math.max(end, at + T + 300)
      })
      return end
    },
    // C: six AI models
    (sc, D0) => {
      const L = sc.anims
      rise(L, q(sc, 'cap'), D0, { dur: 360 })
      play(L, q(sc, 'core'), [{ opacity: 0, transform: 'scale(0.9)' }, { opacity: 1, transform: 'none' }], { delay: D0, duration: 760, easing: ease('out') })
      rise(L, q(sc, 'coreLabel'), D0 + 260)
      qa(sc, 'ring').forEach((el, i) => play(L, el, [{ opacity: 0, transform: 'scale(0.94)' }, { opacity: 1, transform: 'none' }], { delay: D0 + 120 + i * 90, duration: 680, easing: ease('out') }))
      play(L, q(sc, 'comets'), [{ opacity: 0 }, { opacity: 1 }], { delay: D0 + 180, duration: 600, easing: ease('fade') })
      qa(sc, 'model').forEach((el, i) => rise(L, el, D0 + 520 + i * 160))
      cT = 0; cPhase = 0; cLast = 0
      cRun = true
      return D0 + 520 + 7 * 160 + 320
    },
  ]

  const enter = (i, delay) => {
    const sc = scenes[i]
    clear(sc)
    sc.el.style.visibility = 'visible'
    if (reduced) {
      play(sc.anims, sc.el, [{ opacity: 0 }, { opacity: 1 }], { duration: 240, easing: ease('dissolve') })
      if (i === 2) { cPhase = 0; drawComets(cCtx, k, comets, 0) }
      sc.end = performance.now() + 240
      return
    }
    sc.end = performance.now() + BUILD[i](sc, delay)
    kick()
  }
  const leave = (i) => {
    const sc = scenes[i]
    const from = +getComputedStyle(sc.el).opacity
    const a = sc.el.animate([{ opacity: from }, { opacity: 0 }], { duration: reduced ? 240 : 260, easing: ease(reduced ? 'dissolve' : 'accel'), fill: 'forwards' })
    sc.exit = a
    a.finished.then(() => {
      if (sc.exit !== a) return
      clear(sc)
      sc.el.style.visibility = 'hidden'
      if (i === 0) { aOn = false; aCtx.setTransform(1, 0, 0, 1, 0, 0); aCtx.clearRect(0, 0, aCanvas.width, aCanvas.height) }
      if (i === 2 && cur !== 2) cRun = false
    }, () => {})
  }

  /* ---- the turn: the current label's line fills over TURN ms, then the next chapter */
  let turn = null
  const fades = new Map()
  const sync = () => {
    if (!turn) return
    const run = seen && inView && !document.hidden && !hover
    if (run && turn.playState === 'paused') turn.play()
    else if (!run && turn.playState === 'running') turn.pause()
  }
  const startTurn = () => {
    if (turn) {
      // the line that was filling holds where it got to and fades
      const a = turn, f = fills[turn.pf]
      turn = null
      a.pause()
      const fade = f.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 240, easing: ease('accel'), fill: 'forwards' })
      const o = { fade, a }
      fades.set(f, o)
      fade.finished.then(() => { if (fades.get(f) === o) { fades.delete(f); a.cancel(); fade.cancel() } }, () => {})
    }
    const f = fills[cur]
    const o = fades.get(f)
    if (o) { o.fade.cancel(); o.a.cancel(); fades.delete(f) }
    const a = f.animate([{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], { duration: TURN, easing: 'linear', fill: 'forwards' })
    a.pf = cur
    turn = a
    a.finished.then(() => { if (turn === a) go((cur + 1) % N) }, () => {})
    sync()
  }

  function go(i, { user = false } = {}) {
    if (user) seen = true
    load() // landed here before the page went idle: the pictures and the dots now
    if (started && i === cur) return
    if (started) leave(cur)
    cur = i
    if (i === 2) cRun = !reduced
    onChapter?.(i)
    enter(i, started ? 140 : 0)
    started = true
    startTurn()
  }

  /* ---- seen, on screen, hidden tab, hover. Seen = the picture has been in the top 80% of the screen for a moment:
     while the page above is still finding its height, the section can pass through the screen at load, and that
     doesn't count (the first chapter would play to nobody). */
  const viz = stage.querySelector('.pf-viz') || root
  let seenT = 0
  const stillThere = () => {
    seenT = 0
    const r = viz.getBoundingClientRect()
    const V = window.innerHeight
    if (seen || r.top >= V * 0.8 || r.bottom <= 0 || document.hidden) return
    seenIO.disconnect()
    seen = true
    if (!started) go(0)
    else sync()
  }
  const seenIO = new IntersectionObserver((es) => {
    const on = es[es.length - 1].isIntersecting
    clearTimeout(seenT)
    seenT = on ? setTimeout(stillThere, 240) : 0
  }, { rootMargin: '0px 0px -20% 0px' })
  seenIO.observe(viz)
  const viewIO = new IntersectionObserver((es) => {
    inView = es[es.length - 1].isIntersecting
    sync()
    kick()
  }, { rootMargin: '25% 0px 25% 0px' })
  viewIO.observe(root)
  const onVis = () => { if (!seen && !document.hidden && !seenT) seenT = setTimeout(stillThere, 240); sync(); kick() }
  document.addEventListener('visibilitychange', onVis)

  // hover pauses the turn, but only a pointer that moves over the chapters or the picture: a page scrolled under a
  // resting mouse doesn't count
  const hovers = [...root.querySelectorAll('[data-hover]')]
  let hx = 0, hy = 0, armed = false, overN = 0
  const onEnter = (e) => { if (e.pointerType === 'touch') return; overN++; if (!armed) { armed = true; hx = e.clientX; hy = e.clientY } }
  const onMove = (e) => { if (!armed || hover || e.pointerType === 'touch') return; if (Math.abs(e.clientX - hx) + Math.abs(e.clientY - hy) > 4) { hover = true; sync() } }
  const onLeave = (e) => { if (e.pointerType === 'touch') return; overN = Math.max(0, overN - 1); if (!overN) { armed = false; if (hover) { hover = false; sync() } } }
  hovers.forEach((el) => { el.addEventListener('pointerenter', onEnter); el.addEventListener('pointermove', onMove, { passive: true }); el.addEventListener('pointerleave', onLeave) })

  /* ---- pictures decoded and the dots fetched at idle, so no entrance waits */
  const keep = []
  let loaded = false
  const load = () => {
    if (loaded) return
    loaded = true
    FILES.forEach((f) => { const im = new Image(); im.src = ASSET(f); keep.push(im); im.decode?.().catch(() => {}) })
    if (reduced) return
    fetch(ASSET('a-dots.json')).then((r) => r.json()).then((d) => {
      if (dead) return
      dots = buildDots(d)
      sprites = {
        grey: sprite(hue(GREY, 0.3)),
        tints: [0.125, 0.375, 0.625, 0.875].map((u) => sprite(hue(mix(AQUA, WHITE, 0.1 + 0.35 * u), 1))),
        coral: sprite(hue(CORAL, 0.95)),
      }
      kick()
    }).catch(() => {})
  }
  let dead = false
  const idleId = window.requestIdleCallback ? window.requestIdleCallback(load, { timeout: 2500 }) : setTimeout(load, 1200)

  return {
    go,
    // the stage's scale changed: canvases at whole device pixels of the scaled stage (DPR capped at 2)
    layout(scale) {
      s = scale
      dpr = Math.min(2, window.devicePixelRatio || 1)
      sizeCanvases()
      kick()
    },
    destroy() {
      dead = true
      cancelAnimationFrame(raf)
      if (window.cancelIdleCallback) window.cancelIdleCallback(idleId)
      else clearTimeout(idleId)
      clearTimeout(seenT)
      seenIO.disconnect(); viewIO.disconnect()
      document.removeEventListener('visibilitychange', onVis)
      hovers.forEach((el) => { el.removeEventListener('pointerenter', onEnter); el.removeEventListener('pointermove', onMove); el.removeEventListener('pointerleave', onLeave) })
      scenes.forEach((sc) => { clear(sc); sc.el.style.visibility = '' })
      turn?.cancel()
      fades.forEach((o) => { o.fade.cancel(); o.a.cancel() })
      fills.forEach((f) => f.getAnimations().forEach((a) => a.cancel()))
      root.classList.remove('is-live')
    },
  }
}
