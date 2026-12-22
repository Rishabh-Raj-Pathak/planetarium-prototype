// The hero's streams, live: answers rising out of the fold into the prompt box. One engine, two materials.
//
// Dev notes (Figma 2338:7094): "streams rise from under the fold into the bottom of the box, --ease-flight, 1.6 s,
// strands 6 ms apart; reduced motion holds them still". After the rise, light keeps running up the threads, each on
// its own clock, as it did on the old hero (homeFlow.js startStrands), and the threads near the pointer catch it.
//   dark   hairlines over the painted streams; the light is added on top (near white at its head, a soft bloom)
//   light  ink on paper: the threads are the picture, and the light is a stronger run of the thread's own colour
//
// Coordinates are the Figma hero's (1440 x 1050); `map` places them on the layer. Two canvases: the threads (drawn
// once the rise is done) and the light (one loop, no allocation per frame, stops with the tab and off screen).
import { bezier } from '../components/tripEase.js'
import { DARK, LIGHT } from './strandData.js'
import { clamp, smooth } from './util.js'

const flight = bezier(0.45, 0, 0.15, 1) // --ease-flight
const RISE = 1.6, APART = 0.006 // s
const STEP = 5, CHUNKS = 8
const rand = (a, b) => a + Math.random() * (b - a)

function threads(dark) {
  if (!dark) return LIGHT.map(([xt, xb, c, a]) => ({ xt, xb, c, main: a > 0.3 }))
  const out = []
  DARK.forEach(([xt, xb, c], i) => {
    out.push({ xt, xb, c, main: true })
    const n = DARK[i + 1]
    if (!n) return
    const a = c.split(',').map(Number), b = n[2].split(',').map(Number)
    out.push({ xt: (xt + n[0]) / 2, xb: (xb + n[1]) / 2, c: a.map((v, j) => Math.round((v + b[j]) / 2)).join(','), main: false })
  })
  return out
}

export function startStrands(host, { W, H, map, k = 1, dark, still, pointer, delay = 0.25 }) {
  const dpr = Math.min(2, window.devicePixelRatio || 1)
  const Y0 = dark ? 710 : 724, Y1 = dark ? 1090 : 1030 // where a thread ends (under the box) and starts (the fold)
  const make = () => {
    const c = document.createElement('canvas')
    c.width = Math.round(W * dpr); c.height = Math.round(H * dpr)
    c.style.cssText = `position:absolute;left:0;top:0;width:${W}px;height:${H}px`
    host.appendChild(c)
    const x = c.getContext('2d')
    x.setTransform(dpr, 0, 0, dpr, 0, 0)
    x.lineCap = 'round'
    return [c, x]
  }
  const [baseEl, base] = make()
  const [lightEl, ctx] = make()

  const strands = []
  threads(dark).forEach((s) => {
    const p = [[s.xb, Y1], [s.xb + 0.72 * (s.xt - s.xb), Y0 + 0.97 * (Y1 - Y0)], [s.xt, Y0 + 0.56 * (Y1 - Y0)], [s.xt, Y0]] // fold -> box
    const raw = []
    for (let i = 0; i <= 90; i++) {
      const t = i / 90, m = 1 - t
      const a = m * m * m, b = 3 * m * m * t, c = 3 * m * t * t, d = t * t * t
      raw.push(map(a * p[0][0] + b * p[1][0] + c * p[2][0] + d * p[3][0], a * p[0][1] + b * p[1][1] + c * p[2][1] + d * p[3][1]))
    }
    // even steps along the part that is on screen (the fans run far past both sides)
    let from = raw.findIndex(([x]) => x > -30 && x < W + 30)
    if (from < 0) return
    from = Math.max(0, from - 1)
    const pts = raw.slice(from), len = [0]
    for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]))
    const total = len[len.length - 1]
    if (total < 20) return
    const n = Math.max(3, Math.ceil(total / STEP) + 1), xs = new Float32Array(n), ys = new Float32Array(n)
    for (let i = 0, j = 0; i < n; i++) {
      const d = Math.min(total, i * STEP)
      while (j < len.length - 2 && len[j + 1] < d) j++
      const f = (d - len[j]) / (len[j + 1] - len[j] || 1)
      xs[i] = pts[j][0] + (pts[j + 1][0] - pts[j][0]) * f
      ys[i] = pts[j][1] + (pts[j + 1][1] - pts[j][1]) * f
    }
    const rgb = s.c.split(',').map(Number)
    const head = dark ? (s.xb > 720 ? [232, 222, 255] : [214, 240, 255]) : rgb
    strands.push({
      xs, ys, n, total, main: s.main, c: s.c, side: s.xb > 720 ? 1 : 0, u: Math.abs(s.xt - 720),
      cols: Array.from({ length: CHUNKS }, (_, c) => `rgb(${rgb.map((v, i) => Math.round(v + (head[i] - v) * (1 - c / CHUNKS) ** 1.6)).join(',')})`),
      x0: Math.min(...xs), x1: Math.max(...xs), t: 0, dur: 1, period: 1, amp: 0, len: 0,
    })
  })
  // the rise starts in the middle and opens outwards, 6 ms a strand
  ;[...strands].sort((a, b) => a.u - b.u).forEach((s, i) => { s.at = delay + i * APART })
  const riseEnd = Math.max(0, ...strands.map((s) => s.at)) + RISE

  // a thread's own line: brightest under the box, gone before the fold's edge
  const lineOf = (x, s) => {
    const g = x.createLinearGradient(0, s.ys[0], 0, s.ys[s.n - 1])
    if (dark) {
      const a = s.main ? 0.8 : 0.5 // the painted streams carry the picture; these only sharpen it
      g.addColorStop(0, `rgba(${s.c},0)`); g.addColorStop(0.35, `rgba(${s.c},${0.07 * a})`)
      g.addColorStop(0.85, `rgba(${s.c},${0.16 * a})`); g.addColorStop(1, `rgba(${s.c},0)`)
    } else {
      const a = s.main ? 0.5 : 0.24, at = (y) => clamp((map(0, y)[1] - s.ys[0]) / (s.ys[s.n - 1] - s.ys[0] || -1))
      for (const [y, v] of [[1046, 0], [1028, 0.04], [1010, 0.15], [992, 0.31], [974, 0.5], [956, 0.69], [942, 0.85], [924, 0.96], [906, 1]]) g.addColorStop(at(y), `rgba(${s.c},${(a * v).toFixed(3)})`)
    }
    return g
  }
  strands.forEach((s) => { s.line = lineOf(ctx, s); s.base = lineOf(base, s) })
  const stroke = (x, s, i1) => {
    x.beginPath(); x.moveTo(s.xs[0], s.ys[0])
    for (let i = 1; i <= i1; i++) x.lineTo(s.xs[i], s.ys[i])
    x.stroke()
  }
  const drawBase = () => {
    base.clearRect(0, 0, W, H)
    for (const s of strands) { base.strokeStyle = s.base; base.lineWidth = dark && !s.main ? 0.75 : 1; stroke(base, s, s.n - 1) }
    if (dark) foot(base)
  }

  const bloom = (rgb) => {
    const c = document.createElement('canvas'); c.width = c.height = 64
    const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32)
    g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.12, `rgba(${rgb},0.85)`); g.addColorStop(0.4, `rgba(${rgb},0.22)`); g.addColorStop(1, `rgba(${rgb},0)`)
    x.fillStyle = g; x.fillRect(0, 0, 64, 64)
    return c
  }
  const blooms = dark ? [bloom('120,215,255'), bloom('190,160,255')] : null

  const reroll = (s, first) => {
    s.dur = rand(5.4, 7.6) * clamp(s.total / (520 * k), 0.7, 1.25)
    s.amp = dark ? (s.main ? rand(0.4, 0.85) : rand(0.2, 0.5)) : s.main ? rand(0.4, 0.8) : rand(0.15, 0.4)
    s.len = rand(180, 300) * k
    s.period = s.dur + rand(dark ? 0.2 : 1.2, dark ? 1.1 : 4)
    if (first) s.t = Math.random() * s.period
  }
  strands.forEach((s) => reroll(s, true))

  const at = (s, d) => {
    const f = d / STEP, i = Math.min(s.n - 2, Math.max(0, Math.floor(f))), u = clamp(f - i)
    return [s.xs[i] + (s.xs[i + 1] - s.xs[i]) * u, s.ys[i] + (s.ys[i + 1] - s.ys[i]) * u]
  }
  const run = (s, d0, d1) => {
    ctx.beginPath(); ctx.moveTo(...at(s, d0))
    const i1 = Math.min(s.n - 1, Math.floor(d1 / STEP))
    for (let i = Math.ceil(d0 / STEP); i <= i1; i++) ctx.lineTo(s.xs[i], s.ys[i])
    ctx.lineTo(...at(s, d1)); ctx.stroke()
  }
  const light = (s, head, tail, amp) => {
    for (let c = CHUNKS - 1; c >= 0; c--) {
      const d1 = Math.min(s.total, head - (tail * c) / CHUNKS), d0 = Math.max(0, head - (tail * (c + 1)) / CHUNKS)
      if (d1 <= d0) continue
      const mid = (d0 + d1) / 2
      const a = amp * (1 - c / CHUNKS) ** 2 * smooth(0, 60 * k, mid) * (1 - smooth(s.total - 40 * k, s.total, mid))
      if (a < 0.01) continue
      ctx.globalAlpha = a
      ctx.strokeStyle = s.cols[c]
      ctx.lineWidth = (dark ? 1.3 : 1.5) * Math.max(0.9, 1.15 - 0.4 * (mid / s.total))
      run(s, d0, d1)
    }
    if (!dark) return
    const h = Math.min(s.total, head), e = smooth(0, 60 * k, h) * (1 - smooth(s.total - 40 * k, s.total, h))
    if (e < 0.02) return
    const [x, y] = at(s, h), r = (s.main ? 8 : 5) * k
    ctx.globalAlpha = amp * e * 0.45
    ctx.drawImage(blooms[s.side], x - r, y - r, r * 2, r * 2)
  }

  // the threads near the pointer catch its light, easing in and out
  const R = 150 * Math.max(0.8, k)
  let lens = 0, lx = -1e4, ly = -1e4
  const drawLens = () => {
    if (lens < 0.01) return
    ctx.beginPath()
    for (const s of strands) {
      if (lx < s.x0 - R || lx > s.x1 + R) continue
      let open = false
      for (let i = 0; i < s.n; i += 2) {
        const dx = s.xs[i] - lx, dy = s.ys[i] - ly
        if (dx * dx + dy * dy < R * R) { if (open) ctx.lineTo(s.xs[i], s.ys[i]); else { ctx.moveTo(s.xs[i], s.ys[i]); open = true } } else open = false
      }
    }
    const g = ctx.createRadialGradient(lx, ly, 0, lx, ly, R)
    const [a, b] = dark ? ['214,232,255', '150,170,255'] : ['47,134,246', '110,86,255']
    g.addColorStop(0, `rgba(${a},1)`); g.addColorStop(0.45, `rgba(${b},0.45)`); g.addColorStop(1, `rgba(${b},0)`)
    ctx.globalAlpha = 0.55 * lens; ctx.strokeStyle = g; ctx.lineWidth = 1.1
    ctx.stroke()
  }

  // everything runs out softly before the fold: a stream never stops on a straight line
  const foot = (x) => {
    const d = (dark ? 100 : 150) * k, g = x.createLinearGradient(0, H - d, 0, H)
    g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.5, 'rgba(0,0,0,0.5)'); g.addColorStop(0.94, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,1)')
    x.globalAlpha = 1; x.globalCompositeOperation = 'destination-out'; x.fillStyle = g
    x.fillRect(0, H - d, W, d)
    x.globalCompositeOperation = 'source-over'
  }

  let clock = still ? 1e9 : 0, risen = false, raf = 0, last = 0, off = false, dead = false
  const frame = (dt) => { paint(dt); if (!still && (dark || risen)) foot(ctx) }
  const paint = (dt) => {
    clock += dt
    ctx.globalCompositeOperation = 'source-over'
    ctx.clearRect(0, 0, W, H)
    ctx.globalAlpha = 1
    if (!risen) {
      if (clock >= riseEnd) { risen = true; drawBase() } else {
        for (const s of strands) {
          const p = flight(clamp((clock - s.at) / RISE))
          if (p <= 0) continue
          ctx.globalAlpha = 1
          ctx.strokeStyle = s.line; ctx.lineWidth = dark && !s.main ? 0.75 : 1
          stroke(ctx, s, Math.max(1, Math.round(p * (s.n - 1))))
          if (p < 1 && s.main) { // its head, bright while it climbs
            ctx.globalCompositeOperation = dark ? 'lighter' : 'source-over'
            light(s, p * s.total, 130 * k, 0.9)
            ctx.globalCompositeOperation = 'source-over'
          }
        }
      }
    }
    if (still) return
    if (dark) ctx.globalCompositeOperation = 'lighter'
    const warm = smooth(riseEnd - 0.5, riseEnd + 0.9, clock)
    if (warm > 0) for (const s of strands) {
      s.t += dt
      if (s.t >= s.period) { s.t -= s.period; reroll(s) }
      if (s.t >= s.dur) continue
      const u = s.t / s.dur
      light(s, (0.45 * u + 0.55 * u * u) * (s.total + s.len), s.len, s.amp * warm)
    }
    if (pointer) {
      const on = pointer.on && pointer.y > -R && pointer.y < H + R ? 1 : 0
      lens += (on - lens) * Math.min(1, dt * 2.4)
      if (on) { const f = lens < 0.02 ? 1 : Math.min(1, dt * 6); lx += (pointer.x - lx) * f; ly += (pointer.y - ly) * f }
      drawLens()
    }
  }
  const tick = (now) => {
    raf = 0
    if (dead || off || document.hidden) return
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 0 // a hitch pauses instead of jumping
    last = now
    frame(dt)
    raf = requestAnimationFrame(tick)
  }
  const wake = () => { if (dead || off || document.hidden || still) return; if (!raf) { last = 0; raf = requestAnimationFrame(tick) } }
  if (still) frame(0)
  else { document.addEventListener('visibilitychange', wake); wake() }
  return {
    pause: (v) => { off = !!v; if (off) { cancelAnimationFrame(raf); raf = 0 } else wake() },
    stop: () => { dead = true; cancelAnimationFrame(raf); document.removeEventListener('visibilitychange', wake); baseEl.remove(); lightEl.remove() },
  }
}
