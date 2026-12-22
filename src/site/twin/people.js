import { bezier } from '../../components/tripEase.js'
import { picture } from '../../again.js'
import { clamp } from '../../homepage/util.js'
import { springAt } from '../story.js'

/* The people in "How it's built", drawn on one canvas in the card's own coordinates (Figma 47:4470 and its three steps).

   Nobody is ever swapped. Each person is one object with a place in every step, and `s` (story.js) says how far between
   two steps the story is: they walk there in small hops, and the hops are counted from the distance, so they always land
   exactly as they arrive, in both directions. The three in the middle fold into one tile, which becomes the twin. */

const lerp = (a, b, t) => a + (b - a) * t
const sway = bezier(0.37, 0, 0.63, 1), flight = bezier(0.45, 0, 0.15, 1)
const PATH = {
  eye: 'M3.27 15.3C2.42 14.19 2 13.64 2 12C2 10.36 2.42 9.81 3.27 8.7C4.97 6.5 7.82 4 12 4C16.18 4 19.03 6.5 20.73 8.7C21.58 9.81 22 10.36 22 12C22 13.64 21.58 14.19 20.73 15.3C19.03 17.5 16.18 20 12 20C7.82 20 4.97 17.5 3.27 15.3ZM15 12C15 13.66 13.66 15 12 15C10.34 15 9 13.66 9 12C9 10.34 10.34 9 12 9C13.66 9 15 10.34 15 12Z',
  chat: 'M12 22C17.52 22 22 17.52 22 12C22 6.48 17.52 2 12 2C6.48 2 2 6.48 2 12C2 13.6 2.38 15.11 3.04 16.45C3.22 16.81 3.28 17.22 3.18 17.6L2.58 19.83C2.32 20.79 3.21 21.68 4.17 21.42L6.4 20.82C6.78 20.72 7.19 20.78 7.55 20.96C8.89 21.62 10.4 22 12 22ZM8 10.5H16M8 14H13.5',
  tag: 'M4.73 16.14C3.18 14.59 2.41 13.82 2.12 12.82C1.84 11.81 2.08 10.75 2.57 8.62L2.86 7.39C3.27 5.6 3.48 4.7 4.09 4.09C4.7 3.48 5.6 3.27 7.39 2.86L8.62 2.57C10.75 2.08 11.81 1.84 12.82 2.12C13.82 2.41 14.59 3.18 16.14 4.73L17.97 6.56C20.66 9.25 22 10.59 22 12.26C22 13.93 20.66 15.28 17.97 17.97C15.28 20.66 13.93 22 12.26 22C10.59 22 9.25 20.66 6.56 17.97ZM10.6 8.88A2 2 0 1 1 6.6 8.88A2 2 0 1 1 10.6 8.88ZM15.39 15.39C15.98 14.8 16.06 13.93 15.57 13.44C15.08 12.95 14.22 13.03 13.63 13.62C13.04 14.21 12.18 14.28 11.69 13.79C11.2 13.31 11.28 12.44 11.87 11.85M15.39 15.39L15.74 15.74M15.39 15.39C14.99 15.79 14.45 15.96 13.99 15.86M11.51 11.5L11.87 11.85M11.87 11.85C12.2 11.52 12.62 11.35 13.02 11.35',
}
export const AUD = { eye: [0x2e, 0x8d, 0xf7], chat: [0x1f, 0xc8, 0xf5], tag: [0x7a, 0x74, 0xf2] }

/* A person: photo, tile colour, then where they rest in each step: [x, y, size, lean in degrees, opacity, corner].
   x and y are the tile's centre on the card. `wait` staggers the walk, near ones first. */
const P = [
  { id: 'p9', c: '#a9e4ff', side: 0, wait: 0.2, at: [[584, 346, 48, 10, 0, 12], [646, 344, 64, -8, 1, 16], [638, 352, 56, -8, 1, 14]] },
  { id: 'p13', c: '#2aa8ff', side: 0, wait: 0.1, at: [[628, 352, 56, 9, 0.4, 14], [734, 344, 64, 8, 1, 16], [714, 352, 56, 8, 1, 14]] },
  { id: 'p3', c: '#3a49ff', side: 1, wait: 0.14, at: [[1132, 352, 56, -9, 0.4, 14], [1026, 344, 64, -8, 1, 16], [1046, 352, 56, -8, 1, 14]] },
  { id: 'p8', c: '#ff4fd8', side: 1, wait: 0.26, at: [[1176, 346, 48, -10, 0, 12], [1114, 344, 64, 8, 1, 16], [1122, 352, 56, 8, 1, 14]] },
  { id: 'p19', c: '#3a49ff', side: 2, wait: 0.07, at: [[796, 368, 68, 3, 1, 16], [836, 344, 64, -8, 1, 16], [852, 346, 92, 0, 1, 24]], face: [770, 294, 124] },
  { id: 'p16', c: '#f7a8f0', side: 2, wait: 0.1, at: [[964, 368, 68, -3, 1, 16], [924, 344, 64, 8, 1, 16], [908, 346, 92, 0, 1, 24]], face: [866, 294, 124] },
  { id: 'p14', c: '#f7a8f0', side: 0, wait: 0.02, act: 'eye', at: [[712, 362, 64, 6, 0.72, 16], [690, 362, 84, 0, 1, 20], [676, 368, 72, 0, 1, 18]] },
  { id: 'p7', c: '#a9e4ff', side: 1, wait: 0.04, act: 'tag', at: [[1048, 362, 64, -6, 0.72, 16], [1070, 362, 84, 0, 1, 20], [1084, 368, 72, 0, 1, 18]] },
  { id: 'p5', c: '#1fd8ff', side: 2, wait: 0, act: 'chat', at: [[880, 368, 72, 0, 1, 18], [880, 362, 84, 0, 1, 20], [880, 320, 168, 0, 1, 40]], face: [806, 262, 148] },
]
const COLS = [
  { k: 'eye', off: 0, at: [[716, 297.8], [690, 267.8], [676, 283.8]], sway: [5, -2, -5, 4] },
  { k: 'chat', off: 1600, at: [[880, 299.8], [880, 267.8], [880, 197.8]], sway: [5, -4, 7, -4] },
  { k: 'tag', off: 800, at: [[1046, 297.8], [1070, 267.8], [1084, 283.8]], sway: [5, -2, 7, -4] },
]
const EVERY = 2400, TRAVEL = 1150
const TWIN = { light: ['#bceefd', '#8cdcf7', '#64c6ee'], dark: ['#6fe6ff', '#1fd8ff', '#14a9e6'] }

const hex = (c) => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)]
const mixc = (a, b, t) => { const p = hex(a), q = hex(b); return `rgb(${p.map((x, i) => Math.round(lerp(x, q[i], t))).join(',')})` }
const rgba = (c, a) => `rgba(${(typeof c === 'string' ? hex(c) : c).join(',')},${a})`

export function createPeople({ dark, still }) {
  const faces = {}
  let ready = false
  const load = Promise.all(P.map((p) => picture(`/site/people/${p.id}.webp`).then((im) => { faces[p.id] = im }))).then(() => { ready = true })
  const icon = Object.fromEntries(Object.entries(PATH).map(([k, d]) => [k, new Path2D(d)]))
  const shadows = {}
  // a soft shadow for a 64 tile, painted once per colour and scaled with the tile
  const shadowOf = (c) => {
    if (shadows[c]) return shadows[c]
    const cv = document.createElement('canvas'); cv.width = cv.height = 256
    const g = cv.getContext('2d'); g.scale(2, 2)
    const put = (col, blur, dy, grow) => { g.save(); g.shadowColor = col; g.shadowBlur = blur * 2; g.shadowOffsetX = 2000; g.shadowOffsetY = dy * 2; g.beginPath(); g.roundRect(32 - grow - 1000, 32 - grow, 64 + grow * 2, 64 + grow * 2, 16); g.fill(); g.restore() }
    put(rgba(c, dark ? 0.34 : 0.3), 20, dark ? 0 : 8, -4); put(dark ? 'rgba(0,0,0,0.44)' : 'rgba(20,14,92,0.1)', 8, 3, 0)
    return (shadows[c] = cv)
  }
  const layer = document.createElement('canvas'), lg = layer.getContext('2d')
  const acts = COLS.map(() => ({ n: null, spent: true }))
  const born = performance.now()

  // where a person is at s: their place, and how they are moving
  const pose = (p, s) => {
    const k = Math.min(1, Math.floor(s)), u = clamp(s - k), A = p.at[k], B = p.at[k + 1]
    const w = k === 0 ? p.wait : p.side === 2 ? p.wait * 1.6 : p.wait * 0.5
    const t = clamp((u - w * 0.9) / (1 - w * 0.9 - (k === 0 ? 0.26 - p.wait * 0.9 : 0.1))), e = sway(t)
    const o = { x: lerp(A[0], B[0], e), y: lerp(A[1], B[1], e), w: lerp(A[2], B[2], e), a: lerp(A[4], B[4], clamp(e * 2.4)), r: lerp(A[5], B[5], e), lean: 0, squash: 1, e, k, vx: 0 }
    const turn = clamp((e - 0.55) / 0.45)
    o.lean = lerp(A[3], B[3], turn * turn * (3 - 2 * turn))
    if (k === 0 && !still) {
      const far = Math.abs(B[0] - A[0]), hops = Math.max(1, Math.round(far / 27)), ph = e * hops, up = Math.abs(Math.sin(ph * Math.PI))
      o.lean = o.lean * (far > 12 ? Math.max(0, 1 - Math.sin(e * Math.PI) * 0.8) : 1) + (far > 12 ? Math.sin(ph * Math.PI) * 4.5 * Math.sin(e * Math.PI) ** 0.5 : 0)
      o.y -= up * (far > 12 ? 9 : 12)
      o.squash = 1 - (1 - up) ** 4 * 0.05 * clamp(Math.sin(e * Math.PI) * 3)
      o.vx = B[0] - A[0]
    }
    if (k === 1 && p.id === 'p5' && !still) o.squash = 1 + Math.sin(clamp(u * 1.1) * Math.PI) * 0.035
    return o
  }

  const tile = (g, p, o, opt = {}) => {
    const { x, y, w, r } = o, b = w > 60 ? 4 : lerp(2, 4, clamp((w - 52) / 8)), edge = dark ? 2 : b
    g.save()
    g.globalAlpha *= o.a
    g.translate(x, y + w / 2); g.rotate((o.lean * Math.PI) / 180); g.scale(1 / Math.sqrt(o.squash), o.squash); g.translate(-w / 2, -w)
    if (opt.shadow !== false) { const f = w / 64; g.drawImage(shadowOf(p.c), -32 * f, -32 * f, 128 * f, 128 * f) }
    g.beginPath(); g.roundRect(0, 0, w, w, r)
    if (opt.twin) {
      const c = TWIN[dark ? 'dark' : 'light'], q = g.createLinearGradient(0, 0, 0, w)
      q.addColorStop(0, mixc(p.c, c[0], opt.twin)); q.addColorStop(0.5, mixc(p.c, c[1], opt.twin)); q.addColorStop(1, mixc(p.c, c[2], opt.twin)); g.fillStyle = q
    } else g.fillStyle = p.c
    g.fill()
    g.save(); g.clip()
    if (opt.inside) opt.inside(g)
    const f = opt.face || [-0.0595 * w, -0.037 * w, 1.12 * w]
    if (faces[p.id]) g.drawImage(faces[p.id], f[0], f[1], f[2], f[2])
    const sh = g.createLinearGradient(0, w / 2, 0, w); sh.addColorStop(0, 'rgba(20,14,92,0)'); sh.addColorStop(1, 'rgba(20,14,92,0.14)'); g.fillStyle = sh; g.fillRect(0, w / 2, w, w / 2)
    const sn = g.createRadialGradient(0.26 * w, 0.136 * w, 0, 0.26 * w, 0.136 * w, 0.617 * w); sn.addColorStop(0, 'rgba(255,255,255,0.32)'); sn.addColorStop(0.55, 'rgba(255,255,255,0.08)'); sn.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = sn; g.fillRect(0, 0, w, w)
    if (opt.lit) { g.save(); g.translate(w / 2, 0); g.scale(0.45 * w, 0.7 * w); const q = g.createRadialGradient(0, 0, 0, 0, 0, 1), z = dark ? [0.5, 0.16] : [0.6, 0.22]; q.addColorStop(0, `rgba(255,255,255,${z[0] * opt.lit})`); q.addColorStop(0.45, `rgba(240,252,255,${z[1] * opt.lit})`); q.addColorStop(1, 'rgba(240,252,255,0)'); g.fillStyle = q; g.fillRect(-1.2, 0, 2.4, 1); g.restore() }
    g.restore()
    g.beginPath(); g.roundRect(edge / 2, edge / 2, w - edge, w - edge, r - edge / 2)
    if (dark) { const q = g.createLinearGradient(0, 0, 0, w); q.addColorStop(0, 'rgba(255,255,255,0.72)'); q.addColorStop(1, 'rgba(255,255,255,0.2)'); g.strokeStyle = q } else g.strokeStyle = '#fff'
    g.lineWidth = edge; g.stroke()
    g.restore()
  }

  const floor = (g, x, y, w, h, c, a) => {
    if (a <= 0.004) return
    g.save(); g.globalAlpha *= a; g.translate(x, y); g.scale(w / 2, h / 2)
    const q = g.createRadialGradient(0, 0, 0, 0, 0, 1), m = dark ? [0.176, 0.062] : [0.22, 0.077]
    q.addColorStop(0, rgba(c, m[0])); q.addColorStop(0.55, rgba(c, m[1])); q.addColorStop(1, rgba(c, 0)); g.fillStyle = q; g.beginPath(); g.arc(0, 0, 1, 0, 7); g.fill(); g.restore()
  }

  // a speech bubble that can also be a small round ghost of itself: m 0 = the bubble (40 wide), 1 = the ghost
  const bubble = (g, k, x, y, m, scale, a) => {
    if (a <= 0.01) return
    const w = lerp(40, 22, m) * scale, h = lerp(34, 22, m) * scale, r = lerp(12, 11, m) * scale, tail = 5.6 * (1 - m) * scale, x0 = x - w / 2, y0 = y - lerp(19.8, 11, m) * scale
    g.save(); g.globalAlpha *= a
    if (m < 0.98) {
      g.save(); g.globalAlpha *= 1 - m; g.shadowColor = dark ? 'rgba(0,0,0,0.5)' : 'rgba(20,14,92,0.14)'; const f = g.getTransform().a; g.shadowBlur = 14 * f; g.shadowOffsetY = 6 * f
      g.fillStyle = dark ? '#1f1f25' : '#fff'; g.beginPath(); g.roundRect(x0 + 1, y0 + 1, w - 2, h - 2, r); g.fill(); g.restore()
    }
    g.beginPath()
    const cx = x, by = y0 + h
    g.moveTo(x0 + r, y0); g.lineTo(x0 + w - r, y0); g.arcTo(x0 + w, y0, x0 + w, y0 + r, r); g.lineTo(x0 + w, by - r); g.arcTo(x0 + w, by, x0 + w - r, by, r)
    if (tail > 0.3) { g.lineTo(cx + 5 * scale, by); g.lineTo(cx + 1.2 * scale, by + tail * 0.9); g.quadraticCurveTo(cx, by + tail, cx - 1.2 * scale, by + tail * 0.9); g.lineTo(cx - 5 * scale, by) }
    g.lineTo(x0 + r, by); g.arcTo(x0, by, x0, by - r, r); g.lineTo(x0, y0 + r); g.arcTo(x0, y0, x0 + r, y0, r); g.closePath()
    if (dark) {
      g.fillStyle = `rgba(31,31,37,${lerp(1, 0.86, m)})`; g.fill()
      const q = g.createLinearGradient(0, y0, 0, by); q.addColorStop(0, `rgba(127,224,255,${0.12 * (1 - m)})`); q.addColorStop(1, 'rgba(127,224,255,0)'); g.fillStyle = q; g.fill()
      const st = g.createLinearGradient(0, y0, 0, by); st.addColorStop(0, `rgba(255,255,255,${lerp(0.24, 0.12, m)})`); st.addColorStop(1, `rgba(255,255,255,${lerp(0.06, 0.12, m)})`); g.strokeStyle = st; g.lineWidth = 1; g.stroke()
    } else { g.fillStyle = `rgba(255,255,255,${lerp(1, 0.8, m)})`; g.fill() }
    const i = lerp(16, 12, m) * scale
    g.translate(x - i / 2, y0 + h / 2 - i / 2); g.scale(i / 24, i / 24); g.lineWidth = lerp(1.9, 1.9, m); g.lineCap = 'round'; g.lineJoin = 'round'
    g.strokeStyle = dark ? 'rgba(255,255,255,0.92)' : 'rgba(28,30,74,0.88)'; g.stroke(icon[k]); g.restore()
  }

  const count = (g, x, y, a) => {
    if (a <= 0.01) return
    const z = 0.7 + 0.3 * a
    g.save(); g.globalAlpha *= clamp(a * 1.6); g.translate(x, y); g.scale(z, z)
    g.save(); const f = g.getTransform().a; g.shadowColor = dark ? 'rgba(0,0,0,0.4)' : 'rgba(20,14,92,0.12)'; g.shadowBlur = 8 * f; g.shadowOffsetY = 2 * f; g.fillStyle = dark ? '#1f1f25' : '#fff'; g.beginPath(); g.roundRect(-22, -12, 44, 24, 12); g.fill(); g.restore()
    if (dark) { g.strokeStyle = 'rgba(255,255,255,0.14)'; g.lineWidth = 1; g.beginPath(); g.roundRect(-21.5, -11.5, 43, 23, 11.5); g.stroke() }
    g.fillStyle = dark ? '#fff' : '#1c1e4a'; g.font = '500 12px Geist, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('100+', 0, 0.8); g.restore()
  }

  return {
    load,
    /* One frame. `s` is the story, `now` runs the acts, `cam` maps the card to the canvas, `on` gets what the acts do to
       the curtain: on.enter(kind, x, y) as an act goes into it. Returns the walkers, so the cloth can feel them pass. */
    draw(g, { s, now, cam, px, on, arrive = 1 }) {
      const s2 = Math.min(s, 2), ask = clamp(s - 2)
      const fold = clamp(s - 1), foldE = sway(fold), group = clamp(s)
      const w = g.canvas.width, h = g.canvas.height
      const set = (q) => q.setTransform(cam.k * px, 0, 0, cam.k * px, -cam.x * cam.k * px, -cam.y * cam.k * px)
      g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, w, h); set(g)
      const o = Object.fromEntries(P.map((p, i) => {
        const q = pose(p, s2)
        if (arrive < 1) { const t = springAt((arrive * 1.5 - Math.abs(i - 4) * 0.05), 0.5, 0.82); q.y += (1 - t) * 46; q.a *= clamp(t * 1.4) }
        return [p.id, q]
      }))

      // ---- the acts: each person's last three, climbing into the curtain. The person gives a small hop as they act ----
      const rows = COLS.map((c, i) => {
        const front = o[P.find((p) => p.act === c.k).id], k = Math.min(1, Math.floor(s2)), A = c.at[k], B = c.at[k + 1]
        const t = now - born + c.off + EVERY * 3, n = Math.floor(t / EVERY), f = t - n * EVERY, st = acts[i]
        if (st.n !== n) { st.n = n; st.spent = false }
        const x = lerp(A[0], B[0], front.e), y = lerp(A[1], B[1], front.e), hop = still ? 0 : Math.sin(clamp((f - 190) / 340) * Math.PI) * 5
        front.y -= hop * (1 - fold)
        const move = still ? 1 : flight(clamp(f / TRAVEL)), pop = still ? 1 : springAt((f - 240) / 1000, 0.46, 0.7)
        const trail = c.k === 'chat' ? 1 : 1 - clamp(fold * 2.4), live = c.k === 'chat' ? 1 - clamp(ask * 3.2) : 1
        const out = []
        for (let j = 3; j >= 0; j--) {
          const r = j - 1 + move
          if (r < 0 && j === 0) { out.push({ m: 0, x, y: y - hop, z: pop, a: clamp(pop * 1.5) }); continue }
          if (j === 0) { out.push({ m: 0, x, y: y - hop * 0.4, z: 1, a: 1 }); continue }
          const dx = [0, lerp(c.sway[0], c.sway[2], group), lerp(c.sway[1], c.sway[3], group), 0], dy = [0, 46.8, 85.8, 152], sz = [40, 22, 20, 14], al = [1, 0.5, 0.26, 0]
          const q = Math.min(2, Math.floor(r)), e = r - q, sc = lerp(sz[q], sz[q + 1], e)
          const yy = y - lerp(dy[q], dy[q + 1], e)
          if (j === 3 && !st.spent && r > 2.35) { st.spent = true; if (trail > 0.5 && live > 0.5) on?.enter(c.k, x, yy) }
          out.push({ m: clamp(r * 1.4), x: x + lerp(dx[q], dx[q + 1], e) + Math.sin(e * Math.PI) * (j % 2 ? 5 : -5), y: yy, z: r < 1 ? 1 : sc / 22, a: lerp(al[q], al[q + 1], e) * trail })
        }
        return { c, out, live }
      })
      const put = (q, i, a = 1) => { q.save(); q.globalAlpha *= a * arrive; for (const b of rows[i].out) bubble(q, rows[i].c.k, b.x, b.y, b.m, b.z, b.a * rows[i].live); q.restore() }

      const by = Object.fromEntries(P.map((p) => [p.id, p])), ground = clamp((group - 0.45) / 0.55)
      // ---- the groups on either side. They step back together, so they are drawn on their own sheet and dimmed as one ----
      const dim = s < 2 ? lerp(1, 0.36, foldE) : lerp(0.36, 0.22, ask)
      const sides = (q) => {
        for (const [ids, x, i] of [[['p9', 'p13', 'p14'], o.p14.x, 0], [['p3', 'p8', 'p7'], o.p7.x, 2]]) {
          floor(q, x, 416, lerp(192, 166, foldE), lerp(32, 28, foldE), AUD[COLS[i].k], ground)
          for (const id of ids) if (o[id].a > 0.004) tile(q, by[id], o[id])
          put(q, i)
          count(q, x, 404, clamp((group - 0.72) / 0.26) * (1 - clamp(fold * 3)))
        }
      }
      if (dim > 0.995) sides(g)
      else {
        if (layer.width !== w || layer.height !== h) { layer.width = w; layer.height = h }
        lg.setTransform(1, 0, 0, 1, 0, 0); lg.clearRect(0, 0, w, h); set(lg); sides(lg)
        g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = dim; g.drawImage(layer, 0, 0); g.restore()
      }

      // ---- the middle three, who become the twin ----
      const F = o.p5, land = ask > 0 ? springAt(clamp((ask - 0.5) * 2) * 0.9, 0.5, 0.6) : 0
      if (ask > 0.5 && !still) F.squash = 1 - Math.sin(clamp((ask - 0.5) * 3.2) * Math.PI) * 0.03
      floor(g, 880, 416, lerp(192, 280, foldE), lerp(32, 44, foldE), AUD.chat, ground)
      const faceBox = (p, q) => { // where this person's face is on the card, folded in or not
        const a = [q.x - q.w / 2 - 0.0595 * q.w, q.y - q.w / 2 - 0.037 * q.w, 1.12 * q.w]
        if (s <= 1) return null
        const S = pose(p, 1), from = [S.x - S.w / 2 - 0.0595 * S.w, S.y - S.w / 2 - 0.037 * S.w, 1.12 * S.w], e = q.e
        return s2 > 1 ? [0, 1, 2].map((i) => lerp(from[i], p.face[i], e)) : a
      }
      const inFront = (q, f) => [f[0] - (q.x - q.w / 2), f[1] - (q.y - q.w / 2), f[2]]
      for (const id of ['p19', 'p16']) if (F.e < 0.999 || s <= 1) { const f = faceBox(by[id], o[id]); tile(g, by[id], o[id], f ? { face: inFront(o[id], f) } : {}) }
      const f5 = faceBox(by.p5, F), room = s > 1 ? sway(clamp(foldE / 0.62)) : 0
      tile(g, by.p5, F, {
        twin: s > 1 ? foldE : 0,
        lit: clamp(land),
        ...(f5 && { face: inFront(F, f5) }),
        // the other two come in from behind: the tile slides open from both sides as it grows, onto the very place they
        // already are, so nobody fades in
        inside: room > 0 && ready && faces.p19 && faces.p16 ? (q) => {
          for (const id of ['p19', 'p16']) {
            const f = inFront(F, faceBox(by[id], o[id])), lean = o[id].lean
            q.save(); q.beginPath(); q.rect(id === 'p19' ? 0 : F.w * (1 - room / 2), 0, (F.w * room) / 2, F.w); q.clip(); q.translate(f[0] + f[2] / 2, f[1] + f[2] / 2); q.rotate((lean * Math.PI) / 180); q.drawImage(faces[id], -f[2] / 2, -f[2] / 2, f[2], f[2]); q.restore()
          }
        } : null,
      })
      put(g, 1)
      count(g, 880, 404, clamp((group - 0.72) / 0.26) * (1 - clamp(ask * 3)))

      // ---- the question's light, down the slit to the top of the twin ----
      const drop = flight(clamp((ask - 0.24) / 0.36))
      if (drop > 0) {
        const y0 = 118, y1 = lerp(y0, 236, drop), q = g.createLinearGradient(0, y0, 0, y1), c = dark ? ['191,239,255', '127,224,255', '255,255,255'] : ['120,206,244', '64,194,238', '40,182,232'], a = dark ? [0.2, 0.9, 1] : [0.16, 0.75, 1]
        q.addColorStop(0, `rgba(${c[0]},${a[0]})`); q.addColorStop(0.6, `rgba(${c[1]},${a[1]})`); q.addColorStop(1, `rgba(${c[2]},${a[2]})`)
        const halo = (wd, al) => { const m = g.createLinearGradient(880 - wd, 0, 880 + wd, 0), k = dark ? '127,224,255' : '64,194,238'; m.addColorStop(0, `rgba(${k},0)`); m.addColorStop(0.5, `rgba(${k},${al})`); m.addColorStop(1, `rgba(${k},0)`); g.save(); g.globalAlpha *= 0.9; g.fillStyle = m; g.beginPath(); g.moveTo(880 - wd * 0.3, y0); g.lineTo(880 + wd * 0.3, y0); g.lineTo(880 + wd, y1); g.lineTo(880 - wd, y1); g.fill(); g.restore() }
        halo(9, dark ? 0.42 : 0.34); g.fillStyle = q; g.fillRect(879, y0, 2, y1 - y0)
        const touch = clamp((ask - 0.56) / 0.2)
        if (touch > 0) {
          const half = lerp(6, 44, 1 - (1 - touch) ** 3), m = g.createLinearGradient(880 - half, 0, 880 + half, 0), k = dark ? '255,255,255' : '40,182,232'
          m.addColorStop(0, `rgba(${k},0)`); m.addColorStop(0.5, `rgba(${k},${touch})`); m.addColorStop(1, `rgba(${k},0)`); g.fillStyle = m; g.fillRect(880 - half, 235.5, half * 2, 2)
          g.save(); g.globalAlpha *= touch; g.fillStyle = dark ? '#dff7ff' : '#28b6e8'; g.translate(871, 226); g.beginPath(); g.moveTo(0, 10); g.bezierCurveTo(5, 10, 8, 7, 8, 0); g.lineTo(10, 0); g.bezierCurveTo(10, 7, 13, 10, 18, 10); g.closePath(); g.fill(); g.restore()
        }
      }
      return P.map((p) => o[p.id])
    },
  }
}
