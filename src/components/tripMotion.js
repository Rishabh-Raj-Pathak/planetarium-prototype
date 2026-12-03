/* Motion for "Four reasons teams test with Planetarium" (Trip.jsx), the trip on the horizon.

   Scrollytelling (animation.md 6.8): the section pins, the scroll picks the frame ("beat") whose start has held the
   reading line for 140 ms, and that frame then plays on its own clock. Scrolling back goes back, and a frame you come
   back to plays again. Between reasons the planet turns 360px (--ease-move); what belonged to the last frame rides the
   planet out and fades, and the next frame's things wait until the planet has nearly settled.

   Layers: the stars (a tile, 0.15x), the planet (one still image: atmosphere, rim, the light), its surface dust (one
   image on the rim's circle, turned with a CSS rotate), the station beads, the topic clusters (sprites), one canvas
   for everything that travels (the pour, the question and its answer, the team's comets, the week's tests), and the
   UI on top. Each keyed element (data-k) gets transform + opacity from small retargetable tweens (tripData.js K), so
   any move can be interrupted and starts from where the thing is. Transform and opacity only (animation.md 10); text
   that types or counts is written straight to the DOM. One frame loop while the section is near the screen and
   something is moving; it stops after a few still frames. */

import PATHS from './tripPaths.json'
import { AT, ARCS, CAM, CY, DWELL, HERE, K, NODE, PIN, PROMPT, R, RIM0, SENT, STATIONS, T3, T4, TIMER, TYPE } from './tripData.js'
import { EASE, arcP, clamp, seeded } from './tripEase.js'

export const still = () => typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

const lerp = (a, b, t) => a + (b - a) * t
const rimY = (x) => RIM0 + (x - 720) ** 2 / 14400
// a point that rides the planet: x along the rim from its top, as the circle turns
const arcAt = (sx) => { const a = (sx - 720) / R; return [720 + R * Math.sin(a), CY - R * Math.cos(a)] }

/* ---- colours (Figma palette: aqua, blue, teal) */
const AQUA = [79, 209, 255], BLUE = [94, 171, 255], TEAL = [34, 211, 197]
const mixc = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t))
const toW = (c, t) => mixc(c, [255, 255, 255], t)
const CL_C = [AQUA, BLUE, TEAL, mixc(BLUE, AQUA, 0.22)]
const ARC_C = [AQUA, BLUE, TEAL, mixc(BLUE, AQUA, 0.5)].map((c) => toW(c, 0.15)).concat([toW(AQUA, 0.3)])
const TEAM_C = [AQUA, BLUE, TEAL]
const rgba = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a.toFixed(3)})`

/* glow sprites: a soft dot, and one with a hot white core */
function sprite(c, core) {
  const cv = document.createElement('canvas')
  cv.width = cv.height = 64
  const g = cv.getContext('2d')
  const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32)
  if (core) {
    gr.addColorStop(0, 'rgba(255,255,255,1)')
    gr.addColorStop(0.09, rgba(toW(c, 0.6), 0.95))
    gr.addColorStop(0.26, rgba(c, 0.26))
    gr.addColorStop(0.55, rgba(c, 0.07))
    gr.addColorStop(1, rgba(c, 0))
  } else {
    gr.addColorStop(0, rgba(toW(c, 0.3), 1))
    gr.addColorStop(0.3, rgba(c, 0.4))
    gr.addColorStop(1, rgba(c, 0))
  }
  g.fillStyle = gr
  g.fillRect(0, 0, 64, 64)
  return cv
}

/* ---- paths: polylines with their lengths */
function poly(flat) {
  const n = flat.length
  const xs = new Float64Array(n), ys = new Float64Array(n), cum = new Float64Array(n)
  for (let i = 0; i < n; i++) { xs[i] = flat[i][0]; ys[i] = flat[i][1]; if (i) cum[i] = cum[i - 1] + Math.hypot(xs[i] - xs[i - 1], ys[i] - ys[i - 1]) }
  return { xs, ys, cum, n, L: cum[n - 1] }
}
function at(p, s) {
  if (s <= 0) return [p.xs[0], p.ys[0]]
  if (s >= p.L) return [p.xs[p.n - 1], p.ys[p.n - 1]]
  let lo = 0, hi = p.n - 1
  while (hi - lo > 1) { const m = (lo + hi) >> 1; if (p.cum[m] < s) lo = m; else hi = m }
  const t = (s - p.cum[lo]) / (p.cum[hi] - p.cum[lo] || 1)
  return [lerp(p.xs[lo], p.xs[hi], t), lerp(p.ys[lo], p.ys[hi], t)]
}
const bz = (a, b, c, d, t) => { const m = 1 - t; return m * m * m * a + 3 * m * m * t * b + 3 * m * t * t * c + t * t * t * d }

export function startTrip({ root, pin }) {
  const scroller = root.closest('.hm-root') || document.scrollingElement
  const back = pin.querySelector('.tr-back')
  const front = pin.querySelector('.tr-front')
  const sky = pin.querySelector('.tr-sky')
  const dust = pin.querySelector('.tr-dust')
  const canvas = pin.querySelector('.tr-fx')
  const ctx = canvas.getContext('2d')
  const beads = [...pin.querySelectorAll('[data-bead]')].map((el) => ({ el, i: +el.dataset.bead, last: '' }))
  const items = [...pin.querySelectorAll('[data-k]')].map((el) => {
    const spec = K[el.dataset.k]
    if (!spec) return null
    /* an element with no text (a cluster, the links, a face) keeps its own layer for good: dropping it would repaint
       the layer underneath, and that one holds the planet. Text gets a layer only while it moves, so it rests sharp. */
    const keep = !el.textContent.trim()
    if (keep) el.style.willChange = 'transform, opacity'
    return { el, key: el.dataset.k, spec, v: { o: 0, x: 0, y: 0, s: 1, sx: 1 }, tw: {}, t0: -1e9, last: '', lastO: -1, off: null, wc: keep, keep }
  }).filter(Boolean)
  const it = Object.fromEntries(items.map((e) => [e.key, e]))
  const types = [...pin.querySelectorAll('[data-type]')].map((el) => ({ el, key: el.dataset.type, text: el.textContent, n: -1 }))
  const counts = [...pin.querySelectorAll('[data-count]')].map((el) => ({ el, key: el.dataset.count, final: el.textContent, last: '' }))
  const stLabels = items.filter((e) => e.spec.station !== undefined)
  const agency = it.cur_agency

  /* ---- canvas data */
  const SPR = {
    cl: CL_C.map((c) => sprite(toW(c, 0.2), false)),
    aqua: sprite(AQUA, true), aquaSoft: sprite(AQUA, false),
    blue: sprite(toW(BLUE, 0.4), false),
    team: TEAM_C.map((c) => sprite(c, true)), teamSoft: TEAM_C.map((c) => sprite(toW(c, 0.3), false)),
    arc: ARC_C.map((c) => sprite(c, true)),
  }
  const rp = seeded(622)
  const pour = PATHS.pour.map((p) => ({ ci: p[0], c: Float64Array.from(p.slice(1, 9)), br: p[9], st: 60 + rp() * 700 }))
  const ask = poly(PATHS.ask)
  const askDots = []
  for (let s = 0; s < ask.L; s += 6) { const [x, y] = at(ask, s); askDots.push({ x, y, s }) }
  const backP = poly(PATHS.back)
  const ticks = [0, 1, 2, 3, 4, 5, 6].map((k) => backP.cum[Math.round((0.08 + (k * 0.84) / 6) * (backP.n - 1))])
  const rd = seeded(4)
  const dustTail = Array.from({ length: 520 }, () => {
    const s = rd() * backP.L
    const [x, y] = at(backP, s)
    const [x2, y2] = at(backP, s + 1)
    const nx = y2 - y, ny = -(x2 - x), nn = Math.hypot(nx, ny) || 1
    const t = s / backP.L
    const g = (rd() + rd() + rd() + rd() - 2) / 0.58
    const off = g * (1.5 + 16 * (1 - t) ** 1.3)
    return { s, x: x + (nx / nn) * off, y: y + (ny / nn) * off + (1 - t) * 4, a: 0.42 * t ** 1.1 }
  })
  const teams = PATHS.teams.map((m, k) => {
    const [ox, oy] = m.org, [tx, ty] = m.tip
    return {
      c: Float64Array.from([ox, oy, ox + (tx - ox) * 0.35, oy + (ty - oy) * 0.35, tx + (ox - tx) * 0.22, ty + (oy - ty) * 0.22, tx, ty]),
      arr: m.arr.map((a) => Float64Array.from(a)), down: m.down.map((a) => Float64Array.from(a)), enter: m.enter, tip: m.tip,
      st: T4.first + k * T4.gap, sent: SENT[k],
    }
  })

  /* ---- layout: the 1440x900 stage centred in the pin, scaled down to fit (never up) */
  let W = 0, V = 0, s = 1, ox = 0, oy = 0, dpr = 1, top = 0
  let prefix = null
  const measureText = () => {
    const m = document.createElement('canvas').getContext('2d')
    m.font = '400 12px Geist, ui-sans-serif, system-ui, sans-serif'
    prefix = Array.from({ length: PROMPT.length + 1 }, (_, i) => m.measureText(PROMPT.slice(0, i)).width)
  }
  const measure = () => {
    const r = root.getBoundingClientRect(), sr = scroller.getBoundingClientRect?.() || { top: 0 }
    top = r.top - sr.top + scroller.scrollTop
  }
  const layout = () => {
    W = pin.clientWidth; V = pin.clientHeight
    s = Math.min(1, W / 1440, V / 900)
    ox = Math.round((W - 1440 * s) / 2); oy = Math.round((V - 900 * s) / 2)
    dpr = Math.min(2, window.devicePixelRatio || 1)
    root.style.setProperty('--tr-v', `${V}px`)
    root.style.height = `${Math.round(V * (1 + PIN / 100))}px`
    const tf = `translate(${ox}px, ${oy}px) scale(${s})`
    back.style.transform = tf; front.style.transform = tf
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(V * dpr)
    canvas.style.width = `${W}px`; canvas.style.height = `${V}px`
    sky.style.backgroundSize = `${1280 * s}px ${900 * s}px`
    sky.style.backgroundPosition = `0 ${oy}px`
    measure()
    dirty = true; lastCam = NaN
  }

  /* ---- tweens */
  const PROPS = ['o', 'x', 'y', 's', 'sx']
  const tween = (from, to, t0, dur, e) => ({ from, to, t0, dur: Math.max(1, dur), e: EASE[e] || EASE.out })
  const val = (e, p, now) => {
    const w = e.tw[p]
    if (!w) return e.v[p]
    const u = (now - w.t0) / w.dur
    if (u <= 0) return w.from
    if (u >= 1) { e.v[p] = w.to; e.tw[p] = null; return w.to }
    return w.from + (w.to - w.from) * w.e(u)
  }

  /* ---- the camera */
  let cam = 0, camTw = null, lastCam = NaN
  const camAt = (now) => {
    if (!camTw) return cam
    const u = (now - camTw.t0) / camTw.dur
    if (u >= 1) { cam = camTw.to; camTw = null; return cam }
    return lerp(camTw.from, camTw.to, EASE.move(clamp(u)))
  }

  /* ---- a beat starts: every element retargets from where it is */
  let beat = -1, pending = -1, pendingSince = 0
  const commit = (b, now) => {
    const c = camAt(now)
    const target = CAM[Math.max(0, b)]
    const pan = Math.abs(target - c) > 0.5
    if (pan) {
      const d = Math.abs(target - c)
      camTw = { from: c, to: target, t0: now, dur: clamp(900 + (d - 360) * 0.5, 700, 1400) }
      cam = c
    }
    const lead = pan && b >= 0 ? 520 : 0
    for (const e of items) {
      const tg = b >= 0 ? e.spec.on[b] : undefined
      const cur = {}
      for (const p of PROPS) cur[p] = val(e, p, now)
      if (tg) {
        const to = { o: tg.o ?? 1, x: tg.x ?? 0, y: tg.y ?? 0, s: tg.s ?? 1, sx: tg.sx ?? 1 }
        const i = tg.in
        if (cur.o < 0.02 && i) {
          const waits = e.spec.c0 !== undefined || e.spec.station !== undefined || e.spec.lead
          const t0 = now + (waits ? lead : 0) + i.at
          e.t0 = t0
          e.tw.o = tween(0, to.o, t0, i.od ?? i.dur, i.oe ?? 'fadeIn')
          for (const p of ['x', 'y', 's', 'sx']) {
            const from = i[p] ?? to[p]
            e.v[p] = from
            e.tw[p] = from !== to[p] ? tween(from, to[p], t0, i.dur, i.e) : null
          }
          e.v.o = 0
        } else {
          const ch = tg.chg || {}
          if (cur.o < 0.02) e.t0 = now
          for (const p of PROPS) if (Math.abs(cur[p] - to[p]) > 1e-4) e.tw[p] = tween(cur[p], to[p], now + (ch.at || 0), ch.dur ?? 500, ch.e ?? 'out')
        }
      } else if (cur.o > 0.001 || e.tw.o) {
        const out = e.spec.out || {}
        e.tw.o = tween(cur.o, 0, now, out.dur ?? 320, out.e ?? 'fadeOut')
        if (out.y) e.tw.y = tween(cur.y, cur.y + out.y, now, out.dur ?? 320, 'accel')
      }
    }
    const here = b >= 0 ? HERE[b] : -1
    stLabels.forEach((e) => e.el.classList.toggle('is-here', e.spec.station === here))
    dirty = true
  }

  /* ---- the canvas: everything that travels */
  let dirty = true
  const glow = (spr, x, y, r, a) => { if (a <= 0.004) return; ctx.globalAlpha = Math.min(1, a); ctx.drawImage(spr, x - r, y - r, r * 2, r * 2) }
  // a stretch [a, b] of a cubic, added to the current path
  const sub = (c, a, b, dx) => {
    let x0 = c[0] + dx, y0 = c[1], x1 = c[2] + dx, y1 = c[3], x2 = c[4] + dx, y2 = c[5], x3 = c[6] + dx, y3 = c[7]
    if (b < 1) {
      const t = b
      const ax = x0 + (x1 - x0) * t, ay = y0 + (y1 - y0) * t, bx = x1 + (x2 - x1) * t, by = y1 + (y2 - y1) * t, cx = x2 + (x3 - x2) * t, cy = y2 + (y3 - y2) * t
      const dx2 = ax + (bx - ax) * t, dy2 = ay + (by - ay) * t, ex = bx + (cx - bx) * t, ey = by + (cy - by) * t
      x1 = ax; y1 = ay; x2 = dx2; y2 = dy2; x3 = dx2 + (ex - dx2) * t; y3 = dy2 + (ey - dy2) * t
    }
    if (a > 0) {
      const t = a / b
      const ax = x0 + (x1 - x0) * t, ay = y0 + (y1 - y0) * t, bx = x1 + (x2 - x1) * t, by = y1 + (y2 - y1) * t, cx = x2 + (x3 - x2) * t, cy = y2 + (y3 - y2) * t
      const dx2 = ax + (bx - ax) * t, dy2 = ay + (by - ay) * t, ex = bx + (cx - bx) * t, ey = by + (cy - by) * t
      x0 = dx2 + (ex - dx2) * t; y0 = dy2 + (ey - dy2) * t; x1 = ex; y1 = ey; x2 = cx; y2 = cy
    }
    ctx.moveTo(x0, y0)
    ctx.bezierCurveTo(x1, y1, x2, y2, x3, y3)
  }
  const strokeIt = (c, a, w) => { ctx.globalAlpha = 1; ctx.strokeStyle = rgba(c, a); ctx.lineWidth = w; ctx.stroke() }

  // frame 2: the topics pour into one audience
  const drawPour = (t, o, dx) => {
    let moving = false
    for (let ci = 0; ci < 4; ci++) {
      const col = toW(CL_C[ci], 0.25)
      for (let pass = 0; pass < 3; pass++) {
        ctx.beginPath()
        let any = false
        for (const p of pour) {
          if (p.ci !== ci) continue
          const u = clamp((t - p.st) / 1400)
          if (u <= 0) continue
          const e = EASE.flight(u)
          if (pass === 0) { sub(p.c, 0, Math.min(e, 0.62), dx); any = true }
          else if (pass === 1 && e > 0.62) { sub(p.c, 0.62, e, dx); any = true }
          else if (pass === 2 && u < 1) { sub(p.c, Math.max(0, e - 0.08), e, dx); any = true }
        }
        if (any) strokeIt(col, o * (pass === 0 ? 0.045 : pass === 1 ? 0.1 : 0.42), pass === 2 ? 1 : 0.8)
      }
    }
    for (const p of pour) {
      const u = clamp((t - p.st) / 1400)
      if (u <= 0 || u >= 1) continue
      moving = true
      const e = EASE.flight(u), c = p.c
      glow(SPR.cl[p.ci], bz(c[0], c[2], c[4], c[6], e) + dx, bz(c[1], c[3], c[5], c[7], e), 5, o * 0.85 * p.br * (0.5 + 0.5 * e))
    }
    return moving
  }
  const drawNode = (o, dx) => {
    const x = NODE[0] + dx, y = NODE[1]
    glow(SPR.aquaSoft, x, y, 70, o * 0.22)
    glow(SPR.aqua, x, y, 22, o)
  }
  const drawRipple = (t, o, dx) => {
    const rings = [[92, 6, 0.5], [176, 11, 0.25], [290, 17, 0.1]]
    const y = rimY(NODE[0] + dx)
    rings.forEach(([rx, ry, I], i) => {
      const u = clamp((t - i * 140) / 1000)
      if (u <= 0) return
      const k = EASE.out(u)
      ctx.beginPath()
      ctx.ellipse(NODE[0] + dx, y, rx * (0.25 + 0.75 * k), ry * (0.25 + 0.75 * k), 0, 0, Math.PI)
      strokeIt(toW(AQUA, 0.3), o * I * 0.7 * Math.min(1, u * 3), 1)
    })
    return t < 1300
  }

  // frame 3: the question dives behind the limb; the answer comes back as a comet, ticking off the seconds
  const flare = (x, a) => {
    const y = rimY(x) - 1
    glow(SPR.aqua, x, y, 10, a)
    if (a > 0.01) { ctx.globalAlpha = Math.min(1, a * 0.5); ctx.drawImage(SPR.aquaSoft, x - 60, y - 3, 120, 6) }
  }
  const drawAsk = (t, o, dx) => {
    let moving = false
    // the dotted line down
    const ud = clamp((t - T3.dive) / 600)
    if (ud > 0) {
      const head = ask.L * EASE.drop(ud)
      for (const d of askDots) {
        if (d.s > head) break
        const x = d.x + dx
        if (d.y >= rimY(x) - 0.5) continue
        const fresh = 1 + 0.9 * clamp(1 - (head - d.s) / 40)
        glow(SPR.blue, x, d.y, 2.6, o * (0.5 + 0.6 * (d.s / ask.L)) * 0.6 * fresh)
      }
      if (ud < 1) moving = true
    }
    // where the question goes in, and where the answer comes out
    const inA = ud >= 1 ? 0.6 + 0.8 * Math.exp(-(t - T3.dive - 600) / 260) : 0
    flare(558 + dx, o * inA)
    const ub = clamp((t - T3.back) / 1200)
    const outA = t >= T3.back ? 0.6 + 0.8 * Math.exp(-(t - T3.back) / 260) : 0
    flare(640 + dx, o * outA)
    if (t < T3.back + 900 && t > T3.dive) moving = true
    if (ub > 0) {
      const head = backP.L * EASE.flight(ub)
      // the trail: brighter toward where the answer arrives, and just behind the head
      const n = backP.n
      let i0 = 0
      ctx.lineCap = 'round'
      while (i0 < n - 1 && backP.cum[i0] < head) {
        const i1 = Math.min(n - 1, i0 + 6)
        const sMid = backP.cum[Math.min(n - 1, i0 + 3)]
        const x0 = backP.xs[i0] + dx, y0 = backP.ys[i0]
        if (y0 < rimY(x0) - 0.5) {
          const tt = sMid / backP.L
          const a = (0.3 + 1.6 * tt ** 1.4) * 0.2 + 0.5 * Math.exp(-(head - sMid) / 50) * (ub < 1 ? 1 : 0.4)
          ctx.beginPath()
          ctx.moveTo(x0, y0)
          for (let i = i0 + 1; i <= i1; i++) {
            if (backP.cum[i] > head) { const [hx, hy] = at(backP, head); ctx.lineTo(hx + dx, hy); break }
            ctx.lineTo(backP.xs[i] + dx, backP.ys[i])
          }
          strokeIt(toW(mixc(AQUA, BLUE, 0.4), 0.3 + 0.4 * tt), o * Math.min(1, a), 1.2)
        }
        i0 = i1
      }
      ctx.lineCap = 'butt'
      for (const d of dustTail) {
        if (d.s > head) continue
        const x = d.x + dx
        if (d.y >= rimY(x) - 0.5) continue
        glow(SPR.aquaSoft, x, d.y, 1.8, o * d.a)
      }
      ticks.forEach((ts) => {
        if (ts > head) return
        const age = ub < 1 ? clamp((head - ts) / 60) : 1
        const [x, y] = at(backP, ts)
        glow(SPR.aqua, x + dx, y, 5 * (1.5 - 0.5 * age), o * 0.9)
      })
      const [hx, hy] = at(backP, head)
      glow(SPR.aquaSoft, hx + dx, hy, 34, o * 0.35)
      glow(SPR.aqua, hx + dx, hy, 16, o)
      if (ub >= 1) { ctx.globalAlpha = o * 0.5; ctx.drawImage(SPR.aquaSoft, hx + dx - 40, hy - 3, 80, 6) }
      if (ub < 1) moving = true
    }
    return moving
  }

  // frame 4: each team arrives as a comet, then its question goes down into the box
  const drawTeams = (t, o, dx) => {
    let moving = false
    let landed = 0
    teams.forEach((m, k) => {
      const col = toW(TEAM_C[k], 0.25)
      const u = clamp((t - m.st) / T4.travel)
      if (u > 0) {
        const e = EASE.travel(u)
        const rest = u < 1 ? 1 : lerp(1, 0.4, EASE.fadeOut(clamp((t - m.st - T4.travel) / 600)))
        ctx.beginPath()
        for (const a of m.arr) sub(a, u < 1 ? Math.max(0, e - 0.5) : 0, Math.min(e, 0.55), dx)
        strokeIt(col, o * 0.035 * rest, 0.8)
        if (e > 0.55) {
          ctx.beginPath()
          for (const a of m.arr) sub(a, Math.max(0.55, u < 1 ? e - 0.5 : 0), e, dx)
          strokeIt(col, o * 0.1 * rest, 0.8)
        }
        const c = m.c
        const hx = bz(c[0], c[2], c[4], c[6], e) + dx, hy = bz(c[1], c[3], c[5], c[7], e)
        if (u < 1) { glow(SPR.teamSoft[k], hx, hy, 26, o * 0.4); glow(SPR.team[k], hx, hy, 12, o); moving = true }
        else { glow(SPR.team[k], m.tip[0] + dx, m.tip[1], 7, o * 0.9); if (t - m.st - T4.travel < 700) moving = true }
      }
      const ud = clamp((t - m.sent) / 600)
      if (ud > 0) {
        const e = EASE.out(ud)
        ctx.beginPath()
        for (const a of m.down) sub(a, 0, e, dx)
        strokeIt(col, o * 0.07, 0.8)
        if (ud < 1) {
          moving = true
          for (let j = 0; j < m.down.length; j += 3) { const a = m.down[j]; glow(SPR.teamSoft[k], bz(a[0], a[2], a[4], a[6], e) + dx, bz(a[1], a[3], a[5], a[7], e), 3, o * 0.8) }
        } else {
          landed++
          glow(SPR.team[k], m.enter[0] + dx, m.enter[1], 9, o * (0.6 + 0.6 * Math.exp(-(t - m.sent - 600) / 300)))
          if (t - m.sent < 1400) moving = true
        }
      }
    })
    if (landed) {
      // the box's top edge lights where the questions arrive
      const g = ctx.createLinearGradient(700 + dx, 0, 1220 + dx, 0)
      g.addColorStop(0, rgba(toW(AQUA, 0.4), 0))
      g.addColorStop(0.5, rgba(toW(AQUA, 0.4), 0.5 * o * (landed / 3)))
      g.addColorStop(1, rgba(toW(AQUA, 0.4), 0))
      ctx.globalAlpha = 1
      ctx.strokeStyle = g
      ctx.lineWidth = 1
      ctx.beginPath(); ctx.moveTo(706 + dx, 476.5); ctx.lineTo(1214 + dx, 476.5); ctx.stroke()
    }
    return moving
  }

  // frame 5: the week's tests rise along the horizon
  const arcXY = (a, p, dx) => {
    const x = a.x0 + (a.x1 - a.x0) * p
    const y = rimY(a.x0) + (rimY(a.x1) - rimY(a.x0)) * p - 4 * a.h * p * (1 - p)
    return [x + dx, y]
  }
  const drawArcs = (t, o, dx) => {
    let moving = false
    for (const a of ARCS) {
      const u = clamp((t - a.st) / a.dur)
      if (u <= 0) continue
      const p = Math.min(arcP(u), a.frac)
      const col = ARC_C[a.c]
      const steps = Math.max(6, Math.round(28 * p))
      ctx.beginPath()
      for (let j = 0; j <= steps; j++) { const [x, y] = arcXY(a, (p * j) / steps, dx); if (j) ctx.lineTo(x, y); else ctx.moveTo(x, y) }
      strokeIt(col, o * Math.min(1, a.I * 0.1), 4)
      strokeIt(col, o * Math.min(1, a.I * (a.named !== undefined ? 0.62 : 0.5)), a.named !== undefined ? 1.2 : 0.8)
      const [sx, sy] = arcXY(a, 0, dx)
      glow(SPR.arc[a.c], sx, sy - 0.5, a.named !== undefined ? 6 : 3.5, o * (a.named !== undefined ? 0.9 : 0.5))
      const going = u < 1 && p < a.frac
      if (going) moving = true
      const [hx, hy] = arcXY(a, p, dx)
      if (going || a.frac < 1) glow(SPR.arc[a.c], hx, hy, a.frac < 1 && !going ? 6 : 8, o * 0.95)
      if (a.frac >= 1 && u >= 1) {
        const land = clamp((t - a.st - a.dur) / 400)
        glow(SPR.arc[a.c], hx, hy - 0.5, a.named !== undefined ? 6 : 3.5, o * (0.5 + 0.7 * (1 - land)))
        if (land < 1) moving = true
      }
      if (a.named !== undefined && p >= 0.5) {
        const [ax, ay] = arcXY(a, 0.5, dx)
        glow(SPR.arc[a.c], ax, ay, 9, o * 0.95)
      }
    }
    return moving
  }

  const CANVAS = ['pour', 'nodeGlow', 'ripple', 'ask', 'teams', 'arcs']
  const fxItems = CANVAS.map((k) => it[k] ? it[k] : { key: k, spec: K[k], v: { o: 0, x: 0, y: 0, s: 1, sx: 1 }, tw: {}, t0: -1e9 })
  // the canvas elements have no DOM node: they take part in the beats all the same
  fxItems.forEach((e) => { if (!items.includes(e)) items.push(e) })
  const drawFx = (now, c) => {
    ctx.setTransform(1, 0, 0, 1, 0, 0)
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    ctx.setTransform(dpr * s, 0, 0, dpr * s, dpr * ox, dpr * oy)
    ctx.globalCompositeOperation = 'lighter'
    let moving = false
    for (const e of fxItems) {
      const o = val(e, 'o', now)
      if (o <= 0.002) continue
      const t = now - e.t0
      const dx = -(c - e.spec.c0)
      if (e.key === 'pour') moving = drawPour(t, o, dx) || moving
      else if (e.key === 'nodeGlow') drawNode(o, dx)
      else if (e.key === 'ripple') moving = drawRipple(t, o, dx) || moving
      else if (e.key === 'ask') moving = drawAsk(t, o, dx) || moving
      else if (e.key === 'teams') moving = drawTeams(t, o, dx) || moving
      else if (e.key === 'arcs') moving = drawArcs(t, o, dx) || moving
    }
    ctx.globalAlpha = 1
    ctx.globalCompositeOperation = 'source-over'
    return moving
  }

  /* ---- one frame */
  let lastP = NaN, lastSky = '', lastDust = ''
  const r1 = (v) => Math.round(v * dpr * s) / (dpr * s) // whole device pixels

  const frame = (now) => {
    const y = scroller.__smooth?.at(now) ?? scroller.scrollTop
    const P = clamp(((y - top) / V) * 100, -200, PIN + 100)
    let want = -1
    for (let i = 0; i < AT.length; i++) if (P >= AT[i]) want = i
    if (want !== pending) { pending = want; pendingSince = now }
    if (pending !== beat && now - pendingSince >= DWELL) { beat = pending; commit(beat, now) }
    let busy = pending !== beat || P !== lastP
    lastP = P

    const c = camAt(now)
    const camMoving = !!camTw
    if (camMoving) busy = true
    if (c !== lastCam) {
      lastCam = c
      dirty = true
      const sk = `translate3d(${(-((c * 0.15 * s) % (1280 * s))).toFixed(2)}px,0,0)`
      if (sk !== lastSky) { sky.style.transform = sk; lastSky = sk }
      const dr = `rotate(${(-c / R).toFixed(6)}rad)`
      if (dr !== lastDust) { dust.style.transform = dr; lastDust = dr }
      const here = beat >= 0 ? HERE[beat] : 0
      for (const b of beads) {
        const [x, yy] = arcAt(STATIONS[b.i].x - c)
        const near = clamp((Math.abs(x - 960) - 8) / 48)
        const o = (b.i < here ? 0.9 : 0.5) * near
        const v = `${x.toFixed(2)}|${yy.toFixed(2)}|${o.toFixed(3)}`
        if (v !== b.last) { b.last = v; b.el.style.transform = `translate3d(${x.toFixed(2)}px,${yy.toFixed(2)}px,0)`; b.el.style.opacity = o.toFixed(3) }
      }
    }

    // keyed elements
    for (const e of items) {
      if (!e.el) continue
      const o = val(e, 'o', now)
      let x = val(e, 'x', now)
      let yy = val(e, 'y', now)
      const sc = val(e, 's', now), sx = val(e, 'sx', now)
      const tweening = PROPS.some((p) => e.tw[p])
      if (tweening) busy = true
      if (e.spec.life && o > 0.001 && now - e.t0 < e.spec.life) busy = true
      if (o <= 0.001 && e.lastO <= 0.001 && e.last) continue
      let rest = !tweening
      if (e.spec.c0 !== undefined) { x -= c - e.spec.c0; if (camMoving) rest = false }
      if (e.spec.station !== undefined) {
        const st = STATIONS[e.spec.station]
        const [px, py] = arcAt(st.x - c)
        x += px - st.w / 2
        yy += py + 20
        if (camMoving) rest = false
      }
      if (e === agency && prefix) {
        const n = typedCount(it.composer, now, 'composer')
        x -= prefix[PROMPT.length] - prefix[n]
      }
      const X = rest ? r1(x) : x, Y = rest ? r1(yy) : yy
      const tf = `translate3d(${X.toFixed(2)}px,${Y.toFixed(2)}px,0)${Math.abs(sc - 1) > 1e-4 ? ` scale(${sc.toFixed(4)})` : ''}${Math.abs(sx - 1) > 1e-4 ? ` scaleX(${sx.toFixed(4)})` : ''}`
      if (tf !== e.last) { e.el.style.transform = tf; e.last = tf }
      const oo = Math.round(o * 1000) / 1000
      if (oo !== e.lastO) {
        e.el.style.opacity = oo
        const off = oo <= 0.001
        if (off !== e.off) { e.off = off; e.el.style.visibility = off ? 'hidden' : '' }
        e.lastO = oo
      }
      const wc = e.keep || (!rest && !e.off)
      if (wc !== e.wc) { e.wc = wc; e.el.style.willChange = wc ? 'transform, opacity' : '' }
    }

    // typed lines and counters
    for (const tl of types) {
      const owner = it[tl.key]
      const n = typedCount(owner, now, tl.key)
      if (n !== tl.n) { tl.n = n; tl.el.textContent = tl.text.slice(0, n) }
    }
    for (const cn of counts) {
      let v = cn.final
      if (cn.key === 'comments') v = `${Math.round(735 * EASE.out(clamp((now - it.comments.t0) / 1400)))}M`
      else if (cn.key === 'cost') v = `$${Math.round(33 * EASE.out(clamp((now - it.cost.t0) / 1000)))}`
      else if (cn.key === 'timer') { const sec = Math.round(TIMER.seconds * clamp((now - it.timer.t0) / 1200)); v = `0:${String(sec).padStart(2, '0')}` }
      if (v !== cn.last) { cn.last = v; cn.el.textContent = v }
    }

    // the canvas, only when something on it changed
    const fxLive = fxItems.some((e) => (val(e, 'o', now) > 0.002 && now - e.t0 < (e.spec.life || 0)) || PROPS.some((p) => e.tw[p]))
    if (dirty || fxLive) {
      const moving = drawFx(now, c)
      dirty = false
      if (moving || fxLive) busy = true
    }
    return busy
  }
  // how many characters of a typed line show (its owner element's clock)
  function typedCount(owner, now, key) {
    const ty = TYPE[key]
    if (!ty || !owner) return 0
    const t = now - owner.t0 - ty.at
    if (owner.t0 < -1e8 || t < 0) return 0
    let n = 0
    while (n < ty.times.length && ty.times[n] <= t) n++
    return n
  }

  /* ---- the loop: only while near the screen, the tab is shown, and something is moving */
  let raf = 0, near = false, idle = 0
  const tick = (now) => {
    raf = 0
    idle = frame(now) ? 0 : idle + 1
    if (near && !document.hidden && idle < 4) raf = requestAnimationFrame(tick)
  }
  const kick = () => { idle = 0; if (!raf && near && !document.hidden) raf = requestAnimationFrame(tick) }
  scroller.addEventListener('scroll', kick, { passive: true })
  /* decode the big stills before they reach the screen, so the first frames that show them don't wait on it */
  let decoded = false
  const predecode = () => {
    if (decoded) return
    decoded = true
    for (const img of pin.querySelectorAll('.tr-back img')) img.decode?.().catch(() => {})
  }
  const io = new IntersectionObserver((es) => {
    near = es[es.length - 1].isIntersecting
    root.classList.toggle('is-near', near)
    if (near) { predecode(); measure(); kick() }
  }, { root: scroller === document.scrollingElement ? null : scroller, rootMargin: '50% 0px 50% 0px' })
  io.observe(root)
  const onVis = () => kick()
  document.addEventListener('visibilitychange', onVis)
  const ro = new ResizeObserver(() => { layout(); kick() })
  ro.observe(pin)
  const ro2 = new ResizeObserver(() => { measure(); lastP = NaN; kick() })
  if (root.parentElement) ro2.observe(root.parentElement)
  layout()
  measureText()
  document.fonts?.ready.then(() => { measureText(); dirty = true; kick() })

  return {
    // a station label: glide to where that beat starts, at the page's calm pace
    goTo(b) {
      const y = top + ((AT[b] + 30) / 100) * V
      if (scroller.__smooth?.to) scroller.__smooth.to(y)
      else scroller.scrollTo({ top: y, behavior: 'smooth' })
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
