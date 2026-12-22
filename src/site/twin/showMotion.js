// "Show it anything" (ShowIt.jsx): the homepage's planet dial (components/canTestMotion.js) at this page's size, with six
// names. Positions are px of the 1440 x 936 frame (Figma 47:4602).
import { taper } from './light.js'
import { clamp } from '../../homepage/util.js'

export const NAMES = 6, STEP = 8, MSTEP = 22       // degrees between names; on a phone the dial lies on its side, wider apart
export const Y = 516                               // the needle's height: the planet's middle and the light into the window
export const FLAT = { x: -60, r: 360 }             // the planet on a phone, lying on its side
// The planet's place on a wide screen. The names always stop the same distance from the window, so on a wider screen the
// planet moves in from the edge and grows into the space instead of leaving it empty. `zone` is the room left of the
// window, `foot` the room under the needle.
export function sizeDial(zone, foot) {
  const r = 2 * Math.round(Math.min(400 + (zone - 640) * 0.4, foot + 84) / 2)
  return { x: Math.round(zone - 336) - r, r }
}
const HOLD = 32, SEG = 64
export const PIN = HOLD * 2 + SEG * (NAMES - 1)    // vh the screen is held for
// one turn per 64vh; each name rests for a stretch either side of its place
export const GO = Array.from({ length: NAMES - 1 }, (_, k) => [HOLD + SEG * k + (k ? 10 : 0), HOLD + SEG * (k + 1) - 10])

const rad = Math.PI / 180, ease = (x) => { const u = clamp(x); return u * u * (3 - 2 * u) }

// the planet's longitudes: ellipses 15 degrees apart that move with the turn, one always fading in and one out
function meridian(j, t, R) {
  const lon = 5 + (((STEP * t + 15 * j) % 90) + 90) % 90
  return { ry: R * Math.sin(lon * rad), a: lon < 20 ? ease((lon - 5) / 15) : lon > 85 ? ease((95 - lon) / 10) : 1 }
}

// specks on the night side ride their latitude circle up as the planet turns; a second set waits under the limb
const SPECKS = [[268, 392, 0.2], [236, 430, 0.3], [248, 612, 0.45], [222, 638, 0.6], [288, 554, 0.2], [280, 482, 0.3], [244, 668, 0.6], [212, 704, 0.2]]
export const SPECK_LIST = SPECKS.flatMap(([x, y, a]) => [[x, y, a, 0], [x - 22, y, a * 0.8, -130]].map(([X, Y0, A, off]) => {
  const x = (X - FLAT.x) / FLAT.r, r = Math.sqrt(Math.max(1e-4, 1 - x * x)) // in planet radii
  return { x, r, lon: Math.asin(clamp((Y - Y0) / FLAT.r / r, -1, 1)) / rad + off, a: A }
}))
const speck = (s, t, g) => { const l = (s.lon + STEP * t) * rad, face = Math.cos(l); return { x: g.x + s.x * g.r, y: Y - s.r * g.r * Math.sin(l), a: face <= 0 ? 0 : s.a * ease(face / 0.35) } }

// a name's tick on the rim, brightest at the needle; the one at the needle hides, because the needle stands there
function nameTick(k, t, step, { x, r }) {
  const th = step * (k - t) * rad, c = Math.cos(th), s = Math.sin(th), d = Math.min(1, Math.abs(1.044 * s) / 0.833)
  return { x1: x + (r + 6) * c, y1: Y + (r + 6) * s, x2: x + (r + 26) * c, y2: Y + (r + 26) * s, a: (d < 0.4 ? 1 - 1.5 * d : 0.4 - (d - 0.4) * 0.667) * ease(Math.abs(step * (k - t)) / step) }
}

// the light runs to the window only while the lit name is on the needle
export const align = (t, k) => 1 - ease((Math.abs(t - k) - 0.06) / 0.22)

// The lines that turn with the planet: meridians, the ticks round the rim and the names' ticks. They are drawn on a small
// software canvas, because vector strokes with gradients cost a first-time visitor half a second of shader work each.
const INK = {
  dark: { mer: [['127,224,255', 0.26], ['127,224,255', 0.16], ['127,224,255', 0.05]], rim: '255,255,255', lo: 0.1, hi: 0.42, tick: '255,255,255', w: 1 },
  light: { mer: [['255,255,255', 0.54], ['255,255,255', 0.333], ['255,255,255', 0.104]], rim: '138,144,196', lo: 0.16, hi: 0.672, tick: '138,144,196', w: 1.25 },
}
const RIM = Array.from({ length: 81 }, (_, i) => { const a = (i - 40) * 1.6 * rad; return [Math.cos(a), Math.sin(a)] })
// the canvas's place in the frame: the lit side of the planet, its rim and the ticks round it
export const boxOf = ({ x, r }) => ({ x: Math.floor(x + r * 0.2), y: Y - r - 16, w: Math.ceil(r * 0.8) + 30, h: 2 * r + 32 })

export function drawLines(ctx, dark, k, t, step, dial) {
  const ink = INK[dark ? 'dark' : 'light'], { x, r } = dial, b = boxOf(dial)
  ctx.setTransform(k, 0, 0, k, -b.x * k, -b.y * k)
  ctx.clearRect(b.x, b.y, b.w, b.h)
  const g = ctx.createLinearGradient(x + r, 0, x - r, 0)
  ink.mer.forEach(([c, a], i) => g.addColorStop([0, 0.08, 0.2][i], `rgba(${c},${a})`)); g.addColorStop(0.38, `rgba(${ink.mer[0][0]},0)`)
  ctx.lineWidth = 1; ctx.strokeStyle = g
  for (let j = 0; j < 6; j++) {
    const { ry, a } = meridian(j, t, r)
    if (a < 0.01) continue
    ctx.globalAlpha = a; ctx.beginPath(); ctx.ellipse(x, Y, r, ry, 0, -1.4, 1.4); ctx.stroke()
  }
  ctx.globalAlpha = 1
  for (const [c, s] of RIM) { // brightest at the needle, gone at the ends
    const u = 0.5 + 0.552 * s, m = u < 0.5 ? u : 1 - u, a = m < 0.28 ? (ink.lo * m) / 0.28 : ink.lo + ((ink.hi - ink.lo) * (m - 0.28)) / 0.22
    if (a <= 0.004) continue
    ctx.strokeStyle = `rgba(${ink.rim},${a.toFixed(3)})`; ctx.beginPath(); ctx.moveTo(x + (r + 8) * c, Y + (r + 8) * s); ctx.lineTo(x + (r + 14) * c, Y + (r + 14) * s); ctx.stroke()
  }
  ctx.lineWidth = ink.w
  for (let n = 0; n < NAMES; n++) {
    const q = nameTick(n, t, step, dial)
    if (q.a <= 0.004) continue
    ctx.strokeStyle = `rgba(${ink.tick},${q.a.toFixed(3)})`; ctx.beginPath(); ctx.moveTo(q.x1, q.y1); ctx.lineTo(q.x2, q.y2); ctx.stroke()
  }
}

export function drawDial(el, t, step = STEP) {
  el.arms.forEach((a, k) => { if (a) a.style.transform = `rotate(${(step * (k - t)).toFixed(3)}deg)` })
  el.specks.forEach((d, i) => { if (!d) return; const p = speck(SPECK_LIST[i], t, el.dial); d.style.transform = `translate(${p.x.toFixed(2)}px, ${p.y.toFixed(2)}px)`; d.style.opacity = p.a.toFixed(3) })
  if (el.ctx) drawLines(el.ctx, el.dark, el.k, t, step, el.dial)
}

// ---- light ----
// on the planet's edge, round the needle (0,0 is the needle's foot)
const limbAt = (r) => (d) => { const a = d / r; return [r * Math.cos(a) - r, r * Math.sin(a), Math.cos(a), Math.sin(a)] }
export const limb = (r, w, reach) => taper(limbAt(r), 150 * reach, 150 * reach, w)
// up a window's left edge from the needle's line, round its corner and along the top; and down the same edge
const edgeAt = (q) => (d) => {
  const up = Y - 336 - q, turn = (q * Math.PI) / 2
  if (d <= up) return [640, Y - d, -1, 0]
  if (d < up + turn) { const a = (d - up) / q; return [640 + q - q * Math.cos(a), 336 + q - q * Math.sin(a), -Math.cos(a), -Math.sin(a)] }
  return [640 + q + d - up - turn, 336, 0, -1]
}
// extra points round the corner, so it stays a curve
export const edge = (q, w, reach) => taper(edgeAt(q), 220 * reach, (q > 40 ? 440 : 560) * reach, w, Array.from({ length: 25 }, (_, i) => Y - 336 - q + (q * Math.PI * i) / 48))
