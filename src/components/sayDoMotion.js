/* Motion for "They say one thing. They do another." (SayDo.jsx).
   animation.md: transform + opacity only, curves from §2, a frame loop only while the lens moves (dt capped), timers
   pause off screen and in hidden tabs, reduced motion shows how it ends up.

   The lens is one clipped circle that moves (translate) with a magnified copy of the page inside it that moves the
   other way, so the point under the lens centre stays under it. Nothing animates clip-path or a mask per frame.
   - Glides (the tour, a tap) run on the compositor: one Web Animation on the lens and one on the copy, same curve,
     same clock. here() reads where a glide is right now, so the pointer can take over mid-flight.
   - Following the pointer is a frame loop: follow() with tau 0.08 s; once the pointer has rested 140 ms, a critically
     damped spring carries the lens on (from its own speed) onto the nearest spot, so nobody has to hunt for one.
   - On a spot: the card opens beside the lens (CSS, SayDo.jsx) and that person's cursor plays inside the glass. A
     different spot: the card leaves first (150 ms), then the next one opens. Exits are their own, shorter move. */
import { PEOPLE, LENS, WINX, ZP, PAGE, STAGE, spotXY } from './sayDoData.js'

export const EASE = {
  flight: [0.45, 0, 0.15, 1], // lifts off gently, glides, sets down slow (ease-flight)
  travel: [0.45, 0, 0.25, 1], // sets off from rest, travels, settles (a cursor on a route)
  accel: [0.4, 0, 1, 1],
  fadeIn: [0.25, 0.46, 0.45, 0.94],
}
export const T = {
  lensIn: 360,
  glide: 900, // ease-flight
  tap: 640, // a tapped face is closer to hand: a shorter flight on the same curve
  dwell: 3400, // long enough to read the card: the said line, its strike, then the did line
  arrive: 0.84, // open the card when the glide is this far through (the eye is already there)
  intent: 80, // hover intent before the lens leaves the tour for the pointer
  rest: 140, // pointer still this long = it rests: glide onto the nearest spot
  swap: 150, // one card leaves before the next opens
  cursor: 2600, // a person's cursor: arrives, stops, moves on
}
const HIT = 56, KEEP = 84, SNAP = 128 // px on the stage: open a spot / keep it open / pull the lens onto it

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

const SPOTS = PEOPLE.map(spotXY)
// the lens centre stays over the window's page
const BOUND = { x0: WINX + 24, x1: WINX + PAGE.w * ZP - 24, y0: PAGE.bar * ZP + 8, y1: STAGE.h - 24 }

export function createLens({ root, lens, vis, mag, toStage, onActive }) {
  const R = LENS.r, M = LENS.mag
  const pos = { x: 0, y: 0 }
  const tl = (x, y) => `translate3d(${x - R}px, ${y - R}px, 0)`
  const tm = (x, y) => `translate3d(${R - (x - WINX) * M}px, ${R - y * M}px, 0)`
  const put = (x, y) => {
    pos.x = x; pos.y = y
    lens.style.transform = tl(x, y)
    mag.style.transform = tm(x, y)
  }

  let glide = null
  let mode = 'idle' // 'tour' | 'pointer' | 'tap' | 'rest'
  let shown = false
  let seen = false
  let destroyed = false
  let stillMode = false
  const timers = new Set()
  const later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); if (!destroyed) fn() }, ms); timers.add(t); return t }
  const cancel = (t) => { if (t) { clearTimeout(t); timers.delete(t) } }

  // ---- whose spot is open: the card (React, via onActive) and that person's cursor inside the glass
  let active = -1, want = -1, swapT = 0
  let curAnims = []
  const curEl = (i) => mag.querySelector(`[data-cur="${PEOPLE[i].id}"]`)
  function stopCursor() { curAnims.forEach((a) => a.cancel()); curAnims = [] }
  function playCursor(i) {
    stopCursor()
    const el = curEl(i)
    if (!el) return
    const [from, to, after] = PEOPLE[i].cur
    const at = ([x, y]) => `translate3d(${x}px, ${y}px, 0)`
    if (stillMode) { el.style.transform = at(to); el.style.opacity = '1'; return }
    const k = [
      { offset: 0, transform: at(from), opacity: 0, easing: css(EASE.travel) },
      { offset: 0.08, opacity: 1 },
      { offset: 0.3, transform: at(to), opacity: 1 },
      { offset: 0.62, transform: at(to), opacity: 1, easing: css(EASE.accel) },
      after ? { offset: 0.84, transform: at(after), opacity: 0.9 } : { offset: 0.84, transform: at(to), opacity: 1 },
      after ? { offset: 1, transform: at(after), opacity: 0.9 } : { offset: 1, transform: at(to), opacity: 1 },
    ]
    curAnims.push(el.animate(k, { duration: T.cursor, fill: 'forwards' }))
    // where it stopped: one soft ring under the tip
    const tap = el.querySelector('.sd-cur-tap')
    curAnims.push(tap.animate(
      [{ transform: 'scale(0.3)', opacity: 0.7 }, { transform: 'scale(1)', opacity: 0 }],
      { duration: 640, delay: T.cursor * 0.3, easing: css(EASE.fadeIn), fill: 'both' },
    ))
  }
  function open(i) {
    active = i
    onActive(i)
    playCursor(i)
  }
  function setActive(i) {
    if (i === want) return
    want = i
    cancel(swapT); swapT = 0
    if (active >= 0) {
      active = -1
      stopCursor()
      onActive(-1)
      if (i >= 0) swapT = later(() => { swapT = 0; if (want === i) open(i) }, T.swap)
    } else if (i >= 0) open(i)
  }

  // ---- show / hide the lens (its own wrapper, so the moves above are never touched)
  let visAnim = null
  function show(on, { dur = on ? 320 : 240 } = {}) {
    if (shown === on) return
    shown = on
    const o0 = Number(getComputedStyle(vis).opacity)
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

  // ---- which spot is under the lens (with a little hysteresis, so a card doesn't flicker between two spots)
  function nearest(x, y) {
    let best = -1, bd = Infinity
    SPOTS.forEach(([sx, sy], i) => { const d = Math.hypot(sx - x, sy - y); if (d < bd) { bd = d; best = i } })
    return { i: best, d: bd }
  }
  function pick() {
    const n = nearest(pos.x, pos.y)
    const cur = want
    if (cur >= 0) {
      const dc = Math.hypot(SPOTS[cur][0] - pos.x, SPOTS[cur][1] - pos.y)
      if (dc < KEEP && (n.i === cur || dc - n.d < 20)) return
    }
    setActive(n.d < HIT ? n.i : -1)
  }

  // ---- the frame loop for the pointer (runs only while the lens is moving)
  let raf = 0, last = 0
  const ptr = { x: 0, y: 0, at: 0, inside: false }
  const sx = { x: 0, v: 0 }, sy = { x: 0, v: 0 }
  let phase = 'follow' // 'follow' | 'snap'
  let snapTo = null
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
        // at rest: if a spot is near enough to mean it, carry on onto it (it pulls, like a magnet)
        const n = nearest(tx, ty)
        snapTo = n.d < SNAP ? SPOTS[n.i] : null
        if (snapTo && Math.hypot(snapTo[0] - pos.x, snapTo[1] - pos.y) > 0.5) { phase = 'snap'; sx.x = pos.x; sy.x = pos.y }
        else if (Math.abs(tx - pos.x) < 0.05 && Math.abs(ty - pos.y) < 0.05) { pick(); return }
      }
    } else {
      stepSpring(sx, snapTo[0], dt, 1.9, 1)
      stepSpring(sy, snapTo[1], dt, 1.9, 1)
      put(sx.x, sy.x)
      if (Math.abs(sx.x - snapTo[0]) < 0.05 && Math.abs(sy.x - snapTo[1]) < 0.05 && Math.abs(sx.v) < 0.05 && Math.abs(sy.v) < 0.05) {
        put(snapTo[0], snapTo[1])
        pick()
        return
      }
    }
    pick()
    raf = requestAnimationFrame(tick)
  }
  function runLoop() {
    if (raf || destroyed || paused) return
    last = performance.now()
    raf = requestAnimationFrame(tick)
  }
  function stopLoop() { if (raf) cancelAnimationFrame(raf); raf = 0 }

  // ---- the tour: round the four spots, over and over, while nobody holds the lens
  let tourTimer = 0, tourNext = 0, tourLeft = 0, tourFn = null, paused = false
  function dwell(fn) {
    tourFn = fn; tourLeft = T.dwell
    if (!paused) { tourNext = performance.now() + tourLeft; tourTimer = later(fn, tourLeft) }
  }
  function stopTour() { cancel(tourTimer); tourTimer = 0; tourFn = null }
  function visit(i) {
    if (mode !== 'tour') return
    setActive(-1)
    glideTo(SPOTS[i], T.glide, () => {
      setActive(i)
      dwell(() => visit((i + 1) % PEOPLE.length))
    })
  }
  // the pointer let go (left the window, or a tap landed with the pointer outside): the lens goes back on tour
  // instead of staying where it was dropped. On a spot it reads that card out first; off one, it glides to the nearest.
  function resume() {
    if (!seen || destroyed || stillMode) return
    stopLoop()
    stopGlide()
    stopTour()
    root.classList.remove('is-ptr')
    mode = 'tour'
    const i = want
    if (i >= 0 && Math.hypot(SPOTS[i][0] - pos.x, SPOTS[i][1] - pos.y) < KEEP) {
      if (Math.hypot(SPOTS[i][0] - pos.x, SPOTS[i][1] - pos.y) > 0.5) glideTo(SPOTS[i], T.tap)
      dwell(() => visit((i + 1) % PEOPLE.length))
    } else visit(nearest(pos.x, pos.y).i)
  }

  function play() {
    if (seen || destroyed) return
    seen = true
    root.classList.add('is-seen')
    mode = 'tour'
    if (!shown) put(SPOTS[0][0] - 150, SPOTS[0][1] + 96)
    later(() => {
      if (mode !== 'tour') return
      show(true)
      visit(0)
    }, T.lensIn)
  }

  // ---- pointer (mouse) and taps
  let intentT = 0
  const isMouse = (e) => e.pointerType === 'mouse'
  const glideIsTap = () => mode === 'tap' && !!glide
  function takeOver() {
    if (!seen) return
    stopTour()
    if (mode === 'pointer') return
    const h = stopGlide()
    if (!shown) put(clamp(ptr.x, BOUND.x0, BOUND.x1), clamp(ptr.y, BOUND.y0, BOUND.y1))
    show(true, { dur: 220 })
    mode = 'pointer'
    root.classList.add('is-ptr') // the lens is the pointer now
    phase = 'follow'
    sx.v = h.vx || 0; sy.v = h.vy || 0
    runLoop()
  }
  function arm() {
    if (intentT) return
    intentT = later(() => { intentT = 0; if (ptr.inside) takeOver() }, T.intent)
  }
  // returns whether the hand really moved: Chrome sends pointer events when the page scrolls under a still mouse,
  // and scrolling past must not cut the tour short
  let cx0 = null, cy0 = null
  function setPtr(e) {
    const p = toStage(e.clientX, e.clientY)
    ptr.x = p.x; ptr.y = p.y
    const moved = cx0 !== null && (Math.abs(e.clientX - cx0) > 1 || Math.abs(e.clientY - cy0) > 1)
    cx0 = e.clientX; cy0 = e.clientY
    if (moved || mode === 'pointer') ptr.at = performance.now()
    return moved
  }
  function onEnter(e) {
    if (!isMouse(e) || !seen) return
    ptr.inside = true
    const moved = setPtr(e)
    if (mode === 'pointer') { phase = 'follow'; runLoop(); return }
    if (moved) arm()
  }
  function onMove(e) {
    if (!isMouse(e) || !seen) return
    ptr.inside = true
    const moved = setPtr(e)
    if (mode === 'pointer') { phase = 'follow'; runLoop() }
    else if (moved && !glideIsTap()) arm()
  }
  function onLeave(e) {
    if (!isMouse(e)) return
    ptr.inside = false
    cancel(intentT); intentT = 0
    root.classList.remove('is-ptr')
    // a tap still gliding resumes the tour itself when it lands
    if (mode === 'pointer' || (mode === 'tap' && !glide)) resume()
  }
  // a tap on a spot, or a click / Enter on a face, sends the lens there
  function goTo(i) {
    if (!seen || i < 0) return
    stopTour()
    stopLoop()
    root.classList.remove('is-ptr')
    if (!shown) put(SPOTS[i][0], SPOTS[i][1] + 40)
    const wasShown = shown
    show(true, { dur: 220 })
    mode = 'tap'
    setActive(-1)
    glideTo(SPOTS[i], wasShown ? T.tap : 520, () => {
      setActive(i)
      if (ptr.inside || mode !== 'tap') return
      mode = 'tour'
      dwell(() => visit((i + 1) % PEOPLE.length))
    })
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

  // before the section scrolls in: lay the lens and its copy on their own layers and paint them (at an alpha that
  // rounds to nothing), so the first frame of the lens doesn't have to rasterise the whole page copy
  function warm() {
    if (seen || shown || destroyed) return
    put(SPOTS[0][0] - 150, SPOTS[0][1] + 96)
    root.classList.add('is-lens')
    vis.style.opacity = '0.001'
  }

  function endNow() { // reduced motion: the lens resting on the first spot, its card open, everyone found
    seen = true
    stillMode = true
    mode = 'rest'
    root.classList.add('is-seen', 'is-still', 'is-lens')
    put(...SPOTS[0])
    shown = true
    vis.style.opacity = '1'
    setActive(0)
  }

  return {
    play, warm, endNow, pause, goTo, onEnter, onMove, onLeave,
    destroy() {
      destroyed = true
      stopLoop(); stopGlide(); stopCursor(); visAnim?.cancel()
      timers.forEach(clearTimeout); timers.clear()
    },
  }
}
