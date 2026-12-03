/* Motion for "A crowd, never a person" (Crowd.jsx). The spec is the notes under the four states in Figma section 682:177.

   The crowd is live: 2,400 accounts as points of added light on one WebGL canvas, the sphere turning once every 40 s.
   - Narrowing it down, every account past the count leaves along its own radius (--ease-out, 600 ms, 2 ms apart from
     the centre out), dims to 30% and turns a cooler grey, then keeps drifting outward (a slow loop, invisible where it
     wraps). The sphere shrinks with the count (190 px at 2,400, 148 at 600, 96 at the floor) and the readout counts in
     tabular figures. Each account eases from wherever it is, so a move taken back halfway turns round smoothly.
   - At the floor the last 100 settle into a ring (--ease-back, 500 ms, 4 ms apart round the ring) that keeps turning.
   - The knob: dragged 1:1 (a 35 ms follow smooths the pointer's steps); a click on the track glides it there (spring
     0.38 / 0.92). Pulled past 100 it follows at a fifth of the distance, squashes against the floor and the floor line
     brightens; let go, it springs home (stiffness 300, damping 24). Keys: arrows a tick, Page Up / Down four, Home / End.
   - The fill is the aurora bake, uncovered up to the knob (a window that slides, its picture sliding back, a soft
     masked edge under the knob), with a pool of light riding just ahead of the knob.
   - The stars drift at 0.15x the scroll; the knob's glow breathes twice (1.6 s, --ease-ui) the first time it is well
     up the screen, then stops.
   One frame loop, only while the section is near the screen and the tab is shown; it allocates nothing. Transform and
   opacity only on the page. Reduced motion, or no WebGL: the three baked states crossfade in 240 ms, the knob jumps. */

import { CROWD, FLOOR, N, R0, RING, X0, XF, radiusOf, vOf, xOf } from './crowdData.js'

export const still = () => typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

/* ---- curves (animation.md §2), sampled into tables so easing 2,400 accounts a frame is a lookup */
function bezier(x1, y1, x2, y2) {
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
function table(f, n = 512) {
  const t = new Float32Array(n + 1)
  for (let i = 0; i <= n; i++) t[i] = f(i / n)
  return (x) => { if (x <= 0) return t[0]; if (x >= 1) return t[n]; const p = x * n, i = p | 0; return t[i] + (t[i + 1] - t[i]) * (p - i) }
}
const EASE_OUT = table(bezier(0.22, 1, 0.36, 1)) // --ease-out
const EASE_BACK = table(bezier(0.34, 1.56, 0.64, 1)) // --ease-back
const CSS_UI = 'cubic-bezier(0.215, 0.61, 0.355, 1)' // --ease-ui
const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x)
// 1 - exp(-x), the bakes' tone curve, as a lookup (three a point, 2,400 points a frame)
const TONE = (() => { const t = new Float32Array(1025); for (let i = 0; i <= 1024; i++) t[i] = 1 - Math.exp(-(i * 12) / 1024); return t })()
const tone = (x) => { if (x <= 0) return 0; if (x >= 12) return 1; const p = (x * 1024) / 12, i = p | 0; return TONE[i] + (TONE[i + 1] - TONE[i]) * (p - i) }
const smooth01 = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t))
// frame-rate-independent follow (animation.md §5.5)
const follow = (c, t, dt, tau) => c + (t - c) * (1 - Math.exp(-dt / tau))

// closed-form damped spring (animation.md §5.1): position and speed t seconds in, so a move can be taken over anywhere
function spring(from, to, velocity, { response, damping }) {
  const w0 = (2 * Math.PI) / response
  const x0 = from - to
  if (damping < 1) {
    const k = damping * w0
    const wd = w0 * Math.sqrt(1 - damping * damping)
    const b = (velocity + k * x0) / wd
    return {
      to,
      x: (t) => to + Math.exp(-k * t) * (x0 * Math.cos(wd * t) + b * Math.sin(wd * t)),
      v: (t) => Math.exp(-k * t) * ((b * wd - k * x0) * Math.cos(wd * t) - (x0 * wd + k * b) * Math.sin(wd * t)),
    }
  }
  const b = velocity + w0 * x0
  return { to, x: (t) => to + (x0 + b * t) * Math.exp(-w0 * t), v: (t) => (b - w0 * (x0 + b * t)) * Math.exp(-w0 * t) }
}
const HOME = { response: (2 * Math.PI) / Math.sqrt(300), damping: 24 / (2 * Math.sqrt(300)) } // stiffness 300, damping 24
const GLIDE = { response: 0.38, damping: 0.92 } // a list sliding to a new place (animation.md §4)

/* ---- the crowd: the same sphere as the bakes (crowd.py), seeded so it is the same crowd on every visit */
function seeded(n) { let a = n >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 } }
const PAL = [[79, 209, 255], [94, 171, 255], [34, 211, 197], [139, 124, 255]].map((c) => c.map((v) => v / 255)) // aqua, blue, teal, violet
const AQUA = PAL[0]

function makeCrowd() {
  const r = seeded(674)
  const gauss = () => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r())
  const P = new Float32Array(N * 3), RAD = new Float32Array(N), F = new Float32Array(N)
  const COL = new Float32Array(N * 3), DIM = new Float32Array(N * 3)
  const BEAD = new Uint8Array(N), FAR = new Float32Array(N), PH = new Float32Array(N), SP = new Float32Array(N)
  let fmin = 1e9, fmax = -1e9
  for (let i = 0; i < N; i++) {
    // mostly on the shell, some inside (a Fibonacci sphere, a little jitter)
    const phi = Math.acos(1 - (2 * (i + 0.5)) / N), th = Math.PI * (1 + Math.sqrt(5)) * (i + 0.5)
    const rad = r() < 0.78 ? 1 + gauss() * 0.025 : 0.55 + r() * 0.41
    const x = Math.cos(th) * Math.sin(phi) * rad + gauss() * 0.012
    const y = Math.sin(th) * Math.sin(phi) * rad + gauss() * 0.012
    const z = Math.cos(phi) * rad + gauss() * 0.012
    P[i * 3] = x; P[i * 3 + 1] = y; P[i * 3 + 2] = z
    RAD[i] = Math.hypot(x, y, z)
    // colour regions from a smooth field on the sphere
    const f = Math.sin(3.1 * x + 1.3) + Math.cos(2.7 * y - 0.4) + 0.8 * Math.sin(2.2 * z + 2.0)
    F[i] = f
    if (f < fmin) fmin = f
    if (f > fmax) fmax = f
    BEAD[i] = r() < 0.12 ? 1 : 0 // about one in eight is a bead (bigger, brighter) while it is on the near side
    FAR[i] = 1.22 + 0.42 * r() // how far out it settles when it leaves (the floor bake's push)
    PH[i] = r() // where it is in its slow outward drift
    SP[i] = 1 / (16 + 10 * r()) // one drift every 16 to 26 s
  }
  for (let i = 0; i < N; i++) {
    const t = (F[i] - fmin) / (fmax - fmin)
    let cr = 0, cg = 0, cb = 0
    for (let k = 0; k < 4; k++) { const w = Math.exp(-((t - k / 3) ** 2) / 0.05); cr += w * PAL[k][0]; cg += w * PAL[k][1]; cb += w * PAL[k][2] }
    const m = Math.max(cr, cg, cb)
    cr = (cr / m) * 0.96 + 0.04; cg = (cg / m) * 0.96 + 0.04; cb = (cb / m) * 0.96 + 0.04
    COL[i * 3] = cr; COL[i * 3 + 1] = cg; COL[i * 3 + 2] = cb
    // once it has left: toward a cool grey
    DIM[i * 3] = cr * 0.55 + 0.45 * 0.62; DIM[i * 3 + 1] = cg * 0.55 + 0.45 * 0.72; DIM[i * 3 + 2] = cb * 0.55 + 0.45 * 0.86
  }
  // who stays longest: a shuffled order; ranks 0 to 99 hold at the floor
  const byRank = new Int32Array(N)
  for (let i = 0; i < N; i++) byRank[i] = i
  for (let i = N - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); const t = byRank[i]; byRank[i] = byRank[j]; byRank[j] = t }
  const FK = new Int16Array(N).fill(-1)
  for (let k = 0; k < FLOOR; k++) FK[byRank[k]] = k
  // the ring: a pixel either way, white-aqua beads, a hair of angle jitter
  const RR = new Float32Array(FLOOR), RI = new Float32Array(FLOOR), RW = new Float32Array(FLOOR), RJ = new Float32Array(FLOOR)
  for (let k = 0; k < FLOOR; k++) { RR[k] = RING + gauss() * 1.2; RI[k] = 1.6 + 0.6 * r(); RW[k] = 0.35 + 0.25 * r(); RJ[k] = gauss() * 0.012 }
  return { P, RAD, COL, DIM, BEAD, FAR, PH, SP, byRank, FK, RR, RI, RW, RJ }
}

/* ---- WebGL: one program, points added together (blend ONE, ONE). Each is the bakes' account: a core (a Gaussian, or
   for a bead a small disc with a soft edge) and a faint halo, the 3 px glow of the bakes. */
const VS = `
attribute vec2 a_pos; attribute vec3 a_col; attribute vec4 a_shape;
uniform vec2 u_res; uniform float u_px; uniform float u_max;
varying vec3 v_col; varying vec4 v_shape; varying float v_fade;
void main() {
  vec2 c = a_pos / u_res * 2.0 - 1.0;
  gl_Position = vec4(c.x, -c.y, 0.0, 1.0);
  float sz = min(a_shape.x * u_px, u_max);
  gl_PointSize = sz;
  // fade to nothing 60 px from the canvas's edges, so no account is ever cut on a straight line
  float e = min(min(a_pos.x, u_res.x - a_pos.x), min(a_pos.y, u_res.y - a_pos.y));
  float f = clamp(e / 60.0, 0.0, 1.0);
  // a core finer than a device pixel twinkles as it moves: widen it, keeping its light
  float s1 = max(a_shape.y, 0.62 / u_px);
  float amp = a_shape.y / s1;
  v_fade = f * f;
  v_col = a_col;
  v_shape = vec4(sz / u_px, s1, a_shape.z / (amp * amp), a_shape.w);
  v_col *= amp * amp;
}`
const FS = `
precision mediump float;
varying vec3 v_col; varying vec4 v_shape; varying float v_fade;
void main() {
  vec2 d = (gl_PointCoord - 0.5) * v_shape.x;
  float r = length(d);
  float e = max(r - v_shape.w, 0.0);
  float hs = v_shape.x / 6.0;
  float k = exp(-e * e / (2.0 * v_shape.y * v_shape.y)) + v_shape.z * exp(-r * r / (2.0 * hs * hs));
  vec3 c = v_col * (k * v_fade);
  gl_FragColor = vec4(c, max(c.r, max(c.g, c.b)));
}`
const STRIDE = 9 // x, y, r, g, b, size, core sigma, halo, disc radius

function makeGL(canvas, capacity) {
  if (canvas.__cw) return canvas.__cw // a remount (StrictMode) reuses the context the canvas already has
  const opts = { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, preserveDrawingBuffer: false }
  let gl = null
  try { gl = canvas.getContext('webgl2', opts) || canvas.getContext('webgl', opts) } catch { gl = null }
  if (!gl || gl.isContextLost()) return null
  const two = typeof WebGL2RenderingContext !== 'undefined' && gl instanceof WebGL2RenderingContext
  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s }
  const prog = gl.createProgram()
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS))
  gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS))
  gl.linkProgram(prog)
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null
  gl.useProgram(prog)
  const vbo = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, vbo)
  gl.bufferData(gl.ARRAY_BUFFER, capacity * STRIDE * 4, gl.DYNAMIC_DRAW)
  const attr = (name, n, off) => { const l = gl.getAttribLocation(prog, name); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, n, gl.FLOAT, false, STRIDE * 4, off * 4) }
  attr('a_pos', 2, 0); attr('a_col', 3, 2); attr('a_shape', 4, 5)
  const uRes = gl.getUniformLocation(prog, 'u_res'), uPx = gl.getUniformLocation(prog, 'u_px'), uMax = gl.getUniformLocation(prog, 'u_max')
  gl.uniform2f(uRes, CROWD.w, CROWD.h)
  gl.uniform1f(uMax, gl.getParameter(gl.ALIASED_POINT_SIZE_RANGE)[1] || 64)
  gl.disable(gl.DEPTH_TEST)
  gl.enable(gl.BLEND)
  gl.blendFunc(gl.ONE, gl.ONE)
  gl.clearColor(0, 0, 0, 0)
  const api = {
    lost: () => gl.isContextLost(),
    size(w, h, px) {
      if (canvas.width !== w) canvas.width = w
      if (canvas.height !== h) canvas.height = h
      gl.viewport(0, 0, w, h)
      gl.uniform1f(uPx, px)
    },
    draw(buf, count) {
      gl.clear(gl.COLOR_BUFFER_BIT)
      if (!count) return
      if (two) gl.bufferSubData(gl.ARRAY_BUFFER, 0, buf, 0, count * STRIDE)
      else gl.bufferSubData(gl.ARRAY_BUFFER, 0, buf)
      gl.drawArrays(gl.POINTS, 0, count)
    },
  }
  canvas.__cw = api
  return api
}

/* the tilt the bakes use (x -22°, then y 18°); the sphere spins on its own axis under it */
const TA = (() => {
  const a = (-22 * Math.PI) / 180, b = (18 * Math.PI) / 180
  const ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b)
  // Ry(b) · Rx(a)
  return [cb, sb * sa, sb * ca, 0, ca, -sa, -sb, cb * sa, cb * ca]
})()
const OM = (2 * Math.PI) / 40 // once every 40 s
const fmt = (n) => (n < 1000 ? String(n) : `${(n / 1000) | 0},${String(n % 1000).padStart(3, '0')}`) // 2,400

/* ================================================================================================ */
export function startCrowd({ root, stillMode = false, onFail }) {
  const scroller = root.closest('.hm-root') || document.scrollingElement
  const q = (s) => root.querySelector(s)
  const stage = q('.cw-stage'), stars = q('.cw-stars'), slider = q('.cw-slider'), knob = q('.cw-knob'), squash = q('.cw-knob-sq')
  const glow = q('.cw-knob-glow'), hit = q('.cw-hit'), fill = q('.cw-fill'), win = q('.cw-fill-win'), pic = q('.cw-fill-img')
  const head = q('.cw-head'), floorHi = q('.cw-floor-hi'), readout = q('.cw-readout'), count = q('.cw-count')
  const labels = [...root.querySelectorAll('.cw-scale [data-v]')].map((el) => ({ el, x: xOf(+el.dataset.v) }))
  const canvas = q('.cw-dots'), haze = q('.cw-haze'), rim = q('.cw-rim'), orbit = q('.cw-orbit')
  const stills = [...root.querySelectorAll('.cw-still')]

  /* ---- layout: the 1280x900 stage centred in one screen, scaled down to fit (never up) */
  let W = 0, V = 0, s = 1, ox = 0, oy = 0, dpr = 1, top = 0
  const measure = () => {
    const r = root.getBoundingClientRect(), sr = scroller.getBoundingClientRect?.() || { top: 0 }
    top = r.top - sr.top + scroller.scrollTop
    scrolled = true
  }
  const layout = () => {
    W = root.clientWidth
    V = scroller.clientHeight || window.innerHeight
    s = Math.min(1, W / 1280, V / 900)
    ox = Math.round((W - 1280 * s) / 2); oy = Math.round((V - 900 * s) / 2)
    dpr = Math.min(2, window.devicePixelRatio || 1)
    root.style.setProperty('--cw-v', `${V}px`)
    stage.style.transform = `translate(${ox}px, ${oy}px) scale(${s})`
    // the frame's own star tile, from the 1440 frame's left edge (80 px left of the stage)
    stars.style.backgroundSize = `${1280 * s}px ${900 * s}px`
    stars.style.backgroundPosition = `${ox - 80 * s}px ${oy}px`
    if (gl) gl.size(Math.round(CROWD.w * s * dpr), Math.round(CROWD.h * s * dpr), s * dpr)
    measure()
    lastKx = NaN; lastStar = ''
  }
  const r1 = (v) => Math.round(v * s * dpr) / (s * dpr) // whole device pixels

  /* ---- the knob */
  let kx = X0, kv = 0, mode = 0 // 0 at rest, 1 following the pointer, 2 on a spring
  let target = X0, path = null, pathT0 = 0, pinned = false, dragging = false
  let T = 0 // the loop's own clock (s): it stops with the loop, so nothing jumps when the section comes back
  const rubber = (x) => (x <= XF ? Math.max(X0, x) : stillMode ? XF : XF + 12 * Math.tanh((x - XF) / 60)) // past the floor: a fifth of the distance, softly capped
  const stepKnob = (dt) => {
    if (mode === 1) {
      const nx = follow(kx, target, dt, 0.035)
      kv = dt > 0 ? (nx - kx) / dt : 0
      kx = nx
      if (!dragging && Math.abs(kx - target) < 0.02) { kx = target; kv = 0; mode = 0 }
    } else if (mode === 2) {
      const t = T - pathT0
      kx = path.x(t); kv = path.v(t)
      if (t > 0.05 && Math.abs(kx - path.to) < 0.02 && Math.abs(kv) < 1) { kx = path.to; kv = 0; mode = 0; pinned = false }
    }
  }
  const springTo = (x, cfg, v0 = kv) => {
    if (stillMode) { kx = target = Math.min(XF, Math.max(X0, x)); mode = 0; pinned = false; return }
    path = spring(kx, x, v0, cfg); pathT0 = T; mode = 2
  }

  /* ---- what the knob says: the value, the accounts in view, the floor */
  let lastKx = NaN, lastQ = -1, lastN = N, lastLabel = -1, lastFloor = false, lastFill = '', lastHead = '', lastPress = false, lastStill = -1
  let shownN = N, curN = N, curFloor = false
  const writeSlider = () => {
    const vx = pinned ? XF : Math.min(XF, Math.max(X0, kx))
    const atFloor = vx >= XF - 0.01
    const n = atFloor ? FLOOR : Math.max(FLOOR, Math.round(vOf(vx) / 10) * 10)
    const kr = r1(kx)
    if (kr !== lastKx) {
      lastKx = kr
      knob.style.transform = `translate3d(${kr.toFixed(2)}px,0,0)`
      // the fill: uncovered to just past the knob; at the floor the whole bake shows, as in the frame
      const edge = kr + 26 + 34 * smooth01((kr - 380) / 70)
      win.style.transform = `translate3d(${edge.toFixed(2)}px,0,0)`
      pic.style.transform = `translate3d(${(-edge).toFixed(2)}px,0,0)`
      const fo = smooth01((kr - X0) / 50).toFixed(3)
      if (fo !== lastFill) { fill.style.opacity = fo; lastFill = fo }
      // a pool of light just ahead of the knob, so the fill is brightest where it was dragged to (the floor bake
      // already is, so it fades out on the way there)
      const ho = (smooth01((kr - 30) / 80) * (1 - smooth01((kr - 300) / 150))).toFixed(3)
      head.style.transform = `translate3d(${(kr - 108).toFixed(2)}px,0,0)`
      if (ho !== lastHead) { head.style.opacity = ho; lastHead = ho }
      // the label it is on goes white
      let on = -1
      for (let i = 0; i < labels.length; i++) if (Math.abs(labels[i].x - Math.min(XF, kr)) < 14) on = i
      if (on !== lastLabel) { if (lastLabel >= 0) labels[lastLabel].el.classList.remove('is-on'); if (on >= 0) labels[on].el.classList.add('is-on'); lastLabel = on }
    }
    // squashed against the floor: wider and flatter, by how far past it the knob is (Figma 682:988: 36x28 at 8 px past)
    const qv = Math.round(clamp((kx - XF) / 8) * 1000) / 1000
    if (qv !== lastQ) { squash.style.transform = qv > 0 ? `scale(${(1 + 0.125 * qv).toFixed(4)},${(1 - 0.125 * qv).toFixed(4)})` : 'none'; lastQ = qv }
    const press = kx > XF + 0.5
    if (press !== lastPress) { slider.classList.toggle('is-press', press); lastPress = press }
    if (atFloor && !lastFloor && !stillMode && !press) flashFloor()
    if (atFloor !== lastFloor) {
      readout.classList.toggle('is-floor', atFloor)
      lastFloor = atFloor
    }
    if (n !== shownN) {
      shownN = n
      count.textContent = fmt(n)
      knob.setAttribute('aria-valuenow', String(n))
      knob.setAttribute('aria-valuetext', `${fmt(n)} ${atFloor ? 'accounts, the floor' : 'accounts in view'}`)
    }
    if (stillMode) {
      const b = n >= 1200 ? 0 : n > FLOOR ? 1 : 2
      if (b !== lastStill) { stills.forEach((el, i) => el.classList.toggle('is-on', i === b)); lastStill = b }
    }
    curN = n; curFloor = atFloor
  }
  let flash = null
  const flashFloor = () => {
    flash?.cancel()
    flash = floorHi.animate([{ opacity: 0 }, { opacity: 1, offset: 0.2 }, { opacity: 1, offset: 0.5 }, { opacity: 0 }], { duration: 320, easing: CSS_UI })
  }

  /* ---- the crowd (live) */
  const C = stillMode ? null : makeCrowd()
  const TRAIL = 10 // at most this many points in one streak
  const CAP = N * (1 + TRAIL)
  const buf = stillMode ? null : new Float32Array(CAP * STRIDE)
  const OF = new Float32Array(N), OT = new Float32Array(N), O0 = new Float32Array(N), OD = new Float32Array(N).fill(0.6)
  const PR = new Float32Array(N), UXa = new Float32Array(N), UYa = new Float32Array(N), LX = new Float32Array(N), LY = new Float32Array(N)
  const QF = new Float32Array(FLOOR), QT = new Float32Array(FLOOR), Q0 = new Float32Array(FLOOR), QD = new Float32Array(FLOOR).fill(0.5), QE = new Uint8Array(FLOOR)
  const SLOT = new Float32Array(FLOOR), ORD = new Int16Array(FLOOR), SA = new Float32Array(FLOOR), SI = new Int16Array(FLOOR)
  let gl = null, Rcur = R0, ringOn = false, ringT0 = 0, G = 0, G0 = 0, GF = 0, GT = 0, GD = 0.5, firstFrame = true
  const outAt = (i) => { const e = (T - O0[i]) / OD[i]; return e <= 0 ? OF[i] : e >= 1 ? OT[i] : OF[i] + (OT[i] - OF[i]) * EASE_OUT(e) }
  const ringAt = (k) => { const e = (T - Q0[k]) / QD[k]; return e <= 0 ? QF[k] : e >= 1 ? QT[k] : QF[k] + (QT[k] - QF[k]) * (QE[k] ? EASE_BACK(e) : EASE_OUT(e)) }

  // accounts past the count leave, ones back under it return; 2 ms apart, from the centre out (back in: outside in)
  const retarget = (n) => {
    if (n === lastN) return
    const leaving = n < lastN, lo = Math.min(n, lastN), hi = Math.max(n, lastN)
    const spread = Math.min(0.36, 0.002 * (hi - lo))
    for (let rk = lo; rk < hi; rk++) {
      const i = C.byRank[rk]
      const rn = clamp(PR[i])
      OF[i] = outAt(i); OT[i] = leaving ? 1 : 0
      O0[i] = T + spread * (leaving ? rn : 1 - rn)
      OD[i] = leaving ? 0.6 : 0.5
    }
    lastN = n
  }
  // the floor's 100 take places round the ring in the order they already sit, so each moves the least
  const assignSlots = () => {
    for (let k = 0; k < FLOOR; k++) { const i = C.byRank[k]; SA[k] = Math.atan2(UYa[i], UXa[i]); SI[k] = k }
    for (let a = 1; a < FLOOR; a++) { const v = SI[a]; let b = a - 1; while (b >= 0 && SA[SI[b]] > SA[v]) { SI[b + 1] = SI[b]; b-- } SI[b + 1] = v }
    let cs = 0, sn = 0
    for (let o = 0; o < FLOOR; o++) { const k = SI[o]; ORD[k] = o; const d = SA[k] - (2 * Math.PI * o) / FLOOR; cs += Math.cos(d); sn += Math.sin(d) }
    const off = Math.atan2(sn, cs)
    for (let k = 0; k < FLOOR; k++) SLOT[k] = off + (2 * Math.PI * ORD[k]) / FLOOR + C.RJ[k]
    ringT0 = T
  }
  const setRing = (on) => {
    if (on === ringOn) return
    ringOn = on
    if (on) {
      let fresh = true
      for (let k = 0; k < FLOOR; k++) if (ringAt(k) > 0.01) { fresh = false; break }
      if (fresh) assignSlots()
      // they settle round the ring, 4 ms apart (--ease-back, 500 ms)
      for (let k = 0; k < FLOOR; k++) { QF[k] = ringAt(k); QT[k] = 1; Q0[k] = T + 0.004 * ORD[k]; QD[k] = 0.5; QE[k] = 1 }
      GF = G; GT = 1; G0 = T; GD = 0.7
    } else {
      // and leave it together, a shorter move (--ease-out, 360 ms)
      for (let k = 0; k < FLOOR; k++) { QF[k] = ringAt(k); QT[k] = 0; Q0[k] = T; QD[k] = 0.36; QE[k] = 0 }
      GF = G; GT = 0; G0 = T; GD = 0.36
    }
  }

  /* one frame of the crowd into the vertex buffer; returns the number of points. The light of each account is the
     bakes' (crowd.py): a small account peaks at 1 - exp(-2.1 I k), k = 0.55 + 0.75 depth (nearer is bigger); a bead
     is a disc of radius 1.3 k at 1 - exp(-2.9 I); the halo is their 3 px glow. */
  const POW = new Float32Array(257)
  let powE = -1
  const LEFT = 0.8 // an account that has left keeps this much of its light (the floor bake's 0.5 to 0.85)
  const buildPoints = (dt) => {
    const { P, RAD, COL, DIM, BEAD, FAR, PH, SP, FK, RR, RI, RW } = C
    const th = T * OM, c = Math.cos(th), sn = Math.sin(th)
    const m00 = TA[0] * c - TA[2] * sn, m01 = TA[1], m02 = TA[0] * sn + TA[2] * c
    const m10 = TA[3] * c - TA[5] * sn, m11 = TA[4], m12 = TA[3] * sn + TA[5] * c
    const m20 = TA[6] * c - TA[8] * sn, m21 = TA[7], m22 = TA[6] * sn + TA[8] * c
    const R = Rcur, cx = CROWD.cx, cy = CROWD.cy
    // the accounts still in view brighten a little as there are fewer of them (the 600 bake: 1.35x)
    const f6 = smooth01((R0 - R) / 42)
    const boost = 1 + 0.35 * f6
    // and the far side shows more of them (the 600 bake keeps its 600 from the near side: the sphere stays full)
    const pe = 2.4 - 1.1 * f6
    if (Math.abs(pe - powE) > 0.002) { powE = pe; for (let j = 0; j <= 256; j++) POW[j] = Math.pow(j / 256, pe) }
    const rAng = (T - ringT0) * OM
    const idt = dt > 0 ? 1 / dt : 0
    let w = 0, tw = N * STRIDE // heads first, then the trails behind the ones leaving
    for (let i = 0; i < N; i++) {
      const i3 = i * 3
      const px = P[i3], py = P[i3 + 1], pz = P[i3 + 2]
      const x = m00 * px + m01 * py + m02 * pz, y = m10 * px + m11 * py + m12 * pz, z = m20 * px + m21 * py + m22 * pz
      const dl0 = Math.sqrt(x * x + y * y)
      PR[i] = dl0; UXa[i] = x; UYa[i] = y
      const depth = (z + 1.1) / 2.2
      const fr = 1 - Math.abs(z) / RAD[i]
      const fres = fr > 0 ? fr : 0
      const dq = (depth < 0 ? 0 : depth > 1 ? 1 : depth) * 256, di = dq | 0
      let I = (0.1 + 0.9 * (di >= 256 ? POW[256] : POW[di] + (POW[di + 1] - POW[di]) * (dq - di))) * (1 + (z > -0.1 ? 1.4 * fres * fres * fres * fres : 0))
      let X = cx + x * R, Y = cy + y * R
      let cr = COL[i3], cg = COL[i3 + 1], cb = COL[i3 + 2]
      let sk = 0.55 + 0.75 * depth
      // a bead only on the near side (it turns into a small account going round the back)
      let bw = BEAD[i] === 1 ? smooth01((depth - 0.5) / 0.12) : 0
      const o = outAt(i)
      let ux = 0, uy = 0, env = 1
      if (o > 0.0005) {
        const dl = dl0 > 0.05 ? dl0 : 0.05
        ux = x / dl; uy = y / dl
        // fully out: drift on outward, fading in at the start of the loop and out at its end
        if (o > 0.999 && OT[i] === 1) { let ph = PH[i] + dt * SP[i]; if (ph >= 1) ph -= 1; PH[i] = ph }
        const ph = PH[i]
        env = smooth01(ph / 0.2) * (1 - smooth01((ph - 0.75) / 0.25))
        const far = R0 * FAR[i], push = R0 * (0.14 + 0.32 * ph)
        X += (cx + x * far + ux * push - X) * o
        Y += (cy + y * far + uy * push - Y) * o
        I *= boost + (LEFT * env - boost) * o // dims, and turns a cooler grey
        cr += (DIM[i3] - cr) * o; cg += (DIM[i3 + 1] - cg) * o; cb += (DIM[i3 + 2] - cb) * o
        bw *= 1 - o
      } else I *= boost
      const k = FK[i]
      if (k >= 0) {
        const qr = ringAt(k)
        if (qr !== 0) {
          const a = SLOT[k] + rAng
          X += (cx + Math.cos(a) * RR[k] - X) * qr
          Y += (cy + Math.sin(a) * RR[k] - Y) * qr
          const qc = clamp(qr)
          // on the ring: a white-aqua bead (the floor bake: I 1.6 to 2.2, k 1.25)
          I += (RI[k] - I) * qc; sk += (1.25 - sk) * qc; bw += (1 - bw) * qc
          const wt = RW[k]
          cr += (AQUA[0] + (1 - AQUA[0]) * wt - cr) * qc; cg += (AQUA[1] + (1 - AQUA[1]) * wt - cg) * qc; cb += (1 - cb) * qc
        }
      }
      const sm = 1 - bw
      // tone-mapped per channel, as the bakes are: a bright core runs toward white
      const raw = I * (2.1 * sk * sm + 2.9 * bw)
      const lr = tone(raw * cr), lg = tone(raw * cg), lb = tone(raw * cb)
      const L = lr > lg ? (lr > lb ? lr : lb) : lg > lb ? lg : lb
      const halo = (0.07 * I * sk * sm + 0.15 * sk * sk * I * bw) / (L > 0.001 ? L : 0.001)
      const rc = 1.3 * sk - 0.82
      buf[w] = X; buf[w + 1] = Y; buf[w + 2] = lr; buf[w + 3] = lg; buf[w + 4] = lb
      buf[w + 5] = 12 + 8 * bw; buf[w + 6] = (0.45 + 0.25 * depth) * sm + 0.7 * bw; buf[w + 7] = halo; buf[w + 8] = rc > 0 ? rc * bw : 0
      w += STRIDE
      // a soft streak behind each account that has left (the floor bake's 16 px), longer while it moves out fast:
      // points 2 px apart at most, so they read as one line, fading away from the head
      if (o > 0.02) {
        const sp = firstFrame ? 0 : ((X - LX[i]) * ux + (Y - LY[i]) * uy) * idt
        const len = o * (14 * env + clamp(sp * 0.045, 0, 24))
        if (len > 1.5) {
          let n = Math.ceil(len / 2)
          if (n > TRAIL) n = TRAIL
          const st = len / n, a0 = (0.22 * L * st) / 2.005 // a line of Gaussians (sigma 0.8) peaks at a * 2.005 / spacing
          for (let j = 1; j <= n; j++) {
            const g = 1 - (j - 1) / n, a = a0 * g * g
            buf[tw] = X - ux * st * j; buf[tw + 1] = Y - uy * st * j
            buf[tw + 2] = cr * a; buf[tw + 3] = cg * a; buf[tw + 4] = cb * a
            buf[tw + 5] = 4; buf[tw + 6] = 0.8; buf[tw + 7] = 0; buf[tw + 8] = 0
            tw += STRIDE
          }
        }
      }
      LX[i] = X; LY[i] = Y
    }
    firstFrame = false
    // the trails follow the heads in the buffer, so heads + trails is one run
    return tw / STRIDE
  }

  let lastHaze = '', lastRim = '', lastOrbit = '', lastScale = ''
  const writeLight = () => {
    // the sphere's wide soft light and its limb light shrink with it and give way to the ring
    const f = clamp((Rcur - RING) / (R0 - RING))
    const sc = (Rcur / R0).toFixed(4)
    if (sc !== lastScale) { const tf = `scale(${sc})`; haze.style.transform = tf; rim.style.transform = tf; lastScale = sc }
    const ho = (Math.pow(f, 1.2) * (1 - G)).toFixed(3)
    if (ho !== lastHaze) { haze.style.opacity = ho; lastHaze = ho }
    const ro = (Math.pow(f, 0.4) * (1 - G)).toFixed(3)
    if (ro !== lastRim) { rim.style.opacity = ro; lastRim = ro }
    const ob = clamp(G).toFixed(3)
    if (ob !== lastOrbit) { orbit.style.opacity = ob; lastOrbit = ob }
  }

  /* ---- the stars: 0.15x the scroll (moved down 0.85 of it inside the section). The scroll is read first thing in
     a frame, before anything is written, and only when the page has scrolled since (no forced layout while dragging) */
  let lastStar = '', scrolled = true
  const onScroll = () => { scrolled = true }
  const writeStars = (now) => {
    if (stillMode || !scrolled) return
    scrolled = false
    const y = scroller.__smooth?.at(now) ?? scroller.scrollTop
    const d = clamp(y - top, -V, V)
    const st = `translate3d(0,${(0.85 * d).toFixed(1)}px,0)`
    if (st !== lastStar) { stars.style.transform = st; lastStar = st }
  }

  /* ---- one frame */
  let lastNow = 0
  const frame = (now) => {
    let dt = (now - lastNow) / 1000
    lastNow = now
    if (!(dt > 0)) dt = 0
    if (dt > 0.1) dt = 0.1 // a hitch pauses instead of jumping
    T += dt
    writeStars(now)
    stepKnob(dt)
    writeSlider()
    if (gl && !gl.lost()) {
      retarget(curN)
      setRing(curFloor && curN === FLOOR)
      const e = (T - G0) / GD
      G = e <= 0 ? GF : e >= 1 ? GT : GF + (GT - GF) * EASE_OUT(e)
      Rcur = follow(Rcur, radiusOf(curN), dt, 0.12)
      gl.draw(buf, buildPoints(dt))
      writeLight()
    }
  }

  /* ---- the loop: while near the screen and the tab is shown (the sphere always turns there) */
  let raf = 0, near = false
  const tick = (now) => { raf = 0; frame(now); if (near && !document.hidden) raf = requestAnimationFrame(tick) }
  const kick = () => {
    // reduced motion: no loop; the knob is simply where it was put
    if (stillMode) { if (mode === 1) { kx = target; mode = 0 } writeSlider(); return }
    if (!raf && near && !document.hidden) { lastNow = performance.now(); raf = requestAnimationFrame(tick) }
  }

  /* ---- WebGL, made at idle (or as soon as the section nears) so nothing builds while you scroll to it */
  let idle = 0
  const initGL = () => {
    if (gl || stillMode) return
    cancelIdle()
    gl = makeGL(canvas, CAP)
    if (!gl) { onFail?.(); return }
    gl.size(Math.round(CROWD.w * s * dpr), Math.round(CROWD.h * s * dpr), s * dpr)
  }
  const ric = typeof window.requestIdleCallback === 'function'
  const cancelIdle = () => { if (idle) { if (ric) window.cancelIdleCallback(idle); else clearTimeout(idle); idle = 0 } }
  if (!stillMode) idle = ric ? window.requestIdleCallback(initGL, { timeout: 2500 }) : setTimeout(initGL, 200)
  const onLost = (e) => { e.preventDefault(); onFail?.() }
  canvas?.addEventListener('webglcontextlost', onLost)

  /* ---- input: drag the knob, click or drag the track, keys */
  let pid = null, grab = 0, downX = 0, onTrack = false, sl = 0, touched = false
  const breathe = { anim: null }
  const touch = () => {
    if (touched) return
    touched = true
    const a = breathe.anim
    if (a) {
      // let go of the breath from where it is, never a jump to nothing
      const o = +getComputedStyle(glow).opacity || 0
      a.cancel()
      if (o > 0.01) glow.animate([{ opacity: o }, { opacity: 0 }], { duration: 200, easing: CSS_UI })
    }
  }
  const toX = (e) => (e.clientX - sl) / s
  const begin = (e, el) => {
    sl = slider.getBoundingClientRect().left // read once when the gesture starts
    pid = e.pointerId
    dragging = true
    try { el.setPointerCapture(pid) } catch { /* the pointer is already gone */ }
    root.classList.add('is-drag')
    touch()
  }
  const onKnobDown = (e) => {
    if (e.button !== 0 || pid !== null) return
    e.preventDefault()
    knob.focus({ preventScroll: true, focusVisible: false })
    begin(e, knob)
    onTrack = false
    grab = toX(e) - kx
    target = rubber(toX(e) - grab)
    if (mode !== 1) { mode = 1; pinned = false }
    kick()
  }
  const onHitDown = (e) => {
    if (e.button !== 0 || pid !== null) return
    begin(e, hit)
    onTrack = true
    downX = e.clientX
    grab = 0
    pinned = false
    springTo(rubber(toX(e)), GLIDE)
    kick()
  }
  const onMove = (e) => {
    if (e.pointerId !== pid) return
    if (onTrack && Math.abs(e.clientX - downX) < 3) return // still a click
    onTrack = false
    target = rubber(toX(e) - grab)
    if (stillMode) { kx = target; mode = 0 } else if (mode !== 1) { mode = 1; pinned = false }
    kick()
  }
  const onUp = (e) => {
    if (e.pointerId !== pid) return
    pid = null
    dragging = false
    root.classList.remove('is-drag')
    // let go past the floor: it springs home
    if (!stillMode && Math.max(kx, mode === 1 ? target : kx) > XF + 0.3) { target = XF; pinned = true; springTo(XF, HOME) }
    kick()
  }
  const onKey = (e) => {
    const step = { ArrowRight: 12, ArrowDown: 12, ArrowLeft: -12, ArrowUp: -12, PageDown: 48, PageUp: -48 }[e.key]
    const base = mode === 2 ? path.to : mode === 1 ? target : kx
    let to
    if (e.key === 'Home') to = X0
    else if (e.key === 'End') to = XF
    else if (step) to = base + step
    else return
    e.preventDefault()
    touch()
    if (to > XF && base >= XF - 0.01) {
      // already at the floor: it bumps into it and springs home
      if (!stillMode) { pinned = true; springTo(XF, HOME, 260) }
    } else { pinned = false; springTo(Math.min(XF, Math.max(X0, to)), GLIDE) }
    kick()
  }
  knob.addEventListener('pointerdown', onKnobDown)
  hit.addEventListener('pointerdown', onHitDown)
  for (const el of [knob, hit]) {
    el.addEventListener('pointermove', onMove)
    el.addEventListener('pointerup', onUp)
    el.addEventListener('pointercancel', onUp)
  }
  knob.addEventListener('keydown', onKey)

  /* ---- near the screen: run the loop; well up the screen the first time: the knob's glow breathes twice */
  const ioRoot = scroller === document.scrollingElement ? null : scroller
  const io = new IntersectionObserver((es) => {
    near = es[es.length - 1].isIntersecting
    if (near) { measure(); initGL(); kick() }
  }, { root: ioRoot, rootMargin: '50% 0px 50% 0px' })
  io.observe(root)
  let seenTimer = 0
  const seen = new IntersectionObserver((es) => {
    if (!es[es.length - 1].isIntersecting || touched || stillMode) return
    seen.disconnect()
    seenTimer = setTimeout(() => {
      if (touched) return
      breathe.anim = glow.animate(
        [{ opacity: 0, transform: 'scale(0.72)' }, { opacity: 1, transform: 'scale(1)', offset: 0.5 }, { opacity: 0, transform: 'scale(0.72)' }],
        { duration: 1600, iterations: 2, easing: CSS_UI },
      )
      breathe.anim.finished.then(() => { breathe.anim = null }, () => {})
    }, 300)
  }, { root: ioRoot, rootMargin: '0px 0px -20% 0px' })
  seen.observe(slider)
  scroller.addEventListener('scroll', onScroll, { passive: true })
  const onVis = () => kick()
  document.addEventListener('visibilitychange', onVis)
  const ro = new ResizeObserver(() => { layout(); kick() })
  ro.observe(root)
  // the page above can change height (fonts, layouts): re-measure where the section starts
  const ro2 = new ResizeObserver(() => { measure(); kick() })
  if (root.parentElement) ro2.observe(root.parentElement)
  layout()
  writeSlider()

  return {
    destroy() {
      cancelAnimationFrame(raf)
      cancelIdle()
      clearTimeout(seenTimer)
      io.disconnect(); seen.disconnect(); ro.disconnect(); ro2.disconnect()
      breathe.anim?.cancel(); flash?.cancel()
      document.removeEventListener('visibilitychange', onVis)
      scroller.removeEventListener('scroll', onScroll)
      canvas?.removeEventListener('webglcontextlost', onLost)
      knob.removeEventListener('pointerdown', onKnobDown)
      hit.removeEventListener('pointerdown', onHitDown)
      for (const el of [knob, hit]) {
        el.removeEventListener('pointermove', onMove)
        el.removeEventListener('pointerup', onUp)
        el.removeEventListener('pointercancel', onUp)
      }
      knob.removeEventListener('keydown', onKey)
      root.style.removeProperty('--cw-v')
    },
  }
}
