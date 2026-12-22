// Small motes of light running along fixed curves (How it works: from each audience into the question, then down onto
// the tabs). One canvas, no allocation per frame, stops with the tab and off screen. Colours are the light's own.
import { clamp, seeded, smooth } from './util.js'

function curve(pts) { // a smooth line through the points, sampled evenly
  const out = []
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[i], c = pts[i + 1], d = pts[Math.min(pts.length - 1, i + 2)]
    for (let s = 0; s < 24; s++) {
      const t = s / 24, t2 = t * t, t3 = t2 * t
      out.push([0, 1].map((j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3)))
    }
  }
  out.push(pts[pts.length - 1])
  return out
}

export function startMotes(canvas, { w, h, ox = 0, oy = 0, runs, k = 1, light }) {
  const dpr = Math.min(2, (window.devicePixelRatio || 1) * k), r = seeded(5)
  canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr)
  const ctx = canvas.getContext('2d')
  const list = []
  runs.forEach((run) => {
    const line = curve(run.pts)
    for (let i = 0; i < run.n; i++) list.push({ line, c: `rgb(${light ? '255,255,255' : run.rgb})`, t: r(), v: run.fall ? 1 / (1.5 + r() * 1.3) : 1 / (4.5 + r() * 4), off: (r() - 0.5) * 2, spread: run.spread ?? 15, s: 0.6 + r() * 0.75, a: 0.45 + r() * 0.55, fall: run.fall })
  })
  let raf = 0, last = 0, off = false, dead = false
  const tick = (now) => {
    raf = 0
    if (dead || off || document.hidden) return
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 0
    last = now
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.clearRect(0, 0, w, h)
    for (const p of list) {
      p.t += dt * p.v
      if (p.t >= 1) { p.t -= 1; p.off = (Math.random() - 0.5) * 2 }
      const u = p.fall ? p.t * p.t * 0.7 + p.t * 0.3 : p.t
      const f = u * (p.line.length - 1), i = Math.min(p.line.length - 2, Math.floor(f)), q = f - i
      const x = p.line[i][0] + (p.line[i + 1][0] - p.line[i][0]) * q, y = p.line[i][1] + (p.line[i + 1][1] - p.line[i][1]) * q
      // the light narrows where the strands cross and opens again at the question; falling motes drift out at the foot
      const wide = p.fall ? p.spread * u ** 3 : p.spread * (0.35 + 0.65 * Math.abs(2 * u - 0.9))
      ctx.globalAlpha = p.a * smooth(0, 0.14, p.t) * (1 - smooth(0.88, 1, p.t))
      ctx.fillStyle = p.c
      ctx.beginPath()
      ctx.arc(x - ox + (p.fall ? p.off * wide : 0), y - oy + (p.fall ? 0 : p.off * wide), p.s * clamp(k, 0.8, 1), 0, 6.283)
      ctx.fill()
    }
    raf = requestAnimationFrame(tick)
  }
  const wake = () => { if (dead || off || document.hidden) return; if (!raf) { last = 0; raf = requestAnimationFrame(tick) } }
  document.addEventListener('visibilitychange', wake)
  wake()
  return { pause: (v) => { off = !!v; if (off) { cancelAnimationFrame(raf); raf = 0 } else wake() }, stop: () => { dead = true; cancelAnimationFrame(raf); document.removeEventListener('visibilitychange', wake) } }
}
