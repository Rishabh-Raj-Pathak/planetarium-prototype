/* Motion for "What you get back" (GetBack.jsx). animation.md rules: transform + opacity only, curves from §2,
   nothing starts with a jolt (every move opens on a fade), exits are their own shorter move, reduced motion shows
   the end state. Two pieces:

   playScene(scene)  the entrance of one tab's stage, played the first time the section is seen and on every tab
                     change: the creative is dealt in, the report card rises, the call writes itself word by word,
                     the question types into the Asked chip, the chart fills (bars slide in with their glow, tanks
                     rise, donut arcs sweep round) while the numbers count on the same curve, then the review lands
                     on its tether. All Web Animations (compositor) + one short rAF loop for the counting and typing.

   startTether(stage) the review hangs off the object it talks about. The stage leans a few px with the pointer (the
                     creative more than the card, so they part a little) and the review follows its anchor on a
                     spring, so it trails and settles a beat late. Drag the review: it stretches away (elastic, never
                     past REACH) and springs home carrying the throw. One rAF loop that stops when everything rests. */

const css = (b) => `cubic-bezier(${b.join(', ')})`
export const EASE = {
  out: [0.22, 1, 0.36, 1], // easeOutQuint: most arrivals
  reveal: [0.16, 1, 0.3, 1], // big reveals
  fill: [0.25, 0.55, 0.3, 1], // ARRIVE: already moving as it shows, lands soft (bars, tanks, arcs)
  pop: [0.3, 1.25, 0.5, 1], // small pops, a hair past and back (the review's face)
  accel: [0.4, 0, 1, 1], // leaving
  move: [0.42, 0, 0.18, 1], // layout making room
}
export const still = () => typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

// cubic-bezier as a function, so counters run on exactly the curve their bar uses (animation.md §5.4)
export function bezier([x1, y1, x2, y2]) {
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
    for (let i = 0; i < 30; i++) {
      if (Math.abs(sx(t) - x) < 1e-6) break
      if (sx(t) < x) lo = t
      else hi = t
      t = (lo + hi) / 2
    }
    return sy(t)
  }
}

// typing pace of the site's other typed text (animation.md §3): ~30 ms a character, a little uneven, seeded so it
// types the same way every time
function typeTimes(text, seed) {
  let a = seed >>> 0
  const r = () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
  const out = []
  let t = 0
  for (let i = 0; i < text.length; i++) {
    t += 9 + r() * 8 + (text[i - 1] === ' ' ? 4 : 0) // quick: the question is shown, not dictated
    out.push(t)
  }
  return out
}

/* ---------------------------------------------------------------- the entrance */
export function playScene(scene, { seed = 1 } = {}) {
  const anims = []
  const jobs = [] // counters and typing, run by one rAF loop
  let raf = 0, dead = false
  const q = (s) => scene.querySelector(s)
  const qa = (s) => [...scene.querySelectorAll(s)]
  const A = (el, kf, { delay = 0, dur = 480, ease = EASE.out, origin } = {}) => {
    if (!el) return null
    if (origin) el.style.transformOrigin = origin
    const a = el.animate(kf, { delay, duration: dur, easing: css(ease), fill: 'backwards' })
    anims.push(a)
    return a
  }
  // fade + small rise; the opacity lands in the first half so nothing is half-seen for long
  const rise = (el, delay, dur = 480, y = 6, ease = EASE.out, extra = '') =>
    A(el, [{ opacity: 0, transform: `translate3d(0, ${y}px, 0) ${extra}` }, { opacity: 1, offset: 0.5 }, { opacity: 1, transform: 'none' }], { delay, dur, ease })

  /* Product pace (Nov 27, Rishabh: "who would wait for all this?"): the whole card lands in ~1.5 s. Beats overlap
     instead of queueing: the chart starts filling while the call is still writing in, the review lands while the bars
     run. Fast because nothing waits, not because anything is rushed (animation.md §3, Hold to Delete). */
  // 1. the creative(s), dealt back to front
  qa('.gb-cre').forEach((el, i) => rise(el, i * 60, 560, 14, EASE.reveal, 'scale(0.98)'))
  // 2. the report card
  rise(q('.gb-card'), 60, 600, 16, EASE.reveal)
  // 3. the label, then the call writes itself word by word, its reason right behind it
  rise(q('.gb-label'), 140, 300, 4)
  qa('.gb-head .gb-w').forEach((w, i) => rise(w, 180 + i * 16, 340, 6))
  qa('.gb-why .gb-w').forEach((w, i) => rise(w, 300 + i * 6, 300, 4))
  // 4. the question types into the Asked chip, quickly (the ghost text keeps the chip's width, so nothing moves)
  const chip = q('.gb-asked')
  A(chip, [{ opacity: 0, transform: 'scale(0.98)' }, { opacity: 1, transform: 'none' }], { delay: 320, dur: 260, ease: EASE.out, origin: 'left center' })
  const typed = q('.gb-q-typed')
  if (typed) {
    const text = typed.dataset.text
    const times = typeTimes(text, seed)
    jobs.push({ at: 380, dur: times[times.length - 1], run: (ms) => { let n = 0; while (n < times.length && times[n] <= ms) n++; typed.textContent = text.slice(0, n) }, end: () => { typed.textContent = text }, start: () => { typed.textContent = ''; chip?.classList.add('is-typing') }, done: () => chip?.classList.remove('is-typing') })
  }
  // 5. the chart, already filling while the question types
  const tC = 440
  const countJob = (el, at, dur, ease) => {
    if (!el) return
    const end = parseFloat(el.dataset.n), f = bezier(ease)
    jobs.push({ at, dur, run: (ms) => { el.textContent = `${Math.round(end * f(ms / dur))}%` }, end: () => { el.textContent = `${end}%` } })
  }
  let chartEnd = tC
  rise(q('.gb-ans-title'), tC, 280, 4)
  qa('.gb-row').forEach((row, i) => {
    const at = tC + i * 70
    rise(row.querySelector('.gb-row-head'), at, 300, 4)
    A(row.querySelector('.gb-bar'), [{ opacity: 0 }, { opacity: 1 }], { delay: at, dur: 260 })
    const fill = row.querySelector('.gb-fill')
    const w = parseFloat(fill?.dataset.w || 0)
    // the fill slides in from the bar's left edge: clipped there only while it moves, so its glow is whole at rest
    const clip = row.querySelector('.gb-fill-clip')
    const fa = A(fill, [{ opacity: 0, transform: `translate3d(${-w - 16}px, 0, 0)` }, { opacity: 1, offset: 0.16 }, { opacity: 1, transform: 'none' }], { delay: at + 40, dur: 760, ease: EASE.fill })
    if (clip && fa) { clip.style.clipPath = 'inset(-24px -40px -24px 0)'; const off = () => { clip.style.clipPath = '' }; fa.finished.then(off, off) }
    countJob(row.querySelector('.gb-num'), at + 40, 760, EASE.fill)
    A(row.querySelector('.gb-lit'), [{ opacity: 0 }, { opacity: 1 }], { delay: at + 560, dur: 360, ease: EASE.out })
    chartEnd = Math.max(chartEnd, at + 800)
  })
  qa('.gb-tick').forEach((el, i) => A(el, [{ opacity: 0, transform: 'translate3d(0, -4px, 0)' }, { opacity: 1, transform: 'none' }], { delay: chartEnd - 240 + i * 40, dur: 300, ease: EASE.out }))
  rise(q('.gb-legend-tick'), chartEnd - 160, 300, 4)
  qa('.gb-tank-col').forEach((col, i) => {
    const at = tC + i * 100
    const h = parseFloat(col.dataset.h)
    A(col.querySelector('.gb-tank'), [{ opacity: 0 }, { opacity: 1 }], { delay: at, dur: 260 })
    A(col.querySelector('.gb-tank-rise'), [{ opacity: 0, transform: `translate3d(0, ${h + 4}px, 0)` }, { opacity: 1, offset: 0.14 }, { opacity: 1, transform: 'none' }], { delay: at + 40, dur: 820, ease: EASE.fill })
    countJob(col.querySelector('.gb-num'), at + 40, 820, EASE.fill)
    A(col.querySelector('.gb-tank-lit'), [{ opacity: 0 }, { opacity: 1 }], { delay: at + 620, dur: 360 })
    rise(col.querySelector('.gb-tank-label'), at + 120, 300, 4)
    chartEnd = Math.max(chartEnd, at + 860)
  })
  if (q('.gb-donut')) {
    A(q('.gb-donut-base'), [{ opacity: 0, transform: 'scale(0.96) rotate(-8deg)' }, { opacity: 1, offset: 0.5 }, { opacity: 1, transform: 'none' }], { delay: tC, dur: 620, ease: EASE.reveal, origin: '98px 98px' })
    qa('.gb-arc').forEach((el, i) => A(el, [{ opacity: 0, transform: 'rotate(-32deg)' }, { opacity: 1, offset: 0.3 }, { opacity: 1, transform: 'none' }], { delay: tC + 100 + i * 80, dur: 760, ease: EASE.fill, origin: '98px 98px' }))
    rise(q('.gb-donut-centre'), tC + 200, 340, 4)
    qa('.gb-leg-row').forEach((el, i) => rise(el, tC + 60 + i * 60, 320, 4))
    chartEnd = tC + 100 + 2 * 80 + 760
  }
  rise(q('.gb-insight'), chartEnd - 300, 420, 8)
  // 6. the review lands on its tether while the chart is still settling
  const tR = 700
  A(q('.gb-avatar'), [{ opacity: 0, transform: 'scale(0.5)' }, { opacity: 1, offset: 0.4 }, { opacity: 1, transform: 'none' }], { delay: tR, dur: 460, ease: EASE.pop, origin: '33px 29px' })
  A(q('.gb-bubble'), [{ opacity: 0, transform: 'scale(0.92)' }, { opacity: 1, offset: 0.45 }, { opacity: 1, transform: 'none' }], { delay: tR + 60, dur: 480, ease: EASE.reveal })
  rise(q('.gb-rv-group'), tR + 140, 280, 4)
  const rw = qa('.gb-rv-q .gb-w')
  rw.forEach((w, i) => rise(w, tR + 180 + i * 6, 280, 3))
  const end = Math.max(chartEnd, tR + 180 + rw.length * 6 + 280)

  // counters + typing: one loop, from the same clock as the animations
  const t0 = performance.now()
  for (const j of jobs) { if (j.start) j.start(); else j.run(0) }
  const tickFn = (now) => {
    if (dead) return
    const ms = now - t0
    let open = false
    for (const j of jobs) {
      if (j.over) continue
      const local = ms - j.at
      if (local >= j.dur) { j.end(); j.done?.(); j.over = true; continue }
      open = true
      if (local >= 0) j.run(local)
    }
    if (open) raf = requestAnimationFrame(tickFn)
  }
  raf = requestAnimationFrame(tickFn)

  return {
    end,
    review: tR,
    cancel() {
      dead = true
      cancelAnimationFrame(raf)
      for (const j of jobs) { if (!j.over) { j.end(); j.done?.() } }
      for (const a of anims) a.cancel()
    },
  }
}

// the stage content leaving: its own short move, accelerating away (animation.md §1.7)
export function exitScene(scene) {
  if (!scene) return Promise.resolve()
  const a = scene.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translate3d(0, 6px, 0)' }], { duration: 160, easing: css(EASE.accel), fill: 'forwards' })
  return a.finished.catch(() => {})
}

/* ---------------------------------------------------------------- the tether */
// semi-implicit Euler, substepped so it feels the same at any frame rate (animation.md §5.2)
function step(s, target, dt, f, z) {
  const w = 2 * Math.PI * f
  const n = Math.ceil(dt / 0.004), h = dt / n
  for (let i = 0; i < n; i++) {
    s.v += (-w * w * (s.x - target) - 2 * z * w * s.v) * h
    s.x += s.v * h
  }
}
const REACH = 140 // the review stretches towards this and never past it
const elastic = (d) => d / (1 + Math.abs(d) / REACH)

export function startTether(stage, { scale = () => 1 } = {}) {
  const S = () => ({ x: { x: 0, v: 0 }, y: { x: 0, v: 0 } })
  const layer = { cre: S(), card: S() }
  const rev = S()
  const pointer = { on: false, nx: 0, ny: 0 }
  const drag = { on: false, id: 0, sx: 0, sy: 0, dx: 0, dy: 0, hist: [] }
  let raf = 0, last = 0, review = null, anchor = 'creative', els = {}

  const find = () => {
    els = { cre: stage.querySelector('.gb-layer-cre'), card: stage.querySelector('.gb-layer-card') }
    review = stage.querySelector('.gb-review')
    anchor = review?.dataset.anchor === 'card' ? 'card' : 'cre'
  }
  const settled = (s) => Math.abs(s.x.x) < 0.05 && Math.abs(s.y.x) < 0.05 && Math.abs(s.x.v) < 0.05 && Math.abs(s.y.v) < 0.05
  const write = (el, s) => { if (el) el.style.transform = settled(s) ? '' : `translate3d(${s.x.x.toFixed(2)}px, ${s.y.x.toFixed(2)}px, 0)` }

  const frame = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000 || 0.016)
    last = now
    // the pointer leans the stage: the creative (nearer) more than the card
    const tx = pointer.on ? pointer.nx : 0, ty = pointer.on ? pointer.ny : 0
    step(layer.cre.x, tx * 8, dt, 3.2, 0.8); step(layer.cre.y, ty * 6, dt, 3.2, 0.8)
    step(layer.card.x, tx * 3, dt, 3.2, 0.8); step(layer.card.y, ty * 2, dt, 3.2, 0.8)
    write(els.cre, layer.cre); write(els.card, layer.card)
    // the review: on its anchor, a beat late, plus wherever a finger or the mouse pulls it
    const a = layer[anchor]
    if (drag.on) {
      rev.x.x = a.x.x + elastic(drag.dx); rev.y.x = a.y.x + elastic(drag.dy)
      rev.x.v = rev.y.v = 0
    } else {
      step(rev.x, a.x.x, dt, drag.home ? 2.76 : 2.2, drag.home ? 0.69 : 0.72)
      step(rev.y, a.y.x, dt, drag.home ? 2.76 : 2.2, drag.home ? 0.69 : 0.72)
    }
    write(review, rev)
    const rest = !pointer.on && !drag.on && settled(layer.cre) && settled(layer.card) && settled(rev)
    if (rest) { raf = 0; drag.home = false; return }
    raf = requestAnimationFrame(frame)
  }
  const wake = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame) } }

  const onMove = (e) => {
    if (e.pointerType === 'touch') return
    const r = stage.getBoundingClientRect()
    pointer.on = true
    pointer.nx = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1))
    pointer.ny = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height) * 2 - 1))
    wake()
  }
  const onLeave = () => { pointer.on = false; wake() }
  const onDown = (e) => {
    const el = e.target.closest?.('.gb-review')
    if (!el || e.button > 0) return
    find()
    if (el !== review) return
    e.preventDefault()
    review.setPointerCapture(e.pointerId)
    const k = scale()
    Object.assign(drag, { on: true, id: e.pointerId, sx: e.clientX, sy: e.clientY, dx: (rev.x.x - layer[anchor].x.x), dy: (rev.y.x - layer[anchor].y.x), k, hist: [] })
    drag.ox = drag.dx; drag.oy = drag.dy
    review.classList.add('is-held')
    wake()
  }
  const onDrag = (e) => {
    if (!drag.on || e.pointerId !== drag.id) return
    const raw = (v) => v / drag.k
    drag.dx = drag.ox + raw(e.clientX - drag.sx); drag.dy = drag.oy + raw(e.clientY - drag.sy)
    drag.hist.push([performance.now(), elastic(drag.dx), elastic(drag.dy)])
    if (drag.hist.length > 6) drag.hist.shift()
  }
  const onUp = (e) => {
    if (!drag.on || e.pointerId !== drag.id) return
    drag.on = false
    drag.home = true
    review.classList.remove('is-held')
    // a throw carries into the spring; no movement for 60 ms means it was placed, not thrown (animation.md §4)
    const h = drag.hist, now = performance.now()
    if (h.length > 1 && now - h[h.length - 1][0] < 60) {
      const [t1, x1, y1] = h[0], [t2, x2, y2] = h[h.length - 1]
      const dt = Math.max(0.008, (t2 - t1) / 1000)
      const cap = (v) => Math.max(-1200, Math.min(1200, v))
      rev.x.v = cap((x2 - x1) / dt); rev.y.v = cap((y2 - y1) / dt)
    }
    wake()
  }

  stage.addEventListener('pointermove', onMove)
  stage.addEventListener('pointerleave', onLeave)
  stage.addEventListener('pointerdown', onDown)
  stage.addEventListener('pointermove', onDrag)
  stage.addEventListener('pointerup', onUp)
  stage.addEventListener('pointercancel', onUp)
  find()

  return {
    // a new tab is on the stage: forget the old elements; the review starts a little off its anchor and swings in
    reset(kick) {
      for (const el of [els.cre, els.card, review]) if (el) el.style.transform = ''
      find()
      rev.x.x = layer[anchor].x.x + (kick?.[0] || 0); rev.y.x = layer[anchor].y.x + (kick?.[1] || 0)
      rev.x.v = rev.y.v = 0
      if (kick) { write(review, rev); wake() }
    },
    stop() {
      cancelAnimationFrame(raf)
      stage.removeEventListener('pointermove', onMove)
      stage.removeEventListener('pointerleave', onLeave)
      stage.removeEventListener('pointerdown', onDown)
      stage.removeEventListener('pointermove', onDrag)
      stage.removeEventListener('pointerup', onUp)
      stage.removeEventListener('pointercancel', onUp)
    },
  }
}
