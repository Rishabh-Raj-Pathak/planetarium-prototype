/* Paints the audience room once, so the page only ever moves pictures about: the floor, each row of seats, and every
   person as a body, a head and two raised arms, plain and lit, packed into a few sheets. It is two seconds of work, so it
   is shared between two or three workers (bake.worker.js): `part` of `of`, one person each in turn, and the first part
   paints the empty room before anything else. A browser without workers does it in short turns.

   Everything is measured in canvas pixels: `k` of them to one unit of the 1440 frame. A sprite is
   [sheet, x, y, w, h, dx, dy]: where it is on its sheet, and where its corner goes in the room. */
import { LIGHTS, drawPerson, drawSeats, floorOf, plan } from './scene.js'
import { hex, lerp } from './theatre.js'

const SIDE = 2048
const CARPET = {
  dark: [[0, '#2f7df2', 0], [0.08, '#2f7df2', 0.02], [0.26, '#2459a8', 0.2], [0.5, '#1c3f78', 0.5], [0.75, '#152a4c', 0.6], [1, '#0b1018', 0.7]],
  light: [[0, '#cbb8ff', 0], [0.08, '#cbb8ff', 0.05], [0.28, '#d3c2ff', 0.5], [0.55, '#e2d2ff', 0.9], [1, '#f3e4ff', 1]],
}
const rgba = (c, a) => { const h = hex(c); return `rgba(${h[0]},${h[1]},${h[2]},${a})` }

function painter(mode, G) {
  const glows = new Map()
  const glow = (x, s) => {
    const op = Math.min(1, s.op * (s.hot ? 1.8 : 1)), c = s.fill || s.stroke, key = `${c}${op}${s.light}`
    let g = glows.get(key)
    if (!g) {
      g = x.createRadialGradient(G.cx, G.ly + 40, 0, G.cx, G.ly + 40, s.light === 0.5 ? 760 : 900)
      for (const [at, v] of LIGHTS) g.addColorStop(at, rgba(c, op * (mode === 'dark' ? v : lerp(v, 1, 0.6))))
      glows.set(key, g)
    }
    return g
  }
  const run = (x, from, stops) => { const g = x.createLinearGradient(...from); for (const [at, c, a = 1] of stops) g.addColorStop(at, rgba(c, a)); return g }
  return (x, list, rowY) => {
    for (const { s, d } of list) {
      const path = new Path2D(d)
      if (s.stroke) { x.strokeStyle = s.light ? glow(x, s) : rgba(s.stroke, s.op); x.lineWidth = s.w; x.lineCap = 'round'; x.stroke(path); continue }
      if (s.carpet) x.fillStyle = run(x, [0, 660, 0, G.H], CARPET[mode])
      else if (s.vec) x.fillStyle = run(x, s.vec, [[0, s.fill[0]], [0.55, s.fill[1]], [1, s.fill[2]]])
      else if (s.grad) x.fillStyle = run(x, [0, rowY[0], 0, rowY[1]], [[0, s.fill[0]], [1, s.fill[1]]])
      else x.fillStyle = s.light ? glow(x, s) : rgba(s.fill, s.op ?? 1)
      x.fill(path)
    }
  }
}

const surface = (w, h) => {
  const c = typeof OffscreenCanvas === 'function' ? new OffscreenCanvas(w, h) : Object.assign(document.createElement('canvas'), { width: w, height: h })
  return [c, c.getContext('2d', { willReadFrequently: true })] // painted by the processor: thousands of small paths, once
}
const done = (c) => (c.transferToImageBitmap ? c.transferToImageBitmap() : c)

// the box a list of paths fills, in whole canvas pixels
function box(list, k) {
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9
  for (const { s, d } of list) {
    const n = d.match(/-?\d*\.?\d+/g), w = (s.w || 0) / 2
    for (let i = 0; i < n.length; i += 2) {
      const x = +n[i], y = +n[i + 1]
      if (x - w < x0) x0 = x - w; if (x + w > x1) x1 = x + w; if (y - w < y0) y0 = y - w; if (y + w > y1) y1 = y + w
    }
  }
  const l = Math.floor(x0 * k), t = Math.floor(y0 * k)
  return { l, t, w: Math.ceil(x1 * k) - l + 1, h: Math.ceil(y1 * k) - t + 1 }
}

export function* bake({ mode, k, x0, x1, part = 0, of = 1 }) {
  const { G, P } = plan({ x0, x1 }), paint = painter(mode, G), mine = P.map((p, i) => i).filter((i) => !P[i].empty && i % of === part)
  // packs jobs onto sheets, tallest first, and gives each one's `put` its sprite
  function* sheets(jobs) {
    jobs.sort((a, b) => b.h - a.h)
    const out = []
    let sheet = null, x = 0, y = 0, line = 0
    for (const j of jobs) {
      if (sheet && x + j.w + 2 > SIDE) { x = 0; y += line + 2; line = 0 }
      if (!sheet || y + j.h + 2 > SIDE) { sheet = { n: out.length, jobs: [], h: 0, w: 0 }; out.push(sheet); x = y = line = 0 }
      j.x = x; j.y = y; sheet.jobs.push(j)
      x += j.w + 2; line = Math.max(line, j.h); sheet.h = Math.max(sheet.h, y + j.h); sheet.w = Math.max(sheet.w, x)
    }
    const maps = []
    for (const s of out) {
      const [c, ctx] = surface(s.w, s.h)
      for (const j of s.jobs) {
        ctx.save(); ctx.beginPath(); ctx.rect(j.x, j.y, j.w, j.h); ctx.clip()
        ctx.setTransform(k, 0, 0, k, j.x - j.l, j.y - j.t); paint(ctx, j.list); ctx.restore()
        j.put([s.n, j.x, j.y, j.w, j.h, j.l, j.t])
        yield null
      }
      maps.push(done(c))
    }
    return maps
  }

  // 1. the empty room
  const strip = (list, top, bottom, rowY) => {
    const t = Math.floor(top * k), l = Math.floor(x0 * k), w = Math.ceil(x1 * k) - l, h = Math.ceil(bottom * k) - t, [c, ctx] = surface(w, h)
    ctx.setTransform(k, 0, 0, k, -l, -t); paint(ctx, list, rowY)
    return { map: done(c), x: l, y: t }
  }
  if (part === 0) {
    const floor = strip(floorOf(mode, G), 600, G.H), rows = []
    for (let i = 0; i < G.rows.length; i++) {
      yield null
      const ps = P.filter((p) => p.row === i), s = ps[0].s / 100, ys = ps.map((p) => p.y), lo = Math.min(...ys), hi = Math.max(...ys)
      rows.push(strip(drawSeats(mode, G, ps), lo - 10, Math.min(G.H, hi + 645 * s), [lo + 40 * s, hi + 420 * s]))
    }
    yield { step: 'stage', floor, rows, send: [floor.map, ...rows.map((r) => r.map)] }
  }

  // 2. everyone in their seat
  const sit = {}
  let jobs = []
  const seated = (list, i, into) => {
    into[i] = [null, null]
    for (const [n, l] of [[0, list.filter((q) => q.z < 9)], [1, list.filter((q) => q.z >= 9 && q.z < 30)]]) jobs.push({ list: l, ...box(l, k), put: (v) => { into[i][n] = v } })
  }
  for (const i of mine) {
    seated(drawPerson(mode, G, P[i], {}), i, sit)
    yield null
  }
  const maps = yield* sheets(jobs)
  yield { step: 'people', sit, maps, send: maps }

  // 3. the same people lit, and their raised arms
  jobs = []
  const hot = {}, arms = {}
  for (const i of mine) {
    const L = drawPerson(mode, G, P[i], { hot: 1, hand: 1 }), R = drawPerson(mode, G, P[i], { hot: 1, hand: -1 })
    seated(L, i, hot)
    arms[i] = [null, null]
    for (const [n, from] of [[0, L], [1, R]]) { const list = from.filter((q) => q.z >= 30); jobs.push({ list, ...box(list, k), put: (v) => { arms[i][n] = v } }) }
    yield null
  }
  const lit = yield* sheets(jobs)
  yield { step: 'lit', hot, arms, maps: lit, send: lit }
}
