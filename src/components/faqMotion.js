/* Motion for "Ask the hard questions first" (Faq.jsx). The spec is the notes under the Figma state frames (697:177).

   Layers, cheapest first:
   - The sky of the chart (graticule, dust, the band) is one baked image; the 2px stars are a CSS tile.
   - The 11 question stars, their flares and the light that runs down the answer path are DOM sprites (baked webp),
     moved with transform and opacity only: CSS transitions for hover, the lit hand-over and the flare, Web Animations
     for the light (sampled at 120 Hz on the curve, so the compositor plays it).
   - The lines (constellations, spurs, the dotted path to the card, the unlit star's dotted line) are one canvas,
     redrawn only while something on it moves: the scroll-in, a pick's flight, a fade. At rest it is still.

   Scroll in (state 1): the lines draw star to star in the order teams ask, trust first (--ease-pen, 0.42 s + length/1600
   a line, the next one at 70%). Each question writes in as its star lights (200 ms). Then the first star flares, a
   light runs down its path and the card rises with its answer (--ease-reveal, 0.8 s).
   Pick (state 2, 4): the star flares (--ease-back, 300 ms, CSS), the lit constellation hands over (240 ms), the old
   path fades and a light runs down the new one, drawing it (--ease-flight, 700 ms). When it lands the card swaps
   (Faq.jsx) and its height follows on a spring (response 0.46, damping 0.82). A pick mid-flight retargets: the
   partial path fades from where it got to and the new light sets off at once.
   Rest (state 3): a light runs the path every 4 s and the stars twinkle (CSS), both paused off screen and in hidden tabs.
   Reduced motion: the chart is drawn at once, no light travels, the answer crossfades (Faq.jsx). */

import { GROUPS, MINOR, QUESTIONS, SILVER, STARS, TALK, TALK_FROM, WHITE, pathCtrl } from './faqData.js'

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
  pen: bezier(0.45, 0.05, 0.35, 1), // --ease-pen: a line drawn like a hand
  flight: bezier(0.45, 0, 0.15, 1), // --ease-flight: lifts off gently, glides, sets down slow
  ui: bezier(0.215, 0.61, 0.355, 1),
}
export const CSS_EASE = {
  out: 'cubic-bezier(0.22, 1, 0.36, 1)',
  reveal: 'cubic-bezier(0.16, 1, 0.3, 1)',
  fadeIn: 'cubic-bezier(0.25, 0.46, 0.45, 0.94)',
  accel: 'cubic-bezier(0.4, 0, 1, 1)',
}
// timings (ms), from the state notes
export const T = {
  penBase: 420, penPerPx: 1000 / 1600, penNext: 0.7, // a line: 0.42 s + length/1600; the next starts at 70%
  write: 200, // a question writes in as its star lights
  hold: 120, // the drawn chart holds before the first star flares
  lit: 240, // the lit constellation hands over
  flareLead: 160, // the flare pops before its light sets off
  flight: 700, // the light runs down the path, drawing it
  cardRise: 800, cardAfter: 240, // the card rises last (after the light sets off)
  oldPath: 200, // the old path fades
  talk: 160, // hovering Talk to a person lights its dotted line
  ambient: 4000, ambientRun: 1400, ambientWait: 1600, // at rest: a light runs the path every 4 s
}
const SPRING = { response: 0.46, damping: 0.82 } // the card's height

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x))
const lerp = (a, b, t) => a + (b - a) * t
const mix = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)]
const rgb = (c) => `rgb(${Math.round(c[0])},${Math.round(c[1])},${Math.round(c[2])})`
const groupOf = (i) => QUESTIONS[i].g

/* closed-form damped spring (animation.md 5.1): x(t), v(t) from wherever it is now */
function spring(from, to, velocity, { response, damping }) {
  const w0 = (2 * Math.PI) / response
  const x0 = from - to
  const k = damping * w0
  const wd = w0 * Math.sqrt(1 - damping * damping)
  const b = (velocity + k * x0) / wd
  return {
    x: (t) => to + Math.exp(-k * t) * (x0 * Math.cos(wd * t) + b * Math.sin(wd * t)),
    v: (t) => Math.exp(-k * t) * ((b * wd - k * x0) * Math.cos(wd * t) - (x0 * wd + k * b) * Math.sin(wd * t)),
  }
}

/* ---- tweens for the canvas: a value easing from where it is now */
const tw = (v) => ({ from: v, to: v, t0: 0, d: 0 })
const val = (w, now) => (!w.d || now >= w.t0 + w.d ? w.to : lerp(w.from, w.to, EASE.ui((now - w.t0) / w.d)))
const busy = (w, now) => w.d > 0 && now < w.t0 + w.d
const retween = (w, to, d, now) => { if (w.to === to && !busy(w, now)) return w; return { from: val(w, now), to, t0: now, d } }

/* ---- the answer paths: sampled by arc length, with their dashes (7 px apart, 2.4 on, as in the renders) */
function makePath(i) {
  const [p0, p1, p2, p3] = pathCtrl(i)
  const N = 360
  const xs = new Float64Array(N + 1), ys = new Float64Array(N + 1), len = new Float64Array(N + 1)
  for (let k = 0; k <= N; k++) {
    const t = k / N, m = 1 - t
    xs[k] = m * m * m * p0[0] + 3 * m * m * t * p1[0] + 3 * m * t * t * p2[0] + t * t * t * p3[0]
    ys[k] = m * m * m * p0[1] + 3 * m * m * t * p1[1] + 3 * m * t * t * p2[1] + t * t * t * p3[1]
    if (k) len[k] = len[k - 1] + Math.hypot(xs[k] - xs[k - 1], ys[k] - ys[k - 1])
  }
  const L = len[N]
  // the point at a share u of the length, and the direction of travel there
  const at = (u) => {
    const s = clamp(u) * L
    let lo = 0, hi = N
    while (hi - lo > 1) { const m = (lo + hi) >> 1; if (len[m] < s) lo = m; else hi = m }
    const f = len[hi] > len[lo] ? (s - len[lo]) / (len[hi] - len[lo]) : 0
    return [lerp(xs[lo], xs[hi], f), lerp(ys[lo], ys[hi], f), Math.atan2(ys[hi] - ys[lo], xs[hi] - xs[lo])]
  }
  const dashes = []
  for (let s = 0; s < L; s += 7) {
    const a = at(s / L), b = at(Math.min(L, s + 2.4) / L), t = (s + 1.2) / L
    const p = (0.18 + 0.22 * Math.sqrt(Math.sin(Math.PI * t))) * clamp(t * 12) * clamp((1 - t) * 14)
    dashes.push({ x0: a[0], y0: a[1], x1: b[0], y1: b[1], mx: (a[0] + b[0]) / 2, my: (a[1] + b[1]) / 2, t: s / L, p })
  }
  return { L, at, dashes }
}

/* the light's keyframes along path i: `run` ms of travel inside a `total` ms loop (the rest it's out) */
function lightFrames(P, run, total) {
  const n = Math.max(2, Math.round(run / (1000 / 120)))
  const frames = []
  let prev = null, last = ''
  for (let k = 0; k <= n; k++) {
    const u = k / n
    const [x, y, a0] = P.at(EASE.flight(u))
    let a = a0
    if (prev !== null) { while (a - prev > Math.PI) a -= 2 * Math.PI; while (a - prev < -Math.PI) a += 2 * Math.PI }
    prev = a
    // it fades up as it leaves the star and is taken in by the card as it lands
    const o = Math.min(1, u / 0.06) * (u > 0.84 ? Math.max(0, 1 - (u - 0.84) / 0.16) : 1)
    last = `translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0) rotate(${a.toFixed(4)}rad)`
    frames.push({ offset: (u * run) / total, transform: last, opacity: +o.toFixed(3) })
  }
  if (total > run) frames.push({ offset: 1, transform: last, opacity: 0 })
  return frames
}

/* ---- the scroll-in plan: every line's start and length of draw, and when each star lights */
function makePlan() {
  const pen = (a, b) => T.penBase + Math.hypot(b[0] - a[0], b[1] - a[1]) * T.penPerPx
  const segs = []
  const star = new Array(QUESTIONS.length).fill(0)
  const name = [0, 0, 0]
  let t = 0
  GROUPS.forEach((G, g) => {
    const idx = QUESTIONS.map((q, i) => (q.g === g ? i : -1)).filter((i) => i >= 0)
    name[g] = t
    star[idx[0]] = t
    for (let k = 0; k < idx.length - 1; k++) {
      const a = STARS[idx[k]], b = STARS[idx[k + 1]], d = pen(a, b)
      segs.push({ kind: 'main', g, k, n: idx.length - 1, a, b, t0: t, d })
      star[idx[k + 1]] = t + d
      t += T.penNext * d
    }
  })
  // the spurs off to the minor stars run on from the star they join
  MINOR.forEach((ms, g) => {
    let prev = null
    for (const [x, y, j] of ms) {
      const a = j >= 0 ? STARS[j] : prev.b
      const t0 = j >= 0 ? star[j] : prev.t0 + T.penNext * prev.d
      const seg = { kind: 'spur', g, a, b: [x, y], t0, d: pen(a, [x, y]) }
      segs.push(seg)
      prev = seg
    }
  })
  // last, the dotted line to the unlit star: a question that isn't on the chart yet
  const talk = { kind: 'talk', g: 2, a: STARS[TALK_FROM], b: TALK, t0: star[TALK_FROM], d: pen(STARS[TALK_FROM], TALK) }
  segs.push(talk)
  const end = Math.max(...segs.map((s) => s.t0 + s.d))
  return { segs, star, name, talk: talk.t0 + talk.d, end }
}

export function startFaq({ root, initial = 0, onPhase, onLand }) {
  const reduced = still()
  const scroller = root.closest('.hm-root') || document.scrollingElement
  const stage = root.querySelector('.fq-stage')
  const sky = root.querySelector('.fq-sky')
  const canvas = root.querySelector('.fq-cv')
  const ctx = canvas.getContext('2d')
  const rows = [...root.querySelectorAll('[data-fq-row]')]
  const names = [...root.querySelectorAll('[data-fq-name]')]
  const talkEl = root.querySelector('[data-fq-talk]')
  const card = root.querySelector('[data-fq-card]')
  const cardIn = root.querySelector('.fq-card-in')
  const mid = root.querySelector('.fq-cb-mid')
  const bot = root.querySelector('.fq-cb-bot')
  const topLight = root.querySelector('.fq-tl')
  const comets = [...root.querySelectorAll('.fq-comet')]
  const seen = root.querySelector('[data-fq-seen]')
  const CV_Y = 220, CV_W = 1440, CV_H = 400 // the canvas covers the stage from y 220 to 620

  const PLAN = makePlan()
  const PATHS = QUESTIONS.map((_, i) => makePath(i))

  let phase = reduced ? 'done' : 'pre'
  let target = initial // the picked star
  let restPath = reduced ? initial : null // the path drawn at rest
  let flight = null // { i, anim, el, t0 }
  let oldPaths = [] // { i, reach, t0 }
  let E = null // the scroll-in, { t0 }
  let entranceAnims = []
  let timers = []
  let ambient = []
  let ambientTimer = 0
  let cometNext = 0
  let near = false, visible = false
  let L = GROUPS.map((_, g) => tw(reduced && g === groupOf(initial) ? 1 : 0)) // lit (1) or silver (0)
  let D = GROUPS.map(() => tw(0)) // being drawn in (the scroll-in's colour)
  let hot = tw(0) // Talk to a person, hovered

  /* ---- layout: the 1440x900 frame centred in the section; its 1280 column fits the screen, never scaled up */
  let s = 1, dpr = 1
  const layout = () => {
    const W = root.clientWidth
    const V = (scroller && scroller.clientHeight) || window.innerHeight
    s = Math.min(1, W / 1280)
    // big screens: one screen per section, the frame centred in it
    const H = Math.max(Math.round(900 * s), V)
    const ox = Math.round((W - 1440 * s) / 2), oy = Math.round((H - 900 * s) / 2)
    root.style.height = `${H}px`
    stage.style.transform = `translate(${ox}px, ${oy}px) scale(${s})`
    sky.style.backgroundSize = `${1280 * s}px ${900 * s}px`
    sky.style.backgroundPosition = `${ox}px ${oy}px`
    dpr = Math.min(2, window.devicePixelRatio || 1)
    const bw = Math.round(CV_W * s * dpr), bh = Math.round(CV_H * s * dpr)
    if (canvas.width !== bw || canvas.height !== bh) { canvas.width = bw; canvas.height = bh }
    draw(performance.now())
  }

  /* ---- canvas drawing: glows are pre-rendered sprites stamped along the line, never a live blur */
  const sprites = new Map()
  const glow = (c) => {
    const key = c.map((v) => Math.round(v / 6) * 6).join(',')
    let sp = sprites.get(key)
    if (!sp) {
      sp = document.createElement('canvas')
      sp.width = sp.height = 32
      const g = sp.getContext('2d')
      const gr = g.createRadialGradient(16, 16, 0, 16, 16, 16)
      for (const [at, a] of [[0, 1], [0.2, 0.72], [0.4, 0.36], [0.6, 0.13], [0.8, 0.03], [1, 0]]) gr.addColorStop(at, `rgba(${key},${a})`)
      g.fillStyle = gr
      g.fillRect(0, 0, 32, 32)
      sprites.set(key, sp)
    }
    return sp
  }
  // a line from a to b, drawn up to `reach` (a soft leading edge while it draws), intensity I as in the renders
  const line = (a, b, c, I, reach = 1, dotted = false) => {
    const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy)
    if (len < 0.5 || reach <= 0) return
    const ux = dx / len, uy = dy / len, Lr = len * reach
    const soft = reach < 1 ? 18 : 0
    const front = (d) => (soft ? Math.pow(clamp((Lr - d) / soft), 1.4) : 1)
    const sp = glow(c)
    const ga = 0.034 * I
    for (let d = 0; d <= Lr; d += 3) {
      if (dotted && d % 6 >= 2.2) continue
      ctx.globalAlpha = ga * front(d)
      ctx.drawImage(sp, a[0] + ux * d - 7, a[1] + uy * d - 7, 14, 14)
    }
    const ca = 1 - Math.exp(-I * 1.35)
    ctx.strokeStyle = rgb(c)
    ctx.lineWidth = 1
    if (dotted) {
      ctx.lineCap = 'butt'
      ctx.globalAlpha = ca
      ctx.beginPath()
      for (let d = 0; d < Lr; d += 6) { const e = Math.min(Lr, d + 2.2); ctx.moveTo(a[0] + ux * d, a[1] + uy * d); ctx.lineTo(a[0] + ux * e, a[1] + uy * e) }
      ctx.stroke()
      return
    }
    ctx.lineCap = 'round'
    const solid = Math.max(0, Lr - soft)
    if (solid > 0) {
      ctx.globalAlpha = ca
      ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(a[0] + ux * solid, a[1] + uy * solid); ctx.stroke()
    }
    ctx.lineCap = 'butt'
    for (let d = solid; d < Lr; d += 3) {
      const e = Math.min(Lr, d + 3)
      ctx.globalAlpha = ca * front((d + e) / 2)
      ctx.beginPath(); ctx.moveTo(a[0] + ux * d, a[1] + uy * d); ctx.lineTo(a[0] + ux * e, a[1] + uy * e); ctx.stroke()
    }
  }
  const dot = (x, y, r, c, a) => {
    const sp = glow(c)
    ctx.globalAlpha = a * 0.22
    ctx.drawImage(sp, x - 8, y - 8, 16, 16)
    ctx.globalAlpha = a
    ctx.fillStyle = rgb(c)
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill()
  }
  const drawPath = (i, reach, alpha) => {
    if (alpha <= 0.001 || reach <= 0) return
    const G = GROUPS[groupOf(i)]
    const c = mix(G.c0, WHITE, 0.25)
    const sp = glow(c)
    ctx.strokeStyle = rgb(c)
    ctx.lineWidth = 1.2
    ctx.lineCap = 'butt'
    for (const d of PATHS[i].dashes) {
      if (d.t > reach) break
      const a = d.p * alpha
      ctx.globalAlpha = Math.min(1, a * 1.7)
      ctx.beginPath(); ctx.moveTo(d.x0, d.y0); ctx.lineTo(d.x1, d.y1); ctx.stroke()
      ctx.globalAlpha = a * 0.45
      ctx.drawImage(sp, d.mx - 7, d.my - 7, 14, 14)
    }
  }
  const flightReach = (now) => {
    if (!flight) return 1
    const ct = flight.anim?.currentTime
    const ms = typeof ct === 'number' ? ct : now - flight.t0
    return EASE.flight(clamp(ms / T.flight))
  }

  function draw(now) {
    ctx.setTransform(1, 0, 0, 1, 0, 0)
    ctx.globalCompositeOperation = 'source-over'
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    if (phase === 'pre') return
    const k = s * dpr
    ctx.setTransform(k, 0, 0, k, 0, -CV_Y * k)
    ctx.globalCompositeOperation = 'lighter'
    const te = phase === 'in' && E ? now - E.t0 : Infinity
    const reachOf = (seg) => (te === Infinity ? 1 : EASE.pen(clamp((te - seg.t0) / seg.d)))
    for (const seg of PLAN.segs) {
      const r = reachOf(seg)
      if (r <= 0) continue
      const G = GROUPS[seg.g]
      const lg = val(L[seg.g], now), dg = val(D[seg.g], now)
      const lc = Math.max(lg, 0.7 * dg) // how far toward the constellation's colour
      if (seg.kind === 'main') {
        const c = mix(SILVER, mix(G.c0, G.c1, seg.k / seg.n), lc)
        line(seg.a, seg.b, c, lerp(0.34, 0.9, lg) + 0.11 * dg * (1 - lg), r)
      } else if (seg.kind === 'spur') {
        const c = mix(SILVER, mix(G.c0, G.c1, 0.5), lc)
        line(seg.a, seg.b, c, lerp(0.14, 0.36, lg) + 0.08 * dg * (1 - lg), r)
        if (r >= 1) {
          const on = te === Infinity ? 1 : clamp((te - seg.t0 - seg.d) / T.write)
          dot(seg.b[0], seg.b[1], 1.1, mix(mix(SILVER, WHITE, 0.3), mix(G.c1, WHITE, 0.4), lc), lerp(0.42, 0.72, lg) * on)
        }
      } else {
        // the unlit star's dotted line and ring; hovering Talk to a person lights them in teal
        const h = val(hot, now)
        line(seg.a, seg.b, mix(SILVER, mix(GROUPS[2].c0, WHITE, 0.3), h), lerp(0.22, 0.5, h), r, true)
        if (r >= 1) {
          const on = te === Infinity ? 1 : clamp((te - seg.t0 - seg.d) / T.write)
          ctx.globalAlpha = lerp(0.72, 1, h) * on
          ctx.strokeStyle = rgb(mix(mix(SILVER, WHITE, 0.6), mix(GROUPS[2].c0, WHITE, 0.5), h))
          ctx.lineWidth = 1.2
          ctx.beginPath(); ctx.arc(TALK[0], TALK[1], lerp(3.6, 4.2, h), 0, Math.PI * 2); ctx.stroke()
        }
      }
    }
    for (const o of oldPaths) drawPath(o.i, o.reach, 1 - EASE.ui(clamp((now - o.t0) / T.oldPath)))
    if (flight) drawPath(flight.i, flightReach(now) - 0.01, 1)
    else if (restPath !== null) drawPath(restPath, 1, 1)
    ctx.globalAlpha = 1
  }

  /* ---- the loop: only while something on the canvas moves, the section is near and the tab is shown */
  let raf = 0
  const frame = (now) => {
    let moving = false
    if (phase === 'in' && E) {
      if (now - E.t0 >= PLAN.end + T.hold) toDone(now, false)
      else moving = true
    }
    if (flight) {
      const ct = flight.anim?.currentTime
      const ms = typeof ct === 'number' ? ct : now - flight.t0
      if (ms >= T.flight) land(now)
      else moving = true
    }
    if (oldPaths.length) { oldPaths = oldPaths.filter((o) => now - o.t0 < T.oldPath); moving = moving || oldPaths.length > 0 }
    if (L.some((w) => busy(w, now)) || D.some((w) => busy(w, now)) || busy(hot, now)) moving = true
    draw(now)
    return moving
  }
  const tick = (now) => {
    raf = 0
    if (frame(now) && near && !document.hidden) raf = requestAnimationFrame(tick)
  }
  const kick = () => { if (!raf && near && !document.hidden) raf = requestAnimationFrame(tick) }

  /* ---- scroll in */
  const fadeIn = (el, at) => {
    const a = el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: T.write, delay: at, easing: CSS_EASE.fadeIn, fill: 'backwards' })
    entranceAnims.push(a)
  }
  function startEntrance() {
    if (phase !== 'pre') return
    const now = performance.now()
    phase = 'in'
    E = { t0: now }
    D = D.map(() => ({ from: 1, to: 1, t0: now, d: 0 }))
    rows.forEach((el, i) => fadeIn(el, PLAN.star[i]))
    names.forEach((el, g) => fadeIn(el, PLAN.name[g]))
    if (talkEl) fadeIn(talkEl, PLAN.talk)
    onPhase?.('in')
    kick()
  }
  // the chart is drawn: the first constellation stays lit, the others cool to silver, the picked star flares, its
  // light runs down and the card rises last. `quick`: a pick or a focus cut the scroll-in short.
  function toDone(now, quick) {
    if (phase === 'done') return
    phase = 'done'
    E = null
    const g = groupOf(target)
    L = L.map((w, k) => retween(w, k === g ? 1 : 0, T.lit, now))
    D = D.map((w) => retween(w, 0, T.lit, now))
    onPhase?.('done')
    card.animate(
      quick ? [{ opacity: 0 }, { opacity: 1 }] : [{ opacity: 0, transform: 'translate3d(0,16px,0)' }, { opacity: 1, transform: 'none' }],
      quick ? { duration: 240, easing: CSS_EASE.fadeIn, fill: 'backwards' } : { duration: T.cardRise, delay: T.flareLead + T.cardAfter, easing: CSS_EASE.reveal, fill: 'backwards' },
    )
    if (quick) startFlight(target, now)
    else timers.push(setTimeout(() => { if (!flight && restPath === null) startFlight(target, performance.now()) }, T.flareLead))
    kick()
  }
  function finish() {
    if (phase === 'done') return
    entranceAnims.forEach((a) => a.cancel())
    entranceAnims = []
    toDone(performance.now(), true)
  }

  /* ---- the light */
  const retire = (el) => {
    const cs = getComputedStyle(el)
    const tf = cs.transform, op = +cs.opacity
    el.getAnimations().forEach((a) => a.cancel())
    if (op > 0.01 && tf !== 'none') el.animate([{ transform: tf, opacity: op }, { transform: tf, opacity: 0 }], { duration: 140, easing: CSS_EASE.accel, fill: 'forwards' })
  }
  const nextComet = (g) => {
    const el = comets[cometNext]
    cometNext = (cometNext + 1) % comets.length
    el.getAnimations().forEach((a) => a.cancel())
    el.dataset.g = String(g)
    return el
  }
  function startFlight(i, now) {
    stopAmbient()
    if (flight) {
      // retarget mid-flight: the partial path fades from where it got to, its light goes out where it is
      oldPaths.push({ i: flight.i, reach: flightReach(now), t0: now })
      retire(flight.el)
      flight = null
    } else if (restPath !== null && restPath !== i) {
      oldPaths.push({ i: restPath, reach: 1, t0: now })
    }
    restPath = null
    if (reduced) { restPath = i; onLand?.(i); kick(); return }
    const el = nextComet(groupOf(i))
    const anim = el.animate(lightFrames(PATHS[i], T.flight, T.flight), { duration: T.flight, easing: 'linear', fill: 'forwards' })
    // started now on the page's clock (not when the compositor gets to it), so the canvas draws the path with the light
    if (document.timeline) anim.startTime = document.timeline.currentTime
    flight = { i, anim, el, t0: now }
    kick()
  }
  function land() {
    const i = flight.i
    flight = null
    restPath = i
    onLand?.(i)
    // the top light takes the light in
    topLight?.animate([{ opacity: 0.85 }, { opacity: 1, offset: 0.2 }, { opacity: 0.85 }], { duration: 900, easing: 'ease-out' })
    ambientTimer = setTimeout(startAmbient, T.ambientWait)
  }

  /* ---- at rest: a light runs the path every 4 s (Web Animations, paused off screen and in hidden tabs) */
  function startAmbient() {
    ambientTimer = 0
    if (reduced || restPath === null || flight) return
    const el = nextComet(groupOf(restPath))
    const run = T.ambientRun / T.ambient
    ambient = [
      el.animate(lightFrames(PATHS[restPath], T.ambientRun, T.ambient), { duration: T.ambient, iterations: Infinity, easing: 'linear' }),
      topLight?.animate([{ opacity: 0.85 }, { opacity: 0.85, offset: run * 0.9 }, { opacity: 1, offset: run + 0.03 }, { opacity: 0.85, offset: Math.min(1, run + 0.2) }, { opacity: 0.85 }], { duration: T.ambient, iterations: Infinity }),
    ].filter(Boolean)
    syncAmbient()
  }
  function stopAmbient() {
    clearTimeout(ambientTimer)
    ambientTimer = 0
    ambient.forEach((a) => a.cancel())
    ambient = []
  }
  const syncAmbient = () => {
    const on = visible && !document.hidden
    ambient.forEach((a) => (on ? a.play() : a.pause()))
  }

  /* ---- the card's height, on a spring (sampled for the compositor, animation.md 5.3), carried on when retargeted */
  let H = cardIn ? cardIn.offsetHeight : 208
  let hs = null // { path, dur, anims }
  const setH = (h) => {
    mid.style.transform = `scaleY(${((h - 30) / 100).toFixed(4)})`
    bot.style.transform = `translate3d(0,${(h - 16).toFixed(2)}px,0)`
  }
  setH(H)
  function cardHeight(h, immediate = false) {
    let x = H, v = 0
    if (hs) {
      const ct = hs.anims[0].currentTime
      const t = Math.min(typeof ct === 'number' ? ct : hs.dur, hs.dur) / 1000
      x = hs.path.x(t)
      v = t < hs.dur / 1000 ? hs.path.v(t) : 0
      hs.anims.forEach((a) => a.cancel())
      hs = null
    }
    H = h
    if (immediate || reduced || Math.abs(x - h) < 0.5) { setH(h); return }
    const path = spring(x, h, v, SPRING)
    const ys = []
    const FRAME = 1000 / 120
    for (let n = 0; ; n++) {
      const t = (n * FRAME) / 1000
      ys.push(path.x(t))
      if ((n > 1 && Math.abs(path.x(t) - h) < 0.2 && Math.abs(path.v(t)) < 4) || n * FRAME >= 1400) break
    }
    const dur = Math.max(FRAME, (ys.length - 1) * FRAME)
    const opts = { duration: dur, easing: 'linear', fill: 'forwards' }
    const a1 = mid.animate(ys.map((y) => ({ transform: `scaleY(${((y - 30) / 100).toFixed(4)})` })), opts)
    const a2 = bot.animate(ys.map((y) => ({ transform: `translate3d(0,${(y - 16).toFixed(2)}px,0)` })), opts)
    hs = { path, dur, anims: [a1, a2] }
    a1.finished.then(() => { if (hs && hs.anims[0] === a1) { setH(h); a1.cancel(); a2.cancel(); hs = null } }, () => {})
  }

  /* ---- watchers */
  const ioRoot = scroller === document.scrollingElement ? null : scroller
  const ioNear = new IntersectionObserver((es) => { near = es[es.length - 1].isIntersecting; if (near) { draw(performance.now()); kick() } }, { root: ioRoot, rootMargin: '50% 0px 50% 0px' })
  ioNear.observe(root)
  const ioVis = new IntersectionObserver((es) => {
    visible = es[es.length - 1].isIntersecting
    if (visible) root.removeAttribute('data-off')
    else root.setAttribute('data-off', '')
    syncAmbient()
  }, { root: ioRoot })
  ioVis.observe(root)
  // "seen": the chart is well up the screen (animation.md 3: a fifth up from the bottom), not just arriving
  const ioSeen = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { ioSeen.disconnect(); startEntrance() } }, { root: ioRoot, rootMargin: '0px 0px -20% 0px', threshold: 0.4 })
  if (!reduced && seen) ioSeen.observe(seen)
  const onVis = () => { syncAmbient(); kick() }
  document.addEventListener('visibilitychange', onVis)
  const ro = new ResizeObserver(() => layout())
  ro.observe(root)
  window.addEventListener('resize', layout)
  layout()
  if (reduced) { draw(performance.now()) }

  return {
    pick(i) {
      if (phase !== 'done') { target = i; finish(); return }
      if (i === target) return
      const now = performance.now()
      target = i
      const g = groupOf(i)
      L = L.map((w, k) => retween(w, k === g ? 1 : 0, T.lit, now))
      startFlight(i, now)
    },
    talk(on) { hot = retween(hot, on ? 1 : 0, T.talk, performance.now()); kick() },
    finish,
    cardHeight,
    destroy() {
      cancelAnimationFrame(raf)
      timers.forEach(clearTimeout)
      stopAmbient()
      entranceAnims.forEach((a) => a.cancel())
      ioNear.disconnect(); ioVis.disconnect(); ioSeen.disconnect(); ro.disconnect()
      document.removeEventListener('visibilitychange', onVis)
      window.removeEventListener('resize', layout)
      root.style.height = ''
    },
  }
}
