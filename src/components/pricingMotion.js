/* Motion for "Your first test is free" (Pricing.jsx). Transform and opacity only (animation.md 10).

   The fills: each track's aurora is baked once at full length (public/home/pricing, 2x webp) with its colour and
   brightness measured back from the lit end. A fill "grows" by sliding that image right under two static windows:
   the lit window is the track's own capsule (rounded, clipped on the capsule's border, an edge you can see), the
   halo window fades in from the capsule's left end (a soft mask, so the glow never stops on a straight line). So a
   fill of any length is one translateX, and the end always looks like the Figma render.

   One frame loop for the section, running only while something glides or a finger drags (it stops at rest):
   - a slider's knob and fill follow the hand while dragging (a short follow, tau 40 ms), and glide to the value on
     --ease-out over 300 ms on a click, a key or a release (685:832: "refills the aurora behind it")
   - the credits figure and every plan's count recount on the same curve and clock; each plan's lit ticks slide
     with them. A new value starts from wherever things are (every move can be interrupted, animation.md 1.6).
   - the plans fill in once when they are first well up the screen (Starter first, 80 ms apart).
   Text that changes several times a second is written straight to the DOM, never through React state. */

import { TRACK_TESTS, fmt, testsLabel } from './pricingData.js'

export const still = () => typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

/* ---- curves (animation.md 2.1), as functions so JS lands on the same curve CSS uses */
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
const EASE_OUT = bezier(0.22, 1, 0.36, 1) // --ease-out
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x))

export const GLIDE_MS = 300 // a value change (685:832)
const ENTER_MS = 900 // the plans filling in, once
const ENTER_GAP = 80
const FOLLOW_TAU = 0.04 // s: the knob under a finger, closing 63% of the gap every 40 ms

/* ---- one frame loop for the section: jobs return true while they still move */
// the moving parts get their own layers only while the loop runs (animation.md 10: will-change off at rest)
function ticker() {
  const jobs = new Set()
  let raf = 0, live = null, rest = 0
  const tick = (now) => {
    raf = 0
    for (const j of jobs) if (!j(now)) jobs.delete(j)
    if (jobs.size) raf = requestAnimationFrame(tick)
    else { clearTimeout(rest); rest = setTimeout(() => live?.(false), 200) }
  }
  return {
    run(job) { jobs.add(job); clearTimeout(rest); live?.(true); if (!raf) raf = requestAnimationFrame(tick) },
    stop() { cancelAnimationFrame(raf); raf = 0; jobs.clear(); clearTimeout(rest); live?.(false) },
    onLive(fn) { live = fn },
  }
}
const loop = ticker()

// a number that glides to its target on --ease-out, retargeting from where it is
function glider(v) {
  let from = v, to = v, t0 = 0, dur = 0, cur = v
  return {
    get value() { return cur },
    get target() { return to },
    to(target, ms, now, delay = 0) {
      if (target === to && ms) return
      from = cur; to = target; t0 = now + delay; dur = ms
      if (!ms) cur = to
    },
    // returns true while moving
    step(now) {
      if (cur === to) return false
      const t = dur ? clamp((now - t0) / dur) : 1
      cur = t >= 1 ? to : from + (to - from) * EASE_OUT(t)
      return cur !== to
    },
  }
}

const px = (v) => v.toFixed(2)

/* ---- a calculator slider: knob + sliding fill on a 428px track (knob centre 16 to 412) */
export function startSlider({ hit, knob, slides, min, max, step = 1, page = step, value, onInput }) {
  const L = 412, X0 = 16, X1 = 412
  const toX = (v) => X0 + ((v - min) / (max - min)) * (X1 - X0)
  const toV = (x) => clamp(Math.round((min + ((x - X0) / (X1 - X0)) * (max - min)) / step) * step, min, max)
  const pos = glider(toX(value))
  let v = value, drag = null, last = ''
  const write = () => {
    const x = pos.value
    const k = `${px(x)}`
    if (k === last) return
    last = k
    knob.style.transform = `translate3d(${px(x - 14)}px,0,0)`
    for (const s of slides) s.style.transform = `translate3d(${px(x - L)}px,0,0)`
    // the fill tucks away under the knob at the bottom of the range (685:1018 hides it at 20 visitors)
    const o = clamp((x - X0) / 14)
    for (const s of slides) s.parentElement.style.opacity = o.toFixed(3)
  }
  const job = (now) => {
    let moving
    if (drag) {
      const dt = drag.last ? Math.min(0.1, (now - drag.last) / 1000) : 1 / 60
      drag.last = now
      const cur = pos.value
      const next = cur + (drag.x - cur) * (1 - Math.exp(-dt / FOLLOW_TAU))
      pos.to(Math.abs(drag.x - next) < 0.05 ? drag.x : next, 0, now)
      moving = true
    } else moving = pos.step(now)
    write()
    return moving
  }
  const go = () => loop.run(job)
  const set = (nv, now = performance.now()) => {
    if (nv !== v) { v = nv; onInput(nv) }
    pos.to(toX(nv), still() ? 0 : GLIDE_MS, now)
    go()
  }
  // where the pointer is along the track, in track px (the track may be scaled: the stage, or the phone fit).
  // The track's box is read once when a drag starts, so moving the pointer never forces a layout.
  let box = null
  const trackX = (e) => {
    const r = box || hit.getBoundingClientRect()
    return clamp(((e.clientX - r.left) / r.width) * 428, X0, X1)
  }
  const down = (e) => {
    if (e.button !== 0) return
    e.preventDefault()
    hit.setPointerCapture?.(e.pointerId)
    knob.focus({ preventScroll: true })
    box = hit.getBoundingClientRect()
    drag = { id: e.pointerId, x: trackX(e), last: 0 }
    hit.classList.add('is-dragging')
    const nv = toV(drag.x)
    if (nv !== v) { v = nv; onInput(nv) }
    go()
  }
  const move = (e) => {
    if (!drag || e.pointerId !== drag.id) return
    drag.x = trackX(e)
    const nv = toV(drag.x)
    if (nv !== v) { v = nv; onInput(nv) }
    go()
  }
  const up = (e) => {
    if (!drag || e.pointerId !== drag.id) return
    drag = null
    box = null
    hit.classList.remove('is-dragging')
    set(v)
  }
  const key = (e) => {
    const d = { ArrowLeft: -step, ArrowDown: -step, ArrowRight: step, ArrowUp: step, PageDown: -page, PageUp: page }[e.key]
    let nv
    if (d !== undefined) nv = clamp(v + d, min, max)
    else if (e.key === 'Home') nv = min
    else if (e.key === 'End') nv = max
    else return
    e.preventDefault()
    set(nv)
  }
  hit.addEventListener('pointerdown', down)
  hit.addEventListener('pointermove', move)
  hit.addEventListener('pointerup', up)
  hit.addEventListener('pointercancel', up)
  knob.addEventListener('keydown', key)
  write()
  return {
    // the value changed from outside (e.g. it was reset): glide there
    sync(nv) { if (nv !== v && !drag) set(nv) },
    destroy() {
      hit.removeEventListener('pointerdown', down)
      hit.removeEventListener('pointermove', move)
      hit.removeEventListener('pointerup', up)
      hit.removeEventListener('pointercancel', up)
      knob.removeEventListener('keydown', key)
    },
  }
}

/* ---- the credits figure: counts to its new value on the slider's clock */
export function startFigure(el, value) {
  const g = glider(value)
  let last = ''
  const write = () => { const t = fmt(g.value); if (t !== last) { last = t; el.textContent = t } }
  const job = (now) => { const m = g.step(now); write(); return m }
  write()
  return {
    set(nv) { g.to(nv, still() ? 0 : GLIDE_MS, performance.now()); write(); loop.run(job) },
  }
}

/* ---- the plan tracks: each a count that glides; the fill slides to min(count, 100) ticks, 4px each */
export function startPlans(rows, targets, { entered }) {
  const items = rows.map((row, i) => ({
    row,
    fill: row.querySelector('[data-fill]'),
    slides: [...row.querySelectorAll('[data-slide]')],
    count: row.querySelector('[data-count]'),
    n: glider(entered ? targets[i] : 0),
    lastX: '',
    lastC: '',
    lastO: '',
  }))
  let on = entered
  const write = (it) => {
    const n = it.n.value
    const lit = Math.min(n, TRACK_TESTS) * 4
    const x = px(lit - 400)
    if (x !== it.lastX) { it.lastX = x; for (const s of it.slides) s.style.transform = `translate3d(${x}px,0,0)` }
    // an empty track has no fill at all (the halo of its end would still glow at the capsule's left)
    const o = clamp(n).toFixed(3)
    if (o !== it.lastO) { it.lastO = o; it.fill.style.opacity = o }
    const c = testsLabel(Math.round(n))
    if (c !== it.lastC) { it.lastC = c; it.count.textContent = c }
  }
  const job = (now) => {
    let moving = false
    for (const it of items) { if (it.n.step(now)) moving = true; write(it) }
    return moving
  }
  items.forEach(write)
  return {
    // the calculator changed: every plan recounts at once
    set(next) {
      targets = next
      if (!on) return
      const now = performance.now()
      items.forEach((it, i) => it.n.to(next[i], still() ? 0 : GLIDE_MS, now))
      loop.run(job)
    },
    // the first time the plans are well up the screen: they fill in, Starter first
    enter() {
      if (on) return
      on = true
      const now = performance.now()
      items.forEach((it, i) => it.n.to(targets[i], still() ? 0 : ENTER_MS, now, i * ENTER_GAP))
      loop.run(job)
    },
  }
}

// "seen": its top a fifth of the way up from the bottom of the screen (animation.md 3, pacing a page)
export function whenSeen(el, scroller, fn) {
  if (!('IntersectionObserver' in window)) { fn(); return () => {} }
  const io = new IntersectionObserver((es) => {
    if (es.some((e) => e.isIntersecting)) { io.disconnect(); fn() }
  }, { root: scroller === document.scrollingElement ? null : scroller, rootMargin: '0px 0px -20% 0px' })
  io.observe(el)
  return () => io.disconnect()
}

export function stopAll() { loop.stop(); loop.onLive(null) }
// the section's root: it carries .is-live while anything moves
export function liveOn(root) { loop.onLive((on) => root.classList.toggle('is-live', on)) }
