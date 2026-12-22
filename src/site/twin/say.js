import { bezier } from '../../components/tripEase.js'
import { clamp, scrollY, seeded, watch } from '../../homepage/util.js'
import { createStory, springAt } from '../story.js'

/* Runs "Say and do" (Figma 47:4308 and 47:5288 light, 47:7516 and 47:8729 dark). One picture, moved by one number:
   the question shrinks into the survey card and comes back in the prompt box; what people said comes apart into the 65
   who said it, and the 26 who did it become the twin; the two people whose answers were wrong are the two whose posts
   show it. Coordinates are Figma's 1440 stage. */

export const PIN = 352
export const GO = [[30, 102], [134, 210], [242, 318]]
export const RAIL = { light: 888, dark: 944 }
const lerp = (a, b, t) => a + (b - a) * t
const flight = bezier(0.45, 0, 0.15, 1), sway = bezier(0.37, 0, 0.63, 1), out = (t) => 1 - (1 - t) ** 3, pen = bezier(0.45, 0.05, 0.35, 1)
const seg = (u, a, b, e = (t) => t) => e(clamp((u - a) / (b - a)))
const pop = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : springAt(t * 0.6, 0.34, 0.72))
const cubic = (p, t) => { const m = 1 - t, a = m * m * m, b = 3 * m * m * t, c = 3 * m * t * t, d = t * t * t; return [a * p[0] + b * p[2] + c * p[4] + d * p[6], a * p[1] + b * p[3] + c * p[5] + d * p[7]] }
// a curve as evenly spaced points: at(distance) gives x, y and the direction
function track(p, n = 60) {
  const P = [], L = [0]
  for (let i = 0; i <= n; i++) { P.push(cubic(p, i / n)); if (i) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])) }
  return { len: L[n], at(d) { let i = 1; while (i < n && L[i] < d) i++; const f = clamp((d - L[i - 1]) / Math.max(1e-4, L[i] - L[i - 1])), a = P[i - 1], b = P[i]; return [lerp(a[0], b[0], f), lerp(a[1], b[1], f), Math.atan2(b[1] - a[1], b[0] - a[0])] } }
}

const PLACE = {
  light: { d1: 0, d3: 0, c1: [80, 416], c2: [896, 424], chip: [670, 484], tag: { 3: [142, 386], 2: [1000, 400] }, posts: 1 },
  dark: { d1: 28, d3: 56, c1: [240, 548], c2: [800, 548], chip: [674, 446], tag: { 3: [236, 422], 1: [1100, 436] }, posts: 0 },
}
const TOPIC = [[424, 428], [694, 360], [914, 474], [468, 718]]
const SAID = [[[891, 472, 950, 472, 985, 512, 1048, 568], 'PRICE DOESN’T MATTER TO ME '], [[826, 584, 900, 584, 970, 584, 1040, 584], 'I’D DEFINITELY BUY THAT '], [[862, 696, 925, 696, 965, 664, 1046, 602], 'I ALWAYS READ THE LABEL ']]
// what people did, in Figma's letter blocks: centre, direction in degrees, width of the block, light and dark colour
const DID = [
  [627.2, 620.8, 56, 303, '#2ea9d8', '#7fe0ff', ['', '  P   A   I   D       E  X T', '   RA   FOR   TH  E EC', '   O   O NE    LE  A  KED  I', '  N    A    W   E  EK     RE', '    T    U  RNE      D']],
  [743.2, 586, 98, 318, '#2f86f6', '#5eabff', ['', '     TRI   ED    T      H', ' E        R   EFI L   L  O    N', '    C  E     BA   CK    T O', '   T HE     BIG    BO    T', '  T      L']],
  [882.4, 644, 144, 361, '#5560f0', '#8c96ff', [' B           A', '       C              K', '      O   N  T  HE  S  HE LF', '  1 4   F   OR DIS   H  SOA  P', '    W    AI TED    FOR     THE    S', '             A L E']],
  [679.4, 725.1, 41, 200, '#8a6bff', '#b096ff', ['', '          G   R', '  A BB ED   T  H  E', '  G R  E  EN ON  E', '      D  IDNT R  E', '  AD      T']],
]
// the 65 who said yes, light: 16 still leaving the card, 25 drifting off, 8 on their way down, 16 who did it
const LEAVE = [525, 574, 8, 500, 574, 8, 508, 574, 8, 614, 579, 8, 628, 594, 8, 511, 559, 8, 568, 572, 8, 507, 569, 6, 508, 559, 6, 627, 589, 6, 511, 575, 6, 632, 599, 6, 575, 588, 8, 535, 567, 8, 583, 583, 8, 572, 580, 8]
const DRIFT = [689, 543, 6, 750, 525, 6, 632, 488, 8, 698, 513, 6, 711, 539, 8, 664, 479, 8, 767, 507, 6, 699, 532, 8, 784, 518, 8, 655, 498, 8, 645, 526, 8, 723, 490, 8, 694, 506, 6, 854, 500, 8, 794, 536, 6, 703, 553, 6, 698, 547, 6, 814, 525, 6, 729, 518, 6, 645, 493, 6, 744, 531, 8, 660, 486, 6, 662, 533, 6, 751, 571, 8, 757, 529, 8]
const LANDED = [897, 702, 902, 714, 868, 709, 953, 703, 894, 719, 865, 718, 992, 705, 1013, 712, 901, 709, 892, 702, 979, 698, 915, 702, 862, 713, 837, 714, 878, 704, 966, 708]
const FALL = [668, 588, 720, 592, 790, 640, 900, 700]

const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16))
const ink = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a})`
const CX = 720, CY = 816 + 2880, R = 2880                 // the dark horizon

export function startSay({ root, canvas, sc, geo, dark, still }) {
  const $ = (k) => root.querySelector(`[data-k="${k}"]`)
  const L = PLACE[dark ? 'dark' : 'light'], story = createStory(GO), g = canvas.getContext('2d')
  const el = {}; root.querySelectorAll('[data-k]').forEach((x) => { el[x.dataset.k] = x })
  const heads = [0, 1, 2].map((i) => [...root.querySelectorAll(`[data-h="${i}"]`)]), rail = [...root.querySelectorAll('.sd-rail button')], lit = [...root.querySelectorAll('.sd-link i')]
  let raf = 0, on = false, last = 0, was = null, step = -1, clock = 0, flow = 0, arr = still ? 9 : 0, px = 1, size = {}, W = null, n65 = -1, n26 = -1, seen = still
  const put = (e, x, y, o = 1, k = 1) => { if (!e) return; const st = e.style; st.transform = `translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0)${k === 1 ? '' : ` scale(${k.toFixed(4)})`}`; st.opacity = o; st.visibility = o > 0.004 ? 'visible' : 'hidden' }

  const resize = () => {
    size = { w: canvas.offsetWidth, h: canvas.offsetHeight }
    px = Math.min(2, window.devicePixelRatio || 1)
    canvas.width = Math.round(size.w * px); canvas.height = Math.round(size.h * px)
    W = { would: el.q0.offsetWidth, you: el.you.offsetWidth, they: el.they.offsetWidth, rest: el.q1.offsetWidth }
  }
  resize()

  // ---- the letters people's answers turn into, and the dots they become ----
  const rnd = seeded(11), said = []
  SAID.forEach(([p, text], k) => {
    const tr = track(p), sp = 7.8, total = Math.max(tr.len, text.length * sp), reps = Math.round(total / (text.length * sp)) || 1
    for (let i = 0; i < text.length * reps; i++) { const c = text[i % text.length]; if (c === ' ') continue; said.push({ k, tr, c, d0: i * sp, total: text.length * reps * sp, off: 0, a: 1 }); if (rnd() < 0.3) said.push({ k, tr, c, d0: i * sp + 2, total: text.length * reps * sp, off: (rnd() < 0.5 ? -1 : 1) * (6 + rnd() * 3), a: 0.26 }) }
  })
  const dots = []
  for (let i = 0; i < LEAVE.length; i += 3) dots.push({ kind: 0, x: LEAVE[i], y: LEAVE[i + 1], r: LEAVE[i + 2] / 2 })
  for (let i = 0; i < DRIFT.length; i += 3) dots.push({ kind: 1, x: DRIFT[i], y: DRIFT[i + 1], r: DRIFT[i + 2] / 2 })
  for (let i = 0; i < 8; i++) dots.push({ kind: 2, p: i / 8, r: 2 })
  for (let i = 0; i < LANDED.length; i += 2) dots.push({ kind: 3, x: LANDED[i], y: LANDED[i + 1], r: 3 })
  dots.forEach((d) => { d.f = rnd() * 6.28; d.j = rnd(); d.v = 0.5 + rnd() * 0.6 })
  const fall = track(FALL)
  dots.forEach((d) => { if (d.kind === 2) [d.x, d.y] = fall.at((0.24 + d.p * 0.72) * fall.len) })
  // nearest letters go to the nearest people: sorted by height so no two paths cross far
  const order = said.map((_, i) => i).filter((i) => said[i].a === 1).sort((a, b) => said[a].k - said[b].k || said[a].d0 - said[b].d0)
  dots.forEach((d, i) => { d.from = said[order[(i * 7) % order.length]]; d.from.dot = d })
  said.forEach((l) => { l.j = rnd(); l.sx = 200 + rnd() * 1040; l.sy = 330 + rnd() * 420 })
  const did = DID.map(([cx, cy, deg, w, cl, cd, lines]) => ({ cx, cy: cy + L.d3, a: (deg * Math.PI) / 180, w, c: rgb(dark ? cd : cl), chars: lines.flatMap((t, r) => [...t].map((c, i) => [c, i * 10, (r - 2.5) * 14]).filter((x) => x[0] !== ' ')) }))

  // ---- small drawing tools ----
  const line = (f, w, c) => { g.lineWidth = w; g.strokeStyle = c; g.beginPath(); f(); g.stroke() }
  const wash = (x0, y0, x1, y1, st) => { const q = g.createLinearGradient(x0, y0, x1, y1); st.forEach(([o, c]) => q.addColorStop(clamp(o), c)); return q }
  const path = (p) => { g.moveTo(p[0], p[1]); g.bezierCurveTo(...p.slice(2)) }

  function drawSaid(u, a) {                                // step 1: the lines, the ports and the letters
    const y = L.d1, c = dark ? [255, 255, 255] : [28, 30, 74], f = dark ? 0.14 : 0.2, back = seg(u, 0, 0.42, pen)
    if (back < 1) {
      const t = seg(a, 0.2, 0.62, pen), b = seg(a, 0.58, 0.98, pen)
      g.strokeStyle = ink(c, f); g.lineWidth = 1
      const x0 = 269, stem = lerp(269, 480, t) - 0, cut = (r) => lerp(r, 0, back)
      g.beginPath(); g.moveTo(x0, 584 + y); g.lineTo(Math.min(stem, lerp(560, 269, back)), 584 + y); if (b > 0 && back < 1) { const e = lerp(480, 560, b); g.lineTo(Math.max(x0, Math.min(e, lerp(560, 269, back))), 584 + y) } g.stroke()
      const e = cut(b)
      if (e > 0.002 && back < 0.5) for (const s of [-1, 1]) { g.beginPath(); for (let i = 0; i <= 24; i++) { const [px_, py_] = cubic([480, 584, 520, 584, 520, 584 + s * 112, 560, 584 + s * 112], (i / 24) * b * (1 - back * 2)); if (i) g.lineTo(px_, py_ + y); else g.moveTo(px_, py_ + y) } g.stroke() }
    }
    const port = (x, py, o) => { if (o <= 0) return; g.globalAlpha = o; g.beginPath(); g.arc(x, py + y, 3 * lerp(0.5, 1, o), 0, 7); g.fillStyle = dark ? '#0e0e0e' : '#aeaec0'; g.fill(); if (dark) { g.lineWidth = 1; g.strokeStyle = '#5b5b5b'; g.stroke() } g.globalAlpha = 1 }
    const gone = 1 - seg(u, 0.1, 0.4)
    port(269, 584, seg(a, 0.16, 0.24) * (1 - seg(u, 0.3, 0.44)))
    ;[472, 584, 696].forEach((q, i) => { port(560, q, seg(a, 0.8 + i * 0.05, 0.98 + i * 0.05) * gone); port([891, 826, 862][i], q, seg(a, 1.06 + i * 0.12, 1.2 + i * 0.12) * gone) })
    // the letters stream into the copy; then they let go, and become the people who said it
    g.font = '500 10px "Geist Mono", monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'
    const front = [0, 1, 2].map((i) => seg(a, 1.12 + i * 0.12, 1.9 + i * 0.12, sway))
    for (const l of said) {
      const d = (l.d0 + flow) % l.total, t = d / l.tr.len
      if (t > 1 || t > front[l.k]) continue
      const [x, py, an] = l.tr.at(d), env = Math.sin(Math.PI * clamp(t)) ** 1.1, to = dark ? null : l.dot
      const e = seg(u, 0.02 + l.j * 0.16, 0.6 + l.j * 0.2), q = sway(e)
      let X = x - Math.sin(an) * l.off, Y = py + y + Math.cos(an) * l.off, al = env * 0.86 * l.a
      if (to) { al *= 1 - seg(e, 0.3, 0.62); X = lerp(X, to.gx ?? to.x, q); Y = lerp(Y, to.gy ?? to.y, q) } else { al *= 1 - seg(e, 0, dark ? 0.8 : 0.4); X = lerp(X, dark ? l.sx : X + 30, q); Y = lerp(Y, dark ? l.sy : Y - 24, q) }
      if (al < 0.01) continue
      g.save(); g.translate(X, Y); g.rotate(an * (1 - q)); g.fillStyle = ink(dark ? [166, 144, 255] : [138, 107, 255], al); g.fillText(l.c, 0, 0); g.restore()
    }
  }

  function drawDots(s, u, v) {                            // step 2, light: 39 drift away, 26 come down
    const k = seg(u, 0.5, 1) * (1 - seg(v, 0, 0.3))
    if (k > 0) {
      const w = seg(u, 0.5, 0.95, sway), x1 = lerp(668, 900, w)
      g.lineCap = 'round'
      line(() => path(FALL), 5, wash(668, 0, 900, 0, [[0, 'rgba(125,96,255,0)'], [0.42 * w, ink([47, 134, 246], 0.07 * k)], [0.98 * w, ink([255, 255, 255], 0.2 * k)], [w, 'rgba(255,255,255,0)']]))
      line(() => path(FALL), 1.5, wash(668, 0, 900, 0, [[0, 'rgba(125,96,255,0)'], [0.2 * w, ink([82, 112, 250], 0.3 * k)], [0.42 * w, ink([47, 134, 246], 0.75 * k)], [0.62 * w, ink([225, 240, 255], 0.95 * k)], [0.98 * w, ink([255, 255, 255], k)], [Math.min(1, w + 0.001), w < 1 ? 'rgba(255,255,255,0)' : ink([255, 255, 255], k)]]))
      void x1
      const lx = 920, ly = 706, q = g.createRadialGradient(0, 0, 0, 0, 0, 160)
      q.addColorStop(0, ink([255, 255, 255], 0.72 * k)); q.addColorStop(0.45, ink([191, 217, 255], 0.3 * k)); q.addColorStop(1, 'rgba(191,217,255,0)')
      g.save(); g.translate(lx, ly); g.scale(1, 0.225); g.fillStyle = q; g.fillRect(-160, -160, 320, 320); g.restore()
    }
    for (const d of dots) {
      const l = d.from, e = seg(u, 0.02 + l.j * 0.16, 0.6 + l.j * 0.2), q = sway(e), t = clock
      let x = d.x, y = d.y, a = seg(e, 0.3, 0.62), r = d.r
      if (d.kind === 2) { const p = (d.p + t * 0.055) % 1; [x, y] = fall.at((0.24 + p * 0.72) * fall.len); a *= Math.min(1, p * 8, (1 - p) * 10) } else if (d.kind < 2) { x += Math.sin(t * d.v + d.f) * (d.kind ? 3 : 1.6); y += Math.cos(t * d.v * 0.8 + d.f) * (d.kind ? 4 : 1.6) }
      d.gx = x; d.gy = y
      if (e < 1) { const fl = (l.d0 + flow) % l.total; const [fx, fy] = l.tr.at(Math.min(fl, l.tr.len)); if (fl > l.tr.len) a *= seg(e, 0.6, 0.95); x = lerp(fx, x, q); y = lerp(fy + L.d1, y, q) - Math.sin(q * Math.PI) * (d.kind === 1 ? 18 : -10) }
      if (v > 0) {
        if (d.kind < 2) { a *= 1 - seg(v, d.j * 0.1, 0.24 + d.j * 0.12); y -= out(clamp(v * 2)) * (30 + d.j * 50); x += clamp(v * 2) * (d.j - 0.5) * 30 } else { const z = seg(v, 0.02 + d.j * 0.1, 0.4 + d.j * 0.1, sway), an = d.f + z * 2.4, R1 = 26 * (1 - seg(v, 0.46, 0.58)); x = lerp(x, 720 + Math.cos(an) * R1, z); y = lerp(y, 760 + L.d3 + Math.sin(an) * R1, z) - Math.sin(z * Math.PI) * 64; a *= 1 - seg(v, 0.48, 0.6); r = lerp(r, 3, z) }
      }
      if (a < 0.01) continue
      const isIn = d.kind > 1
      g.beginPath(); g.arc(x, y, isIn ? r : r - 0.5, 0, 7)
      g.fillStyle = isIn ? ink([255, 255, 255], a) : ink([255, 255, 255], a * 0.4); g.fill()
      g.lineWidth = 1; g.strokeStyle = isIn ? ink([46, 141, 247], a * 0.6) : ink([125, 96, 255], a * (d.kind ? 0.22 : 0.48)); g.stroke()
    }
  }

  function drawLoop(u, v) {                               // step 2, dark: the light goes from what they say to what they do
    const k = 1 - seg(v, 0, 0.36), p = seg(u, 0.34, 0.92, sway)
    if (p <= 0 || k <= 0) return
    const A = () => { g.moveTo(440, 545); g.bezierCurveTo(440, 496, 468, 460, 520, 460); g.lineTo(666, 460) }, B = () => { g.moveTo(776, 460); g.lineTo(920, 460); g.bezierCurveTo(972, 460, 1000, 496, 1000, 547) }
    const a = clamp(p / 0.42), b = clamp((p - 0.44) / 0.56), ls = 250, lb = 262
    g.save(); g.setLineDash([ls * 1.2 * a, 999]); line(A, 1, wash(440, 0, 666, 0, [[0, ink([255, 255, 255], 0.18 * k)], [1, ink([255, 255, 255], 0.12 * k)]])); g.restore()
    if (b > 0) {
      g.save(); g.setLineDash([lb * 1.1 * b, 999]); g.globalCompositeOperation = 'lighter'
      const tail = lerp(776, 1000, Math.min(1, b * 1.2)), W1 = (c0, c1, c2) => wash(776, 455, 1000, 520, [[0, ink([46, 199, 255], 0)], [0.35, ink([46, 199, 255], c0 * k)], [0.72, ink([128, 224, 255], c1 * k)], [1, ink([232, 250, 255], c2 * k)]]); void tail
      line(B, 1, wash(776, 0, 1000, 0, [[0, ink([255, 255, 255], 0.12 * k)], [1, ink([255, 255, 255], 0.16 * k)]]))
      line(B, 7, W1(0.03, 0.07, 0.1)); line(B, 4, W1(0.06, 0.12, 0.18)); line(B, 1.5, W1(0.5, 0.7, 0.95)); g.restore()
    }
    g.globalAlpha = seg(u, 0.3, 0.4) * k; g.beginPath(); g.arc(440, 548, 3, 0, 7); g.fillStyle = '#0e0e0e'; g.fill(); g.lineWidth = 1; g.strokeStyle = 'rgba(255,255,255,0.32)'; g.stroke(); g.globalAlpha = 1
    const j = seg(u, 0.86, 1) * (1 - seg(v, 0, 0.12))
    if (j > 0) { // where it lands: flared into the card's edge, tapering to nothing along it
      g.save(); g.globalCompositeOperation = 'lighter'
      const w = 100 * lerp(0.4, 1, j), st = (m) => [[0, 'rgba(232,250,255,0)'], [0.15, 'rgba(232,250,255,0)'], [0.28, ink([232, 250, 255], 0.14 * m)], [0.41, ink([232, 250, 255], 0.47 * m)], [0.5, ink([232, 250, 255], 0.85 * m)], [0.59, ink([232, 250, 255], 0.47 * m)], [0.72, ink([232, 250, 255], 0.14 * m)], [0.85, 'rgba(232,250,255,0)'], [1, 'rgba(232,250,255,0)']]
      g.fillStyle = wash(1000 - w, 0, 1000 + w, 0, st(j)); g.fillRect(1000 - w, 548, w * 2, 1)
      g.fillStyle = wash(1000 - w * 0.6, 0, 1000 + w * 0.6, 0, [[0, 'rgba(128,224,255,0)'], [0.5, ink([128, 224, 255], 0.2 * j)], [1, 'rgba(128,224,255,0)']]); g.fillRect(1000 - w * 0.6, 547, w * 1.2, 3)
      const f = g.createRadialGradient(1000, 548, 0, 1000, 548, 12); f.addColorStop(0, ink([232, 250, 255], 0.95 * j)); f.addColorStop(0.4, ink([128, 224, 255], 0.55 * j)); f.addColorStop(0.75, ink([128, 224, 255], 0.2 * j)); f.addColorStop(1, 'rgba(128,224,255,0)')
      g.fillStyle = f; g.beginPath(); g.moveTo(1000, 536); g.bezierCurveTo(1000, 543, 996.6, 547, 990, 548); g.lineTo(1010, 548); g.bezierCurveTo(1003.4, 547, 1000, 543, 1000, 536); g.fill(); g.restore()
    }
  }

  function drawHorizon(s) {                               // dark: one horizon for steps 2 to 4; only its light moves
    const u = clamp(s), rise = seg(u, 0.14, 0.94, flight), a = seg(u, 0.14, 0.7)
    if (a <= 0) return
    const v = clamp(s - 1), w = clamp(s - 2), dy = (1 - rise) * 150, x = lerp(1000, 720, seg(v, 0.1, 0.74, flight)), half = lerp(200, 540, seg(w, 0.2, 0.9, flight)), on2 = seg(u, 0.84, 1)
    const { w: vw } = size, x0 = -geo.ox / geo.s, x1 = (vw - geo.ox) / geo.s, yb = (size.h - geo.oy) / geo.s
    g.save(); g.translate(0, dy)
    const arc = (a0, a1) => { const p = (q) => Math.asin(clamp((q - CX) / R, -1, 1)) - Math.PI / 2; g.arc(CX, CY, R, p(a0), p(a1)) }
    g.beginPath(); arc(x0 - 20, x1 + 20); g.lineTo(x1 + 20, yb + 200); g.lineTo(x0 - 20, yb + 200); g.closePath()
    g.save(); g.globalAlpha = a; g.fillStyle = wash(0, 816, 0, yb - dy, [[0, '#0e0e0e'], [0.7, '#0e0e0e'], [1, 'rgba(14,14,14,0)']]); g.fill(); g.fillStyle = wash(0, 816, 0, yb - dy, [[0, 'rgba(255,255,255,0.04)'], [0.5, 'rgba(255,255,255,0.022)'], [1, 'rgba(255,255,255,0)']]); g.fill()
    g.clip(); g.globalCompositeOperation = 'lighter'
    const rx = half * 1.4, q = g.createRadialGradient(0, 0, 0, 0, 0, rx); q.addColorStop(0, ink([127, 224, 255], 0.1 * on2)); q.addColorStop(0.5, ink([46, 200, 255], 0.04 * on2)); q.addColorStop(1, 'rgba(46,200,255,0)')
    g.translate(x, 822 + ((x - CX) ** 2) / (2 * R)); g.scale(1, 92 / rx); g.fillStyle = q; g.fillRect(-rx, -rx, rx * 2, rx * 2); g.restore()
    g.save(); g.globalAlpha = a
    line(() => arc(Math.max(0, x0), Math.min(1440, x1)), 1, wash(0, 0, 1440, 0, [[0, 'rgba(255,255,255,0)'], [0.16, 'rgba(255,255,255,0.06)'], [0.5, 'rgba(255,255,255,0.16)'], [0.84, 'rgba(255,255,255,0.06)'], [1, 'rgba(255,255,255,0)']]))
    g.globalCompositeOperation = 'lighter'; g.lineCap = 'butt'
    const beam = (h, wd, e, m) => line(() => arc(x - h, x + h), wd, wash(x - h, 0, x + h, 0, [[0, 'rgba(46,200,255,0)'], [0.28, ink([46, 200, 255], e * on2)], [0.5, ink(m > 0.6 ? [255, 255, 255] : [127, 224, 255], m * on2)], [0.72, ink([46, 200, 255], e * on2)], [1, 'rgba(46,200,255,0)']]))
    ;[[34, 0.012, 0.022], [24, 0.018, 0.03], [15, 0.026, 0.044]].forEach(([wd, e, m]) => beam(half * 1.25, wd, e, m)); [[8, 0.05, 0.12], [4.5, 0.08, 0.2]].forEach(([wd, e, m]) => beam(half, wd, e, m)); beam(half, 1.5, 0.45, 0.95)
    g.restore(); g.restore()
  }

  function drawDid(v, w) {                                // step 3: what people did pours into the twin
    const inn = seg(v, 0.3, 1), gone = seg(w, 0, 0.46)
    if (inn <= 0 || gone >= 1) return
    if (!dark) { const k = seg(v, 0.5, 0.8) * (1 - gone), q = g.createRadialGradient(0, 0, 0, 0, 0, 180); q.addColorStop(0, ink([255, 255, 255], 0.7 * k)); q.addColorStop(0.45, ink([191, 217, 255], 0.35 * k)); q.addColorStop(1, 'rgba(191,217,255,0)'); g.save(); g.translate(720, 760); g.scale(1, 0.267); g.fillStyle = q; g.fillRect(-180, -180, 360, 360); g.restore() }
    g.font = '500 10px "Geist Mono", monospace'; g.textAlign = 'left'; g.textBaseline = 'middle'
    did.forEach((b, i) => {
      const f = seg(inn, i * 0.08, 0.76 + i * 0.08) * 1.25, z = gone * 1.3, lift = 0.72 + 0.28 * hot[i]
      g.save(); g.translate(b.cx, b.cy); g.rotate(b.a)
      for (const [c, x, y] of b.chars) {
        const t = (((x + clock * (11 + 5 * hot[i]) + gone * 260) % b.w) + b.w) % b.w, X = t - b.w / 2, r = Math.hypot(X / (b.w / 2), y / 46), n = t / b.w
        if (r >= 1) continue
        const m = r < 0.5 ? lerp(1, 0.85, r * 2) : r < 0.8 ? lerp(0.85, 0.35, (r - 0.5) / 0.3) : lerp(0.35, 0, (r - 0.8) / 0.2), al = 0.9 * m * lift * clamp((f - n) * 5) * clamp((n - z + 0.3) * 4)
        if (al < 0.012) continue
        g.fillStyle = ink(b.c, al); g.fillText(c, X, y * (1 - 0.35 * n * n))
      }
      g.restore()
    })
  }

  const TR = dark ? [[284, 452, 552, 18, 346], [1140, 466, 552, -18, 1094]] : [[198, 448, 560, 24, 348], [1140, 462, 560, -24, 1092]]
  function drawTraces(w) {                                // step 4: behavior feeding the box
    const k = seg(w, 0.66, 1, sway)
    if (k <= 0) return
    TR.forEach(([x, y0, y1, r, x2], i) => {
      const P = () => { g.moveTo(x, y0); g.lineTo(x, y1); g.bezierCurveTo(x, lerp(y1, 584, 0.56), x + r * 0.44, 584, x + r, 584); g.lineTo(x2, 584) }, len = y1 - y0 + 40 + Math.abs(x2 - x - r)
      g.save()
      if (dark) {
        g.setLineDash([len * k, 999]); line(P, 1, wash(x, y0, x, 584, [[0, 'rgba(255,255,255,0.06)'], [1, 'rgba(255,255,255,0.16)']]))
        if (k >= 1) { // light running down into the box
          const c = i ? [94, 171, 255] : [46, 200, 255], t = still ? 0.42 : ((clock + i * 1.3) % 2.6) / 1.5, d = t * (len + 64) - 64
          if (t < 1) { g.globalCompositeOperation = 'lighter'; g.lineCap = 'round'; for (const [wd, al] of [[6, 0.1], [3.5, 0.16], [1.5, 0.95]]) for (let q = 0; q < 6; q++) { const a0 = d + q * 10.6; if (a0 + 11 < 0 || a0 > len) continue; g.setLineDash([Math.min(11, a0 + 11), 9999]); g.lineDashOffset = -Math.max(0, a0); line(P, wd, ink(q === 5 ? [224, 248, 255] : c, al * ((q + 1) / 6) ** 1.6)) } }
        }
      } else { g.setLineDash([2, 6]); g.lineDashOffset = still ? 0 : -clock * 9; g.globalAlpha = k; line(P, 1, 'rgba(28,30,74,0.24)') }
      g.restore()
    })
  }
  const hot = [0, 0, 0, 0]

  function pose(s, a) {
    const u = clamp(s), v = clamp(s - 1), w = clamp(s - 2), y1 = L.d1, y3 = L.d3
    // ---- headings: one leaves before the next arrives ----
    const show = [1 - seg(s, 0.04, 0.4), Math.min(seg(s, 0.38, 0.8), 1 - seg(s, 1.04, 1.36)), seg(s, 1.38, 1.8)], live = [s < 0.4 ? -1 : 1, s < 1 ? 1 : -1, 1]
    heads.forEach((ls, i) => ls.forEach((x, j) => { const o = live[i] > 0 ? out(clamp(show[i] * 1.5 - j * 0.16)) : clamp(show[i] * 1.3 - (0.3 - j * 0.08)), k = Math.min(1, o); x.style.opacity = k; x.style.visibility = k > 0.004 ? 'visible' : 'hidden'; x.style.transform = `translate3d(0,${((1 - k) * (live[i] > 0 ? 20 : -14)).toFixed(2)}px,0)` }))
    el.strike.style.transform = `scaleX(${seg(a, 2.1, 2.5, pen)})`
    // ---- step 1: three answers, copied ----
    const go1 = seg(u, 0.06, 0.38)
    ;[[598, 456, 815, 464], [598, 568, 780, 576], [598, 680, 789, 688]].forEach(([x, y, mx, my], i) => {
      const p = pop(seg(a, 0.86 + i * 0.12, 1.3 + i * 0.12))
      if (i !== 1) put(el[`a${i}`], x - go1 * 24, y + y1, clamp(p * 2) * (1 - go1), lerp(0.9, 1, p))
      put(el[`m${i}`], mx, my + y1, seg(a, 1 + i * 0.12, 1.3 + i * 0.12) * (1 - go1))
    })
    const tw = pop(seg(a, 1.5, 2.1)), cp = seg(u, 0.02, 0.34)
    put(el.copy, 1040, 552 + y1, clamp(tw * 1.6) * (1 - cp), lerp(0.8, 1, tw) * (1 - cp * 0.24))
    put(el.copied, 1114, 568 + y1, clamp(pop(seg(a, 1.9, 2.4)) * 2) * (1 - cp), lerp(0.9, 1, pop(seg(a, 1.9, 2.4))))
    put(el.m3, 1296, 576 + y1, seg(a, 2.1, 2.4) * (1 - cp))

    // ---- the two cards ----
    const q = seg(u, 0.04, 0.74, flight), o1 = 1 - seg(v, 0.02, 0.34)
    put(el.c1, lerp(60, L.c1[0], q) - (1 - o1) * 48, lerp(498 + y1, L.c1[1], q), seg(u, 0.05, 0.36) * o1)
    el.share.style.opacity = el.bar.style.opacity = seg(u, 0.36, 0.56)
    const c2 = seg(u, 0.34, 0.9, out), o2 = 1 - seg(v, dark ? 0.12 : 0.04, 0.4)
    put(el.c2, L.c2[0], L.c2[1] + (1 - c2) * 72 + (1 - o2) * 24, c2 * o2, lerp(1, 0.96, 1 - o2))
    const p65 = seg(u, 0.4, 0.92, out), p26 = seg(u, 0.5, 0.98, out), a65 = Math.round(p65 * 65), a26 = Math.round(p26 * 26)
    if (a65 !== n65) { n65 = a65; el.n65.textContent = `${a65}%` } if (a26 !== n26) { n26 = a26; el.n26.textContent = `${a26}%` }
    el.b65.style.transform = `scaleX(${p65})`; el.b26.style.transform = `scaleX(${p26})`
    if (el.glow) el.glow.style.opacity = seg(u, 0.9, 1)
    const ch = pop(seg(u, dark ? 0.6 : 0.8, dark ? 0.84 : 1)); put(el.chip, L.chip[0], L.chip[1], clamp(ch * 2) * (1 - seg(v, 0, 0.2)), lerp(0.7, 1, ch))

    // ---- the question: asked, shrunk into the survey, and asked again ----
    const back = s > 2, z = seg(w, 0.36, 0.86, flight), slide = seg(w, 0.3, 0.52, sway), lift = seg(w, 0.44, 0.62, sway), ins = [L.c1[0] + 20, L.c1[1] + 44]
    let X = lerp(80, ins[0], q) - (1 - o1) * 48, Y = lerp(542 + y1, ins[1], q), K = lerp(1, 0.7, q), O = o1 * seg(a, 0, 0.3), X2 = X, Y2 = Y + 28.4 * K, th = 0
    const full = (W.would + W.they + W.rest) * 0.8
    if (back) { K = lerp(1, 0.8, z); X = lerp(80, 380, z); Y = lerp(542 + y1, 520.8, z); O = seg(w, 0.22, 0.4); th = seg(w, 0.56, 0.74); X2 = X + lerp(0, (W.would + lerp(W.you, W.they, th) + W.rest) * K + 4, slide); Y2 = Y + 28 * K * (1 - lift) }
    put(el.q0, X, Y, O, K); put(el.you, X + W.would * K, Y, O * (1 - clamp(th * 2)), K); put(el.they, X + W.would * K, Y, O * clamp(th * 2 - 1), K)
    put(el.q1, X + (W.would + lerp(W.you, W.they, back ? th : 0)) * K, Y, O, K); put(el.q2, X2, Y2, O, K)
    put(el.lead, lerp(80, ins[0], q) - (1 - o1) * 48, lerp(518 + y1, L.c1[1] + 20, q), back ? 0 : O); el.lead.firstChild.style.opacity = 1 - seg(q, 0.2, 0.45); el.lead.lastChild.style.opacity = seg(q, 0.5, 0.8)
    // what the survey answered goes into the card with it
    const va = pop(seg(a, 0.98, 1.42)), vq = seg(u, 0.08, 0.76, flight), vb = seg(vq, 0.8, 1)
    put(el.v, lerp(610, L.c1[0] + 78, vq) - (1 - o1) * 48, lerp(574 + y1, L.c1[1] + 184, vq), clamp(va * 2) * o1, lerp(1, 0.93, vq) * lerp(0.9, 1, va)); el.v.style.setProperty('--b', 1 - vb); el.v.style.setProperty('--c', vb); el.voice.style.opacity = vb

    // ---- three people: they answered; two of them turn up again in what people did ----
    const e1 = [0, 1, 2].map((i) => pop(seg(a, 0.8 + i * 0.12, 1.24 + i * 0.12)))
    const f1 = [[578, 472 + y1], [578, 584 + y1], [578, 696 + y1]], f2 = [[L.c1[0] + 62, L.c1[1] + 194], [L.c1[0] + 48, L.c1[1] + 194], [L.c1[0] + 34, L.c1[1] + 194]]
    const f3 = [[1072, 476 + y3], null, [144, 666 + y3]], f4 = [[994, 390], null, [136, 376]]
    const at = []
    for (let i = 0; i < 3; i++) {                          // they keep left of their own quote all the way
      let x = lerp(f1[i][0], f2[i][0], vq), y = lerp(f1[i][1], f2[i][1], vq) + Math.sin(vq * Math.PI) * [-10, 0, 26][i], k = 0.8 * lerp(0.6, 1, e1[i]), o = clamp(e1[i] * 2)
      if (!f3[i]) { x -= (1 - o1) * 48; o *= o1 } else if (s > 1) {
        const r = seg(v, 0.06, 0.62, flight); x = lerp(x, f3[i][0], r); y = lerp(y, f3[i][1], r) - Math.sin(r * Math.PI) * (i ? 12 : 88); k = lerp(k, 1, r)
        if (w > 0) { if (L.posts) { x = lerp(x, f4[i][0], seg(w, 0.04, 0.56, flight)); y = lerp(y, f4[i][1], seg(w, 0.02, i ? 0.6 : 0.4, flight)) } else o *= 1 - seg(w, 0, 0.24) }
      }
      at[i] = [x, y]
      put(el[`f${i}`], x - 10, y - 10, o, k)
    }

    // ---- what people did ----
    TOPIC.forEach(([x, y], i) => {                         // up and over the posts first, then across
      const p = seg(v, 0.32 + i * 0.05, 0.6 + i * 0.05, out), to = L.tag[i], t = seg(w, 0.04, 0.66, flight), up = L.posts || i === 3, ty = up ? seg(w, 0.02, i === 2 ? 0.3 : 0.4, flight) : t, tx = up ? seg(w, i === 2 ? 0.28 : 0.34, 0.74, flight) : t
      put(el[`t${i}`], to ? lerp(x, to[0], tx) : x, (to ? lerp(y + y3, to[1], ty) : y + y3 - t * 20) - (1 - p) * 14, p * (to ? lerp(0.5 + 0.5 * hot[i], 1, t) : (0.5 + 0.5 * hot[i]) * (1 - seg(w, 0, 0.3))))
      if (to) el[`t${i}`].style.setProperty('--t', seg(tx, 0.3, 1))
    })
    ;[[2, 142, 412, 14], [0, 1000, 426, 14]].forEach(([f, bx, by, pad], i) => { // a post opens beside whoever wrote it, and stays with them
      const p = seg(v, 0.4 + (1 - i) * 0.04, 0.68 + (1 - i) * 0.04, out), t = L.posts ? seg(w, 0.02, 0.6, flight) : 0, gone = L.posts ? 1 : 1 - seg(w, 0, 0.24), [fx, fy] = f3[f], dx = (at[f][0] - fx) * (1 - seg(v, 0.62, 0.64)) + (1 - p) * 8, dy = (at[f][1] - fy) * (1 - seg(v, 0.62, 0.64)), x0 = fx - 24, y0 = fy - 20
      const bg = seg(t, 0.3, 0.7)
      put(el[`p${i}`], lerp(x0, bx - 15, t) + dx, lerp(y0, by - 2, t) + dy, p * gone * (1 - bg)); put(el[`pb${i}`], lerp(x0 + 15, bx, t), lerp(y0 + 2, by, t), L.posts ? bg : 0)
      put(el[`pt${i}`], lerp(fx + 20, bx + pad, t) + dx, lerp(fy - 10, by + 8, t) + dy, p * gone)
    })
    // ---- the twin, built from what they did, who then answers ----
    const tb = pop(seg(v, 0.44, 0.76)), te = seg(w, 0.04, 0.34)
    put(el.twin, 688, 728 + y3, clamp(tb * 2) * (1 - te), lerp(0.5, 1, tb) * (1 - te * 0.16))
    ;[[720, 748, 388], [708, 770, 404], [732, 770, 420]].forEach(([x, y, bx], i) => { const p = pop(seg(v, 0.46 + i * 0.05, 0.78 + i * 0.05)), t = seg(w, 0.1 + i * 0.01, 0.7 + i * 0.01, flight); put(el[`g${i}`], lerp(lerp(720, x, p), bx, t) - 10, lerp(lerp(760, y, p) + y3, 646, t) - 10, clamp(p * 2), lerp(0.5, 1, p) * lerp(1, 1.2, t)) })
    const gc = seg(v, 0.7, 0.96, out), gt = seg(w, 0.12, 0.72, flight)
    put(el.group, 764 - (1 - gc) * 16, 732 + y3, gc * (1 - seg(w, 0, 0.26))); put(el.name, lerp(778, 442, gt) - (1 - gc) * 16, lerp(742 + y3, 637, gt), gc)
    // ---- the prompt box ----
    const bx = seg(w, 0.16, 0.7, out)
    put(el.box, 348, 488 + (1 - bx) * 88, seg(w, 0.16, 0.5)); el.more.style.opacity = seg(w, 0.72, 0.92); el.tools.style.opacity = seg(w, 0.62, 0.82)
    const ak = pop(seg(w, 0.74, 1)); put(el.ask, 668, 704, clamp(ak * 2), lerp(0.9, 1, ak)); el.ask.style.pointerEvents = w > 0.9 ? 'auto' : 'none'
    put(el.caret, 380 + full + 4 + el.q2.offsetWidth * 0.8 + 2, 522, seg(w, 0.88, 0.94))
    // ---- light: one planet, rising, rolling and rising again ----
    if (el.planet) {
      const h = [[700, 1010], [560, 440], [120, 760], [120, 400]], pu = seg(u, 0.1, 0.96, flight), pv = seg(v, 0, 0.82, flight), pw = seg(w, 0.04, 0.86, flight)
      const at = s <= 1 ? [lerp(h[0][0], h[1][0], pu), lerp(h[0][1], h[1][1], pu)] : s <= 2 ? [lerp(h[1][0], h[2][0], pv), lerp(h[1][1], h[2][1], pv)] : [120, lerp(h[2][1], h[3][1], pw)]
      put(el.planet, at[0], at[1], u > 0 ? 1 : 0); el.letters.style.transform = `translate3d(0,${(-40 * (s <= 1 ? 0 : s <= 2 ? pv : 1 - pw)).toFixed(2)}px,0)`
    }
    // ---- the rail ----
    lit.forEach((x, i) => { const f = clamp(s - i + 1); x.style.transform = `scaleX(${f})`; x.style.opacity = i === 0 && s === 0 ? 1 : lerp(1, dark ? 0.6 : 0, clamp(s - i)) })
    const n = Math.round(s)
    if (n !== step) { step = n; root.dataset.step = n; rail.forEach((x, i) => { x.classList.toggle('is-past', i < n); if (i === n) x.setAttribute('aria-current', 'step'); else x.removeAttribute('aria-current') }) }
  }

  const frame = (now) => {
    raf = on ? requestAnimationFrame(frame) : 0
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 0
    last = now
    const P = ((scrollY(sc, now) - geo.top) / geo.V) * 100
    const s = still ? story.snap(P) : story.tick(P, now, dt)
    if (!seen && P > -62) seen = true
    if (seen && arr < 3) arr = Math.min(3, arr + dt * (s > 0.03 ? 5 : 1))
    const a = arr
    if (!still) { clock += dt; if (s < 0.004) flow += dt * 13; const h = Math.floor(clock / 1.9) % 4; for (let i = 0; i < 4; i++) hot[i] += ((s > 1.6 && s < 2.4 && [0, 2, 1, 3][h] === i ? 1 : 0) - hot[i]) * (1 - Math.exp(-dt * 4)) }
    const key = `${s}|${a}|${s > 1.5 && s < 2.5 ? clock : 0}`
    if (key !== was) { was = key; pose(s, a) }
    g.setTransform(px, 0, 0, px, 0, 0); g.clearRect(0, 0, size.w, size.h)
    g.setTransform(px * geo.s, 0, 0, px * geo.s, px * geo.ox, px * geo.oy)
    const u = clamp(s), v = clamp(s - 1), w = clamp(s - 2)
    if (dark) drawHorizon(s)
    if (!dark && u > 0 && v < 1) drawDots(s, u, v)
    if (u < 1) drawSaid(u, a)
    if (dark && u > 0 && v < 1) drawLoop(u, v)
    if (v > 0) drawDid(v, w)
    if (w > 0) drawTraces(w)
    if (still) { cancelAnimationFrame(raf); raf = 0 }
  }
  const wake = () => { if (on && !raf) { last = 0; raf = requestAnimationFrame(frame) } }
  const un = watch(root, (x) => { on = x; if (x) wake(); else { cancelAnimationFrame(raf); raf = 0 } }, '10% 0px 10% 0px')
  const scroll = () => { if (still && on) wake() }
  sc.addEventListener('scroll', scroll, { passive: true })
  const redo = () => { resize(); was = null; frame(performance.now()) }
  document.fonts?.ready.then(redo)
  return { resize: redo, stop() { on = false; cancelAnimationFrame(raf); un(); sc.removeEventListener('scroll', scroll) } }
}
