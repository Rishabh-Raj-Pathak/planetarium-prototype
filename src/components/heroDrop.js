/* Hero -> audiences orbit, "the question drops into Planetarium" (Sid, Nov 24: "make the transition from hero to
   this section cooler and smoother, rn it's just an overlay"; Rishabh: it shouldn't just blow away).

   One story, scrubbed by the scroll (runs backwards too):
   1. the headline, subhead and first-test pill lift away one after another; the test sources part to the sides
   2. the fan of light under the box gathers into one beam pointing down
   3. the prompt box (your question) shrinks into a small card and falls down that beam
   4. it lands exactly where the Planetarium planet is; the planet takes it in, a ripple runs out along the orbit
      plane and the audience groups spin out from the planet (AudiencesOrbit.jsx reads data-drop-open-* below)

   Every move is a WAAPI animation on a ScrollTimeline of the page, so it runs on the compositor with the scroll
   (transform + opacity only). The paths are pre-sampled once per layout: the box has to meet a planet that scrolls
   at full speed while the hero scene sinks at half speed (home.css hm-scene-sink), so the keyframes are computed
   from the real positions, not guessed. Browsers without ScrollTimeline get the same animations, paused and
   scrubbed from a scroll listener. */

const N = 48 // samples per path (linear in between: at 900px of scroll that's one keyframe every ~19px)
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const span = (s, a, b) => clamp((s - a) / (b - a))
const lerp = (a, b, t) => a + (b - a) * t
const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
const easeOut = (t) => 1 - Math.pow(1 - t, 3)
const easeIn = (t) => t * t * t
const easeInSine = (t) => 1 - Math.cos((t * Math.PI) / 2)

export function startHeroDrop(root, { L }) {
  const scene = root.querySelector('.hm-scene')
  const stage = scene?.querySelector('.hm-stage')
  const box = stage?.querySelector('.hm-box')
  const planet = root.querySelector('.au-root.is-orbit .ao-planet')
  if (!scene || !stage || !box || !planet || !L || L.mode !== 'desk') return () => {}

  const anims = []
  const rootR = root.getBoundingClientRect()
  const st0 = root.scrollTop
  const V = root.clientHeight
  const M = root.scrollHeight - V // the whole scroll
  if (M < V * 0.5) return () => {}
  const k = L.s // stage px -> screen px
  // positions in page px (as if unscrolled). Measured with no drop animation running (the caller cancels first) and
  // the scene's sink taken out, so they are the resting layout.
  const sinkNow = sinkAt(st0)
  function sinkAt(s) { return 0.5 * L.pageH * clamp(s / V) } // home.css: scene translates 50% of its height over 100vh
  const page = (r, inScene = true) => ({
    x: r.left + r.width / 2 - rootR.left,
    y: r.top + r.height / 2 - rootR.top + st0 - (inScene ? sinkNow : 0),
    w: r.width, h: r.height, top: r.top - rootR.top + st0 - (inScene ? sinkNow : 0),
  })
  const B = page(box.getBoundingClientRect())
  const P = page(planet.getBoundingClientRect(), false)
  const stageR = stage.getBoundingClientRect()
  const stageX = stageR.left - rootR.left, stageY = stageR.top - rootR.top + st0 - sinkNow

  // where the question lands: the planet low on the screen, so the orbit opens while it rises into place.
  // Arrival leaves 30% of a screen of scroll for the orbit to open before the page ends.
  const sA = clamp(P.y - 0.84 * V, 0.42 * V, M - 0.3 * V)
  const openStart = sA - 0.05 * V
  root.dataset.dropOpenStart = String(Math.round(openStart))
  root.dataset.dropOpenEnd = String(Math.round(Math.max(openStart + 1, M - 0.02 * V)))

  // the timeline: the page's own scroll (on the compositor), or a paused clock we scrub by hand
  let timeline = null
  try { if (typeof window.ScrollTimeline === 'function') timeline = new window.ScrollTimeline({ source: root, axis: 'block' }) } catch { timeline = null }
  const scrub = (el, fn, origin) => {
    if (!el) return
    if (origin) el.style.transformOrigin = origin
    const kf = []
    for (let i = 0; i <= N; i++) {
      const s = (i / N) * M
      const v = fn(s)
      kf.push({ offset: i / N, transform: v.t || 'none', opacity: v.o ?? 1 })
    }
    const a = timeline
      ? el.animate(kf, { timeline, fill: 'both', easing: 'linear', rangeStart: '0px', rangeEnd: `${M}px` })
      : el.animate(kf, { duration: 1000, fill: 'both', easing: 'linear' })
    if (!timeline) a.pause()
    anims.push(a)
  }

  // 1. the words lift away, top first (each one a little later, so it reads as a cascade, not a fade)
  const words = [stage.querySelector('.hm-pill'), stage.querySelector('.hm-headline'), stage.querySelector('.hm-subhead')]
  words.forEach((el, i) => scrub(el, (s) => {
    const u = easeInOut(span(s, (0.02 + i * 0.025) * V, (0.24 + i * 0.03) * V))
    return { t: `translate3d(0, ${(-48 * u).toFixed(2)}px, 0)`, o: 1 - u }
  }))

  // the test sources part to the sides; their traces fade with them
  stage.querySelectorAll('.hm-source').forEach((el) => {
    const side = parseFloat(el.style.left) + 24 < 720 ? -1 : 1
    const far = Math.abs(parseFloat(el.style.left) + 24 - 720) / 720 // outer ones go a little further
    scrub(el, (s) => {
      const u = easeInOut(span(s, 0.03 * V, 0.34 * V))
      return { t: `translate3d(${(side * (40 + 56 * far) * u).toFixed(2)}px, ${(-12 * u).toFixed(2)}px, 0) scale(${(1 - 0.12 * u).toFixed(4)})`, o: 1 - u }
    })
  })
  stage.querySelectorAll(':scope > .hm-art, :scope > .hm-floor, :scope > .hm-layer').forEach((el) => {
    const left = el.getAttribute?.('src')?.includes('traces-left'), right = el.getAttribute?.('src')?.includes('traces-right')
    scrub(el, (s) => {
      const u = easeInOut(span(s, 0.02 * V, 0.3 * V))
      return { t: left ? `translate3d(${(-48 * u).toFixed(2)}px,0,0)` : right ? `translate3d(${(48 * u).toFixed(2)}px,0,0)` : 'none', o: 1 - u }
    })
  })
  // in front of the box: the passing glints and group tags go first
  scrub(scene.querySelector('.hm-sky-front'), (s) => ({ o: 1 - span(s, 0, 0.16 * V) }))

  // 2. the fan of light gathers into a beam: it narrows toward the column under the box and reaches down a little
  const sky = scene.querySelector('.hm-sky:not(.hm-sky-front)')
  const floor = sky?.querySelector('.hm-floorlight')
  scrub(floor, (s) => {
    const u = easeInOut(span(s, 0, sA * 0.62))
    const fade = span(s, sA * 0.7, sA + 0.04 * V)
    return { t: `scale(${lerp(1, 0.035, u).toFixed(4)}, ${lerp(1, 1.18, u).toFixed(4)})`, o: (1 - 0.15 * u) * (1 - easeIn(fade)) }
  }, `${L.ax.toFixed(1)}px ${L.ay.toFixed(1)}px`)
  scrub(sky?.querySelector('.hm-floorfade'), (s) => ({ o: easeOut(span(s, 0, 0.12 * V)) }))
  scrub(sky?.querySelector('.hm-entry'), (s) => ({ o: 1 - easeInOut(span(s, 0.06 * V, 0.36 * V)) }))
  // the sky stays (the orbit sits in the same sky), it only steps back, and hands over at the end
  scrub(sky, (s) => ({ o: lerp(1, 0.7, span(s, 0, sA)) * (1 - span(s, sA, M)) }))

  // 3 + 4. the box: shrink early (it becomes a small card), fall late (it accelerates down the beam), land in the
  // planet. Own offset at scroll s = where the planet is minus where the sinking scene left the box.
  const s0 = 0.08 * V
  const END = 0.2 // the card's size when it lands: about the planet's width
  // it holds its size while the words leave, then shrinks and falls together, faster toward the planet
  const fall = (s) => easeInSine(span(s, s0, sA))
  const shrink = (s) => easeInOut(span(s, s0, sA * 0.9))
  const dxAt = () => (P.x - B.x) / k
  const dyAt = (s) => (P.y - (B.y + sinkAt(s))) / k
  const boxT = (s) => {
    const f = fall(s)
    // the path starts toward the planet's position at landing, eased, so the card arrives exactly on it
    const dy = dyAt(sA) * f
    return { dx: dxAt() * f, dy, sc: lerp(1, END, shrink(s)) }
  }
  const boxOp = (s) => 1 - easeIn(span(s, sA - 0.06 * V, sA + 0.015 * V))
  scrub(box, (s) => {
    const { dx, dy, sc } = boxT(s)
    return { t: `translate3d(${dx.toFixed(2)}px, ${dy.toFixed(2)}px, 0) scale(${sc.toFixed(4)})`, o: boxOp(s) }
  }, '50% 50%')
  // the question's controls go quiet as it shrinks; the words and the edge light ride all the way down
  box.querySelectorAll(':scope > .hm-audience, .hm-actions').forEach((el) => scrub(el, (s) => ({ o: 1 - easeInOut(span(s, s0, s0 + 0.18 * V)) })))
  // the glass rim around the box shrinks with it, but lets go early
  const bezel = stage.querySelector('.hm-bezel')
  if (bezel) {
    const br = bezel.getBoundingClientRect()
    const ox = (B.x - stageX) / k - (br.left - rootR.left - stageX) / k
    const oy = (B.y - stageY) / k - (br.top - rootR.top + st0 - sinkNow - stageY) / k
    scrub(bezel, (s) => {
      const { dx, dy, sc } = boxT(s)
      return { t: `translate3d(${dx.toFixed(2)}px, ${dy.toFixed(2)}px, 0) scale(${sc.toFixed(4)})`, o: 1 - easeOut(span(s, s0, s0 + 0.2 * V)) }
    }, `${ox.toFixed(1)}px ${oy.toFixed(1)}px`)
  }

  // the beam: one crisp line from under the box down to where the planet will be. Its top end follows the falling
  // card, so the card looks like it runs down it and the line is used up as it goes.
  const beam = scene.querySelector('.hm-beam')
  if (beam) {
    const top = L.ay, bottom = P.y - sinkAt(sA) // in scene px: the planet's centre at landing
    const len = Math.max(1, bottom - top)
    beam.style.top = `${top.toFixed(1)}px`
    beam.style.left = `${(L.ax - 0.5).toFixed(1)}px`
    beam.style.height = `${len.toFixed(1)}px`
    scrub(beam, (s) => {
      const { dy, sc } = boxT(s)
      // the card's bottom edge, in scene px
      const cardBottom = B.y + dy * k + (B.h * sc) / 2
      const left = clamp((bottom - cardBottom) / len)
      const o = easeInOut(span(s, sA * 0.18, sA * 0.5)) * (1 - span(s, sA - 0.04 * V, sA + 0.02 * V))
      return { t: `scaleY(${left.toFixed(4)})`, o }
    }, '50% 100%')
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
    delete root.dataset.dropOpenStart
    delete root.dataset.dropOpenEnd
  }
}
