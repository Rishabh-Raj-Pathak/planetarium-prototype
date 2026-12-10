/* The landing's curves (animation.md 2), as functions of 0..1 (GetBack.jsx and WhyTest.jsx share them). */

export function bezier(x1, y1, x2, y2) {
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

export const EASE = {
  lin: (t) => t,
  ui: bezier(0.215, 0.61, 0.355, 1),
  out: bezier(0.22, 1, 0.36, 1),
  reveal: bezier(0.16, 1, 0.3, 1),
  pen: bezier(0.45, 0.05, 0.35, 1),
  travel: bezier(0.45, 0, 0.25, 1),
  move: bezier(0.42, 0, 0.18, 1),
  flight: bezier(0.45, 0, 0.15, 1),
  accel: bezier(0.4, 0, 1, 1),
  drop: bezier(0.5, 0, 0.75, 0),
  back: bezier(0.34, 1.56, 0.64, 1),
  popSoft: bezier(0.3, 1.4, 0.5, 1),
  fadeIn: bezier(0.25, 0.46, 0.45, 0.94),
  fadeOut: bezier(0.45, 0, 0.7, 0.85),
}

export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x))

/* a test's arc: it rises decelerating (--ease-out) and comes down accelerating (--ease-drop), like a thrown ball */
export const arcP = (u) => (u < 0.5 ? 0.5 * EASE.out(2 * u) : 0.5 + 0.5 * EASE.drop(2 * u - 1))
/* the moment (0..1) the head reaches p */
export function arcU(p) {
  let lo = 0, hi = 1
  for (let i = 0; i < 30; i++) { const m = (lo + hi) / 2; if (arcP(m) < p) lo = m; else hi = m }
  return (lo + hi) / 2
}

/* seeded random (mulberry32): the same jitter on every visit */
export function seeded(n) { let a = n >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 } }

/* typing: 30 ms a character, +-22 ms (animation.md 3). Returns when each character appears, from 0. */
export function typeTimes(text, seed) {
  const r = seeded(seed)
  const out = new Array(text.length)
  let t = 0
  for (let i = 0; i < text.length; i++) { t += 30 + (r() * 2 - 1) * 22; out[i] = Math.round(t) }
  return out
}
