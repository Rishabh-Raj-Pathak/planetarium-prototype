// Behavioral twins: the comments, on one canvas, and where the scroll is in the story.
//
// Dev notes (Figma 2338:7094): "the section pins, one beat at a time: surveys ask, people say one thing, behavior
// answers (comments pour into one audience), the twin answers". The pour follows the scroll itself, both ways, on the
// curves "Why teams test" was approved with (whyMotion.js); once it is under way the comments keep coming on their
// own, so beats 3 and 4 hold a live stream and never an empty sky.
//   dark   1,186 dots (whyDots.json, the old section's clusters, 40 px up)
//   light  the same four topics as words of letters, the light page's own material (Figma 2338:13591)
// This file writes the canvas, the topic pills and the waiting dot; the beats play in twins.css on data-beat.
import DOTS from '../components/whyDots.json'
import { bezier } from '../components/tripEase.js'
import { clamp, scrollY, seeded, smooth } from './util.js'

export const PIN = 310 // vh of scroll the section holds the screen for
const POUR = [104, 176]
const BEATS = [58, 0.56, 232] // vh, pour, vh: where beats 2, 3 and 4 begin
export const GO = [8, 76, 196, 268] // where a phrase's click glides to, vh
const ARRIVE = -38

const lut = (fn, n = 512) => { const t = new Float32Array(n + 1); for (let i = 0; i <= n; i++) t[i] = fn(i / n); return (x) => (x <= 0 ? 0 : x >= 1 ? 1 : t[Math.round(x * n)]) }
const reveal = lut(bezier(0.16, 1, 0.3, 1)), path = lut(bezier(0.38, 0, 0.62, 1)), travel = lut(bezier(0.45, 0, 0.25, 1))
const GATHER = 2.2, BW = 0.6, PW = 0.4 // s, and the share of each journey one comment takes
const AREA = { x: 180, y: 150, w: 1240, h: 520 } // the canvas, in frame px

// where the streams come in to the audience, per topic: three lanes each (direction from the node, length)
const LANES = [
  [[-1, -0.1, 224], [-1, -0.17, 184], [-1, -0.27, 146]],
  [[-0.45, -1, 156], [-0.24, -1, 136], [-0.04, -1, 116]],
  [[0.6, -0.8, 176], [0.75, -0.66, 152], [0.9, -0.44, 130]],
  [[-1, -0.22, 172], [-1, -0.36, 142], [-0.9, -0.52, 112]],
]
const LIGHT_LANES = [
  [[-0.72, -0.7, 150], [-0.82, -0.58, 130], [-0.9, -0.44, 112]],
  [[0.02, -1, 170], [0.12, -1, 150], [0.22, -1, 130]],
  [[0.74, -0.67, 170], [0.82, -0.57, 150], [0.9, -0.44, 130]],
  [[-0.62, -0.78, 90], [-0.74, -0.66, 80], [-0.84, -0.52, 70]],
]
const LETTERS = [
  [590, 309, '46,169,216', `     E      S VI    H
  A IN  TH S       T
         EM   H         SE
P    W  O G  SE D I   R C
  S N  IT  RECIPE PL   SA
RE IPE P S  SAVING T IS  W
     NG THIS   HA  TE P  H
        T  P  H W   NG
  R      NG  SEN     HOR
      I    ECI E  L`],
  [880, 229, '47,134,246', `   R        L    ND
               D  L
    D GLA       T     SA
    S   T  SA T  ARLY
 AL  E RLY  SEA  FIR T
  E R FIRST  LOW A D  L
  L W AN   LO   DEGL  E
LO    EG A E  RE T  T
   R S  I    A T  AR`],
  [1095, 354, '85,96,240', `K          G  D   A
        D   T  W
          K  S AT
    ATE  T  K EPER
   E ER  S  GOOD    D
 GO D  MA E    TWICE
 I   W CE  KI S ATE I
 IDS A E     KEE
  KEE     SO GOOD    DE
   OOD    D  IT  W C`],
  [800, 464, '138,107,255', `   BU       A  M
          K  S    T   C
  S    THE   E M  GF F
   AM  GF FLOUR  NO    T
      NO BUTTER  OAT  I
TT    OAT MILK OK  S A
 LK O    WA  TH     AM
   H  C`],
]
const SIZE = [[260, 150], [240, 130], [230, 140], [240, 120]]

function build(dark) {
  const node = dark ? { x: 816, y: 642 } : { x: 720, y: 624 }
  const drift = dark ? [-240, -240, -240, -240] : [-196, -206, -160, -270]
  const lanes = dark ? LANES : LIGHT_LANES
  let raw, pal
  if (dark) {
    pal = DOTS.pal
    raw = DOTS.dots.map(([x, y, s, c, p, a]) => ({ x, y: y - 40, s, c, p, a: (a / 100) * 0.82 }))
  } else {
    pal = LETTERS.map((l) => l[2])
    raw = []
    LETTERS.forEach(([x0, y0, , text], c) => {
      const [w, h] = SIZE[c]
      text.split('\n').forEach((line, row) => [...line.matchAll(/\S+/g)].forEach((word) => { // a word travels whole
        const ch = word[0], x = x0 + (word.index + (ch.length - 1) / 2) * 10 + 3, y = y0 + row * 14 + 7
        const d = Math.hypot((x - x0 - w / 2) / (w / 2), (y - y0 - h / 2) / (h / 2)) // Figma's mask: solid, .85 half way, gone at the edge
        const a = d < 0.5 ? 1 - 0.3 * d : d < 0.8 ? 0.85 - ((d - 0.5) / 0.3) * 0.5 : Math.max(0, 0.35 * (1 - (d - 0.8) / 0.2))
        if (a > 0.03) raw.push({ x, y, ch, c, p: c, a: a * 0.9, s: 10 })
      }))
    })
  }
  const C = [0, 1, 2, 3].map((c) => {
    const m = raw.filter((d) => d.c === c), x = m.reduce((s, d) => s + d.x, 0) / m.length, y = m.reduce((s, d) => s + d.y, 0) / m.length
    return { x, y, r: Math.sqrt(m.reduce((s, d) => s + (d.x - x) ** 2 + (d.y - y) ** 2, 0) / m.length) }
  })
  const far = Math.max(...raw.map((d) => Math.hypot(d.x + drift[d.c] - node.x, d.y - node.y)))
  const list = raw.map((d, i) => {
    const r = seeded(i * 7919 + 13), k = C[d.c], dx = d.x - k.x, dy = d.y - k.y, dist = Math.hypot(dx, dy)
    const ang = Math.atan2(dy, dx) + (r() - 0.5) * 0.9, out = 18 + dist * 0.34 + r() * 30
    const [lx, ly] = lanes[d.c][0], across = (dx * -ly + dy * lx) / Math.hypot(lx, ly)
    const [ax, ay, len] = lanes[d.c][across < -0.35 * k.r ? 0 : across > 0.35 * k.r ? 2 : 1]
    const al = Math.hypot(ax, ay), L = len * (0.92 + r() * 0.16), side = (r() - 0.5) * (dark ? 8 : 26)
    return {
      ...d, rgb: pal[d.p],
      gx: d.x + Math.cos(ang) * out, gy: d.y + Math.sin(ang) * out, bd: r() * 0.3 + (dist / (k.r * 2.4)) * 0.1,
      p2x: node.x + (ax / al) * L - (ay / al) * side, p2y: node.y + (ay / al) * L + (ax / al) * side,
      ex: node.x - (ax / al) * 6 + (r() - 0.5) * 6, ey: node.y - (ay / al) * 6 + (r() - 0.5) * 5,
      drop: (dark ? 46 : 26) + r() * (dark ? 50 : 30),
      pd: 0.48 * (Math.hypot(d.x + drift[d.c] - node.x, d.y - node.y) / far) ** 0.9 + 0.12 * r(),
      lp: r(), lv: 1 / (6.5 + r() * 4.5), // its place on the live stream, and how long one trip takes
      w1: 0.35 + r() * 0.45, w2: 0.3 + r() * 0.45, w3: 0.6 + r(), f1: r() * 6.28, f2: r() * 6.28, f3: r() * 6.28,
    }
  })
  list.sort((a, b) => a.p - b.p)
  return { node, drift, list }
}

export function startTwins({ root, canvas, sc, geo, dark, still, onBeat }) {
  const ctx = canvas.getContext('2d')
  const { node, drift, list } = build(dark)
  const topics = [...root.querySelectorAll('.tw-topic')], waiting = root.querySelector('.tw-waiting')
  let k = 1, atlas = null, raf = 0, last = 0, on = false, dead = false
  let x = 0, bloom = still ? 1 : 0, level = 0.56, beat = 0, clock = 0, drawn = 0, blank = false

  // the letters, drawn once at this size and stamped from there
  const CELL = 14
  const stamp = () => {
    if (dark) return
    const words = [...new Set(list.map((d) => d.ch))], at = {}, c = document.createElement('canvas')
    let wide = 0
    words.forEach((word) => { at[word] = wide; wide += word.length * 10 + 4 })
    c.width = Math.ceil(wide * k); c.height = Math.ceil(4 * CELL * k)
    const g = c.getContext('2d')
    g.scale(k, k)
    g.font = '500 10px "Geist Mono", ui-monospace, monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'
    LETTERS.forEach((l, row) => { g.fillStyle = `rgb(${l[2]})`; words.forEach((word) => [...word].forEach((ch, i) => g.fillText(ch, at[word] + 7 + i * 10, (row + 0.5) * CELL))) })
    list.forEach((d) => { d.sx = at[d.ch] * k; d.sw = (d.ch.length * 10 + 4) * k })
    atlas = c
  }
  const resize = () => {
    const r = canvas.getBoundingClientRect()
    if (!r.width) return
    const dpr = Math.min(2, window.devicePixelRatio || 1), w = Math.round(r.width * dpr), h = Math.round(r.height * dpr)
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h }
    k = w / AREA.w
    stamp()
    draw()
    wake()
  }

  const put = (d, px, py, a, turn, size = 1) => {
    if (a < 0.012) return
    ctx.globalAlpha = Math.min(1, a)
    if (dark) {
      const s = Math.max(1, Math.round(d.s * size * k))
      ctx.fillRect(Math.round((px - AREA.x - d.s / 2) * k), Math.round((py - AREA.y - d.s / 2) * k), s, s)
      return
    }
    const h = CELL * k, w = d.sw, sy = d.c * h
    if (turn) { const c = Math.cos(turn), s = Math.sin(turn); ctx.setTransform(c, s, -s, c, (px - AREA.x) * k, (py - AREA.y) * k); ctx.drawImage(atlas, d.sx, sy, w, h, -w / 2, -h / 2, w, h) }
    else { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(atlas, d.sx, sy, w, h, Math.round((px - AREA.x) * k - w / 2), Math.round((py - AREA.y) * k - h / 2), w, h) }
  }
  // a comment on its way in: x, y and the way it is heading, at t of its trip
  const O = [0, 0, 0]
  const along = (d, x0, y0, t) => {
    const e = path(t), m = 1 - e
    const ax = x0 + (node.x - x0) * 0.16, ay = y0 + (node.y - y0) * 0.16 + d.drop
    O[0] = m * m * m * x0 + 3 * m * m * e * ax + 3 * m * e * e * d.p2x + e * e * e * d.ex
    O[1] = m * m * m * y0 + 3 * m * m * e * ay + 3 * m * e * e * d.p2y + e * e * e * d.ey
    if (!dark) {
      const tx = m * m * (ax - x0) + 2 * m * e * (d.p2x - ax) + e * e * (d.ex - d.p2x), ty = m * m * (ay - y0) + 2 * m * e * (d.p2y - ay) + e * e * (d.ey - d.p2y)
      let a = Math.atan2(ty, tx)
      if (a > Math.PI / 2) a -= Math.PI; else if (a < -Math.PI / 2) a += Math.PI
      O[2] = a * smooth(0.04, 0.3, t)
    }
  }
  const trip = (d, x0, y0, t, a) => {
    const lit = Math.min(1, a * (1 + (dark ? 0.6 : 0.2) * Math.sin(Math.PI * t))) * (1 - smooth(0.8, 0.95, t))
    if (lit < 0.012) return
    if (dark) for (let g = 2; g > 0; g--) { const tg = t - g * 0.032; if (tg > 0) { along(d, x0, y0, tg); put(d, O[0], O[1], lit * (g === 1 ? 0.42 : 0.17)) } }
    along(d, x0, y0, t)
    put(d, O[0], O[1], lit, O[2])
  }

  function draw() {
    ctx.setTransform(1, 0, 0, 1, 0, 0)
    ctx.globalAlpha = 1
    if (bloom <= 0) { if (!blank) ctx.clearRect(0, 0, canvas.width, canvas.height); blank = true; return }
    blank = false
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    if (!dark && !atlas) return
    const T = clock, go = travel(clamp(x / 0.5)), live = smooth(0.4, 0.62, x), scrub = 1 - smooth(0.5, 0.66, x)
    let ink = ''
    for (const d of list) {
      if (dark && d.rgb !== ink) { ink = d.rgb; ctx.fillStyle = ink }
      const D = drift[d.c]
      let a = d.a * level * (dark ? 0.84 + 0.16 * Math.sin(T * d.w3 + d.f3) : 0.88 + 0.12 * Math.sin(T * d.w3 + d.f3))
      if (scrub > 0.01) {
        const t = (x - d.pd) / PW
        let px = d.x, py = d.y, b = a * scrub
        if (bloom < 1) {
          const u = clamp((bloom - d.bd) / BW), e = reveal(u)
          px = d.gx + (d.x - d.gx) * e; py = d.gy + (d.y - d.gy) * e; b *= smooth(0, 0.55, u)
        }
        px += D * go
        const rest = (t > 0 ? 1 - smooth(0, 0.18, t) : 1) * (dark ? 0.9 : 0)
        if (rest) { px += Math.sin(T * d.w1 + d.f1) * rest; py += Math.cos(T * d.w2 + d.f2) * rest }
        if (t <= 0) put(d, px, py, b, 0); else if (t < 0.95) trip(d, px, py, t, b)
      }
      if (live > 0.01) {
        const t = (d.lp + T * d.lv) % 1
        trip(d, d.x + D, d.y, t * 0.96, a * live * smooth(0, 0.16, t))
      }
    }
    ctx.setTransform(1, 0, 0, 1, 0, 0)
  }

  const wrote = new WeakMap()
  const set = (el, v, o) => { const was = wrote.get(el); if (was && was[0] === v && was[1] === o) return; wrote.set(el, [v, o]); el.style.transform = v; if (o != null) el.style.opacity = o }
  function update(now, dt) {
    const P = ((scrollY(sc, now) - geo.top) / geo.V) * 100
    const was = x
    x = clamp((P - POUR[0]) / (POUR[1] - POUR[0]))
    if (still) x = P >= (POUR[0] + POUR[1]) / 2 ? 1 : 0
    const n = P >= BEATS[2] - (beat >= 4 ? 4 : 0) ? 4 : x >= BEATS[1] - (beat >= 3 ? 0.08 : 0) ? 3 : P >= BEATS[0] - (beat >= 2 ? 4 : 0) ? 2 : P >= ARRIVE ? 1 : beat ? 1 : 0
    if (n !== beat) { beat = n; onBeat(n) }
    const bw = bloom
    if (beat) bloom = Math.min(1, bloom + dt / GATHER)
    const want = beat === 4 ? 0.32 : beat >= 2 ? 1 : 0.56
    if (still) level = want; else level += (want - level) * Math.min(1, dt * 5)
    if (!still) clock += dt * (beat === 4 ? 0.6 : 1)
    else clock = 3
    const moving = was !== x || bw !== bloom || Math.abs(want - level) > 0.004
    if (moving || now - drawn > 30 || x > 0.35) { draw(); drawn = now }
    const go = travel(clamp(x / 0.5)), off = 1 - smooth(0.04, 0.3, x)
    topics.forEach((t, i) => set(t, `translate3d(${(drift[i] * go).toFixed(1)}px,0,0)`, off.toFixed(3)))
    if (waiting) set(waiting, `scale(${(1 + 0.7 * smooth(0.15, 0.5, x)).toFixed(3)})`, null)
    return !still || moving
  }
  const tick = (now) => {
    raf = 0
    if (dead || !on || document.hidden) return
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60
    last = now
    if (update(now, dt)) raf = requestAnimationFrame(tick); else last = 0
  }
  function wake() { if (!raf && on && !dead) { last = 0; raf = requestAnimationFrame(tick) } }
  const io = new IntersectionObserver((es) => { on = es[es.length - 1].isIntersecting; wake() })
  io.observe(root)
  sc.addEventListener('scroll', wake, { passive: true })
  document.addEventListener('visibilitychange', wake)
  resize()
  if (!dark) document.fonts?.load('500 10px "Geist Mono"').then(() => { if (!dead) { stamp(); draw() } })
  return { resize, stop: () => { dead = true; cancelAnimationFrame(raf); io.disconnect(); sc.removeEventListener('scroll', wake); document.removeEventListener('visibilitychange', wake) } }
}
