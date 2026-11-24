/* Motion helpers for the run stage (animation.md §2, §4, §5). Every move is transform or opacity,
   played by Web Animations so it keeps going while React works. A new move starts from where the
   element is now (read from the running animation), never from a snapped start pose. */

export const EASE = {
  ui: [0.215, 0.61, 0.355, 1],
  out: [0.22, 1, 0.36, 1],
  travel: [0.45, 0, 0.25, 1],
  lift: [0.35, 0, 0.2, 1],
  accel: [0.4, 0, 1, 1],
  popSoft: [0.3, 1.4, 0.5, 1],
  fadeIn: [0.25, 0.46, 0.45, 0.94],
  fadeOut: [0.45, 0, 0.7, 0.85],
  glide: [0.42, 0, 0.35, 1],
}
export const css = (e) => `cubic-bezier(${e.join(', ')})`
export const reduced = () => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

// §5.4: a cubic-bezier as a function, to sample keyframes on the same curve CSS uses
export function bezier([x1, y1, x2, y2]) {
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
    for (let i = 0; i < 30; i++) {
      if (Math.abs(sx(t) - x) < 1e-6) break
      if (sx(t) < x) lo = t
      else hi = t
      t = (lo + hi) / 2
    }
    return sy(t)
  }
}

// §5.1: closed-form damped spring (response / damping), x(t) and v(t)
export function spring(from, to, velocity, { response, damping }) {
  const w0 = (2 * Math.PI) / response
  const x0 = from - to
  if (damping < 1) {
    const k = damping * w0
    const wd = w0 * Math.sqrt(1 - damping * damping)
    const b = (velocity + k * x0) / wd
    return { x: (t) => to + Math.exp(-k * t) * (x0 * Math.cos(wd * t) + b * Math.sin(wd * t)) }
  }
  const b = velocity + w0 * x0
  return { x: (t) => to + (x0 + b * t) * Math.exp(-w0 * t) }
}
// a spring sampled at 120 Hz into 0→1 progress keyframes (it may pass 1 a little: the soft overshoot)
export function springTrack(config, maxMs = 1400) {
  const s = spring(0, 1, 0, config)
  const out = []
  for (let n = 0; ; n++) {
    const t = n / 120
    const x = s.x(t)
    out.push(x)
    if ((n > 4 && Math.abs(1 - x) < 0.001) || t * 1000 >= maxMs) break
  }
  out[out.length - 1] = 1
  return { values: out, duration: ((out.length - 1) * 1000) / 120 }
}

/* Play keyframes on an element and keep its end state once done (the animation is then let go, so
   nothing stays promoted at rest). Interrupting cancels the previous one; callers pass `from` taken
   from `current()` so the move carries on from where the element is. */
export function play(el, frames, { duration, easing = 'linear', delay = 0, fill = 'both', commit = true } = {}) {
  if (!el) return null
  el.__anim?.cancel()
  if (reduced() || duration <= 0) {
    Object.assign(el.style, frames[frames.length - 1])
    return null
  }
  const anim = el.animate(frames, { duration, easing, delay, fill })
  el.__anim = anim
  anim.finished.then(() => {
    if (el.__anim !== anim) return
    if (commit) Object.assign(el.style, frames[frames.length - 1])
    anim.cancel()
    el.__anim = null
  }, () => {})
  return anim
}

// the element's transform and opacity right now (mid-flight values included)
export function current(el) {
  const cs = getComputedStyle(el)
  const m = cs.transform && cs.transform !== 'none' ? new DOMMatrixReadOnly(cs.transform) : new DOMMatrixReadOnly()
  return { x: m.m41, y: m.m42, scale: Math.hypot(m.m11, m.m12) || 1, opacity: parseFloat(cs.opacity) }
}

export const tr = (x, y, s = 1) => `translate3d(${x}px, ${y}px, 0)${s !== 1 ? ` scale(${s})` : ''}`

// sample a function of eased progress into keyframes (for paths that are not straight lines)
export function sampled(fn, { duration, ease = EASE.out, fps = 60 }) {
  const e = bezier(ease)
  const n = Math.max(2, Math.round((duration / 1000) * fps))
  return Array.from({ length: n + 1 }, (_, i) => fn(e(i / n), i / n))
}
