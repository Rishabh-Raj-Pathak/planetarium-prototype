/* Motion for "Test it before you post it" (Finale.jsx), from the states 685:2160 and their notes (Dec 3).

   1. Audiences arrive (685:2161). Once the box is in view, the question types (30 ms a character, give or take 22,
      animation.md 3) while light streams in from the left edge along the strands (--ease-flight, 1.6 s each, 6 ms
      apart). The first strand reaches the box only after the last character has landed: the strands' start is
      planned from the typing. Behind each head of light the fan fills in, as many strands as have passed (one soft
      mask, never a hard edge), and a bead stays behind on its strand and keeps drifting into the box.
   2. The answer leaves (685:2397). Once most of the light has gathered, three beams leave the box's other side, the
      winner first and brightest (--ease-reveal, 900 ms, 140 ms apart); each answer line comes in as its beam lands.
   3. The next question (685:2633). The result holds 8 s, then the question is erased and retyped with the other real
      study (the meal kit at $59 a week) and the beams re-split. Hover or focus on the box holds it; typing your own
      question ends the cycle for good.

   Drawing: two canvases (DPR capped at 2). The fan canvas holds the baked strands (light on black, screen-blended over
   the sky, so no alpha to posterize), the hot spot and the beads; it redraws every frame while the section is near the
   screen, because the beads flow. The beam canvas redraws only while beams move. One frame loop, on its own clock:
   it stops off screen and in hidden tabs, and the story waits where it was. No allocation in the loop.
   Reduced motion: the end state; the cycle swaps the studies with 240 ms crossfades and the strands hold still. */

import { ASSET, BEAM_RECT, BX, ENDS, FAN, FY, LEAD, SPOT_IN, SPOT_OUT, SPRITE, STRANDS, STUDIES } from './finaleData.js'

export const still = () => typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

/* ---- curves (animation.md 2) */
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
const EASE = {
  flight: bezier(0.45, 0, 0.15, 1), // --ease-flight: lifts off gently, glides, sets down slow
  reveal: bezier(0.16, 1, 0.3, 1), // --ease-reveal
  accel: bezier(0.4, 0, 1, 1), // leaving
  fadeIn: bezier(0.25, 0.46, 0.45, 0.94),
}
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x))
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t) }

/* ---- timing (ms) */
const TIME = {
  lead: 240, // a beat after the box is in view, the question starts
  type: 30, jitter: 22, erase: 16, pause: 140, // animation.md 3, typing
  flight: 1600, gap: 6, // a strand's light, and the spacing between strands
  margin: 120, // the first strand reaches the box this long after the last character
  arrive: 0.86, // the share of a flight after which its light reads as arrived (99% of the way: the curve sets down slow)
  gather: 0.6, // the answer leaves once this share of the light has gathered
  beat: 120, // and this long after
  beam: 900, beamGap: 140, land: 380, // a beam; the next; its answer comes in as it lands
  hold: 8000, // the result holds this long before the next question
  out: 280, // the old beams leave
  fade: 240, // reduced motion crossfades
  born: 520, // a bead fades in where its head of light left it
}

/* ---- the strands, as polylines: the lead-in's start, then 41 points along the curve */
const SEG = 40
const NP = SEG + 2
const N = STRANDS.length / 12
const PX = new Float32Array(N * NP), PY = new Float32Array(N * NP), SL = new Float32Array(N * NP)
const TOT = new Float32Array(N), SB = new Float32Array(N), SR = new Float32Array(N), COL = new Uint8Array(N), SPEED = new Float32Array(N)
const cub = (a, b, c, d, t) => { const m = 1 - t; return m * m * m * a + 3 * m * m * t * b + 3 * m * t * t * c + t * t * t * d }
for (let j = 0; j < N; j++) {
  const a = j * 12, o = j * NP
  const v = STRANDS
  PX[o] = v[a]; PY[o] = v[a + 1]
  for (let i = 0; i <= SEG; i++) {
    const t = i / SEG
    PX[o + 1 + i] = cub(v[a + 2], v[a + 4], v[a + 6], v[a + 8], t)
    PY[o + 1 + i] = cub(v[a + 3], v[a + 5], v[a + 7], v[a + 9], t)
  }
  SL[o] = 0
  for (let i = 1; i < NP; i++) SL[o + i] = SL[o + i - 1] + Math.hypot(PX[o + i] - PX[o + i - 1], PY[o + i] - PY[o + i - 1])
  TOT[j] = SL[o + NP - 1]
  COL[j] = v[a + 10]
  const f = 1 + v[a + 11] * SEG, i0 = Math.floor(f)
  SB[j] = SL[o + i0] + (SL[o + Math.min(NP - 1, i0 + 1)] - SL[o + i0]) * (f - i0)
  SR[j] = SL[o + 1 + Math.round(0.28 * SEG)] // a bead comes round again here, where the bake's beads begin (t 0.3)
}
// seeded order (mulberry32): the same strands go first on every visit
function seeded(n) { let a = n >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 } }
const ORDER = new Uint16Array(N)
{
  const r = seeded(903)
  for (let i = 0; i < N; i++) ORDER[i] = i
  for (let i = N - 1; i > 0; i--) { const k = Math.floor(r() * (i + 1)); const t = ORDER[i]; ORDER[i] = ORDER[k]; ORDER[k] = t }
  for (let j = 0; j < N; j++) SPEED[j] = 14 + r() * 12 // frame px a second, before it quickens into the box
}
const SURGE = new Uint16Array(Math.ceil(N / 2)) // a new question: every other strand carries it in again
for (let i = 0; i < SURGE.length; i++) SURGE[i] = ORDER[i * 2]

// where on strand j its arc length s is (frame px), into P
const P = { x: 0, y: 0 }
function at(j, s) {
  const o = j * NP
  if (s <= 0) { P.x = PX[o]; P.y = PY[o]; return P }
  if (s >= TOT[j]) { P.x = PX[o + NP - 1]; P.y = PY[o + NP - 1]; return P }
  let lo = 0, hi = NP - 1
  while (hi - lo > 1) { const m = (lo + hi) >> 1; if (SL[o + m] <= s) lo = m; else hi = m }
  const f = (s - SL[o + lo]) / (SL[o + hi] - SL[o + lo] || 1)
  P.x = PX[o + lo] + (PX[o + hi] - PX[o + lo]) * f
  P.y = PY[o + lo] + (PY[o + hi] - PY[o + lo]) * f
  return P
}

// the beams' centre lines (render/finale.py), for the light that leads each one out
function beamAt(i, t) {
  const [ex, ey] = ENDS[i]
  P.x = cub(BX, BX + 50, ex - 70, ex, t)
  P.y = cub(FY, FY, ey, ey, t)
  return P
}

const MASK = 64 // columns of the fan's reveal mask, across the fan and its lead-in
const MASK_X0 = LEAD[0], MASK_W = LEAD[2] + FAN[2]
const RAMP = 320, FEATHER = 28 // the beams' reveal: solid, then a 28px soft front

function loadImage(src) {
  const im = new Image()
  im.decoding = 'async'
  im.src = src
  return im.decode().then(() => im)
}

export function startFinale({ root }) {
  const cta = root.querySelector('.fn-cta')
  const stage = root.querySelector('.fn-stage')
  const stars = root.querySelector('.fn-stars')
  const flow = root.querySelector('.fn-flow')
  const beamsEl = root.querySelector('.fn-beams')
  const lightEl = root.querySelector('.fn-light')
  const ta = root.querySelector('.fn-text')
  const caret = root.querySelector('.fn-caret')
  const typeV = root.querySelector('.fn-type-v')
  const label = root.querySelector('.fn-answer-k')
  const setEls = [...root.querySelectorAll('.fn-set')]
  const items = setEls.map((s) => [...s.querySelectorAll('.fn-item')])
  const box = root.querySelector('.fn-box')
  const scroller = root.closest('.hm-root')
  const fctx = flow.getContext('2d')
  const dctx = lightEl.getContext('2d')
  const bctx = beamsEl.getContext('2d')
  const reduce = still()

  // scratch for a beam being revealed, and the masks
  const scratch = document.createElement('canvas')
  const sctx = scratch.getContext('2d')
  const mask = document.createElement('canvas')
  mask.width = MASK; mask.height = 1
  const mctx = mask.getContext('2d')
  const maskData = mctx.createImageData(MASK, 1)
  for (let i = 0; i < MASK; i++) { maskData.data[i * 4] = 255; maskData.data[i * 4 + 1] = 255; maskData.data[i * 4 + 2] = 255 }
  const ramp = document.createElement('canvas')
  ramp.width = RAMP; ramp.height = 1
  {
    const r = ramp.getContext('2d'), d = r.createImageData(RAMP, 1)
    for (let i = 0; i < RAMP; i++) {
      const a = i < RAMP - FEATHER ? 1 : 1 - (i - (RAMP - FEATHER)) / FEATHER
      d.data[i * 4] = d.data[i * 4 + 1] = d.data[i * 4 + 2] = 255
      d.data[i * 4 + 3] = Math.round(255 * a * a * (3 - 2 * a))
    }
    r.putImageData(d, 0, 0)
  }
  const hist = new Float32Array(MASK + 1)

  /* ---- images */
  const img = { fan: null, lead: null, spotIn: null, spotOut: null, beads: null, beams: [[], []] }
  let ready = false, leadWanted = false, leadLoading = false, dead = false
  const load = () => {
    const list = [
      loadImage(ASSET('fan.webp')).then((i) => { img.fan = i }),
      loadImage(ASSET('spot-in.webp')).then((i) => { img.spotIn = i }),
      loadImage(ASSET('spot-out.webp')).then((i) => { img.spotOut = i }),
      loadImage(ASSET('beads.png')).then((i) => { img.beads = i }),
      ...STUDIES.flatMap((st, k) => [0, 1, 2].map((b) => loadImage(ASSET(`beam-${st.beams}-${b}.webp`)).then((i) => { img.beams[k][b] = i }))),
    ]
    Promise.all(list).then(() => {
      if (dead) return
      ready = true
      dirty = beamsDirty = true
      if (leadWanted) loadLead() // wider than the frame: the strands carry on to the screen's edge
      begin()
      kick()
    }, () => {})
  }
  const loadLead = () => {
    if (leadLoading) return
    leadLoading = true
    loadImage(ASSET('fan-lead.webp')).then((i) => { if (dead) return; img.lead = i; dirty = true; kick() }, () => {})
  }

  /* ---- layout: the 1440x800 stage scaled to the width (never up), centred; canvases in device px */
  let W = 0, s = 1, ox = 0, dpr = 1, k = 2
  let fTop = 0, fW = 0, fH = 0 // fan canvas, device px (its left is the screen's)
  let bL = 0, bT = 0, bW = 0, bH = 0 // beam canvas, device px, its origin within the section
  let xVis = 0
  const SV = new Float32Array(N) // where each strand comes on screen (arc length)
  const RS = new Float32Array(N) // where its bead comes round again
  const layout = () => {
    W = cta.clientWidth
    if (!W) return
    s = Math.min(1, W / 1440)
    ox = Math.round((W - 1440 * s) / 2)
    dpr = Math.min(2, window.devicePixelRatio || 1)
    k = s * dpr
    const H = Math.round(800 * s * dpr) / dpr
    cta.style.height = `${H}px`
    stage.style.transform = `translate(${ox}px, 0) scale(${s})`
    stars.style.backgroundSize = `${1280 * s}px ${900 * s}px`
    stars.style.backgroundPosition = `${ox}px 0`
    stars.style.height = `${900 * s}px`
    // fan canvas: from the screen's left edge to the fan's right edge, frame y 80..800
    fTop = Math.round(FAN[1] * k)
    fW = Math.ceil((ox + (FAN[0] + FAN[2]) * s) * dpr)
    fH = Math.round(FAN[3] * k)
    for (const c of [flow, lightEl]) {
      c.width = fW; c.height = fH
      c.style.width = `${fW / dpr}px`; c.style.height = `${fH / dpr}px`
      c.style.transform = `translate3d(0, ${fTop / dpr}px, 0)`
    }
    // beam canvas
    bL = Math.round((ox + BEAM_RECT[0] * s) * dpr)
    bT = Math.round(BEAM_RECT[1] * k)
    bW = Math.ceil(BEAM_RECT[2] * k); bH = Math.ceil(BEAM_RECT[3] * k)
    beamsEl.width = bW; beamsEl.height = bH
    scratch.width = bW; scratch.height = bH
    beamsEl.style.width = `${bW / dpr}px`; beamsEl.style.height = `${bH / dpr}px`
    beamsEl.style.transform = `translate3d(${bL / dpr}px, ${bT / dpr}px, 0)`
    // where the strands come on screen: the screen's left edge (in frame px), a little off it
    xVis = -ox / s - 16
    for (let j = 0; j < N; j++) {
      const o = j * NP
      if (PX[o] >= xVis) { SV[j] = 0; RS[j] = SR[j]; continue }
      let i = 1
      while (i < NP - 1 && PX[o + i] < xVis) i++
      const f = (xVis - PX[o + i - 1]) / (PX[o + i] - PX[o + i - 1] || 1)
      SV[j] = SL[o + i - 1] + (SL[o + i] - SL[o + i - 1]) * f
      if (beadT[j] >= 0 && BS[j] < SV[j]) BS[j] = SV[j]
      RS[j] = Math.max(SR[j], SV[j])
    }
    leadWanted = ox > 0
    if (leadWanted && ready) loadLead()
    dirty = beamsDirty = fanDirty = true
  }
  const fx = (X) => (ox + X * s) * dpr // fan canvas device x
  const fy = (Y) => Y * k - fTop
  const bx = (X) => (ox + X * s) * dpr - bL // beam canvas device x
  const by = (Y) => Y * k - bT

  /* ---- the question and its caret */
  const widths = STUDIES.map(() => null)
  const measure = () => {
    const m = document.createElement('canvas').getContext('2d')
    m.font = '400 16px Geist, ui-sans-serif, system-ui, sans-serif'
    STUDIES.forEach((st, i) => { widths[i] = Float32Array.from({ length: st.q.length + 1 }, (_, n) => m.measureText(st.q.slice(0, n)).width) })
    shownN = -1
  }
  let authored = false, focused = false, hovering = false
  let shownQ = -1, shownN = -1, caretX = -1
  const showText = (qi, n) => {
    if (qi === shownQ && n === shownN) return
    shownQ = qi; shownN = n
    if (!authored) ta.value = qi < 0 ? '' : STUDIES[qi].q.slice(0, n)
    const x = qi < 0 || !widths[qi] ? 0 : widths[qi][n] + 2
    if (x !== caretX) { caretX = x; caret.style.transform = `translate3d(${x.toFixed(2)}px, 0, 0)` }
  }
  let blinking = null
  const setTyping = (on) => {
    const b = !on && !reduce
    if (b !== blinking) { blinking = b; caret.classList.toggle('is-blink', b) }
  }
  const syncCaret = () => caret.classList.toggle('is-off', focused || authored)

  /* ---- the story */
  let phase = 'wait' // wait (not yet in view) | enter | hold | switch | still
  let seen = false, near = false
  let clock = 0, t0 = 0, holdT = 0
  let study = 0, from = -1
  const plan = { from: -1, to: 0, typeStart: 0, typeEnd: 0, at: new Float32Array(Math.max(...STUDIES.map((st) => st.q.length)) + 1), n: 0, eraseN: 0, launch: 0, heads: ORDER, count: N, beamStart: 0, end: 0, births: true, swapped: false, outDone: false, labelIn: false, answersIn: 0 }
  const beadT = new Float32Array(N).fill(-1) // when each bead was born (clock ms), -1 not yet
  const BS = new Float32Array(N) // where each bead is (arc length)
  let dirty = true, beamsDirty = true, fanDirty = true
  let spotA = 0

  const makePlan = (to, fromStudy) => {
    plan.to = to; plan.from = fromStudy
    const q = STUDIES[to].q
    plan.eraseN = fromStudy >= 0 ? STUDIES[fromStudy].q.length : 0
    plan.typeStart = fromStudy >= 0 ? plan.eraseN * TIME.erase + TIME.pause : TIME.lead
    let t = plan.typeStart
    plan.n = q.length
    for (let i = 1; i <= q.length; i++) { t += TIME.type + (Math.random() * 2 - 1) * TIME.jitter; plan.at[i] = t }
    plan.typeEnd = t
    plan.heads = fromStudy >= 0 ? SURGE : ORDER
    plan.count = plan.heads.length
    plan.launch = Math.max(0, plan.typeEnd + TIME.margin - TIME.arrive * TIME.flight)
    const g = Math.ceil(TIME.gather * plan.count) - 1
    plan.beamStart = plan.launch + g * TIME.gap + TIME.arrive * TIME.flight + TIME.beat
    plan.end = plan.beamStart + 2 * TIME.beamGap + TIME.beam
    plan.births = fromStudy < 0
    plan.swapped = fromStudy < 0
    plan.outDone = fromStudy < 0
    plan.labelIn = false
    plan.answersIn = 0
  }

  const begin = () => {
    if (!ready || phase !== 'wait' || !W) return
    if (reduce) { toStill(); return }
    if (!seen) return
    makePlan(0, -1)
    phase = 'enter'; t0 = clock
    kick()
  }

  // reduced motion: how it ends up
  const toStill = () => {
    phase = 'still'
    for (let j = 0; j < N; j++) { beadT[j] = -1e9; BS[j] = SB[j] }
    spotA = 1
    showText(study, STUDIES[study].q.length)
    setTyping(false)
    label.classList.add('is-in')
    items[study].forEach((el) => el.classList.add('is-in'))
    showSet(study)
    fadeFrom = -1; fadeT = TIME.fade
    dirty = beamsDirty = true
    drawFan(); drawLight(); drawBeams()
    armStill()
  }
  let stillTimer = 0, fadeFrom = -1, fadeT = 0
  const armStill = () => {
    clearTimeout(stillTimer)
    if (phase !== 'still' || authored || hovering || focused || !near || document.hidden) return
    stillTimer = setTimeout(() => {
      const prev = study
      study = 1 - study
      showText(study, STUDIES[study].q.length)
      typeV.textContent = STUDIES[study].type
      items[prev].forEach((el) => el.classList.remove('is-in'))
      items[study].forEach((el) => el.classList.add('is-in'))
      showSet(study)
      fadeFrom = prev; fadeT = 0
      kick()
      armStill()
    }, TIME.hold)
  }

  // only the study on screen is read out
  const showSet = (k) => setEls.forEach((el, i) => { if (i === k) el.removeAttribute('aria-hidden'); else el.setAttribute('aria-hidden', 'true') })

  const swapType = (to) => {
    typeV.textContent = STUDIES[to].type
    if (!reduce) typeV.animate([{ opacity: 0, transform: 'translate3d(0, 4px, 0)' }, { opacity: 1, transform: 'none' }], { duration: 240, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' })
  }

  const update = (dt) => {
    // the beads drift into the box, quickening as the strands gather; past it, they come round again
    if (phase !== 'wait' && phase !== 'still') {
      const sec = dt / 1000
      for (let j = 0; j < N; j++) {
        if (beadT[j] === -1) continue // not born yet
        const u = BS[j] / TOT[j]
        BS[j] += SPEED[j] * (1 + 2.4 * u * u * u) * sec
        if (BS[j] >= TOT[j] - 2) { BS[j] = RS[j]; beadT[j] = clock }
      }
    }
    if (phase === 'hold') {
      if (!(authored || hovering || focused)) holdT += dt
      if (holdT >= TIME.hold) {
        from = study; study = 1 - study
        makePlan(study, from)
        phase = 'switch'; t0 = clock
        showSet(study)
        items[from].forEach((el) => { el.classList.remove('is-in'); el.classList.add('is-out') })
        label.classList.remove('is-in')
        beamsDirty = true
      }
      return
    }
    if (phase !== 'enter' && phase !== 'switch') return
    const T = clock - t0
    // the question
    if (T < plan.typeStart) {
      if (plan.from >= 0) showText(plan.from, Math.max(0, plan.eraseN - Math.floor(T / TIME.erase)))
      else showText(-1, 0)
      setTyping(plan.from >= 0)
    } else {
      let n = 0
      while (n < plan.n && plan.at[n + 1] <= T) n++
      showText(plan.to, n)
      setTyping(n < plan.n)
      if (!plan.swapped) { plan.swapped = true; swapType(plan.to) }
    }
    if (!plan.outDone && T >= 260) { plan.outDone = true; items[plan.from].forEach((el) => el.classList.remove('is-out')) }
    // the answers, as their beams land
    if (!plan.labelIn && T >= plan.beamStart) { plan.labelIn = true; label.classList.add('is-in') }
    while (plan.answersIn < 3 && T >= plan.beamStart + plan.answersIn * TIME.beamGap + TIME.land) items[plan.to][plan.answersIn++].classList.add('is-in')
    if (T < plan.end + TIME.out) beamsDirty = true
    if (T >= plan.end) {
      phase = 'hold'; holdT = 0
      spotA = 1
      fanDirty = true
      beamsDirty = true
    }
  }

  /* ---- drawing */
  const drawSprite = (ctx, c, x, y, size, a) => {
    if (a <= 0.004) return
    ctx.globalAlpha = a
    const d = SPRITE * size * k
    ctx.drawImage(img.beads, c * SPRITE * 2, 0, SPRITE * 2, SPRITE * 2, x - d / 2, y - d / 2, d, d)
  }

  const drawFan = () => {
    const ctx = fctx
    ctx.setTransform(1, 0, 0, 1, 0, 0)
    ctx.globalCompositeOperation = 'source-over'
    ctx.globalAlpha = 1
    ctx.clearRect(0, 0, fW, fH)
    if (!ready || phase === 'wait') return
    const T = clock - t0
    const entering = phase === 'enter'
    let arrived = 0
    fanDirty = false
    if (img.lead && ox > 0) ctx.drawImage(img.lead, fx(LEAD[0]), fy(LEAD[1]), LEAD[2] * k, LEAD[3] * k)
    ctx.drawImage(img.fan, fx(FAN[0]), fy(FAN[1]), FAN[2] * k, FAN[3] * k)
    if (entering) {
      // the fan fills in as the light passes: per column, the share of heads that have gone by
      hist.fill(0)
      const colW = MASK_W / MASK
      for (let h = 0; h < plan.count; h++) {
        const j = plan.heads[h]
        const u = (T - plan.launch - h * TIME.gap) / TIME.flight
        if (u <= 0) continue
        if (u >= TIME.arrive) arrived++
        if (u >= 1) { hist[MASK]++; continue }
        const x = at(j, SV[j] + (TOT[j] - SV[j]) * EASE.flight(u)).x
        hist[clamp(Math.floor((x - MASK_X0) / colW), 0, MASK - 1)]++
      }
      let past = hist[MASK]
      for (let c = MASK - 1; c >= 0; c--) {
        const a = (past + hist[c] * 0.5) / plan.count
        past += hist[c]
        maskData.data[c * 4 + 3] = Math.round(255 * a)
      }
      mctx.putImageData(maskData, 0, 0)
      ctx.globalCompositeOperation = 'destination-in'
      ctx.drawImage(mask, 0, 0, MASK, 1, fx(MASK_X0), 0, MASK_W * k, fH)
      ctx.globalCompositeOperation = 'source-over'
      spotA = EASE.fadeIn(arrived / plan.count)
    }
    // the hot spot where the light meets the box
    if (spotA > 0.004) { ctx.globalAlpha = spotA; ctx.drawImage(img.spotIn, fx(SPOT_IN[0]), fy(SPOT_IN[1]), SPOT_IN[2] * k, SPOT_IN[3] * k) }
    ctx.globalAlpha = 1
  }

  // the moving light, on its own canvas (cleared each frame; the fan under it only redraws while it fills in)
  const drawLight = () => {
    const ctx = dctx
    ctx.setTransform(1, 0, 0, 1, 0, 0)
    ctx.globalCompositeOperation = 'source-over'
    ctx.globalAlpha = 1
    ctx.clearRect(0, 0, fW, fH)
    if (!ready || phase === 'wait') return
    const T = clock - t0
    const entering = phase === 'enter'
    ctx.globalCompositeOperation = 'lighter'
    // the beads
    for (let j = 0; j < N; j++) {
      if (beadT[j] === -1) continue
      const p = at(j, BS[j])
      const a = EASE.fadeIn(clamp((clock - beadT[j]) / TIME.born)) * smooth(SV[j], SV[j] + 40, BS[j]) * (1 - smooth(384, 416, p.x))
      drawSprite(ctx, COL[j], fx(p.x), fy(p.y), 1, a)
    }
    // the heads of light, each with a short streak behind it
    if (entering || phase === 'switch') {
      for (let h = 0; h < plan.count; h++) {
        const j = plan.heads[h]
        const d = plan.launch + h * TIME.gap
        const u = (T - d) / TIME.flight
        if (u <= 0 || u >= 1) continue
        const span = TOT[j] - SV[j]
        const sHead = SV[j] + span * EASE.flight(u)
        if (plan.births && beadT[j] === -1 && sHead >= SB[j]) { beadT[j] = clock; BS[j] = Math.max(SB[j], SV[j]) }
        const fade = smooth(0, 50, sHead - SV[j]) * (1 - smooth(TOT[j] - 40, TOT[j] - 4, sHead))
        for (let q = 4; q >= 0; q--) {
          const uq = (T - d - q * 22) / TIME.flight
          if (uq <= 0) continue
          const p = at(j, SV[j] + span * EASE.flight(uq))
          drawSprite(ctx, COL[j], fx(p.x), fy(p.y), q === 0 ? 1.35 : 1, fade * (q === 0 ? 1 : TRAIL[q]))
        }
      }
    }
    ctx.globalAlpha = 1
    ctx.globalCompositeOperation = 'source-over'
  }
  const TRAIL = [1, 0.5, 0.3, 0.16, 0.07]

  const drawBeamSet = (set, a, T, start) => {
    const ims = img.beams[set]
    for (let i = 0; i < 3; i++) {
      const u = start === null ? 1 : (T - start - i * TIME.beamGap) / TIME.beam
      if (u <= 0) continue
      const r = EASE.reveal(u)
      if (r >= 0.999) {
        bctx.globalAlpha = a
        bctx.drawImage(ims[i], 0, 0, ims[i].naturalWidth, ims[i].naturalHeight, bx(BEAM_RECT[0]), by(BEAM_RECT[1]), BEAM_RECT[2] * k, BEAM_RECT[3] * k)
        continue
      }
      // the beam as far as its light has reached, with a soft front
      const head = beamAt(i, r)
      const hx = head.x, hy = head.y
      sctx.globalCompositeOperation = 'source-over'
      sctx.globalAlpha = 1
      sctx.clearRect(0, 0, bW, bH)
      sctx.drawImage(ims[i], 0, 0, ims[i].naturalWidth, ims[i].naturalHeight, bx(BEAM_RECT[0]), by(BEAM_RECT[1]), BEAM_RECT[2] * k, BEAM_RECT[3] * k)
      sctx.globalCompositeOperation = 'destination-in'
      sctx.drawImage(ramp, 0, 0, RAMP, 1, bx(hx + 6 - RAMP), 0, RAMP * k, bH)
      bctx.globalAlpha = a
      bctx.drawImage(scratch, 0, 0)
      bctx.globalCompositeOperation = 'lighter'
      drawSprite(bctx, i === 0 ? 5 : 6, bx(hx), by(hy), i === 0 ? 1.7 : 1.4, a * smooth(0, 0.06, r) * (1 - smooth(0.8, 0.98, r)))
      bctx.globalCompositeOperation = 'source-over'
    }
  }
  const drawBeams = () => {
    bctx.setTransform(1, 0, 0, 1, 0, 0)
    bctx.globalCompositeOperation = 'source-over'
    bctx.globalAlpha = 1
    bctx.clearRect(0, 0, bW, bH)
    if (!ready || phase === 'wait') return
    const T = clock - t0
    let spot = 0
    if (phase === 'still') {
      const f = clamp(fadeT / TIME.fade)
      if (fadeFrom >= 0 && f < 1) drawBeamSet(fadeFrom, 1 - f, 0, null)
      drawBeamSet(study, fadeFrom >= 0 ? f : 1, 0, null)
      spot = 1
    } else if (phase === 'hold') {
      drawBeamSet(study, 1, 0, null)
      spot = 1
    } else {
      if (plan.from >= 0) {
        const a = 1 - EASE.accel(clamp(T / TIME.out))
        if (a > 0) drawBeamSet(plan.from, a, 0, null)
        spot = a
      }
      if (T > plan.beamStart) {
        drawBeamSet(plan.to, 1, T, plan.beamStart)
        spot = Math.max(spot, smooth(0, 0.25, EASE.reveal((T - plan.beamStart) / TIME.beam)))
      }
    }
    if (spot > 0.004) {
      bctx.globalAlpha = spot
      bctx.drawImage(img.spotOut, bx(SPOT_OUT[0]), by(SPOT_OUT[1]), SPOT_OUT[2] * k, SPOT_OUT[3] * k)
    }
    bctx.globalAlpha = 1
  }

  /* ---- the loop: near the screen, tab shown, and something to move */
  let raf = 0, last = 0
  const want = () => near && !document.hidden && ready && (phase === 'still' ? fadeT < TIME.fade : phase !== 'wait')
  const tick = (now) => {
    raf = 0
    const dt = last ? Math.min(100, now - last) : 16.7 // a hitch pauses instead of jumping
    last = now
    if (phase === 'still') {
      fadeT += dt
      drawBeams()
    } else {
      clock += dt
      update(dt)
      if (phase === 'enter' || fanDirty) drawFan()
      drawLight()
      if (beamsDirty) { beamsDirty = false; drawBeams() }
    }
    if (want()) raf = requestAnimationFrame(tick)
    else last = 0
  }
  const kick = () => {
    if (!raf && want()) raf = requestAnimationFrame(tick)
    else if (!want() && (dirty || beamsDirty) && ready) {
      // nothing moving: draw once where things are (a resize, the still state)
      dirty = false
      drawFan()
      drawLight()
      beamsDirty = false
      drawBeams()
    }
  }

  /* ---- wiring */
  const ioRoot = scroller || null
  const io = new IntersectionObserver((es) => {
    near = es[es.length - 1].isIntersecting
    armStill()
    kick()
  }, { root: ioRoot, rootMargin: '50% 0px 50% 0px' })
  io.observe(cta)
  // "seen": the box a fifth of the way up from the bottom of the screen (animation.md 3)
  const seenIo = new IntersectionObserver((es) => {
    if (!es[es.length - 1].isIntersecting || seen) return
    seen = true
    seenIo.disconnect()
    begin()
  }, { root: ioRoot, rootMargin: '0px 0px -20% 0px' })
  seenIo.observe(box)
  const onVis = () => { armStill(); kick() }
  document.addEventListener('visibilitychange', onVis)
  const ro = new ResizeObserver(() => { layout(); kick() })
  ro.observe(cta)
  layout()
  measure()
  // Geist may land after the first measure: measure again, and put the caret back where the text ends
  document.fonts?.ready.then(() => { if (dead) return; const q = shownQ, n = shownN; measure(); shownQ = -2; showText(q, Math.max(0, n)) })
  showText(-1, 0)
  setTyping(false)
  syncCaret()
  const idle = window.requestIdleCallback || ((f) => setTimeout(f, 600))
  const idleId = idle(load, { timeout: 2000 })

  return {
    // the box: hover and focus hold the cycle; typing your own question ends it
    hover(on) { hovering = on; armStill() },
    focus(on) { focused = on; syncCaret(); armStill() },
    author() {
      if (authored) return
      authored = true
      ta.placeholder = 'What do you want to test?'
      syncCaret()
      clearTimeout(stillTimer)
    },
    destroy() {
      dead = true
      cancelAnimationFrame(raf)
      clearTimeout(stillTimer)
      ;(window.cancelIdleCallback || clearTimeout)(idleId)
      io.disconnect(); seenIo.disconnect(); ro.disconnect()
      document.removeEventListener('visibilitychange', onVis)
      // under 760 the same section stacks: hand it back without the stage's sizes
      cta.style.height = ''
      stage.style.transform = ''
      caret.classList.remove('is-blink', 'is-off')
    },
  }
}
