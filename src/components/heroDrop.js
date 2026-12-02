/* Hero -> audiences orbit, "the question drops into Planetarium" (Sid, Nov 24: "make the transition from hero to
   this section cooler and smoother, rn it's just an overlay"; Rishabh: it shouldn't just blow away).

   Rebuilt Nov 24 (Rishabh, second pass): the lines rising out of the falling box should be detailed and carry on
   straight up, the box itself should turn into the planet instead of vanishing over it, nothing may show a cut edge,
   and the stars must run on unbroken into the next section (one page sky, Home.jsx PageStars).

   One story, scrubbed by the scroll (it runs backwards too):
   1. the headline, subhead and first-test pill lift away one after another; the test sources part to the sides
   2. the streams gather: every thread straightens, centre first, into one column of hairlines with light running up
      it, from the planet below to past the top of the screen (homeFlow.js startStrands reads drop.geo). The soft
      painted glow of the streams narrows and fades as the crisp threads take over.
   3. the prompt box (your question) shrinks as its controls and words go quiet, then sets off down the column. On
      the way its shape changes: rounded box, then a pill, then a ball (a "pod": rounded-rect pieces, all
      transform-only), and the ball's surface becomes the planet's, Planetarium mark and all.
   4. it settles onto the planet at exactly the planet's place and size and becomes it: the real planet takes over in
      the same frame, breathes in to full size with a hair of overshoot, a ripple runs out along the orbit plane and
      the audience groups spin out (AudiencesOrbit.jsx reads data-drop-open-*). The column lets go and lifts away.

   Every move is a Web Animation on a ScrollTimeline of the page, so it runs on the compositor with the scroll
   (transform + opacity only). Paths are pre-sampled once per layout from the real positions: the box has to meet a
   planet that scrolls at full speed while the hero scene sinks at half speed (home.css hm-scene-sink). Browsers
   without ScrollTimeline get the same animations, paused and scrubbed from a scroll listener. */

const N = 96 // uniform samples over the whole scroll
const LAND = 0.92 // the ball arrives a touch smaller than the planet; the planet breathes in to full size
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const span = (s, a, b) => clamp((s - a) / (b - a))
const lerp = (a, b, t) => a + (b - a) * t
const smooth = (a, b, x) => { const t = span(x, a, b); return t * t * (3 - 2 * t) }
const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
const easeOut = (t) => 1 - Math.pow(1 - t, 3)
// animation.md 2.2 "a little-past-and-back": settles with ~5% of its travel as overshoot (here under a pixel)
const backOut = (t) => { const x = t - 1; return 1 + 2.2 * x * x * x + 1.2 * x * x }

// animation.md 5.4: a cubic-bezier as a function, so a sampled path runs on exactly the curve CSS would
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
      if (Math.abs(sx(t) - x) < 1e-6) break
      if (sx(t) < x) lo = t
      else hi = t
      t = (lo + hi) / 2
    }
    return sy(t)
  }
}
// --ease-flight: lifts off gently, glides, sets down slow (so the ball meets the planet at rest, never with a thud)
const FLIGHT = bezier([0.45, 0, 0.15, 1])

const f2 = (v) => v.toFixed(2)

export function startHeroDrop(root, { L, drop = null }) {
  const scene = root.querySelector('.hm-scene')
  const stage = scene?.querySelector('.hm-stage')
  const box = stage?.querySelector('.hm-box')
  const pod = stage?.querySelector('.hm-pod')
  const planet = root.querySelector('.au-root.is-orbit .ao-planet')
  if (!scene || !stage || !box || !pod || !planet || !L || L.mode !== 'desk') return () => {}

  const anims = []
  const rootR = root.getBoundingClientRect()
  const st0 = root.scrollTop
  const V = root.clientHeight
  // the scroll this transition owns: up to where the orbit section ends (Nov 25: "What you get back" now follows it,
  // and the orbit should be fully open by its own end, not the page's)
  const au = planet.closest('.au-root')
  const auEnd = au ? au.getBoundingClientRect().bottom - rootR.top + st0 - V : Infinity
  const M = Math.min(root.scrollHeight - V, auEnd)
  if (!Number.isFinite(M) || !(V > 0) || M < V * 0.5) return () => {}
  const k = L.s // stage px -> screen px
  // positions in page px (as if unscrolled). Measured with no drop animation running (the caller cancels first) and
  // the scene's sink taken out, so they are the resting layout.
  const sinkAt = (s) => 0.5 * L.pageH * clamp(s / V) // home.css: the scene sinks 50% of its height over 100vh
  const sinkNow = sinkAt(st0)
  const page = (r, inScene = true) => ({
    x: r.left + r.width / 2 - rootR.left,
    y: r.top + r.height / 2 - rootR.top + st0 - (inScene ? sinkNow : 0),
    w: r.width, h: r.height,
  })
  const B = page(box.getBoundingClientRect())
  const P = page(planet.getBoundingClientRect(), false)
  const stageR = stage.getBoundingClientRect()
  const stageX = stageR.left - rootR.left, stageY = stageR.top - rootR.top + st0 - sinkNow
  // the planet's size on screen at full scale (its own scale, set by the orbit, is left out)
  const sys = planet.parentElement
  const sysScale = sys.getBoundingClientRect().width / (sys.offsetWidth || 1)
  const D = planet.offsetWidth * sysScale

  // where the question lands: the planet low on the screen, so the orbit opens while it rises into place.
  // Landing leaves 30% of a screen of scroll for the orbit to open before the page ends.
  const sA = clamp(P.y - 0.84 * V, 0.42 * V, M - 0.3 * V)
  const s0 = 0.06 * V // the box sets off
  const sB = s0 + 0.42 * (sA - s0) // the box has shrunk, gone quiet, and hands its shape to the pod
  root.dataset.dropOpenStart = String(Math.round(sA))
  root.dataset.dropOpenEnd = String(Math.round(Math.max(sA + 1, M - 0.02 * V)))
  root.dataset.dropPlanet = '1' // the orbit leaves the planet's own scale and opacity to us (AudiencesOrbit.jsx)

  // the timeline: the page's own scroll (on the compositor), or a paused clock we scrub by hand
  let timeline = null
  try { if (typeof window.ScrollTimeline === 'function') timeline = new window.ScrollTimeline({ source: root, axis: 'block' }) } catch { timeline = null }
  // fn(s) returns the properties at scroll s: transform and/or opacity, only what it moves (an opacity-only
  // element keeps its own transform; writing `transform: none` there threw the entry light off to the side)
  const scrub = (el, fn, list = UNI, origin) => {
    if (!el) return
    if (origin) el.style.transformOrigin = origin
    // offsets kept inside [0, 1]: a sample rounded a hair past the end (1.0000025 at 1280x720) made the browser throw,
    // and the throw took the whole landing page down
    const kf = list.map((s) => ({ offset: clamp(s / M), ...fn(s) }))
    let a
    try {
      a = timeline
        ? el.animate(kf, { timeline, fill: 'both', easing: 'linear', rangeStart: '0px', rangeEnd: `${M}px` })
        : el.animate(kf, { duration: 1000, fill: 'both', easing: 'linear' })
    } catch (err) {
      // one bad track loses its own motion, never the page
      console.warn('heroDrop: skipped an animation', err)
      return
    }
    if (!timeline) a.pause()
    anims.push(a)
  }
  const range = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => clamp(a + ((b - a) * i) / n, 0, M))
  const merge = (...lists) => [...new Set(lists.flat().map((v) => clamp(Math.round(v * 100) / 100, 0, M)))].sort((a, b) => a - b)
  const UNI = range(0, M, N)
  // the pod, the box handing over to it and the planet taking it in share one dense set of samples, so their
  // handovers line up to the frame
  const POD = merge(UNI, range(sB - 0.04 * V, sA + 0.08 * V, 140), range(sA, sA + 0.28 * V, 56))

  // 1. the words lift away, top first (each one a little later, so it reads as a cascade, not a fade)
  const words = [stage.querySelector('.hm-pill'), stage.querySelector('.hm-headline'), stage.querySelector('.hm-subhead')]
  words.forEach((el, i) => scrub(el, (s) => {
    const u = easeInOut(span(s, (0.02 + i * 0.025) * V, (0.24 + i * 0.03) * V))
    return { transform: `translate3d(0, ${f2(-48 * u)}px, 0)`, opacity: 1 - u }
  }))

  // the test sources part to the sides; their traces fade with them
  stage.querySelectorAll('.hm-source').forEach((el) => {
    const side = parseFloat(el.style.left) + 24 < 720 ? -1 : 1
    const far = Math.abs(parseFloat(el.style.left) + 24 - 720) / 720 // outer ones go a little further
    scrub(el, (s) => {
      const u = easeInOut(span(s, 0.03 * V, 0.34 * V))
      return { transform: `translate3d(${f2(side * (40 + 56 * far) * u)}px, ${f2(-12 * u)}px, 0) scale(${(1 - 0.12 * u).toFixed(4)})`, opacity: 1 - u }
    })
  })
  stage.querySelectorAll(':scope > .hm-art, :scope > .hm-floor, :scope > .hm-layer').forEach((el) => {
    const src = el.getAttribute?.('src') || ''
    const dir = src.includes('traces-left') ? -1 : src.includes('traces-right') ? 1 : 0
    scrub(el, (s) => {
      const u = easeInOut(span(s, 0.02 * V, 0.3 * V))
      return dir ? { transform: `translate3d(${f2(48 * dir * u)}px, 0, 0)`, opacity: 1 - u } : { opacity: 1 - u }
    })
  })
  // in front of the box: the passing glints and group tags go first
  scrub(scene.querySelector('.hm-sky-front'), (s) => ({ opacity: 1 - span(s, 0, 0.16 * V) }))

  // 2. the streams gather into the column (homeFlow.js draws the threads from drop.geo). The painted glow can't
  // gather crisply (squeezing it showed its side edges), so it simply hands over to the threads as they close in.
  const gather = (s) => easeInOut(span(s, 0, 0.6 * sA))
  const release = (s) => span(s, sA + 0.03 * V, sA + 0.22 * V)
  const sky = scene.querySelector('.hm-sky:not(.hm-sky-front)')
  scrub(sky?.querySelector('.hm-streams'), (s) => ({ opacity: 1 - smooth(0, 0.3, gather(s)) }))
  // the streams' foot softens as soon as the page moves, before their bottom edge can rise into view (Home.jsx)
  scrub(sky?.querySelector('.hm-streams-foot'), (s) => ({ opacity: 1 - smooth(0, 0.022 * V, s) }))
  scrub(sky?.querySelector('.hm-entry'), (s) => ({ opacity: 1 - easeInOut(span(s, 0.06 * V, 0.36 * V)) }))
  // the top light steps back while the question goes down, and is gone once it has landed
  scrub(sky?.querySelector('.hm-toplight'), (s) => ({ opacity: lerp(1, 0.4, easeInOut(span(s, 0, sA))) * (1 - span(s, sA, sA + 0.3 * V)) }))

  // 3. the box. Its path is drawn on the screen, not chased after the planet (Nov 24: with the longer runway the
  // planet is still far below the fold while the question falls, and the ball sank off screen to meet it):
  //   - until s0 it rides the sinking hero like everything else
  //   - then it lifts off that drift and sinks calmly down the column to its low point, always fully on screen
  //   - and rises into the landing spot with exactly the planet's speed there (the page carries the planet up at
  //     full scroll speed), so the planet can take over in the same frame without a kick
  // Past the landing it simply is where the planet is (the pod is still fading there).
  const F = (s) => FLIGHT(span(s, s0, sA))
  const planetY = (s) => P.y - sinkAt(s) // the planet's centre in scene px (the scene sinks, the planet doesn't)
  const natural = (s) => B.y + sinkAt(s) - s // the box's own place on screen, riding the hero
  const landY = P.y - sA // the planet's place on screen when the question lands
  const ballR = 0.5 * D * LAND
  const yLow = Math.max(landY, Math.min(V - 16 - ballR, landY + 0.06 * V)) // the bottom of the fall, on screen
  const rise = Math.min(0.3 * (sA - s0), 2.7 * (yLow - landY)) // scroll it takes to rise into place (monotonic)
  const sM = sA - rise
  const hermite = (s, a, b, y0, m0, y1, m1) => {
    const d = b - a, t = span(s, a, b), t2 = t * t, t3 = t2 * t
    return (2 * t3 - 3 * t2 + 1) * y0 + (t3 - 2 * t2 + t) * d * m0 + (-2 * t3 + 3 * t2) * y1 + (t3 - t2) * d * m1
  }
  const driftV = (0.5 * L.pageH) / V - 1 // the hero's speed on screen, per px of scroll (-0.5 on a desktop)
  const viewY = (s) => {
    if (s <= s0) return natural(s)
    if (s >= sA) return P.y - s
    if (s <= sM || rise < 1) return hermite(s, s0, rise < 1 ? sA : sM, natural(s0), driftV, rise < 1 ? landY : yLow, rise < 1 ? -1 : 0)
    return hermite(s, sM, sA, yLow, 0, landY, -1)
  }
  const offset = (s) => [(lerp(B.x, P.x, F(s)) - B.x) / k, (viewY(s) + s - sinkAt(s) - B.y) / k]
  const SC_A = 0.6 // the box's size when it hands over to the pod
  const boxScale = (s) => lerp(1, SC_A, easeInOut(span(s, s0, sB)))
  const boxOut = (s) => smooth(sB - 0.014 * V, sB + 0.004 * V, s)
  scrub(box, (s) => {
    const [dx, dy] = offset(s)
    return { transform: `translate3d(${f2(dx)}px, ${f2(dy)}px, 0) scale(${boxScale(s).toFixed(4)})`, opacity: 1 - boxOut(s) }
  }, POD, '50% 50%')
  // it goes quiet: the controls first, then the question itself
  box.querySelectorAll(':scope > .hm-audience, .hm-actions').forEach((el) => scrub(el, (s) => ({ opacity: 1 - easeInOut(span(s, s0, s0 + 0.12 * V)) })))
  scrub(box.querySelector('.hm-input textarea'), (s) => ({ opacity: 1 - smooth(s0 + 0.05 * V, sB - 0.01 * V, s) }))
  // the glass rim around the box shrinks with it, but lets go early
  const bezel = stage.querySelector('.hm-bezel')
  if (bezel) {
    const br = bezel.getBoundingClientRect()
    const ox = (B.x - stageX) / k - (br.left - rootR.left - stageX) / k
    const oy = (B.y - stageY) / k - (br.top - rootR.top + st0 - sinkNow - stageY) / k
    scrub(bezel, (s) => {
      const [dx, dy] = offset(s)
      return { transform: `translate3d(${f2(dx)}px, ${f2(dy)}px, 0) scale(${boxScale(s).toFixed(4)})`, opacity: 1 - easeOut(span(s, s0, s0 + 0.18 * V)) }
    }, UNI, `${ox.toFixed(1)}px ${oy.toFixed(1)}px`)
  }

  // the pod: the box's shape from the hand-over on. It sits on the box's centre, under it.
  pod.style.left = `${f2((B.x - stageX) / k)}px`
  pod.style.top = `${f2((B.y - stageY) / k)}px`
  const W0 = box.offsetWidth, H0 = box.offsetHeight
  const R0 = parseFloat(getComputedStyle(box).borderTopLeftRadius) || 20
  const DS = D / k // the planet's diameter in stage px
  const planetScale = (s) => (s <= sA ? LAND : LAND + (1 - LAND) * backOut(span(s, sA, sA + 0.24 * V)))
  // [width, height, corner radius] in stage px: box, then pill (the corners round off first), then ball
  const shape = (s) => {
    if (s >= sA) { const d = DS * planetScale(s); return [d, d, d / 2] }
    const u = span(s, sB, sA)
    const d = DS * LAND
    const w = lerp(W0 * SC_A, d, easeInOut(u))
    const h = lerp(H0 * SC_A, d, easeInOut(span(u, 0.12, 1)))
    const rmax = Math.min(w, h) / 2
    return [w, h, Math.min(rmax, lerp(R0 * SC_A, rmax, easeOut(span(u, 0, 0.42))))]
  }
  const podOn = (s) => smooth(sB - 0.016 * V, sB - 0.004 * V, s) * (1 - smooth(sA + 0.012 * V, sA + 0.05 * V, s))
  scrub(pod, (s) => {
    const [dx, dy] = offset(s)
    return { transform: `translate3d(${f2(dx)}px, ${f2(dy)}px, 0)`, opacity: podOn(s) }
  }, POD)
  // its shape: two crossing bars and four corner discs (and the same, 1 screen px larger, behind them for the rim).
  // A rounded rectangle of any size and radius made only of scaled boxes, so the morph never leaves the compositor.
  const rim = 1 / k
  pod.querySelectorAll('.hm-pod-p').forEach((el) => {
    const t = el.classList.contains('is-rim') ? rim : 0
    const part = el.dataset.p
    scrub(el, (s) => {
      let [w, h, r] = shape(s)
      w += 2 * t; h += 2 * t; r += t
      if (part === 'a') return { transform: `translate3d(${f2(-w / 2)}px, ${f2(-(h / 2 - r))}px, 0) scale(${(w / 100).toFixed(4)}, ${(Math.max(0, h - 2 * r) / 100).toFixed(4)})` }
      if (part === 'b') return { transform: `translate3d(${f2(-(w / 2 - r))}px, ${f2(-h / 2)}px, 0) scale(${(Math.max(0, w - 2 * r) / 100).toFixed(4)}, ${(h / 100).toFixed(4)})` }
      const q = +part
      const cx = (q & 1 ? 1 : -1) * (w / 2 - r), cy = (q & 2 ? 1 : -1) * (h / 2 - r)
      return { transform: `translate3d(${f2(cx - r)}px, ${f2(cy - r)}px, 0) scale(${(r / 100).toFixed(4)})` } // a 200px disc
    }, POD)
  })
  // the planet's surface (a twin of .ao-planet, mark included) comes through as the pill rounds into a ball
  const twin = pod.querySelector('.hm-pod-twin')
  scrub(twin, (s) => {
    const [w, h] = shape(s)
    return { transform: `scale(${(Math.min(w, h) / 184).toFixed(4)})`, opacity: s >= sA ? 1 : smooth(0.58, 0.94, span(s, sB, sA)) }
  }, POD)

  // 4. the planet takes over in the frame the ball arrives, then breathes in to full size
  scrub(planet, (s) => ({ transform: `scale(${planetScale(s).toFixed(4)})`, opacity: smooth(sA - 0.004 * V, sA, s) }), POD)

  // the column the threads gather into (homeFlow.js reads this every frame)
  if (drop) {
    drop.geo = {
      root,
      x: P.x,
      g: gather,
      rel: release,
      bot: planetY,
      viewTop: (s) => s - sinkAt(s),
    }
  }

  let onScroll = null
  if (!timeline) {
    onScroll = () => { const t = clamp(root.scrollTop / M) * 1000; anims.forEach((a) => { a.currentTime = t }) }
    root.addEventListener('scroll', onScroll, { passive: true })
    onScroll()
  }
  root.classList.add('is-drop')
  return () => {
    anims.forEach((a) => a.cancel())
    if (onScroll) root.removeEventListener('scroll', onScroll)
    root.classList.remove('is-drop')
    if (drop) drop.geo = null
    delete root.dataset.dropOpenStart
    delete root.dataset.dropOpenEnd
    delete root.dataset.dropPlanet
  }
}
