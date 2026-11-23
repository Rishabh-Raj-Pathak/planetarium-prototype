/* The landing page sky, drawn on one canvas (Rishabh + Sid, Nov 23).

   - Drift: from the first frame every star is moving, slowly, each in its own random direction (Sid: "randomize
     it"). A straight constant-speed path (near 5-11 px/s, far 2.5-5 px/s: depth without 3D), 90-260 px long; the
     star fades in over the first 14% of its path and out over the last 14%, then is born again where it started,
     so the loop never jumps. Every star starts at a random point in its loop.
   - Twinkle: the Figma mid and lit stars breathe on 3.6-7.2 s cycles; lit ones carry the Figma glow (2px dot,
     8px blur at ~80%), drawn as a pre-rendered sprite, never shadowBlur.
   - Lean: the whole sky leans a few px away from the pointer (near 24/16, far 10/7), eased slowly.
   - Touch: every star within REACH of the pointer leans away (26 px max), grows to 2.2x, brightens to full and
     opens a soft halo, each on its own damped spring (animation.md 4 / 5.2: a mechanical return, damping 0.6,
     one soft overshoot home). The pull fades with distance (smoothstep), so the reach has no edge.

   Why a canvas: 120 stars each with their own Web Animation became 120 compositor layers and dropped the page to
   25-50 fps. One canvas, one rAF loop: dt capped (a hitch pauses instead of jumping), nothing allocated per
   frame, stops with the tab. Reduced motion: drawn once, mid-drift, still. */

const REACH = 130
const PUSH = 26
const FREQ = 2.1
const DAMP = 0.6
const BRIGHT = 1.25 // all star opacities, vs. Figma (Sid: "ever so slightly brighter")
const FADE = 0.14
const TW = [3.6, 4.7, 5.9, 7.2] // twinkle cycles, s

const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }
const sway = (t) => 0.5 - Math.cos(Math.PI * t) / 2
// the old CSS twinkle: 1, .25 at 18%, 1 at 34%, .7 at 62%, back to 1, eased between stops
function twinkle(u) {
  if (u < 0.18) return 1 - 0.75 * sway(u / 0.18)
  if (u < 0.34) return 0.25 + 0.75 * sway((u - 0.18) / 0.16)
  if (u < 0.62) return 1 - 0.3 * sway((u - 0.34) / 0.28)
  return 0.7 + 0.3 * sway((u - 0.62) / 0.38)
}
function seeded(n) { let a = n >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 } }

function sprite(rgb, size, stops) {
  const c = document.createElement('canvas')
  c.width = c.height = size
  const g = c.getContext('2d')
  const gr = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2)
  stops.forEach(([at, a]) => gr.addColorStop(at, `rgba(${rgb},${a})`))
  g.fillStyle = gr
  g.fillRect(0, 0, size, size)
  return c
}

/* stars: [{ x, y, o, kind (0 faint, 1 mid, 2 lit), far, rgb }] in sky px; pointer: { x, y, on } in sky px */
export function startStarSky(host, { stars, w, h, pointer, still = false }) {
  const dpr = Math.min(2, window.devicePixelRatio || 1)
  const cv = document.createElement('canvas')
  cv.className = 'hm-starsky'
  cv.width = Math.round(w * dpr)
  cv.height = Math.round(h * dpr)
  cv.style.width = `${w}px`
  cv.style.height = `${h}px`
  host.appendChild(cv)
  const ctx = cv.getContext('2d')
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

  // sprites per tint: the lit glow (Figma 8px blur) and the touch halo
  const glow = {}, halo = {}
  for (const rgb of new Set(stars.map((s) => s.rgb))) {
    glow[rgb] = sprite(rgb, 40, [[0, 0.8], [0.2, 0.42], [0.5, 0.1], [1, 0]])
    halo[rgb] = sprite(rgb, 32, [[0, 0.55], [0.5, 0.16], [1, 0]])
  }

  const rnd = seeded(29)
  const list = stars.map((s, i) => {
    const len = s.far ? 90 + rnd() * 70 : 140 + rnd() * 120
    const speed = s.far ? 2.5 + rnd() * 2.5 : 5 + rnd() * 6
    const a = rnd() * Math.PI * 2
    const dur = len / speed
    return {
      ...s,
      o: Math.min(1, s.o * BRIGHT),
      fill: `rgb(${s.rgb})`,
      dx: Math.cos(a) * len, dy: Math.sin(a) * len, dur, t: rnd() * dur,
      tw: TW[i % 4], tp: rnd(),
      px: s.x, py: s.y, // where it is on its path now, for the touch
      sx: 0, sy: 0, sh: 0, vx: 0, vy: 0, vh: 0, // its spring
    }
  })

  let lx = 0, ly = 0 // sky lean (-1..1), eased
  let clock = 0

  const draw = () => {
    ctx.clearRect(0, 0, w, h)
    for (const s of list) {
      const f = (s.t % s.dur) / s.dur
      const fade = f < FADE ? f / FADE : f > 1 - FADE ? (1 - f) / FADE : 1
      s.px = s.x + s.dx * f - lx * (s.far ? 10 : 24)
      s.py = s.y + s.dy * f - ly * (s.far ? 7 : 16)
      if (fade <= 0.002) continue
      const hv = Math.max(0, Math.min(1, s.sh))
      const x = s.px + s.sx, y = s.py + s.sy
      const base = s.kind === 0 ? s.o : s.o * twinkle(((clock / s.tw) + s.tp) % 1)
      const alpha = fade * (base + (1 - base) * hv)
      if (alpha < 0.004) continue
      const r = 1 + 1.2 * hv
      if (s.kind === 2) { ctx.globalAlpha = alpha; ctx.drawImage(glow[s.rgb], x - 10 * r, y - 10 * r, 20 * r, 20 * r) }
      if (hv > 0.01) { ctx.globalAlpha = fade * hv; ctx.drawImage(halo[s.rgb], x - 6 * r, y - 6 * r, 12 * r, 12 * r) }
      ctx.globalAlpha = alpha
      ctx.fillStyle = s.fill
      ctx.beginPath()
      ctx.arc(x, y, r, 0, Math.PI * 2)
      ctx.fill()
    }
    ctx.globalAlpha = 1
  }

  const step = (s, tx, ty, th, dt) => { // semi-implicit Euler, substepped (animation.md 5.2)
    const wv = 2 * Math.PI * FREQ
    const n = Math.ceil(dt / 0.004)
    const hh = dt / n
    for (let i = 0; i < n; i++) {
      s.vx += (-wv * wv * (s.sx - tx) - 2 * DAMP * wv * s.vx) * hh
      s.vy += (-wv * wv * (s.sy - ty) - 2 * DAMP * wv * s.vy) * hh
      s.vh += (-wv * wv * (s.sh - th) - 2 * 0.9 * wv * s.vh) * hh // the glow doesn't wobble, it breathes in
      s.sx += s.vx * hh
      s.sy += s.vy * hh
      s.sh += s.vh * hh
    }
  }

  let raf = 0, last = 0, stopped = false
  const tick = (now) => {
    raf = 0
    if (stopped || document.hidden) return
    const dt = last ? Math.min(0.1, (now - last) / 1000) : 1 / 60
    last = now
    clock += dt
    // lean: eased toward the pointer, frame-rate independent (animation.md 5.5 follow, tau 0.37 s)
    const on = !!pointer?.on
    const tx0 = on ? Math.max(-1, Math.min(1, pointer.x / (w / 2) - 1)) : 0
    const ty0 = on ? Math.max(-1, Math.min(1, pointer.y / (Math.min(h, window.innerHeight) / 2) - 1)) : 0
    const k = 1 - Math.exp(-dt / 0.37)
    lx += (tx0 - lx) * k
    ly += (ty0 - ly) * k
    for (const s of list) {
      s.t += dt
      let tx = 0, ty = 0, th = 0
      if (on) {
        const dx = s.px - pointer.x, dy = s.py - pointer.y
        if (dx > -REACH && dx < REACH && dy > -REACH && dy < REACH) {
          const d = Math.hypot(dx, dy)
          if (d < REACH) {
            const f = 1 - smooth(0, REACH, d)
            const kk = (PUSH * f) / Math.max(d, 1)
            tx = dx * kk; ty = dy * kk; th = f
          }
        }
      }
      if (th || s.sh > 0.001 || Math.abs(s.sx) > 0.02 || Math.abs(s.sy) > 0.02 || Math.abs(s.vx) > 0.02 || Math.abs(s.vy) > 0.02) step(s, tx, ty, th, dt)
      else { s.sx = s.sy = s.sh = s.vx = s.vy = s.vh = 0 } // home: exactly on its path
    }
    draw()
    raf = requestAnimationFrame(tick)
  }
  const onVis = () => {
    if (document.hidden) { cancelAnimationFrame(raf); raf = 0 } else if (!raf && !stopped) { last = 0; raf = requestAnimationFrame(tick) }
  }

  draw()
  if (!still) {
    raf = requestAnimationFrame(tick)
    document.addEventListener('visibilitychange', onVis)
  }
  return {
    stop: () => {
      stopped = true
      cancelAnimationFrame(raf)
      document.removeEventListener('visibilitychange', onVis)
      cv.remove()
    },
  }
}
