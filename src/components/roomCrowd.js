/* "The room" (Room.jsx, Figma 1232:901, states 1240:901): the seats round the prompt box, drawn on one canvas.

   The seats are the Figma frame's own math, run here instead of exported: rows of seats on circles round a stage,
   seen from the stage in perspective, with aisles at -60, -30, 0, 30 and 60 degrees. The aisles cut the room into
   six blocks, one per live audience (left to right: skin, home, family, gym, side, global), so typing a word one
   audience talks about lights that block.

   What moves (animation.md: transform and opacity only, one frame loop that stops when still, nothing allocated in
   the loop):
   - arrival, scrubbed by the scroll: back rows first, each seat drops into place on --ease-drop (accelerating),
     a short tail only in its last stretch, never above the subhead
   - lighting: the matched block takes its tint, grows x1.25 and leans 2px toward the box; the rest fall to 42%
   - the answer: a wave out from the box through the block, one row every 34 ms, 300 ms a row, 70% bigger at the
     crest (animation.md 3.4 "tick wave"), the crest whitening to ice */

import { AUDIENCES } from './audiencesData.js'

export const W = 1440
export const H = 1328
// the canvas covers the band the seats can reach: the horizon (348) to below the front row's ends
export const CY0 = 340
export const CH = 480

const H0 = 348, G = 420, F = 780, ZS = 1, CX = 720
export const BOX = { x0: 348, y0: 640, x1: 1092, y1: 832 }
const LEAN_TO = { x: 720, y: 652 } // the top edge of the box, where the seats lean

// six blocks between the aisles, left to right; each is one audience from audiencesData
export const BLOCKS = [
  { id: 'skin', from: -93, to: -60 },
  { id: 'home', from: -60, to: -30 },
  { id: 'family', from: -30, to: 0 },
  { id: 'gym', from: 0, to: 30 },
  { id: 'side', from: 30, to: 60 },
  { id: 'global', from: 60, to: 93 },
]
export const BLOCK_OF = Object.fromEntries(BLOCKS.map((b, i) => [b.id, i]))

// faces seated in the front rows (Figma 'faces in the crowd' 1234:1021..1027): block, angle, ring, and the photo the
// frame shows there
const FACE_SPOTS = [['home', -55, 1.2, 13], ['family', -17, 1.34, 7], ['gym', 12, 0.98, 8], ['side', 41, 1.25, 12]]

export const TINT = { cyan: '#2EC8FF', blue: '#5EABFF', indigo: '#7C83FF', violet: '#B22DFF' }

// a word an audience talks about. A plural counts either way, but only for words of 4+ letters ("new" isn't "news")
const isAbout = (w, a) => a.keys.some((k) => w === k || w === `${k}s` || (w.length >= 4 && `${w}s` === k))
// how many of its words a prompt has: the new room raises more hands for two than for one
export const hitsOf = (text, a) => (a ? (text.toLowerCase().match(/[a-z]+/g) || []).filter((w) => isAbout(w, a)).length : 0)

/* Which audience a prompt is about: whole words against each audience's keys (a plural counts), most hits wins,
   a tie goes to the one named first. Nothing matched: no one is picked and the whole room stays ready. */
export function matchAudience(text) {
  const words = text.toLowerCase().match(/[a-z]+/g)
  if (!words) return null
  let best = null, bestHits = 0, bestAt = Infinity
  for (const a of AUDIENCES) {
    let hits = 0, at = Infinity
    words.forEach((w, i) => {
      if (isAbout(w, a)) { hits++; at = Math.min(at, i) }
    })
    if (hits > bestHits || (hits && hits === bestHits && at < bestAt)) { best = a; bestHits = hits; bestAt = at }
  }
  return best
}

function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 } }
const ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }

function project(deg, R) {
  const th = (deg * Math.PI) / 180, X = R * Math.sin(th), Z = ZS + R * Math.cos(th)
  return { sx: CX + (F * X) / Z, sy: H0 + G / Z, Z }
}

export function faceSpots() {
  return FACE_SPOTS.map(([id, deg, R, face]) => {
    const p = project(deg, R)
    const size = Math.round(52 / p.Z / 2) * 2
    const row = (R - 0.55) / 0.19
    return { id, block: BLOCK_OF[id], x: Math.round(p.sx - size / 2), y: Math.round(p.sy - size / 2), size, base: p.Z > 2 ? 0.64 : 1, row, face, cx: p.sx, cy: p.sy }
  })
}

/* Every seat as flat typed arrays (the frame loop reads them without allocating). Same seed, rows, aisles, fades
   and clearances as the Figma frame, so the code room and the design room are the same room. */
export function buildSeats() {
  const faces = faceSpots()
  const rand = rng(20261211)
  const span = (186 * Math.PI) / 180
  const AISLES = [-60, -30, 0, 30, 60].map((d) => (d * Math.PI) / 180), AW = 0.07
  const out = []
  for (let i = 0; i < 17; i++) {
    const R = 0.55 + i * 0.19
    const keep = i < 9 ? 1 : 1 - ((i - 8) / 9) * 0.85
    const ds = 0.024 + i * 0.0012
    const n = Math.floor((span * R) / ds), dth = span / n
    for (let j = 0; j < n; j++) {
      const a = rand(), b = rand(), c = rand(), k = rand(), k2 = rand()
      if (a > keep * 0.9) continue
      const th = -span / 2 + (j + 0.5 + (b - 0.5) * (i >= 9 ? 1.2 : 0.5)) * dth
      let aisle = false
      for (const A of AISLES) if (Math.abs(R * (th - A)) < AW / 2) aisle = true
      if (aisle) continue
      const Rj = R + (c - 0.5) * 0.035 + (i >= 9 ? (c - 0.5) * 0.16 : 0)
      const X = Rj * Math.sin(th), Z = ZS + Rj * Math.cos(th)
      if (Z < 0.35) continue
      const sx = CX + (F * X) / Z, sy = H0 + G / Z
      if (sx < -8 || sx > 1448) continue
      const thd = (th * 180) / Math.PI
      const near = ss(4.6, 1.5, Z)
      const r = Math.min(2.2, Math.max(0.5, (2.9 / Z) * (0.85 + 0.3 * k2)))
      let o = (0.1 + 0.5 * near) * (near < 0.45 ? 0.55 + 0.9 * k : 0.8 + 0.4 * k)
      const L = Math.exp(-Math.pow((sx - 720) / 430, 2)) * ss(3.2, 1.5, Z)
      o += 0.26 * L
      const edge = ss(93, 55, Math.abs(thd)) * ss(0, 160, sx) * ss(1440, 1280, sx) * (i >= 11 ? 1 - (i - 10) / 8 : 1)
      const dx = Math.max(BOX.x0 - sx, 0, sx - BOX.x1), dy = Math.max(BOX.y0 - sy, 0, sy - BOX.y1)
      const clear = ss(12, 44, Math.hypot(dx, dy))
      let hide = false
      for (const f of faces) if (Math.hypot(sx - f.cx, sy - f.cy) < f.size / 2 + 6) hide = true
      if (hide) continue
      const block = BLOCKS.findIndex((B) => thd >= B.from && thd < B.to)
      if (block < 0) continue
      const base = Math.min(0.9, o * edge * clear)
      // a seat too faint to see idle can still light: the lit floor is 0.3 (Figma state 2), times its fades
      const litA = Math.min(0.95, Math.max(0.3, o * 1.7) * edge * clear)
      if (base < 0.04 && litA < 0.04) continue
      const ang = Math.atan2(LEAN_TO.y - sy, LEAN_TO.x - sx)
      out.push({ sx, sy, r, base, litA, edge: edge * clear, step: Math.min(4, Math.round(L * 5)), row: i, k, k2, near, block, lx: Math.cos(ang) * 2, ly: Math.sin(ang) * 2 })
    }
  }
  const N = out.length
  const S = {
    n: N,
    x: new Float32Array(N), y: new Float32Array(N), r: new Float32Array(N),
    base: new Float32Array(N), lit: new Float32Array(N), edge: new Float32Array(N),
    step: new Uint8Array(N), row: new Uint8Array(N), block: new Uint8Array(N),
    k: new Float32Array(N), k2: new Float32Array(N), near: new Float32Array(N),
    lx: new Float32Array(N), ly: new Float32Array(N),
  }
  out.forEach((s, i) => {
    S.x[i] = s.sx; S.y[i] = s.sy; S.r[i] = s.r; S.base[i] = s.base; S.lit[i] = s.litA; S.edge[i] = s.edge
    S.step[i] = s.step; S.row[i] = s.row; S.block[i] = s.block; S.k[i] = s.k; S.k2[i] = s.k2; S.near[i] = s.near
    S.lx[i] = s.lx; S.ly[i] = s.ly
  })
  return S
}

/* --------------------------------------------------------------------------------------------- the dot sprites */
// One soft-edged white dot, tinted per colour once. A seat is one drawImage at its radius and alpha.
const SPR = 16 // sprite px (at 2x), the dot's radius is 6 of them: room for anti-aliasing
function dotSprite(rgb) {
  const c = document.createElement('canvas')
  c.width = c.height = SPR
  const g = c.getContext('2d')
  g.fillStyle = rgb
  g.beginPath()
  g.arc(SPR / 2, SPR / 2, 6, 0, Math.PI * 2)
  g.fill()
  return c
}
const mixHex = (a, b, t) => {
  const p = (h, i) => parseInt(h.slice(1 + i * 2, 3 + i * 2), 16)
  const ch = (i) => Math.round(p(a, i) + (p(b, i) - p(a, i)) * t)
  return `rgb(${ch(0)},${ch(1)},${ch(2)})`
}
// stage light: white to aqua #80E0FF in five steps (Figma `light 0..4`)
const RAMP = [0, 1, 2, 3, 4].map((s) => mixHex('#FFFFFF', '#80E0FF', s / 4))
const ICE = '#E8FAFF'

export function makeSprites() {
  const ramp = RAMP.map(dotSprite)
  const tint = BLOCKS.map((B) => dotSprite(TINT[AUDIENCES.find((a) => a.id === B.id).tint]))
  const ice = dotSprite(ICE)
  return { ramp, tint, ice }
}

const R_SPRITE = 6 / SPR // a dot of radius r is drawn r / R_SPRITE wide

/* ------------------------------------------------------------------------------------------------ the drawing */
/* st: { P (arrival 0..1), lit[6] (0..1 per block), dim (0..1), wave: { t (ms since ask), block (-1 = whole room) } | null }
   Everything is drawn in stage px; the canvas carries its own scale. */
export function drawRoom(ctx, S, spr, st) {
  ctx.clearRect(0, -CY0, W, H)
  const { P, lit, dim, wave } = st
  const wt = wave ? wave.t : -1
  for (let i = 0; i < S.n; i++) {
    // arrival: back rows first, each seat staggered by its own k, 0.1 of the scroll to fall
    let u = 1
    if (P < 1) {
      const t0 = ((16 - S.row[i]) / 16) * 0.6 + 0.3 * S.k[i]
      u = (P - t0) / 0.1
      if (u <= 0) continue
      if (u > 1) u = 1
    }
    const b = S.block[i]
    const v = lit[b]
    // dimmed when another block is lit, lit toward its own floor when it's the one
    let a = S.base[i] * (1 - 0.58 * dim * (1 - v)) * (1 - v) + S.lit[i] * v
    let r = S.r[i] * (1 + 0.25 * v)
    let x = S.x[i] + S.lx[i] * v, y = S.y[i] + S.ly[i] * v
    let w = 0
    if (wt >= 0 && (wave.block < 0 || wave.block === b)) {
      const f = (wt - S.row[i] * 34) / 300
      if (f > 0 && f < 1) { const s = Math.sin(Math.PI * f); w = s * s }
      if (w > 0) { r *= 1 + 0.7 * w; a = Math.min(0.95, a + 0.5 * w * S.edge[i]) }
    }
    if (u < 1) {
      // in transit: a small dot falling on --ease-drop, never above the subhead's foot (356)
      const D = Math.min(80 + 90 * S.near[i], S.y[i] - 356)
      y -= D * (1 - u * u * u)
      a = Math.max(0.2, a) * (0.6 + 0.4 * u)
      r = Math.max(0.6, Math.min(1.2, S.r[i] * 0.8))
      if (u > 0.45 && S.k2[i] < 0.5) {
        // a short tail in the last stretch of the fall, tapering to nothing in width and light (Figma state 1:
        // a brighter 40% next to the dot, a faint 60% above it)
        const len = (4 + 20 * u * u) * (0.6 + 0.6 * S.near[i])
        const mid = Math.max(348, y - len * 0.4), top = Math.max(348, y - len)
        ctx.fillStyle = '#ffffff'
        if (mid < y) {
          ctx.globalAlpha = Math.min(0.9, a) * 0.6
          ctx.beginPath()
          ctx.moveTo(x - r, y); ctx.lineTo(x + r, y); ctx.lineTo(x + r * 0.6, mid); ctx.lineTo(x - r * 0.6, mid)
          ctx.closePath(); ctx.fill()
        }
        if (top < mid) {
          ctx.globalAlpha = Math.min(0.9, a) * 0.2
          ctx.beginPath()
          ctx.moveTo(x - r * 0.6, mid); ctx.lineTo(x + r * 0.6, mid); ctx.lineTo(x + r * 0.08, top); ctx.lineTo(x - r * 0.08, top)
          ctx.closePath(); ctx.fill()
        }
      }
    }
    if (a < 0.02) continue
    const d = r / R_SPRITE
    const dx = x - d / 2, dy = y - d / 2
    if (v < 1) {
      ctx.globalAlpha = Math.min(0.9, a) * (1 - v)
      ctx.drawImage(spr.ramp[S.step[i]], dx, dy, d, d)
    }
    if (v > 0) {
      ctx.globalAlpha = Math.min(0.95, a) * v
      ctx.drawImage(spr.tint[b], dx, dy, d, d)
    }
    if (w > 0.05) {
      ctx.globalAlpha = Math.min(0.95, a) * w
      ctx.drawImage(spr.ice, dx, dy, d, d)
    }
  }
  ctx.globalAlpha = 1
}
