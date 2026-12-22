import { clamp } from '../../homepage/util.js'

/* Light that travels along a drawn line, for the methodology page: a short bright stretch with a tail, wide and faint
   under narrow and bright, so it glows without a blur. */
export function lineOf(d, step = 4) {
  const p = document.createElementNS('http://www.w3.org/2000/svg', 'path')
  p.setAttribute('d', d)
  const L = p.getTotalLength(), n = Math.max(2, Math.ceil(L / step))
  return { L, pts: Array.from({ length: n + 1 }, (_, i) => { const q = p.getPointAtLength((L * i) / n); return [q.x, q.y] }) }
}

const GLOW = [[7, 0.1], [3.5, 0.26], [1.5, 1]]
// the light with its head at `u` (0 to 1 along the line, past 1 while its tail runs in) and a tail `len` px long
export function comet(ctx, line, u, { len = 150, tail = '79,209,255', head = '255,255,255', alpha = 1 } = {}) {
  const { L, pts } = line, n = pts.length - 1, at = u * L
  for (const [w, k] of GLOW) {
    ctx.lineWidth = w
    for (let i = 0; i < n; i++) {
      const s = ((i + 0.5) / n) * L, back = at - s
      if (back < 0 || back > len) continue
      const t = 1 - back / len, a = t * t * clamp(back / 10) * alpha * k
      if (a < 0.004) continue
      ctx.strokeStyle = `rgba(${t > 0.72 ? head : tail},${a.toFixed(3)})`
      ctx.beginPath(); ctx.moveTo(pts[i][0], pts[i][1]); ctx.lineTo(pts[i + 1][0], pts[i + 1][1]); ctx.stroke()
    }
  }
}

// a canvas drawn in the picture's own px, sharp at the size it is shown
export function fitCanvas(cv, w, h) {
  const k = (Math.min(2, window.devicePixelRatio || 1) * cv.getBoundingClientRect().width) / w || 1
  const W = Math.round(w * k), H = Math.round(h * k)
  if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H }
  const ctx = cv.getContext('2d')
  ctx.setTransform(W / w, 0, 0, H / h, 0, 0)
  return ctx
}
