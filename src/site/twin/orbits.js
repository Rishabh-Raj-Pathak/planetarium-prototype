import { picture } from '../../again.js'
import { clamp, scrollY, scrollerOf, seeded, smooth, watch } from '../../homepage/util.js'

/* The hero's twins (Figma 47:3957 light, 47:7172 dark). Three orbits around the question; every twin rides its own and
   leaves a line of light where it has been. Inner and outer rings turn one way, the middle one the other, as the
   trails are drawn. Size, trail and strength come from how near a twin is, so the frame's ten are only one moment of it.
   One canvas: arcs with a conic gradient, faces as small sprites, nothing blurred live. */

const INK = '20,14,92', NIGHT = '5,8,20'
// id, disc colour, trail in light, trail in dark
const WHO = {
  p13: ['#1fd8ff', '#84eaff', '#1fd8ff'], p9: ['#2aa8ff', '#8acfff', '#2aa8ff'], p8: ['#c3b5ff', '#ded6ff', '#c3b5ff'], p14: ['#7b61ff', '#b6a8ff', '#7b61ff'],
  p1: ['#2aa8ff', '#8acfff', '#2aa8ff'], p7: ['#a9e4ff', '#d0f0ff', '#a9e4ff'], p2: ['#ff4fd8', '#ff9eea', '#ff4fd8'], p3: ['#3a49ff', '#939bff', '#3a49ff'],
  p5: ['#1fd8ff', '#84eaff', '#1fd8ff'], p20: ['#f7a8f0', '#fbcff7', '#f7a8f0'], p16: ['#c3b5ff', '#ded6ff', '#c3b5ff'], p19: ['#2aa8ff', '#8acfff', '#2aa8ff'],
}
// rings: half axes, direction, degrees a second, and each twin's place in the frame. The last two of the outer ring wait off screen.
const DESK = [
  { rx: 560, ry: 244, dir: -1, v: 1.2, at: { p8: -152.3, p14: -25.5, p1: 159.9, p7: 22.1 } },
  { rx: 690, ry: 300, dir: 1, v: 1, at: { p13: -120.1, p9: -57.9, p2: 131.9, p3: 53.9 } },
  { rx: 840, ry: 366, dir: -1, v: 0.8, at: { p5: 109.9, p20: 72, p16: 202, p19: -32 }, front: true },
]
const COMPACT = [
  { rx: 236, ry: 128, dir: -1, v: 2.2, at: { p8: 52, p14: 142, p1: 232, p7: 322 } },
  { rx: 330, ry: 204, dir: 1, v: 1.7, at: { p3: 78, p13: 168, p9: 258, p16: 348 } },
  { rx: 430, ry: 296, dir: -1, v: 1.4, at: { p5: 104, p20: 68, p2: 196, p19: 286 } },
]
// by height from the centre: width of the disc, its strength, the trail's strength, the trail's length in degrees
const NEAR = [[-366, 40, 0.8, 0.6, 18], [-256, 43, 0.82, 0.635, 19.4], [-109, 46, 0.86, 0.705, 23.4], [88, 60, 0.94, 0.84, 31.5], [232, 83, 0.975, 0.915, 35.8], [347, 102, 1, 0.94, 37.4], [420, 108, 1, 0.95, 38]]
const near = (y) => {
  let i = 1
  while (i < NEAR.length - 1 && y > NEAR[i][0]) i++
  const a = NEAR[i - 1], b = NEAR[i], t = clamp((y - a[0]) / (b[0] - a[0]))
  return a.map((v, k) => v + (b[k] - v) * t)
}
// under the text the inner rings pass close to each other: their discs stop growing there
const width = (n, y, d) => (n === 0 && y > 88 ? 60 + (y - 88) * 0.05 : n === 1 && y > 232 ? 83 + (y - 232) * 0.08 : d)
const rgb = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16))
const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t)).join(',')
const D = Math.PI / 180
const settle = (t, w) => (t <= 0 ? 0 : 1 - (1 + w * t) * Math.exp(-w * t)) // critically damped, no overshoot

export function startOrbits(host, { W, H, cx, cy, k, sx = 1, compact, dark, still, from = 0 }) {
  const cv = document.createElement('canvas'), dpr = Math.min(2, window.devicePixelRatio || 1)
  cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.cssText = `position:absolute;left:0;top:0;width:${W}px;height:${H}px`
  host.append(cv)
  const g = cv.getContext('2d'), sc = scrollerOf(host), r = seeded(7)
  const rings = compact ? COMPACT : DESK
  const twins = rings.flatMap((ring, n) => Object.entries(ring.at).map(([id, at]) => ({ id, ring, n, at, wait: 0.08 * n + r() * 0.24, faces: [], tint: rgb(WHO[id][dark ? 2 : 1]), hue: rgb(WHO[id][0]) })))
  const size = compact ? 0.74 : 1

  // a face on its glass disc, painted once at two sizes; the small one keeps far twins crisp
  const paint = (t, img) => {
    t.faces = [size > 0.9 ? 112 : 88, 56].map((w) => {
      const c = document.createElement('canvas'), px = Math.ceil(w * k * dpr)
      c.width = c.height = px
      const q = c.getContext('2d')
      q.scale(px, px); q.imageSmoothingQuality = 'high'
      q.beginPath(); q.arc(0.5, 0.5, 0.5, 0, 7); q.clip()
      q.fillStyle = WHO[t.id][0]; q.fillRect(0, 0, 1, 1)
      if (img) q.drawImage(img, 0, 0, 1, 1)
      let f = q.createLinearGradient(0, 0, 0, 1)
      f.addColorStop(dark ? 0.42 : 0.45, `rgba(${dark ? NIGHT : INK},0)`); f.addColorStop(1, `rgba(${dark ? NIGHT : INK},${dark ? 0.42 : 0.24})`); q.fillStyle = f; q.fillRect(0, 0, 1, 1)
      f = q.createRadialGradient(0.34, 0.26, 0, 0.34, 0.26, 0.44)
      f.addColorStop(0, `rgba(255,255,255,${dark ? 0.4 : 0.42})`); f.addColorStop(0.55, 'rgba(255,255,255,0.085)'); f.addColorStop(1, 'rgba(255,255,255,0)'); q.fillStyle = f; q.fillRect(0, 0, 1, 1)
      q.save(); q.translate(0.33, 0.22); q.rotate(-40 * D); q.scale(0.181, 0.08)
      f = q.createRadialGradient(0, 0, 0, 0, 0, 1); f.addColorStop(0, 'rgba(255,255,255,0.74)'); f.addColorStop(1, 'rgba(255,255,255,0)'); q.fillStyle = f; q.fillRect(-1, -1, 2, 2); q.restore()
      f = q.createLinearGradient(0.1, 0.1, 0.9, 0.9)
      f.addColorStop(0.1, `rgba(255,255,255,${dark ? 0.5 : 0.7})`); f.addColorStop(0.55, `rgba(255,255,255,${dark ? 0.06 : 0.1})`); f.addColorStop(1, `rgba(${t.tint.join(',')},0.32)`)
      q.strokeStyle = f; q.lineWidth = 2 / w; q.beginPath(); q.arc(0.5, 0.5, 0.5, 0, 7); q.stroke()
      return c
    })
  }
  // what a disc throws: a soft shadow on the light page, its own colour as light on the dark one
  const cast = (c) => {
    const s = document.createElement('canvas'); s.width = s.height = 192
    const q = s.getContext('2d'), f = q.createRadialGradient(96, 96, dark ? 40 : 34, 96, 96, dark ? 84 : 90)
    if (dark) { f.addColorStop(0, `rgba(${c},0.34)`); f.addColorStop(0.3, `rgba(${c},0.19)`); f.addColorStop(0.62, `rgba(${c},0.06)`); f.addColorStop(1, `rgba(${c},0)`) }
    else { f.addColorStop(0, `rgba(${INK},0.3)`); f.addColorStop(0.34, `rgba(${INK},0.2)`); f.addColorStop(0.66, `rgba(${INK},0.06)`); f.addColorStop(1, `rgba(${INK},0)`) }
    q.fillStyle = f; q.fillRect(0, 0, 192, 192)
    return s
  }
  const shade = dark ? null : cast()
  for (const t of twins) {
    paint(t); t.cast = shade || cast(t.hue.join(','))
    picture(`/site/people/${t.id}.webp`).then((im) => { if (im && !dead) { paint(t, im); if (still || !on) draw(performance.now()) } })
  }

  const px = (R, a) => R.rx * sx * Math.cos(a), py = (R, a) => R.ry * Math.sin(a)
  // white by height: each ring appears out of the far side and is brightest where it is nearest
  const LINE = [[0, 0], [0.3, 0.05], [0.5, 0.14], [0.75, 0.22], [1, 0.3]], LINE_D = [[0, '120,220,255', 0], [0.3, '70,130,255', 0.02], [0.5, '70,130,255', 0.07], [0.75, '120,220,255', 0.12], [1, '236,248,255', 0.18]]
  const lines = rings.map((R) => { const f = g.createLinearGradient(0, -R.ry, 0, R.ry); if (dark) LINE_D.forEach(([p, c, a]) => f.addColorStop(p, `rgba(${c},${a})`)); else LINE.forEach(([p, a]) => f.addColorStop(p, `rgba(255,255,255,${a})`)); return f })

  let extra = 0, lastY = null, t0 = 0, clock = from
  function draw(now) {
    const t = still ? 99 : clock
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H); g.translate(cx, cy); g.scale(k, k)
    rings.forEach((R, i) => {
      g.globalAlpha = still ? 1 : smooth(0, 0.9, t - i * 0.08)
      g.strokeStyle = lines[i]; g.beginPath(); g.ellipse(0, 0, R.rx * sx, R.ry, 0, 0, 7)
      if (dark) { g.save(); g.globalAlpha *= 0.4; g.lineWidth = 4; g.stroke(); g.restore() }
      g.lineWidth = 1; g.stroke()
    })
    const list = []
    for (const w of twins) {
      const R = w.ring, s = still ? 1 : settle(t - w.wait, 3.4), lag = still ? 1 : settle(t - w.wait, 2.3), span = 66 - w.n * 10
      const a = (w.at + R.dir * (-span * (1 - s) + (still ? 0 : R.v * t * s + extra * R.v))) * D, y = py(R, a), n = near(compact ? (y / R.ry) * [150, 250, 350][w.n] : y)
      const far = compact ? smooth(0.12, 0.34, Math.sin(a)) : R.front ? smooth(-80, 40, y) : smooth(-297, -262, y)
      const show = far * (still ? 1 : smooth(0, 0.35, t - w.wait))
      if (show <= 0.004) continue
      const tail = a - R.dir * (n[4] * Math.min(1, s * 1.4) + span * (s - lag)) * D
      list.push({ w, a, tail, x: px(R, a), y, d: (compact ? n[1] : width(w.n, y, n[1])) * size * (still ? 1 : 0.6 + 0.4 * s), y0: y, o: n[2] * show, l: n[3] * show, R })
    }
    // twins on neighbouring orbits lean apart as they pass, so two faces never overlap; the line stays under both
    if (!compact) for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) {
      const p = list[i], q = list[j]
      if (p.w.n === q.w.n) continue
      const room = (p.d + q.d) / 2 + 28, dx = Math.abs(p.x - q.x) / (room * 1.25), gap = Math.abs(p.y0 - q.y0)
      if (dx >= 1 || gap >= room) continue
      const push = ((room - gap) / 2) * 0.5 * (1 + Math.cos(Math.PI * dx)), s = p.y0 < q.y0 ? -1 : 1
      p.y += push * s; q.y -= push * s
    }
    list.sort((p, q) => p.y0 - q.y0)
    // the trails: one arc each, coloured along the way by a conic gradient round the orbit's centre
    g.globalCompositeOperation = dark ? 'lighter' : 'source-over'
    for (const p of list) {
      const { R, w } = p, A = Math.atan2(py(R, p.tail), px(R, p.tail)), B = Math.atan2(p.y0, p.x), dir = R.dir
      const sweep = (((dir > 0 ? B - A : A - B) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI)
      if (sweep < 0.002) continue
      const f = g.createConicGradient(dir > 0 ? A : B, 0, 0), T = (sweep + 0.002) / (2 * Math.PI)
      const put = (u, c, o) => f.addColorStop(clamp((dir > 0 ? u : 1 - u) * T), `rgba(${c},${o})`)
      const end = dark ? [236, 248, 255] : [255, 255, 255], stops = [[0, w.tint.join(','), 0], [0.45, w.tint.join(','), 0.26], [0.85, mix(w.tint, end, dark ? 0.4 : 0.5), 0.78], [1, end.join(','), 1]]
      ;(dir > 0 ? stops : stops.slice().reverse()).forEach((q) => put(...q))
      f.addColorStop(Math.min(1, T + 0.0005), `rgba(${end.join(',')},0)`)
      g.strokeStyle = f; g.beginPath(); g.ellipse(0, 0, R.rx * sx, R.ry, 0, p.tail, p.a, dir < 0)
      const wide = smooth(-60, 120, p.y0)
      for (const [lw, o] of [[15, 0.06 * wide], [9, 0.1 * wide], [4.5, 0.3], [1.25 + 0.25 * wide, 1]]) { if (o < 0.004) continue; g.globalAlpha = p.l * o; g.lineWidth = lw; g.stroke() }
    }
    g.globalCompositeOperation = 'source-over'
    for (const p of list) {
      const { w, x, y, d } = p, h = d / 2
      g.globalAlpha = p.o
      const c = dark ? d + 46 : (d + 6) * 1.42
      g.drawImage(w.cast, x - c / 2, y - c / 2 + (dark ? 0 : 4 + d * 0.08), c, c)
      if (!dark) { g.fillStyle = 'rgba(255,255,255,0.92)'; g.beginPath(); g.arc(x, y, h + 3 * size, 0, 7); g.fill() }
      const face = w.faces[d > 58 ? 0 : 1]
      g.drawImage(face, x - h, y - h, d, d)
      // where the trail lands: the rim catches its light, and a little of it leaves on the other side
      const R = p.R, rim = h + (dark ? 0 : 3 * size), step = rim / Math.hypot(R.rx * sx * Math.sin(p.a), R.ry * Math.cos(p.a))
      const ex = px(R, p.a - R.dir * step) - x, ey = py(R, p.a - R.dir * step) - y, el = rim / Math.hypot(ex, ey), jx = ex * el, jy = ey * el
      g.globalCompositeOperation = 'lighter'
      for (const [q, o] of [[1, 1], [-1, 0.24]]) {
        const f = g.createRadialGradient(x + jx * q, y + jy * q, 0, x + jx * q, y + jy * q, rim), m = mix(w.tint, [255, 255, 255], 0.2)
        f.addColorStop(0, `rgba(255,255,255,${o})`); f.addColorStop(0.3, `rgba(${m},${0.6 * o})`); f.addColorStop(1, `rgba(${m},0)`)
        g.strokeStyle = f; g.beginPath(); g.arc(x, y, rim, 0, 7)
        g.globalAlpha = p.l * 0.3; g.lineWidth = 5; g.stroke()
        g.globalAlpha = p.l; g.lineWidth = 1.5; g.stroke()
      }
      if (d > 52 * size) { // the flare where line meets rim
        g.save(); g.translate(x + jx * 1.02, y + jy * 1.02); g.rotate(Math.atan2(jy, jx)); g.scale(d * 0.11, d * 0.075)
        const f = g.createRadialGradient(0, 0, 0, 0, 0, 1); f.addColorStop(0, 'rgba(255,255,255,0.8)'); f.addColorStop(0.45, `rgba(${w.tint.join(',')},0.36)`); f.addColorStop(1, `rgba(${w.tint.join(',')},0)`)
        g.globalAlpha = p.l * smooth(52 * size, 70 * size, d); g.fillStyle = f; g.fillRect(-1, -1, 2, 2); g.restore()
      }
      g.globalCompositeOperation = 'source-over'
    }
    g.globalAlpha = 1
  }

  let raf = 0, on = true, dead = false
  const tick = (now) => {
    raf = requestAnimationFrame(tick)
    const dt = Math.min(0.1, Math.max(0, (now - t0) / 1000)); t0 = now; clock += dt
    const y = scrollY(sc, now); if (lastY !== null) extra += (y - lastY) * 0.014; lastY = y // scrolling turns the rings a little, both ways
    draw(now)
  }
  const go = (v) => { on = v; cancelAnimationFrame(raf); raf = 0; if (still || dead) return; if (v) { t0 = performance.now(); raf = requestAnimationFrame(tick) } }
  if (still) draw(0)
  const un = watch(host, go, '0px')
  return { time: () => clock, stop() { dead = true; un(); cancelAnimationFrame(raf); cv.remove() }, set(t) { cancelAnimationFrame(raf); clock = t; draw(0) } }
}
