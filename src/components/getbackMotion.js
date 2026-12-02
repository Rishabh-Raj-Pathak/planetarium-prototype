/* Motion for "What you get back", option 5 (GetBack.jsx). animation.md rules: transform + opacity only, curves from
   §2, nothing starts with a jolt (every move opens on a fade), exits are their own shorter move, reduced motion shows
   the end state. Two pieces:

   playScene(scene)  one step's stage arriving, the first time it is well up the screen and on every step change (or a
                     replay). It reads as zooming into the answer: the product's Data tab comes up sharp, then goes soft
                     and dim as the Overview card lifts out in front of it (a focus pull, done as a cross-fade between a
                     sharp and a soft bake, §6.2, never an animated blur). On the card the question types into the Asked
                     chip, the call writes itself in, the proof is dealt (versions, price rows, the post and its rates,
                     or the page), bars fill while their numbers count on the same curve (on the page, the shipping
                     line is marked and pinned instead), and the winner lights up once the numbers are in. What people
                     said lands beside it, one person at a time. All Web Animations + one short rAF loop for counting
                     and typing. The card's parts carry data-deal / data-bar / data-rise / data-after hooks.

   startTether(stage) the quotes hang off the card. The stage leans a few px with the pointer (the card, nearer, more
                     than the product behind it) and each quote follows the card on a spring, so it trails and settles
                     a beat late. Drag a quote: it stretches away (elastic, never past REACH) and springs home carrying
                     the throw. One rAF loop that stops when everything rests. */

const css = (b) => `cubic-bezier(${b.join(', ')})`
export const EASE = {
  out: [0.22, 1, 0.36, 1], // --ease-out: most arrivals
  reveal: [0.16, 1, 0.3, 1], // --ease-reveal: big reveals (the card)
  fill: [0.25, 0.55, 0.3, 1], // ARRIVE: already moving as it shows, lands soft (bars)
  pop: [0.3, 1.25, 0.5, 1], // --ease-pop-soft, gentler: a face, a chip (a hair past and back)
  dissolve: [0.4, 0, 0.6, 1], // DISSOLVE: the focus pull's cross-fade
  accel: [0.4, 0, 1, 1], // --ease-accel: leaving
  move: [0.42, 0, 0.18, 1], // --ease-move: layout making room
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

// typing pace of the site's other typed text, quick (the question is shown, not dictated), seeded so it types the
// same way every time
function typeTimes(text, seed) {
  let a = seed >>> 0
  const r = () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
  const out = []
  let t = 0
  for (let i = 0; i < text.length; i++) {
    t += 10 + r() * 9 + (text[i - 1] === ' ' ? 5 : 0)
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
  const rise = (el, delay, dur = 420, y = 6, ease = EASE.out, extra = '') =>
    A(el, [{ opacity: 0, transform: `translate3d(0, ${y}px, 0) ${extra}` }, { opacity: 1, offset: 0.5 }, { opacity: 1, transform: 'none' }], { delay, dur, ease })

  /* Product pace (the whole card is in by ~2.4 s): beats overlap instead of queueing, so it is quick because nothing
     waits, not because anything is rushed (animation.md §3). Nothing writes at the same time as something else: the
     question types, then the call writes in, then the numbers count; the quotes land between those. */
  // 1. the product: the Data tab comes up in focus, then the focus pull (sharp -> soft, both at their own opacity;
  //    the soft copy adds onto the sharp one, plus-lighter, so the cross-fade never dips)
  const dash = q('.gb-dash')
  if (dash) {
    rise(dash, 0, 640, 10, EASE.out)
    A(q('.gb-dash-sharp'), [{ opacity: 0.55 }, { opacity: 0.55, offset: 0.3 }, { opacity: 0 }], { delay: 0, dur: 1180, ease: EASE.dissolve })
    A(q('.gb-dash-soft'), [{ opacity: 0 }, { opacity: 0, offset: 0.3 }, { opacity: 0.4 }], { delay: 0, dur: 1180, ease: EASE.dissolve })
  }
  // 2. the card lifts out in front of it
  const tCard = 260
  A(q('.gb-card'), [
    { opacity: 0, transform: 'translate3d(0, 18px, 0) scale(0.965)' },
    { opacity: 1, offset: 0.45 },
    { opacity: 1, transform: 'none' },
  ], { delay: tCard, dur: 760, ease: EASE.reveal, origin: '50% 30%' })
  // 3. the question types into the Asked chip (the ghost text keeps the chip's width, so nothing moves)
  const chip = q('.gb-asked')
  A(chip, [{ opacity: 0, transform: 'scale(0.98)' }, { opacity: 1, transform: 'none' }], { delay: tCard + 180, dur: 280, ease: EASE.out, origin: 'left center' })
  const typed = q('.gb-q-typed')
  let typedEnd = tCard + 240
  if (typed) {
    const text = typed.dataset.text
    const times = typeTimes(text, seed)
    const at = tCard + 240
    typedEnd = at + times[times.length - 1]
    jobs.push({ at, dur: times[times.length - 1], run: (ms) => { let n = 0; while (n < times.length && times[n] <= ms) n++; typed.textContent = text.slice(0, n) }, end: () => { typed.textContent = text }, start: () => { typed.textContent = ''; chip?.classList.add('is-typing') }, done: () => chip?.classList.remove('is-typing') })
  }
  // 4. the call writes itself in, word by word
  const tHead = typedEnd - 60
  const words = qa('.gb-head .gb-w')
  words.forEach((w, i) => rise(w, tHead + i * 24, 380, 6))
  // 5. the proof is dealt in reading order (the two versions, the price rows, the post and its rates, the page)
  const tVer = tHead + 120
  const dealt = new Map()
  qa('[data-deal]').forEach((v, i) => {
    const at = tVer + i * 90
    dealt.set(v, at)
    rise(v, at, 560, 12, EASE.reveal)
    rise(v.querySelector('[data-deal-sub]'), at + 120, 380, 4)
  })
  // 6. the bars fill and the numbers count on the same curve; the lit dots come on once each fill has landed. Each
  //    bar starts 240 ms after its own row was dealt.
  const bars = qa('[data-bar]')
  const tBar = bars.length ? (dealt.get(bars[0]) ?? tVer) + 240 : tVer + 240
  let barEnd = tBar
  const countJob = (el, at, dur, ease) => {
    if (!el) return
    const end = parseFloat(el.dataset.n), f = bezier(ease)
    jobs.push({ at, dur, run: (ms) => { el.textContent = `${Math.round(end * f(ms / dur))}%` }, end: () => { el.textContent = `${end}%` } })
  }
  bars.forEach((v, i) => {
    const at = (dealt.get(v) ?? tVer + i * 90) + 240
    v.querySelectorAll('[data-rise]').forEach((el) => rise(el, at, 340, 4))
    A(v.querySelector('.gb-bar'), [{ opacity: 0 }, { opacity: 1 }], { delay: at, dur: 260 })
    const fill = v.querySelector('.gb-fill')
    const w = parseFloat(fill?.dataset.w || 0)
    const dur = 620 + w * 2.4 // the longer bar takes longer, as a hand pouring it would
    // slides in from the track's left edge: clipped there only while it moves, so its glow is whole at rest
    const clip = v.querySelector('.gb-fill-clip')
    const fa = A(fill, [{ opacity: 0, transform: `translate3d(${-w - 12}px, 0, 0)` }, { opacity: 1, offset: 0.18 }, { opacity: 1, transform: 'none' }], { delay: at + 60, dur, ease: EASE.fill })
    if (clip && fa) { clip.style.clipPath = 'inset(-16px -24px -16px 0)'; const off = () => { clip.style.clipPath = '' }; fa.finished.then(off, off) }
    countJob(v.querySelector('.gb-num'), at + 60, dur, EASE.fill)
    A(v.querySelector('.gb-lit'), [{ opacity: 0 }, { opacity: 1 }], { delay: at + 60 + dur - 200, dur: 360, ease: EASE.out })
    barEnd = Math.max(barEnd, at + 60 + dur)
  })
  // 6b. the website has no bars: once the page has landed its shipping line is marked, a pin drops on it, and how
  //     many left there opens out of the pin
  const mark = q('[data-mark]')
  if (mark) {
    const tM = (dealt.get(q('.gb-site')) ?? tVer) + 420
    A(mark, [{ opacity: 0 }, { opacity: 1 }], { delay: tM, dur: 420, ease: EASE.out })
    A(q('[data-pin]'), [{ opacity: 0, transform: 'scale(0.4)' }, { opacity: 1, offset: 0.4 }, { opacity: 1, transform: 'none' }], { delay: tM + 160, dur: 460, ease: EASE.pop, origin: '50% 50%' })
    // the callout (273, 144) grows from the pin's dot (340, 123): 67px in, 21px above its own top
    A(q('[data-callout]'), [{ opacity: 0, transform: 'scale(0.86)' }, { opacity: 1, offset: 0.45 }, { opacity: 1, transform: 'none' }], { delay: tM + 320, dur: 520, ease: EASE.reveal, origin: '67px -21px' })
    barEnd = Math.max(barEnd, tM + 840)
  }
  // 7. the numbers are in: the winner lights up and the footnote comes in, then what to do about it
  const tWin = barEnd - 180
  A(q('.gb-win'), [{ opacity: 0 }, { opacity: 1 }], { delay: tWin, dur: 640, ease: EASE.out })
  A(q('.gb-pre'), [{ opacity: 1 }, { opacity: 0 }], { delay: tWin, dur: 640, ease: EASE.out })
  qa('[data-after]').forEach((el) => rise(el, tWin, 380, 4))
  const next = q('.gb-next')
  rise(next, tWin + 160, 420, 6)
  A(q('.gb-do'), [{ opacity: 0, transform: 'scale(0.92)' }, { opacity: 1, offset: 0.5 }, { opacity: 1, transform: 'none' }], { delay: tWin + 200, dur: 420, ease: EASE.pop, origin: 'left center' })
  // 8. what people said, one at a time: the face first, then the bubble opening out of its tail corner
  const quote = (el, at) => {
    if (!el) return at
    A(el.querySelector('.gb-face'), [{ opacity: 0, transform: 'scale(0.5)' }, { opacity: 1, offset: 0.4 }, { opacity: 1, transform: 'none' }], { delay: at, dur: 460, ease: EASE.pop, origin: '50% 50%' })
    A(el.querySelector('.gb-bubble'), [{ opacity: 0, transform: 'scale(0.9)' }, { opacity: 1, offset: 0.45 }, { opacity: 1, transform: 'none' }], { delay: at + 70, dur: 520, ease: EASE.reveal, origin: '0 100%' })
    rise(el.querySelector('.gb-qt-group'), at + 150, 320, 4)
    const qw = [...el.querySelectorAll('.gb-qt-text .gb-w')]
    qw.forEach((w, i) => rise(w, at + 190 + i * 10, 300, 3))
    return at + 190 + qw.length * 10 + 300
  }
  const qs = qa('.gb-quote')
  const tQ1 = tBar + 160 // while the bars run (nothing else is writing then)
  let end = quote(qs[0], tQ1)
  end = Math.max(end, quote(qs[1], tWin + 520), tWin + 640)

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
    quotes: [tQ1, tWin + 520],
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
const REACH = 140 // a quote stretches towards this and never past it
const elastic = (d) => d / (1 + Math.abs(d) / REACH)
const S = () => ({ x: { x: 0, v: 0 }, y: { x: 0, v: 0 } })

export function startTether(stage, { scale = () => 1 } = {}) {
  const layer = { dash: S(), card: S() }
  let quotes = [] // [{ el, s, drag }]
  const pointer = { on: false, nx: 0, ny: 0 }
  let raf = 0, last = 0, els = {}

  const find = () => {
    els = { dash: stage.querySelector('.gb-layer-dash'), card: stage.querySelector('.gb-layer-card') }
    quotes = [...stage.querySelectorAll('.gb-quote')].map((el) => ({ el, s: S(), drag: { on: false } }))
  }
  const settled = (s) => Math.abs(s.x.x) < 0.05 && Math.abs(s.y.x) < 0.05 && Math.abs(s.x.v) < 0.05 && Math.abs(s.y.v) < 0.05
  const write = (el, s) => { if (el) el.style.transform = settled(s) ? '' : `translate3d(${s.x.x.toFixed(2)}px, ${s.y.x.toFixed(2)}px, 0)` }

  const frame = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000 || 0.016)
    last = now
    // the pointer leans the stage: the card (nearer) more than the product behind it
    const tx = pointer.on ? pointer.nx : 0, ty = pointer.on ? pointer.ny : 0
    step(layer.dash.x, tx * 2, dt, 3.2, 0.8); step(layer.dash.y, ty * 1.5, dt, 3.2, 0.8)
    step(layer.card.x, tx * 6, dt, 3.2, 0.8); step(layer.card.y, ty * 4, dt, 3.2, 0.8)
    write(els.dash, layer.dash); write(els.card, layer.card)
    // each quote: on the card, a beat late, plus wherever a finger or the mouse pulls it
    const a = layer.card
    let rest = !pointer.on && settled(layer.dash) && settled(a)
    for (const qd of quotes) {
      const { s, drag } = qd
      if (drag.on) {
        s.x.x = a.x.x + elastic(drag.dx); s.y.x = a.y.x + elastic(drag.dy)
        s.x.v = s.y.v = 0
        rest = false
      } else {
        step(s.x, a.x.x, dt, drag.home ? 2.76 : 2.2, drag.home ? 0.69 : 0.72)
        step(s.y, a.y.x, dt, drag.home ? 2.76 : 2.2, drag.home ? 0.69 : 0.72)
        if (!settled(s)) rest = false
        else drag.home = false
      }
      write(qd.el, s)
    }
    if (rest) { raf = 0; return }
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
  let held = null
  const onDown = (e) => {
    const el = e.target.closest?.('.gb-quote')
    if (!el || e.button > 0) return
    const qd = quotes.find((x) => x.el === el)
    if (!qd) return
    e.preventDefault()
    el.setPointerCapture(e.pointerId)
    const k = scale()
    Object.assign(qd.drag, { on: true, id: e.pointerId, sx: e.clientX, sy: e.clientY, k, hist: [], ox: qd.s.x.x - layer.card.x.x, oy: qd.s.y.x - layer.card.y.x })
    qd.drag.dx = qd.drag.ox; qd.drag.dy = qd.drag.oy
    el.classList.add('is-held')
    held = qd
    wake()
  }
  const onDrag = (e) => {
    const d = held?.drag
    if (!d?.on || e.pointerId !== d.id) return
    d.dx = d.ox + (e.clientX - d.sx) / d.k; d.dy = d.oy + (e.clientY - d.sy) / d.k
    d.hist.push([performance.now(), elastic(d.dx), elastic(d.dy)])
    if (d.hist.length > 6) d.hist.shift()
  }
  const onUp = (e) => {
    const d = held?.drag
    if (!d?.on || e.pointerId !== d.id) return
    d.on = false
    d.home = true
    held.el.classList.remove('is-held')
    // a throw carries into the spring; no movement for 60 ms means it was placed, not thrown (animation.md §4)
    const h = d.hist, now = performance.now()
    if (h.length > 1 && now - h[h.length - 1][0] < 60) {
      const [t1, x1, y1] = h[0], [t2, x2, y2] = h[h.length - 1]
      const dts = Math.max(0.008, (t2 - t1) / 1000)
      const cap = (v) => Math.max(-1200, Math.min(1200, v))
      held.s.x.v = cap((x2 - x1) / dts); held.s.y.v = cap((y2 - y1) / dts)
    }
    held = null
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
    // a new stage: forget the old elements. A quote can start a little off the card and swing in (kick, per quote)
    reset() {
      for (const el of [els.dash, els.card, ...quotes.map((x) => x.el)]) if (el) el.style.transform = ''
      held = null
      find()
    },
    kick(i, [kx, ky]) {
      const qd = quotes[i]
      if (!qd || qd.drag.on) return
      qd.s.x.x = layer.card.x.x + kx; qd.s.y.x = layer.card.y.x + ky
      qd.s.x.v = qd.s.y.v = 0
      write(qd.el, qd.s)
      wake()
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
