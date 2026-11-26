/* Motion for "They say one thing. They do another." (SayDo.jsx, Figma 413:2, note 413:3).
   animation.md: transform + opacity only, curves from its §2, frame loop only while something moves (dt capped),
   loops and timers pause off screen and in hidden tabs, reduced motion shows the end state.

   The lens is one clipped circle that moves (translate) with a 1.36x copy of the scene inside it that moves the
   other way, so the point under the lens centre stays under it. Nothing animates clip-path or a mask per frame.
   - Glides (the tour, a tap) run on the compositor: one Web Animation on the lens and one on the copy, same curve,
     same clock. here() reads where a glide is right now, so the pointer can take over mid-flight.
   - Following the pointer is a frame loop: follow() with tau 0.08 s (note 413:14), then, once the pointer has rested
     140 ms, a critically damped spring carries the lens on (from its own speed) onto the nearest person. */
import { PEOPLE, TRACES, LENS, PAGE } from './sayDoData.js'

export const EASE = {
  flight: [0.45, 0, 0.15, 1], // lifts off gently, glides, sets down slow (ease-flight)
  accel: [0.4, 0, 1, 1],
  out: [0.22, 1, 0.36, 1],
  fadeIn: [0.25, 0.46, 0.45, 0.94],
}
export const T = {
  lensIn: 360, // the lens sets off while the trails are still drawing (overlapping beats)
  glide: 900, // ease-flight, 0.9 s (note 413:13)
  tap: 640, // a tapped person is closer to hand: a shorter flight on the same curve
  dwell: 3000, // every 3 s the lens moves to the next stop (note 413:13)
  arrive: 0.84, // reveal when the glide is this far through (the eye is already there)
  intent: 80, // hover intent before the lens leaves the tour for the pointer
  rest: 140, // pointer still this long = it rests: glide onto the nearest person
  settle: 900, // pointer gone this long: settle into the end state
}

export const still = () => typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
const css = (b) => `cubic-bezier(${b.join(', ')})`
const clamp = (x, a, b) => Math.min(b, Math.max(a, x))
const follow = (c, t, dt, tau) => c + (t - c) * (1 - Math.exp(-dt / tau))

// animation.md §5.4: the same curve CSS plays, as a function (to know where a compositor glide is)
function bezier([x1, y1, x2, y2]) {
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
      const v = sx(t)
      if (Math.abs(v - x) < 1e-6) break
      if (v < x) lo = t
      else hi = t
      t = (lo + hi) / 2
    }
    return sy(t)
  }
}
const FLIGHT = bezier(EASE.flight)

// animation.md §5.2, one axis: semi-implicit Euler, substepped so it holds at any frame rate
function stepSpring(s, target, dt, f, z) {
  const w = 2 * Math.PI * f
  const n = Math.ceil(dt / 0.004)
  const h = dt / n
  for (let i = 0; i < n; i++) {
    s.v += (-w * w * (s.x - target) - 2 * z * w * s.v) * h
    s.x += s.v * h
  }
}

// each person's trail as points, to tell whose trail is under the lens
const parse = (line) => line.slice(1).split(' L').map((p) => p.split(' ').map(Number))
const TRAIL = PEOPLE.map((p) => [...p.traces.flatMap((t) => parse(TRACES[t].line)), p.stop])
// the lens stays over the page (and clear of the button under it)
const BOUND = { x0: PAGE.x, x1: PAGE.x + PAGE.w, y0: PAGE.y, y1: 690 }

export function createLens({ root, lens, vis, mag, toFrame }) {
  const R = LENS.r, Z = LENS.zoom
  const pos = { x: 0, y: 0 }
  const tl = (x, y) => `translate3d(${x - R}px, ${y - R}px, 0)`
  const tm = (x, y) => `translate3d(${R - x * Z}px, ${R - y * Z}px, 0)`
  const put = (x, y) => {
    pos.x = x; pos.y = y
    lens.style.transform = tl(x, y)
    mag.style.transform = tm(x, y)
  }

  let glide = null // { from, to, t0, dur, anims, timer }
  let mode = 'idle' // 'tour' | 'pointer' | 'tap' | 'end'
  let shown = false
  let active = -1
  let ended = false
  let seen = false
  let destroyed = false
  const timers = new Set()
  const later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); if (!destroyed) fn() }, ms); timers.add(t); return t }
  const cancel = (t) => { if (t) { clearTimeout(t); timers.delete(t) } }

  // people's reveal: the survey line strikes through, then their "In the test" chip rises under it (CSS on .is-rev)
  const els = PEOPLE.map((p) => root.querySelectorAll(`[data-p="${p.id}"]`))
  function setActive(i) {
    if (i === active) return
    active = i
    PEOPLE.forEach((p, j) => els[j].forEach((el) => el.classList.toggle('is-rev', ended || j === i)))
    if (i >= 0) mag.dataset.lit = PEOPLE[i].id
    else delete mag.dataset.lit
  }
  function revealAll(on) {
    ended = on
    root.classList.toggle('is-end', on)
    PEOPLE.forEach((p, j) => els[j].forEach((el) => el.classList.toggle('is-rev', on || j === active)))
  }

  // ---- show / hide the lens (its own wrapper, so the moves above are never touched)
  let visAnim = null
  function show(on, { dur = on ? 320 : 240 } = {}) {
    if (shown === on) return
    shown = on
    const from = getComputedStyle(vis)
    const o0 = Number(from.opacity)
    visAnim?.cancel()
    root.classList.add('is-lens')
    visAnim = vis.animate(
      [{ opacity: o0, transform: o0 > 0.5 ? 'none' : 'scale(0.94)' }, on ? { opacity: 1, transform: 'none' } : { opacity: 0, transform: 'scale(0.96)' }],
      { duration: dur, easing: css(on ? EASE.fadeIn : EASE.accel), fill: 'forwards' },
    )
    visAnim.finished.then(() => {
      vis.style.opacity = on ? '1' : '0'
      vis.style.transform = 'none'
      visAnim?.cancel()
      visAnim = null
      if (!on) root.classList.remove('is-lens') // drops will-change: nothing stays promoted at rest
    }, () => {})
  }

  // ---- compositor glides
  function here(now = performance.now()) {
    if (!glide) return { x: pos.x, y: pos.y, vx: 0, vy: 0 }
    const at = (t) => {
      const e = FLIGHT(clamp((t - glide.t0) / glide.dur, 0, 1))
      return [glide.from[0] + (glide.to[0] - glide.from[0]) * e, glide.from[1] + (glide.to[1] - glide.from[1]) * e]
    }
    const [x, y] = at(now)
    const [px, py] = at(now - 16)
    return { x, y, vx: (x - px) / 0.016, vy: (y - py) / 0.016 }
  }
  function stopGlide() {
    if (!glide) return { vx: 0, vy: 0 }
    const h = here()
    glide.anims.forEach((a) => a.cancel())
    cancel(glide.timer)
    glide = null
    put(h.x, h.y)
    return h
  }
  function glideTo([x, y], dur, onArrive) {
    stopLoop()
    stopGlide()
    const from = [pos.x, pos.y]
    const opts = { duration: dur, easing: css(EASE.flight), fill: 'forwards' }
    const anims = [
      lens.animate([{ transform: tl(...from) }, { transform: tl(x, y) }], opts),
      mag.animate([{ transform: tm(...from) }, { transform: tm(x, y) }], opts),
    ]
    const g = { from, to: [x, y], t0: performance.now(), dur, anims, timer: onArrive ? later(onArrive, dur * T.arrive) : 0 }
    glide = g
    anims[0].finished.then(() => {
      if (glide !== g) return
      glide = null
      put(x, y)
      anims.forEach((a) => a.cancel())
    }, () => {})
  }

  // ---- the frame loop for the pointer (runs only while the lens is moving)
  let raf = 0, last = 0
  const ptr = { x: 0, y: 0, at: 0, inside: false }
  const sx = { x: 0, v: 0 }, sy = { x: 0, v: 0 }
  let phase = 'follow' // 'follow' | 'snap'
  let snapTo = null
  function nearest(x, y) {
    let best = -1, bd = Infinity
    TRAIL.forEach((pts, i) => {
      for (const [px, py] of pts) {
        const d = (px - x) ** 2 + (py - y) ** 2
        if (d < bd) { bd = d; best = i }
      }
    })
    return { i: best, d: Math.sqrt(bd) }
  }
  function pickActive() {
    const n = nearest(pos.x, pos.y)
    if (n.d > R * 0.82) return setActive(-1)
    if (active >= 0 && n.i !== active) {
      // a little hysteresis, so the reveal doesn't flicker on a line between two trails
      const cur = Math.min(...TRAIL[active].map(([px, py]) => Math.hypot(px - pos.x, py - pos.y)))
      if (cur < R * 0.82 && cur - n.d < 12) return
    }
    setActive(n.i)
  }
  function tick(now) {
    raf = 0
    const dt = Math.min((now - last) / 1000, 0.1)
    last = now
    if (phase === 'follow') {
      const tx = clamp(ptr.x, BOUND.x0, BOUND.x1), ty = clamp(ptr.y, BOUND.y0, BOUND.y1)
      const nx = follow(pos.x, tx, dt, 0.08), ny = follow(pos.y, ty, dt, 0.08)
      sx.v = dt > 0 ? (nx - pos.x) / dt : 0
      sy.v = dt > 0 ? (ny - pos.y) / dt : 0
      put(nx, ny)
      if (now - ptr.at > T.rest || !ptr.inside) {
        // at rest: glide on to the person whose trail is nearest the pointer, if one is close enough to mean it
        const n = nearest(tx, ty)
        snapTo = n.d < 170 ? PEOPLE[n.i].lens : null
        if (snapTo) { phase = 'snap'; sx.x = pos.x; sy.x = pos.y }
        else if (Math.abs(tx - pos.x) < 0.05 && Math.abs(ty - pos.y) < 0.05) { pickActive(); return }
      }
    } else {
      stepSpring(sx, snapTo[0], dt, 1.7, 1)
      stepSpring(sy, snapTo[1], dt, 1.7, 1)
      put(sx.x, sy.x)
      if (Math.abs(sx.x - snapTo[0]) < 0.05 && Math.abs(sy.x - snapTo[1]) < 0.05 && Math.abs(sx.v) < 0.05 && Math.abs(sy.v) < 0.05) {
        put(snapTo[0], snapTo[1])
        pickActive()
        return
      }
    }
    pickActive()
    raf = requestAnimationFrame(tick)
  }
  function runLoop() {
    if (raf || destroyed) return
    last = performance.now()
    raf = requestAnimationFrame(tick)
  }
  function stopLoop() { if (raf) cancelAnimationFrame(raf); raf = 0 }

  // ---- the tour: price, cart, card, label, then everyone at once
  let tourTimer = 0, tourNext = 0, tourLeft = 0, tourFn = null, paused = false
  function dwell(fn) {
    tourFn = fn; tourLeft = T.dwell
    if (!paused) { tourNext = performance.now() + tourLeft; tourTimer = later(fn, tourLeft) }
  }
  function stopTour() { cancel(tourTimer); tourTimer = 0; tourFn = null }
  function visit(i) {
    if (mode !== 'tour') return
    setActive(-1)
    glideTo(PEOPLE[i].lens, T.glide, () => {
      setActive(i)
      dwell(() => (i < PEOPLE.length - 1 ? visit(i + 1) : end()))
    })
  }
  function end() {
    stopTour()
    stopLoop()
    stopGlide()
    mode = 'end'
    show(false)
    setActive(-1)
    revealAll(true)
  }

  function play() {
    if (seen || destroyed) return
    seen = true
    root.classList.add('is-seen')
    mode = 'tour'
    if (!root.classList.contains('is-lens')) put(PEOPLE[0].lens[0] - 120, PEOPLE[0].lens[1] + 64)
    later(() => {
      if (mode !== 'tour') return
      show(true)
      visit(0)
    }, T.lensIn)
  }

  // ---- pointer (mouse) and taps
  let intentT = 0, leaveT = 0
  const isMouse = (e) => e.pointerType === 'mouse'
  const glideIsTap = () => mode === 'tap' && !!glide
  function takeOver() {
    if (!seen) return
    stopTour()
    cancel(leaveT)
    if (mode === 'pointer') return
    const h = stopGlide()
    if (ended) revealAll(false)
    if (!shown) put(clamp(ptr.x, BOUND.x0, BOUND.x1), clamp(ptr.y, BOUND.y0, BOUND.y1))
    show(true, { dur: 220 })
    mode = 'pointer'
    phase = 'follow'
    sx.v = h.vx || 0; sy.v = h.vy || 0
    runLoop()
  }
  function onEnter(e) {
    if (!isMouse(e) || !seen) return
    ptr.inside = true
    cancel(leaveT)
    const moved = setPtr(e)
    if (mode === 'pointer') { phase = 'follow'; runLoop(); return }
    if (moved) arm()
  }
  // hover intent: the pointer has to stay a moment before the lens leaves what it is doing
  function arm() {
    if (intentT) return
    intentT = later(() => { intentT = 0; if (ptr.inside) takeOver() }, T.intent)
  }
  // returns whether the hand really moved: Chrome sends pointer events when the page scrolls under a still mouse,
  // and scrolling past must not cut the tour short
  let cx0 = null, cy0 = null
  function setPtr(e) {
    const p = toFrame(e.clientX, e.clientY)
    ptr.x = p.x; ptr.y = p.y
    const moved = cx0 !== null && (Math.abs(e.clientX - cx0) > 1 || Math.abs(e.clientY - cy0) > 1)
    cx0 = e.clientX; cy0 = e.clientY
    if (moved || mode === 'pointer') ptr.at = performance.now()
    return moved
  }
  function onMove(e) {
    if (!isMouse(e) || !seen) return
    ptr.inside = true
    const moved = setPtr(e)
    if (mode === 'pointer') { phase = 'follow'; runLoop() }
    else if (moved && !glideIsTap()) arm() // the pointer was already over the stage when it played, or it is moving on after a click
  }
  function onLeave(e) {
    if (!isMouse(e)) return
    ptr.inside = false
    cancel(intentT); intentT = 0
    if (mode !== 'pointer') return
    runLoop() // lets the lens finish its move and settle on someone
    leaveT = later(() => { if (mode === 'pointer') end() }, T.settle)
  }
  // a tap (or click, or Enter on a focused bubble) drops the lens on that person
  function goTo(id) {
    if (!seen) return
    const i = PEOPLE.findIndex((p) => p.id === id)
    if (i < 0) return
    stopTour()
    cancel(leaveT)
    stopLoop()
    if (ended) revealAll(false)
    const wasShown = shown
    if (!wasShown) {
      const h = PEOPLE[i].lens
      put(h[0], h[1] + 40)
    }
    show(true, { dur: 220 })
    mode = 'tap'
    setActive(-1)
    glideTo(PEOPLE[i].lens, wasShown ? T.tap : 520, () => setActive(i))
  }

  // ---- off screen / hidden tab: the tour waits where it is
  function pause(p) {
    if (p === paused) return
    paused = p
    if (p) {
      if (tourTimer) { tourLeft = Math.max(0, tourNext - performance.now()); cancel(tourTimer); tourTimer = 0 }
      stopLoop()
    } else if (tourFn && !tourTimer) {
      tourNext = performance.now() + tourLeft
      tourTimer = later(tourFn, tourLeft)
    }
  }

  // before the section scrolls in: lay the lens and its magnified copy on their own layers and paint them (at an
  // alpha that rounds to nothing), so the first frame of the lens doesn't have to rasterise ~1000x600 px of page
  function warm() {
    if (seen || shown || destroyed) return
    put(PEOPLE[0].lens[0] - 120, PEOPLE[0].lens[1] + 64) // the tour sets off from low on the page, below the price
    root.classList.add('is-lens')
    vis.style.opacity = '0.001'
  }

  function endNow() { // reduced motion: how it ends up, without the getting there
    seen = true
    root.classList.add('is-seen', 'is-still')
    end()
  }

  return {
    play, warm, endNow, pause, goTo, onEnter, onMove, onLeave,
    destroy() {
      destroyed = true
      stopLoop(); stopGlide(); visAnim?.cancel()
      timers.forEach(clearTimeout); timers.clear()
    },
  }
}
