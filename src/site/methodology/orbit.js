import { clamp, seeded, still, watch } from '../../homepage/util.js'
import { fitCanvas } from './light.js'

/* The people on the audiences planet's orbit. They go round once in a minute and a half; what they leave behind them is
   comments, small squares on a grid that light up as someone passes and fade after. The far half runs behind the planet. */
export const CX = 400, CY = 328, A = 374, B = 100, TILT = 16
const T = (TILT * Math.PI) / 180, C = Math.cos(T), S = Math.sin(T), LAP = 90
export const spot = (q) => { const u = A * Math.cos(q), v = B * Math.sin(q); return [CX + u * C - v * S, CY + u * S + v * C] }
export const angle = (x, y) => { const dx = x - CX, dy = y - CY; return Math.atan2((-dx * S + dy * C) / B, (dx * C + dy * S) / A) }
// half the orbit as a path: near runs in front of the planet, far behind it
const half = (from) => Array.from({ length: 49 }, (_, i) => { const [x, y] = spot(from + (Math.PI * i) / 48); return `${i ? 'L' : 'M'}${x.toFixed(2)} ${y.toFixed(2)}` }).join('')
export const NEAR = half(0), FAR = half(Math.PI)

const cells = (() => {
  const r = seeded(17), out = []
  for (let y = 180; y < 480; y += 6) for (let x = 16; x < 788; x += 6) {
    const dx = x - CX, dy = y - CY, u = dx * C + dy * S, v = -dx * S + dy * C, k = Math.hypot(u / A, v / B), g = Math.hypot(u / (A * A), v / (B * B)) / k
    const off = Math.abs(k - 1) / g
    if (off > 26 || r() > 0.82 * Math.exp(-((off / 12) ** 2))) continue
    out.push({ x, y, q: Math.atan2(v / B, u / A), near: v > 0, k: 0.45 + r() * 0.55 })
  }
  return out
})()

const TAU = Math.PI * 2, mod = (a) => ((a % TAU) + TAU) % TAU
export function startOrbit({ root, faces, near, far, dark }) {
  const at = faces.map((f) => +f.dataset.q), quiet = still(), rgb = dark ? '92,178,226' : '112,116,210'
  const seen = [fitCanvas(near, 800, 658), fitCanvas(far, 800, 658)]
  let turn = 0, raf = 0, last = 0, drawn = -1e9, on = false
  const comments = () => {
    const many = root.dataset.on === 'comments'
    for (const c of seen) c.clearRect(0, 0, 800, 658)
    for (const d of cells) {
      // how long ago somebody passed: everyone moves toward smaller angles, so their trail is at larger ones
      let a = 0
      for (const q of at) { const lag = mod(d.q - (q - turn)); if (lag < 1.4) a = Math.max(a, Math.exp(-lag / 0.42) * clamp(lag / 0.07)) }
      a = (many ? 0.3 + 0.7 * a : 0.07 + 0.66 * a) * d.k * (dark ? 1 : 0.9)
      if (a < 0.03) continue
      const c = seen[d.near ? 0 : 1]
      c.fillStyle = `rgba(${rgb},${a.toFixed(2)})`
      c.fillRect(d.x, d.y, 2, 2)
    }
  }
  const place = () => faces.forEach((el, i) => {
    const q = at[i] - turn, [x, y] = spot(q), depth = (Math.sin(q) + 1) / 2, front = Math.sin(q) > 0
    el.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) scale(${(0.64 + 0.36 * depth).toFixed(3)})`
    if (el.dataset.front !== `${front}`) { el.dataset.front = front; el.style.zIndex = front ? 5 : 1 }
  })
  place(); comments()
  if (quiet) return () => {}
  const tick = (now) => {
    raf = on ? requestAnimationFrame(tick) : 0
    const dt = Math.min(0.1, Math.max(0, (now - last) / 1000))
    last = now
    turn = (turn + (TAU / LAP) * dt) % TAU
    place()
    if (now - drawn > 80) { drawn = now; comments() }
  }
  const un = watch(root, (v) => { on = v; if (v && !raf) { last = performance.now(); raf = requestAnimationFrame(tick) } })
  return () => { un(); on = false; cancelAnimationFrame(raf) }
}
