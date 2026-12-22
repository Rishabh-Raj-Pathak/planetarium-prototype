// "Show it anything" (ShowIt.jsx): the homepage's planet dial (components/canTestMotion.js) at this page's size, with six
// names. Positions are px of the 1440 x 936 frame (Figma 47:4602).
import { clamp } from '../../homepage/util.js'

export const NAMES = 6, STEP = 8, MSTEP = 22       // degrees between names; on a phone the dial lies on its side, wider apart
export const C = [-60, 516], R = 360, OUT = 406    // the planet's centre and radius, and how far out the names sit
const HOLD = 32, SEG = 64
export const PIN = HOLD * 2 + SEG * (NAMES - 1)    // vh the screen is held for
// one turn per 64vh; each name rests for a stretch either side of its place
export const GO = Array.from({ length: NAMES - 1 }, (_, k) => [HOLD + SEG * k + (k ? 10 : 0), HOLD + SEG * (k + 1) - 10])

const rad = Math.PI / 180, ease = (x) => { const u = clamp(x); return u * u * (3 - 2 * u) }

// the planet's longitudes: ellipses 15 degrees apart that move with the turn, one always fading in and one out
function meridian(j, t) {
  const lon = 5 + (((STEP * t + 15 * j) % 90) + 90) % 90
  return { ry: R * Math.sin(lon * rad), a: lon < 20 ? ease((lon - 5) / 15) : lon > 85 ? ease((95 - lon) / 10) : 1 }
}

// specks on the night side ride their latitude circle up as the planet turns; a second set waits under the limb
const SPECKS = [[268, 392, 0.2], [236, 430, 0.3], [248, 612, 0.45], [222, 638, 0.6], [288, 554, 0.2], [280, 482, 0.3], [244, 668, 0.6], [212, 704, 0.2]]
export const SPECK_LIST = SPECKS.flatMap(([x, y, a]) => [[x, y, a, 0], [x - 22, y, a * 0.8, -130]].map(([X, Y, A, off]) => {
  const r = Math.sqrt(Math.max(1, R * R - (X - C[0]) ** 2))
  return { x: X, r, lon: Math.asin(clamp((C[1] - Y) / r, -1, 1)) / rad + off, a: A }
}))
const speck = (s, t) => { const l = (s.lon + STEP * t) * rad, face = Math.cos(l); return { x: s.x, y: C[1] - s.r * Math.sin(l), a: face <= 0 ? 0 : s.a * ease(face / 0.35) } }

// a name's tick on the rim, brightest at the needle; the one at the needle hides, because the needle stands there
function nameTick(k, t, step) {
  const th = step * (k - t) * rad, c = Math.cos(th), s = Math.sin(th), d = Math.min(1, Math.abs(376 * s) / 300)
  return { x1: C[0] + 366 * c, y1: C[1] + 366 * s, x2: C[0] + 386 * c, y2: C[1] + 386 * s, a: (d < 0.4 ? 1 - 1.5 * d : 0.4 - (d - 0.4) * 0.667) * ease(Math.abs(step * (k - t)) / step) }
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
export const BOX = { x: -40, y: 140, w: 380, h: 752 } // the canvas's place in the frame

export function drawLines(ctx, dark, k, t, step) {
  const ink = INK[dark ? 'dark' : 'light']
  ctx.setTransform(k, 0, 0, k, -BOX.x * k, -BOX.y * k)
  ctx.clearRect(BOX.x, BOX.y, BOX.w, BOX.h)
  const g = ctx.createLinearGradient(C[0] + R, 0, C[0] - R, 0)
  ink.mer.forEach(([c, a], i) => g.addColorStop([0, 0.07, 0.17][i], `rgba(${c},${a})`)); g.addColorStop(0.3, `rgba(${ink.mer[0][0]},0)`)
  ctx.lineWidth = 1; ctx.strokeStyle = g
  for (let j = 0; j < 6; j++) {
    const { ry, a } = meridian(j, t)
    if (a < 0.01) continue
    ctx.globalAlpha = a; ctx.beginPath(); ctx.ellipse(C[0], C[1], R, ry, 0, -1.4, 1.4); ctx.stroke()
  }
  ctx.globalAlpha = 1
  for (const [c, s] of RIM) { // brightest at the needle, gone at the ends
    const y = C[1] + 371 * s, u = (y - 180) / 672, m = u < 0.5 ? u : 1 - u, a = m < 0.28 ? (ink.lo * m) / 0.28 : ink.lo + ((ink.hi - ink.lo) * (m - 0.28)) / 0.22
    if (a <= 0.004) continue
    ctx.strokeStyle = `rgba(${ink.rim},${a.toFixed(3)})`; ctx.beginPath(); ctx.moveTo(C[0] + 368 * c, C[1] + 368 * s); ctx.lineTo(C[0] + 374 * c, C[1] + 374 * s); ctx.stroke()
  }
  ctx.lineWidth = ink.w
  for (let n = 0; n < NAMES; n++) {
    const q = nameTick(n, t, step)
    if (q.a <= 0.004) continue
    ctx.strokeStyle = `rgba(${ink.tick},${q.a.toFixed(3)})`; ctx.beginPath(); ctx.moveTo(q.x1, q.y1); ctx.lineTo(q.x2, q.y2); ctx.stroke()
  }
}

export function drawDial(el, t, step = STEP) {
  el.arms.forEach((a, k) => { if (a) a.style.transform = `rotate(${(step * (k - t)).toFixed(3)}deg)` })
  el.specks.forEach((d, i) => { if (!d) return; const p = speck(SPECK_LIST[i], t); d.style.transform = `translate(${p.x.toFixed(2)}px, ${p.y.toFixed(2)}px)`; d.style.opacity = p.a.toFixed(3) })
  if (el.ctx) drawLines(el.ctx, el.dark, el.k, t, step)
}
