/* The landing page sky, drawn on one canvas (Rishabh + Sid, Nov 23).

   - Drift: from the first frame every star is moving, slowly, each in its own random direction (Sid: "randomize
     it"). A straight constant-speed path (near 5-11 px/s, far 2.5-5 px/s: depth without 3D), 90-260 px long; the
     star fades in over the first 14% of its path and out over the last 14%, then is born again where it started,
     so the loop never jumps. Every star starts at a random point in its loop.
   - Look: see the detail pass below (colour temperature, point-spread, spikes, glints). Sprites are pre-rendered,
     never shadowBlur.
   - Lean: the whole sky leans a few px away from the pointer (near 24/16, far 10/7), eased slowly.
   - Touch: every star within REACH of the pointer leans away (26 px max), sharpens, brightens to full and
     grows short spikes, each on its own damped spring (animation.md 4 / 5.2: a mechanical return, damping 0.6,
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
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }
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
export function startStarSky(host, { stars, w, h, pointer, still = false, halfRate = false, dpr: dprIn }) {
  const dpr = dprIn || Math.min(2, window.devicePixelRatio || 1)
  const cv = document.createElement('canvas')
  cv.className = 'hm-starsky'
  cv.width = Math.round(w * dpr)
  cv.height = Math.round(h * dpr)
  cv.style.width = `${w}px`
  cv.style.height = `${h}px`
  host.appendChild(cv)
  const ctx = cv.getContext('2d')
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

  /* Detail pass (Rishabh, Nov 23: the round glowing dots felt generic). Drawn the way a sky photographs:
     - colour temperature: most stars keep the side tint (cyan-white left, lavender-white right), about one in five
       runs warm (white-gold or pale amber), a few hot blue-white
     - magnitude: lots of tiny sharp points, a few bright ones; no star is a soft blob any more. A bright star is a
       crisp core, a tight glow and a very faint wide one (a point-spread, not a smudge)
     - diffraction spikes, thin and tapered, only on the brightest few, all at one angle like a real lens; now and
       then one of them glints (spikes reach out and settle back)
     - twinkle is uneven (two slow waves out of step), not one repeating dip
     - touch: a star near the pointer sharpens and grows short spikes instead of opening a round halo */
  const cache = new Map()
  const spritesFor = (rgb) => {
    if (cache.has(rgb)) return cache.get(rgb)
    const core = sprite(rgb, 24, [[0, 0.9], [0.18, 0.5], [0.45, 0.1], [1, 0]])
    const wide = sprite(rgb, 64, [[0, 0.35], [0.3, 0.1], [1, 0]])
    // spike: a thin bright line fading out from the middle, drawn once and rotated / stretched at draw time
    const sp = document.createElement('canvas')
    sp.width = 128; sp.height = 8
    const g = sp.getContext('2d')
    const lin = g.createLinearGradient(0, 0, 128, 0)
    lin.addColorStop(0, `rgba(${rgb},0)`); lin.addColorStop(0.36, `rgba(${rgb},0.22)`)
    lin.addColorStop(0.5, 'rgba(255,255,255,0.95)')
    lin.addColorStop(0.64, `rgba(${rgb},0.22)`); lin.addColorStop(1, `rgba(${rgb},0)`)
    g.fillStyle = lin
    const v = g.createLinearGradient(0, 0, 0, 8) // soft across its width
    g.fillRect(0, 3, 128, 2)
    g.globalCompositeOperation = 'destination-in'
    v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(0.5, 'rgba(0,0,0,1)'); v.addColorStop(1, 'rgba(0,0,0,0)')
    g.fillStyle = v
    g.fillRect(0, 0, 128, 8)
    const out = { core, wide, spike: sp }
    cache.set(rgb, out)
    return out
  }
  const WARM = '255,232,204', AMBER = '255,212,176', HOT = '206,224,255'
  const SPIKE_ANGLE = 0.21 // radians; one angle for the whole sky, like a lens

  const rnd = seeded(29)
  const list = stars.map((s) => {
    const len = s.far ? 90 + rnd() * 70 : 140 + rnd() * 120
    const speed = s.far ? 2.5 + rnd() * 2.5 : 5 + rnd() * 6
    const a = rnd() * Math.PI * 2
    const dur = len / speed
    const c = rnd()
    const rgb = c < 0.12 ? WARM : c < 0.19 ? AMBER : c < 0.25 ? HOT : s.rgb
    // magnitude: far filler stars are specks, Figma faint ones small points, mid a little more, lit the brightest
    const mag = s.kind === 2 ? 1 : s.kind === 1 ? 0.55 + rnd() * 0.2 : s.far ? 0.1 + rnd() * 0.15 : 0.25 + rnd() * 0.2
    return {
      ...s,
      rgb,
      mag,
      sp: s.kind === 0 ? null : spritesFor(rgb),
      o: Math.min(1, s.o * BRIGHT),
      fill: `rgb(${rgb})`,
      w1: 0.35 + rnd() * 0.5, w2: 0.9 + rnd() * 0.9, ph: rnd() * 6.28, // uneven twinkle
      gl: 4 + rnd() * 10, // seconds to this star's next glint (lit only)
      gt: -1, // glint time, -1 = none
      dx: Math.cos(a) * len, dy: Math.sin(a) * len, dur, t: rnd() * dur,
      px: s.x, py: s.y, // where it is on its path now, for the touch
      sx: 0, sy: 0, sh: 0, vx: 0, vy: 0, vh: 0, // its spring
    }
  })

  let lx = 0, ly = 0 // sky lean (-1..1), eased
  let clock = 0

  const spikes = (s, x, y, len, alpha) => {
    if (alpha < 0.01 || len < 2) return
    ctx.globalAlpha = alpha
    for (let i = 0; i < 2; i++) { // a cross: the long arm level-ish, the short one across it
      const L = i ? len * 0.62 : len
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.translate(x, y)
      ctx.rotate(SPIKE_ANGLE + i * Math.PI / 2)
      ctx.drawImage(s.sp.spike, -L, -1.5, L * 2, 3)
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  }
  const draw = () => {
    ctx.clearRect(0, 0, w, h)
    ctx.globalCompositeOperation = 'lighter'
    for (const s of list) {
      const f = (s.t % s.dur) / s.dur
      const fade = f < FADE ? f / FADE : f > 1 - FADE ? (1 - f) / FADE : 1
      s.px = s.x + s.dx * f - lx * (s.far ? 10 : 24)
      s.py = s.y + s.dy * f - ly * (s.far ? 7 : 16)
      if (fade <= 0.002) continue
      const hv = Math.max(0, Math.min(1, s.sh))
      const x = s.px + s.sx, y = s.py + s.sy
      // uneven twinkle: two slow waves out of step; faint stars barely move, bright ones breathe more
      const tw = 1 - (s.kind === 0 ? 0.12 : 0.28) * (0.5 + 0.25 * Math.sin(clock * s.w1 + s.ph) + 0.25 * Math.sin(clock * s.w2 + s.ph * 1.7))
      const alpha = fade * Math.min(1, s.o * tw + (1 - s.o) * hv)
      if (alpha < 0.004) continue
      if (s.kind === 0) { // a sharp speck, a touch bigger and brighter when the pointer is near
        const z = (s.far ? 1.2 : 1.6) + 1.2 * hv
        ctx.globalAlpha = Math.min(1, alpha * 1.35)
        ctx.fillStyle = s.fill
        ctx.fillRect(x - z / 2, y - z / 2, z, z)
        continue
      }
      // glint: spikes reach out over 0.25 s and settle over 0.9 s
      let g = 0
      if (s.gt >= 0) { const u = s.gt; g = u < 0.25 ? u / 0.25 : Math.max(0, 1 - (u - 0.25) / 0.9) ; g = g * g * (3 - 2 * g) }
      const m = s.mag
      // point-spread: faint wide glow, tight glow, crisp core
      if (s.kind === 2) { ctx.globalAlpha = alpha * (0.16 + 0.12 * g); ctx.drawImage(s.sp.wide, x - 16, y - 16, 32, 32) }
      const cr = (5 + 4 * m) * (1 + 0.3 * hv + 0.2 * g)
      ctx.globalAlpha = alpha * (0.45 + 0.35 * m)
      ctx.drawImage(s.sp.core, x - cr, y - cr, cr * 2, cr * 2)
      ctx.globalAlpha = Math.min(1, alpha * 1.1)
      ctx.fillStyle = s.kind === 2 ? '#fff' : s.fill
      const z = 1 + 0.6 * m + 0.6 * hv
      ctx.fillRect(x - z / 2, y - z / 2, z, z)
      // spikes: always on the bright ones, on mid stars only when touched
      const len = (s.kind === 2 ? 7 + 5 * tw : 0) + 10 * hv + 12 * g
      spikes(s, x, y, len, alpha * (s.kind === 2 ? 0.34 + 0.4 * g : 0.5) * (s.kind === 2 ? 1 : hv))
    }
    ctx.globalAlpha = 1
    ctx.globalCompositeOperation = 'source-over'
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

  let raf = 0, last = 0, stopped = false, paused = false, touched = false, frameN = 0
  const tick = (now) => {
    raf = 0
    if (stopped || paused || document.hidden) return
    const dt = last ? Math.min(0.1, (now - last) / 1000) : 1 / 60
    last = now
    clock += dt
    // lean: eased toward the pointer, frame-rate independent (animation.md 5.5 follow, tau 0.37 s)
    const on = !!pointer?.on
    const tx0 = on ? Math.max(-1, Math.min(1, pointer.x / (w / 2) - 1)) : 0
    // a page-tall sky (Home.jsx PageStars) passes the pointer's height on screen as vy: the lean follows the screen
    const vy = pointer?.vy ?? pointer?.y ?? 0
    const ty0 = on ? Math.max(-1, Math.min(1, vy / (Math.min(h, window.innerHeight) / 2) - 1)) : 0
    const k = 1 - Math.exp(-dt / 0.37)
    lx += (tx0 - lx) * k
    ly += (ty0 - ly) * k
    for (const s of list) {
      s.t += dt
      if (s.kind === 2) { // now and then a bright star glints
        if (s.gt >= 0) { s.gt += dt; if (s.gt > 1.15) s.gt = -1 }
        else if ((s.gl -= dt) <= 0) { s.gt = 0; s.gl = 7 + rnd() * 11 }
      }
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
      if (th || s.sh > 0.001 || Math.abs(s.sx) > 0.02 || Math.abs(s.sy) > 0.02 || Math.abs(s.vx) > 0.02 || Math.abs(s.vy) > 0.02) { step(s, tx, ty, th, dt); touched = true }
      else { s.sx = s.sy = s.sh = s.vx = s.vy = s.vh = 0 } // home: exactly on its path
    }
    // a big, quiet sky (Home.jsx PageStars) redraws every other frame while nothing is being touched: the drift is
    // under 0.3 px a frame, so it looks the same, and the canvas costs half as much
    if (!halfRate || touched || Math.abs(lx - tx0) > 0.01 || Math.abs(ly - ty0) > 0.01 || (frameN++ & 1) === 0) draw()
    touched = false
    raf = requestAnimationFrame(tick)
  }
  const onVis = () => {
    if (document.hidden) { cancelAnimationFrame(raf); raf = 0 } else if (!raf && !stopped && !paused) { last = 0; raf = requestAnimationFrame(tick) }
  }

  draw()
  if (!still) {
    raf = requestAnimationFrame(tick)
    document.addEventListener('visibilitychange', onVis)
  }
  return {
    // off screen: stop the loop (the canvas keeps its last frame); back on screen: carry on from where it was
    pause: (v) => {
      if (still || stopped || paused === !!v) return
      paused = !!v
      if (paused) { cancelAnimationFrame(raf); raf = 0 } else if (!raf && !document.hidden) { last = 0; raf = requestAnimationFrame(tick) }
    },
    stop: () => {
      stopped = true
      cancelAnimationFrame(raf)
      document.removeEventListener('visibilitychange', onVis)
      cv.remove()
    },
  }
}
