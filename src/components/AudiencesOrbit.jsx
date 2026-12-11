import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { AUDIENCES, PILE, still, rng } from './audiencesData.js'
import { startStarSky } from './homeStars.js'
import './audiences-orbit.css'
import { AskCta, fitScale } from './AudiencesRoom.jsx'

/* Layout 1 (id orbit), Figma 202:2 "audiences 1280: layout 1": the audiences orbit Planetarium.
   - Big orbit: the six audience groups (a bezel holding three of its people, ring in the group's tint).
   - Inner orbit: single people, each from one of the groups. Outer rail: far, faint people for depth.
   - The plane leans a little toward the pointer. Hovering a group (or tapping it) slows the system to a stop,
     lights the group's ring, brings its people forward and opens its card; "Ask them" opens the product.
   - Hover a person: who they are and what they said. Hover the planet: how many people Planetarium has in total
     (the live number, askplanetarium.com/platform), not the sum of the six groups shown.
   - On first view the groups spin out from the planet. Positions are written straight to the DOM each frame
     (transform/opacity only), React only renders when what's hovered changes. */

// Nov 24 900 fit: the box is cropped to what the system reaches (the 640 box had ~40 empty px top and bottom)
const W = 1120, H = 560, CX = 560, CY = 288, TILT = -14
const TINT = { cyan: '#2EC8FF', blue: '#5EABFF', indigo: '#7C83FF', violet: '#B22DFF' }
const TEXT = { cyan: '#77DBFF', blue: '#96C8FF', indigo: '#AAAEFF', violet: '#DC9FFF' }
const ORBIT = { group: [500, 176], person: [300, 100], far: [600, 232] }
const SPEED = { group: 3, person: 4.6, far: 1.8 } // degrees per second
// pixels riding the rails (layout 3 detail): [rx, ry, start angle, degrees per second]
// the rails, outermost first: [rx, ry, stroke opacity]; RAIL is the group rail the others gather onto
const RAILS = [[600, 232, 0.14], [500, 176, 0.3], [492, 168, 0.08], [300, 100, 0.26], [292, 92, 0.07]]
const RAIL = [500, 176]
const MARKERS = [[600, 232, 40, 1.2], [500, 176, 118, 2.4], [500, 176, 300, 2.4], [300, 100, 64, 3.6], [300, 100, 212, 3.6], [600, 232, 166, 1.2]]

const GROUPS = AUDIENCES.map((a, i) => ({ kind: 'group', a, i, deg: [24, 82, 140, 206, 268, 326][i], size: 88 }))
const PEOPLE = [[44, 1, 0], [104, 6, 2], [164, 9, 3], [224, 3, 1], [284, 13, 4], [344, 7, 5]].map(([deg, face, gi], k) => {
  const a = AUDIENCES[gi]
  const pool = [...a.yes, ...a.unsure, ...a.no]
  const said = pool[k % pool.length]
  const ans = a.yes.includes(said) ? 'yes' : a.unsure.includes(said) ? 'unsure' : 'no'
  return { kind: 'person', deg, face, gi, group: said[0], quote: said[1], ans, size: 52 }
})
const FAR = [[60, 2], [118, 10], [176, 5], [300, 12], [244, 14]].map(([deg, face]) => ({ kind: 'far', deg, face, size: 32 }))
const BODIES = [...GROUPS, ...PEOPLE, ...FAR]
// live catalog, askplanetarium.com/platform ("19,032 audiences, 62M people"), Nov 24 2026
const LIVE_PEOPLE = '62M'
const LABEL = { yes: 'Yes', unsure: 'Not sure', no: 'No' }
// the tilted outer rail reaches ~585 px either side of the centre: the system needs this much width to show whole
const REACH_W = 1232
// room the fit doesn't count, so the system keeps its size: 64 of the 80 above the header (Dec 10), and Dec 11's 80
// above the orbit and 72 more under the proof row (audiences-orbit.css)
const SKIP = 64 + 80 + 72

/* The section's sky: the hero's star engine (homeStars.js) on one canvas behind the whole section, edge to edge.
   Stars drift, twinkle and lean away / light up near the pointer exactly like the hero's. Rebuilt when the section
   changes size, paused while the section is off screen. */
function makeStars(w, h) {
  const r = rng(31), out = []
  const n = Math.round(((w * h) / (1440 * 900)) * 90)
  for (let i = 0; i < n; i++) {
    const x = r() * w, y = r() * h, q = r()
    const kind = q < 0.04 ? 2 : q < 0.2 ? 1 : 0
    const o = kind === 2 ? 0.7 + r() * 0.2 : kind === 1 ? 0.36 + r() * 0.2 : 0.12 + r() * 0.18
    out.push({ x, y, o, kind, far: kind === 0 && r() < 0.5, rgb: x < w / 2 ? '214,240,255' : '230,224,255' })
  }
  return out
}
// the Planetarium mark on the planet; heroDrop's falling ball wears the same one (Home.jsx .hm-pod-twin)
export function PlanetMark() {
  return (
    <svg width="56" height="56" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path fillRule="evenodd" clipRule="evenodd" fill="#fff" fillOpacity="0.88" d="M12.8275 22.6291C14.4809 21.533 14.3722 20.1096 15.3479 18.69L15.3894 18.6638C16.2182 18.1536 17.1998 17.9729 18.1061 17.6162C19.8259 16.9394 21.0506 15.2545 21.4789 13.5013C21.8762 11.8604 21.6053 10.1289 20.7258 8.68787C19.7654 7.12325 18.421 6.3697 16.7136 5.85257C13.4743 4.87128 15.2591 0.920329 11.1625 1.21573C5.29115 1.88558 1.9122 7.60234 2.3864 13.2092C2.78645 17.9395 7.56779 23.8876 12.8275 22.6291ZM15.8801 6.5672C15.6107 5.63328 14.8883 5.50822 14.0332 5.58959C12.9424 5.81916 11.6948 6.29407 10.9525 7.1372C7.67459 10.8599 8.42797 15.1092 12.3066 17.709C15.4692 19.184 16.0908 17.841 16.3544 14.728C16.5786 12.0793 16.5737 9.14198 15.8801 6.5672Z" />
    </svg>
  )
}

export function AudiencesSky() {
  const hostRef = useRef(null)
  useEffect(() => {
    const host = hostRef.current
    const section = host?.parentElement
    if (!host || !section) return
    const pointer = { x: 0, y: 0, on: false }
    let sky = null, timer = 0, visible = false, key = ''
    const build = () => {
      // desktop landing page, orbit layout: the section is see-through and one sky runs behind the hero and it
      // (Home.jsx PageStars), so no second one. The room layout is opaque and keeps its own.
      if (host.closest('.hm-root.has-pagesky') && section.classList.contains('is-orbit')) { sky?.stop(); sky = null; key = ''; return }
      const w = section.clientWidth, h = section.clientHeight
      if (!w || !h || `${w}x${h}` === key) return
      key = `${w}x${h}`
      sky?.stop()
      sky = startStarSky(host, { stars: makeStars(w, h), w, h, pointer, still: still() })
      sky.pause(!visible)
    }
    const ro = new ResizeObserver(() => { clearTimeout(timer); timer = setTimeout(build, sky ? 240 : 0) })
    ro.observe(section)
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; sky?.pause(!visible) })
    io.observe(section)
    // the layout switch keeps this mounted between orbit and room: rebuild when the section's layout class changes
    const mo = new MutationObserver(() => { key = ''; build() })
    mo.observe(section, { attributes: true, attributeFilter: ['class'] })
    const move = (e) => {
      if (e.pointerType === 'touch') return
      const r = host.getBoundingClientRect()
      pointer.x = e.clientX - r.left
      pointer.y = e.clientY - r.top
      pointer.on = true
    }
    const out = () => { pointer.on = false }
    section.addEventListener('pointermove', move)
    section.addEventListener('pointerleave', out)
    return () => {
      ro.disconnect(); io.disconnect(); mo.disconnect(); clearTimeout(timer)
      section.removeEventListener('pointermove', move)
      section.removeEventListener('pointerleave', out)
      sky?.stop()
    }
  }, [])
  return <div ref={hostRef} className="ao-starsky" aria-hidden />
}

// What the product does well, in the live site's words (askplanetarium.com, "Four reasons teams test with
// Planetarium" and the Amazon October sale check: forecast vs reported, 1.5 points apart on average).
const ICON = { stroke: '#9E9E9E', strokeWidth: 1.25, fill: 'none', strokeLinecap: 'round', strokeLinejoin: 'round' }
const PROOF = [
  { title: 'Built from 100+ real people per audience', icon: <svg width="16" height="16" viewBox="0 0 16 16" {...ICON}><circle cx="6" cy="4.5" r="2.5" /><path d="M1.5 13c.4-2.4 2.2-4 4.5-4s4.1 1.6 4.5 4" /><path d="M10.5 2.2a2.5 2.5 0 0 1 0 4.6M12 9.3c1.3.5 2.2 1.9 2.5 3.7" /></svg> },
  { title: 'Answers in about a minute', icon: <svg width="16" height="16" viewBox="0 0 16 16" {...ICON}><circle cx="8" cy="8" r="6.5" /><path d="M8 4.5V8l2.5 1.5" /></svg> },
  { title: 'Within 1.5 points of real results', icon: <svg width="16" height="16" viewBox="0 0 16 16" {...ICON}><circle cx="8" cy="8" r="6.5" /><circle cx="8" cy="8" r="3.5" /><circle cx="8" cy="8" r="0.75" fill="#9E9E9E" /></svg> },
]

const ease = (t) => 1 - Math.pow(1 - t, 3)

export default function AudiencesOrbit({ onAsk }) {
  const wrapRef = useRef(null)
  const bodyRefs = useRef([])
  const ringsRef = useRef(null)
  const rippleRef = useRef(null)
  const markerRefs = useRef([])
  const cardRef = useRef(null)
  const planetRef = useRef(null)
  const [scale, setScale] = useState(1)
  const [focus, setFocus] = useState(null) // { kind: 'group'|'person'|'planet', idx, pinned }
  const focusRef = useRef(null)
  focusRef.current = focus
  // the card on screen: it outlives its focus by its exit (animation.md: exits are their own, shorter move)
  const [shown, setShown] = useState(null) // { focus, out }
  const shownRef = useRef(null)
  shownRef.current = shown
  const intentTimer = useRef(0)
  const pointer = useRef({ x: 0, y: 0, on: false }).current
  const inView = useRef(false)
  const placeRef = useRef(null)
  const leaveTimer = useRef(0)
  useLayoutEffect(() => {
    if (focus) { setShown({ focus, out: false }); return }
    setShown((s) => (s ? { ...s, out: true } : s))
    const t = setTimeout(() => setShown((s) => (s?.out ? null : s)), still() ? 0 : 160)
    return () => clearTimeout(t)
  }, [focus])
  // the card opens/moves in the same frame it appears (also when motion is reduced)
  useLayoutEffect(() => { placeRef.current?.() }, [shown, scale])

  // fit the whole system (outer rail included) to the section, never scaled up. Measured on the section, not the
  // 1120 column: the rails run past the column into the section's side margins and are never cut.
  useLayoutEffect(() => {
    const el = wrapRef.current
    if (!el) return
    const section = el.closest('.au-root') || el
    // also fits the viewport height, so header + system + CTA show on one ~900 tall screen (0.89 at 900)
    // narrow screens: the system may run past the screen edges (the section clips sideways) instead of shrinking
    // to a third of its size on a phone. Below 600 only the inner ~860 has to fit, below 1100 ~1040.
    // 64px (most of the 80px of room above the header, Dec 10, audiences.css) isn't counted: on a 1440 x 900 screen
    // that's Figma 473:1094's system, scale 0.89 (planet 164, its centre at y 546, the CTA at 824)
    const fit = () => { const w = section.clientWidth; setScale(fitScale(section, el, w < 600 ? 860 : w < 1100 ? 1040 : REACH_W, H, w >= 960 ? SKIP : 0)) }
    const ro = new ResizeObserver(fit)
    ro.observe(section)
    window.addEventListener('resize', fit)
    return () => { ro.disconnect(); window.removeEventListener('resize', fit) }
  }, [])

  // decode every face up front, at idle, so none of them decodes in the frame the orbit first opens (a hitch there
  // lands right on the planet taking the question in)
  useEffect(() => {
    const el = wrapRef.current
    if (!el) return
    const run = () => el.querySelectorAll('img').forEach((img) => { img.decode?.().catch(() => {}) })
    const id = window.requestIdleCallback ? window.requestIdleCallback(run, { timeout: 2000 }) : setTimeout(run, 600)
    return () => { if (window.cancelIdleCallback) window.cancelIdleCallback(id); else clearTimeout(id) }
  }, [])

  // the orbit clock
  useEffect(() => {
    const el = wrapRef.current
    if (!el) return
    const reduced = still()
    const ang = BODIES.map((b) => b.deg)
    let speed = reduced ? 0 : 1, tilt = TILT, squash = 1, intro = reduced ? 1 : 0, introStart = 0
    let raf = 0, last = 0
    let gNow = 0 // how far the orbit has closed into one rail (written by place)
    let breakDeg = null, breakDir = 1 // where the rail will break, in orbit degrees, and which way the thread leaves
    // On one rail the six groups and six people take turns, evenly spaced, and keep the order they're in (nobody
    // passes anybody): each frame every one eases toward its slot, so it can be interrupted and runs backwards.
    const RIDERS = BODIES.map((b, i) => (b.kind === 'far' ? -1 : i)).filter((i) => i >= 0)
    const STEP = 360 / RIDERS.length
    const wrap = (d) => ((((d + 180) % 360) + 360) % 360) - 180
    const settle = (dt, gg) => {
      const a0 = ang[RIDERS[0]]
      const order = [...RIDERS].sort((p, q) => ((ang[p] - a0 + 360) % 360) - ((ang[q] - a0 + 360) % 360))
      let sx = 0, sy = 0
      order.forEach((i, j) => { const r = ((ang[i] - j * STEP) * Math.PI) / 180; sx += Math.cos(r); sy += Math.sin(r) })
      let anchor = (Math.atan2(sy, sx) * 180) / Math.PI
      // Pass 3: the slots sit so the rail's break (orbitThread.js, its lowest point) falls between two people, with
      // more room on the side the thread leaves by, so nobody parks on the snap or the thread; the nearest such
      // spacing to where they already are
      if (breakDeg != null) { const want = breakDeg + breakDir * 0.64 * STEP; const d = (((want - anchor) % STEP) + STEP * 1.5) % STEP - STEP / 2; anchor += d }
      const pull = 1 - Math.exp(-dt * 2.6 * gg)
      order.forEach((i, j) => { ang[i] = (ang[i] + wrap(anchor + j * STEP - ang[i]) * pull + 360) % 360 })
    }
    // Hero -> this section (Sid, Nov 24: "cooler and smoother, rn it's just an overlay"). The hero's question falls
    // into the planet (heroDrop.js, which writes where that happens as data-drop-open-start/end on the page). From
    // there the system opens with the scroll: the planet takes the question in, a ripple runs out along the orbit
    // plane, the rails bloom out of the planet and the groups spin out after it. Scrubbed, so it runs backwards too.
    // Without the drop (other browsers' fallback, reduced motion) it opens as the section scrolls in, or on time.
    const scroller = reduced ? null : el.closest('.hm-root')
    let open = scroller ? 0 : 1
    // what's shown is where the scroll is. It used to trail it on its own clock (at least ~0.7 s, Nov 24), which left
    // the rails behind the planet heroDrop hands over and then played on by itself (Dec 11, Rishabh: the page should
    // go as the hand goes). The page's own scroll already eases in and out (smoothScroll.js), so the ripple, the rails
    // and the groups open as fast as the page arrives and run back with it.
    let shown = null
    const readOpen = () => {
      // far from view nothing here is drawn: skip the scroll read and the frame (the observer reads it again on the way back)
      if (shown !== null && !inView.current) return
      const d = scroller.dataset
      if (d.dropOpenStart) {
        const a = +d.dropOpenStart, b = +d.dropOpenEnd
        open = Math.min(1, Math.max(0, ((scroller.__smooth ? scroller.__smooth.y() : scroller.scrollTop) - a) / (b - a)))
      } else {
        const r = el.getBoundingClientRect(), vh = window.innerHeight
        open = Math.min(1, Math.max(0, (vh * 0.94 - r.top) / (vh * 0.58)))
      }
      if (shown === null) shown = open // a page that loads part-way down starts where it is
      if (!raf && !reduced) { last = performance.now(); raf = requestAnimationFrame(frame) }
    }
    if (scroller) { scroller.addEventListener('scroll', readOpen, { passive: true }); readOpen() }
    else shown = open
    const io = new IntersectionObserver((es) => {
      inView.current = es[es.length - 1].isIntersecting
      if (!inView.current) return
      if (scroller) readOpen()
      else if (!raf && !reduced) { last = performance.now(); raf = requestAnimationFrame(frame) }
    }, { rootMargin: '25% 0px 25% 0px', threshold: 0 })
    io.observe(el)

    const place = () => {
      const open = shown ?? 0 // (shadows the scroll's value: everything below plays what's shown)
      const o = scroller ? ease(open) : 1 // the system opening (1 = fully open)
      // the orbit closing into one rail as the page moves on (orbitThread.js writes where): the rails gather onto the
      // group rail, the plane settles level, and the people line up along that one rail and hold still (Nov 27,
      // Rishabh: spinning them back into the planet left the section empty). Read from this frame's scroll, like the
      // thread's canvas.
      // Pass 3: the rail then hands over to the thread's canvas (same pixels), which snaps it at its lowest point.
      let g = 0, hand = 0
      const oc = scroller?.dataset.orbitClose
      if (oc) {
        const [c0, c1, h, bd, bdir] = oc.split(',').map(Number)
        breakDeg = Number.isFinite(bd) ? bd : null
        breakDir = bdir === -1 ? -1 : 1
        const sNow = scroller.__smooth ? scroller.__smooth.at(performance.now()) : scroller.scrollTop
        const x = Math.min(1, Math.max(0, (sNow - c0) / (c1 - c0)))
        g = x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2
        const y = Math.min(1, Math.max(0, (sNow - h) / (c1 - h)))
        hand = y * y * (3 - 2 * y)
      }
      gNow = g
      const sq = squash + (1 - squash) * g
      const tiltNow = tilt + (TILT - tilt) * g
      const t = (tiltNow * Math.PI) / 180, c = Math.cos(t), s = Math.sin(t)
      // the rails bloom out of the planet: they start at the planet's size and grow to their own
      const bloom = 0.22 + 0.78 * o
      if (ringsRef.current) {
        ringsRef.current.style.transform = `rotate(${tiltNow.toFixed(3)}deg) scale(${bloom.toFixed(4)}, ${(bloom * sq).toFixed(4)})`
        ringsRef.current.style.opacity = (Math.min(1, o * 1.6) * (1 - hand)).toFixed(3)
        // every rail eases onto the group rail; the others fade as they merge into it
        if (g !== (ringsRef.current.__g ?? 0)) { // written only when it changes: an SVG attribute repaints the rails
          ringsRef.current.__g = g
          RAILS.forEach(([rx, ry, op], i) => {
            const e = ringsRef.current.children[i]
            if (!e) return
            const sx = 1 + (RAIL[0] / rx - 1) * g, sy = 1 + (RAIL[1] / ry - 1) * g
            if (g > 0) e.setAttribute('transform', `translate(${CX} ${CY}) scale(${sx.toFixed(4)} ${sy.toFixed(4)}) translate(${-CX} ${-CY})`)
            else e.removeAttribute('transform')
            e.setAttribute('stroke-opacity', (rx === RAIL[0] && ry === RAIL[1] ? op : op * (1 - g)).toFixed(3))
          })
        }
      }
      // the ripple when the question lands: one ring running out along the plane, gone before the rails settle
      if (rippleRef.current) {
        const r = Math.min(1, open / 0.62)
        rippleRef.current.style.transform = `rotate(${tilt.toFixed(3)}deg) scale(${(1 + 5.4 * ease(r)).toFixed(4)}, ${((1 + 5.4 * ease(r)) * sq).toFixed(4)})`
        rippleRef.current.style.opacity = (scroller && open > 0 && r < 1 ? 0.7 * Math.min(1, open * 8) * (1 - r) : 0).toFixed(3)
      }
      // the planet takes the question in: it grows out of the landing card's size with a small overshoot.
      // When the hero's drop runs, the planet's scale and opacity are heroDrop's (it hands over from the falling ball).
      if (planetRef.current && scroller?.dataset.dropPlanet) {
        if (planetRef.current.style.scale) planetRef.current.style.scale = ''
      } else if (planetRef.current) {
        const p = scroller ? Math.min(1, open / 0.4) : 1
        const back = 1 + 2.2 * Math.pow(p - 1, 3) + 1.2 * Math.pow(p - 1, 2) // ease-out-back
        planetRef.current.style.scale = (0.72 + 0.28 * back).toFixed(4)
        planetRef.current.style.opacity = Math.min(1, p * 2.2).toFixed(3)
      }
      const ki = scroller ? Math.max(0, open * 1.25 - 0.25) : intro
      const k = ease(ki)
      const sec = performance.now() / 1000
      MARKERS.forEach(([A0, B0, d0, v], m) => {
        const n = markerRefs.current[m]
        if (!n) return
        const A = A0 + (RAIL[0] - A0) * g, B = B0 + (RAIL[1] - B0) * g // the pixels ride the one rail too
        const r = ((d0 + (reduced ? 0 : v * sec)) * Math.PI) / 180
        const u = A * Math.cos(r) * k, w = B * sq * Math.sin(r) * k
        n.style.transform = `translate3d(${(CX + c * u - s * w - 1).toFixed(1)}px, ${(CY + s * u + c * w - 1).toFixed(1)}px, 0)`
        n.style.opacity = ((Math.sin(r) > 0 ? 0.64 : 0.2) * k * (1 - hand)).toFixed(2)
      })
      BODIES.forEach((b, i) => {
        const node = bodyRefs.current[i]
        if (!node) return
        // closing: the single people move out (and the far ones in) onto the group rail, beside the groups
        const [A0, B0] = ORBIT[b.kind]
        const A = A0 + (RAIL[0] - A0) * g, B = B0 + (RAIL[1] - B0) * g
        const r = (ang[i] * Math.PI) / 180
        // groups spin out from the planet; the rest fade in a beat later
        const grow = b.kind === 'group' ? k : ease(Math.max(0, ki * 1.4 - 0.4))
        const u = A * Math.cos(r) * grow, v = B * sq * Math.sin(r) * grow
        const x = CX + c * u - s * v, y = CY + s * u + c * v
        const depth = (Math.sin(r) + 1) / 2
        const front = Math.sin(r) > 0
        const sz = b.size * (b.kind === 'far' ? 0.75 + 0.25 * depth : 0.8 + 0.2 * depth)
        // while the system opens they come out from behind the planet: hidden over its disc, fading in as they clear
        // its edge (Nov 24: spinning out across the planet's face read as a pile of avatars on the mark). Once open,
        // nothing changes: the inner orbit still passes in front of the planet as before.
        const outward = Math.min(1, Math.max(0, (Math.hypot(u, v) - 92 + b.size * 0.15) / (b.size * 0.9)))
        const settled = Math.min(1, Math.max(0, (grow - 0.6) / 0.4))
        const clear = Math.max(outward, settled * settled * (3 - 2 * settled))
        // the far ones are depth only: they thin out as the rails gather (12 on the rail is already a full ring)
        const op = (b.kind === 'far' ? (0.2 + 0.2 * depth) * (1 - g) : 0.6 + 0.4 * depth) * Math.min(1, grow * 1.6) * clear * clear * (3 - 2 * clear)
        node.style.transform = `translate3d(${(x - b.size / 2).toFixed(2)}px, ${(y - b.size / 2).toFixed(2)}px, 0) scale(${(sz / b.size).toFixed(4)})`
        node.style.opacity = op.toFixed(3)
        node.style.zIndex = front ? 30 + Math.round(depth * 20) : 1 + Math.round(depth * 10)
        node.__pos = { x, y, sz }
      })
      // the open card follows its body
      const f = shownRef.current?.focus
      const card = cardRef.current
      if (card && f) {
        let px = CX, py = CY, half = 92
        if (f.kind !== 'planet') { const p = bodyRefs.current[f.idx]?.__pos; if (p) { px = p.x; py = p.y; half = p.sz / 2 } }
        // the card is counter-scaled to real size (.ao-card-z) around the side facing its body, so placing it by its
        // unscaled box keeps that side exactly 12px off the body
        const cw = card.offsetWidth, ch = card.offsetHeight
        // beside the body, centred on it; the side away from the planet; kept inside the system
        let cx, cy
        if (f.kind === 'planet') { cx = px - cw / 2; cy = py + half + 16 }
        else {
          const right = px >= CX ? px + cw + half + 16 < W - 8 : px - cw - half - 16 < 8
          cx = right ? px + half + 12 : px - half - 12 - cw
          cy = py - ch / 2
        }
        const m = (REACH_W - W) / 2 // the card may use the same side margins as the rails
        cx = Math.min(W + m - cw - 8, Math.max(8 - m, cx))
        cy = Math.min(H - ch - 8, Math.max(8, cy))
        card.style.transform = `translate3d(${Math.round(cx)}px, ${Math.round(cy)}px, 0)`
        // the card grows out of the side facing its body (animation.md: things come from somewhere)
        const fromLeft = f.kind === 'planet' ? null : cx > px
        card.dataset.side = f.kind === 'planet' ? 'top' : fromLeft ? 'left' : 'right'
      }
    }

    function frame(now) {
      raf = 0
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      if (!introStart) introStart = now
      intro = Math.min(1, (now - introStart) / 1400)
      if (shown !== null) {
        // this frame's scroll, even if the page's glide hasn't run yet this frame (so the rails never draw a frame behind
        // the planet, which is on the compositor)
        const d = scroller?.dataset
        if (d?.dropOpenStart && scroller.__smooth) {
          const a = +d.dropOpenStart, b = +d.dropOpenEnd
          open = Math.min(1, Math.max(0, (scroller.__smooth.at(now) - a) / (b - a)))
        }
        shown = open
      }
      const target = focusRef.current && focusRef.current.kind !== 'planet' ? 0 : 1
      speed += (target - speed) * Math.min(1, dt * 3.2)
      // the plane leans toward the pointer (a few degrees, never a spin)
      const tTilt = pointer.on ? TILT + pointer.x * 4 : TILT
      const tSquash = pointer.on ? 1 + pointer.y * 0.08 : 1
      tilt += (tTilt - tilt) * Math.min(1, dt * 2.4)
      squash += (tSquash - squash) * Math.min(1, dt * 2.4)
      // on one rail everyone moves at the groups' pace, and slows to a stop as the rails finish gathering: the ring
      // holds still for the light and the snap (one focal movement at a time)
      BODIES.forEach((b, i) => { const v = (SPEED[b.kind] + (SPEED.group - SPEED[b.kind]) * gNow) * (1 - gNow); ang[i] = (ang[i] + v * speed * dt) % 360 })
      if (gNow > 0.001 && !reduced) settle(dt, gNow)
      place()
      if (inView.current) raf = requestAnimationFrame(frame)
    }
    placeRef.current = place
    place()
    return () => { io.disconnect(); cancelAnimationFrame(raf); scroller?.removeEventListener('scroll', readOpen) }
  }, [pointer])

  const onMove = (e) => {
    const r = wrapRef.current.getBoundingClientRect()
    pointer.x = ((e.clientX - r.left) / r.width) * 2 - 1
    pointer.y = ((e.clientY - r.top) / r.height) * 2 - 1
    pointer.on = e.pointerType !== 'touch'
  }
  // a short grace period lets the pointer travel from a body onto its card (to reach "Ask them")
  // hover intent (animation.md 3): passing over a body opens nothing, resting 90 ms does; once a card is open,
  // moving to the next body switches at once
  const enter = (kind, idx) => (e) => {
    if (e.pointerType === 'touch') return
    clearTimeout(leaveTimer.current)
    clearTimeout(intentTimer.current)
    const open = () => setFocus((f) => (f?.pinned ? f : { kind, idx }))
    if (focusRef.current) open()
    else intentTimer.current = setTimeout(open, 90)
  }
  const leave = () => {
    clearTimeout(intentTimer.current)
    clearTimeout(leaveTimer.current)
    leaveTimer.current = setTimeout(() => setFocus((f) => (f?.pinned ? f : null)), 220)
  }
  useEffect(() => () => { clearTimeout(leaveTimer.current); clearTimeout(intentTimer.current) }, [])
  const tap = (kind, idx) => (e) => { e.stopPropagation(); setFocus((f) => (f?.pinned && f.kind === kind && f.idx === idx ? null : { kind, idx, pinned: true })) }

  const fb = focus && focus.kind !== 'planet' ? BODIES[focus.idx] : null
  const focusGroup = fb?.kind === 'group' ? fb.i : fb?.kind === 'person' ? fb.gi : null

  const cf = shown?.focus
  const card = useMemo(() => {
    if (!cf) return null
    if (cf.kind === 'planet') {
      return (
        <div className="ao-card ao-card-planet">
          <span className="ao-total">{LIVE_PEOPLE}</span>
          <span className="ao-muted">people</span>
        </div>
      )
    }
    const b = BODIES[cf.idx]
    if (b.kind === 'group') {
      // Nov 24 (Rishabh: still reads as a product card): no question, no answer bar, no faces (the bezel already
      // shows them). A floating label: who they are, and in one line how many real people it's built from.
      const a = b.a
      return (
        <div className="ao-card ao-card-group">
          <span className="ao-name ao-step">{a.name}</span>
          <span className="ao-line ao-step"><span className="ao-count-n">{a.count} people</span> who {a.about}</span>
        </div>
      )
    }
    if (b.kind === 'person') {
      const a = AUDIENCES[b.gi]
      return (
        <div className="ao-card ao-card-person">
          <span className="ao-head">
            <span className="ao-group" style={{ color: TEXT[a.tint] }}>{b.group}</span>
            <span className={`ao-ans ao-ans-${b.ans}`}>{LABEL[b.ans]}</span>
          </span>
          <span className="ao-quote">“{b.quote}”</span>
          <span className="ao-from ao-muted">From {a.name}</span>
        </div>
      )
    }
    return null
  }, [cf, onAsk])

  return (
    <>
    <div
      ref={wrapRef}
      className={`ao-root ${focusGroup != null ? 'has-focus' : ''}`}
      style={{ height: H * scale }}
      onPointerMove={onMove}
      onPointerLeave={() => { pointer.on = false }}
      onClick={() => setFocus(null)}
    >
      <div className="ao-system" style={{ transform: `scale(${scale})` }}>
        <svg className="ao-rings" width={W} height={H} viewBox={`0 0 ${W} ${H}`} aria-hidden>
          <defs>
            <linearGradient id="ao-rail" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#fff" stopOpacity="0" />
              <stop offset="0.3" stopColor="#fff" stopOpacity="0.3" />
              <stop offset="0.72" stopColor="#fff" stopOpacity="1" />
              <stop offset="1" stopColor="#fff" stopOpacity="0.72" />
            </linearGradient>
          </defs>
          <g ref={ringsRef} className="ao-rings-g">
            {RAILS.map(([rx, ry, op]) => <ellipse key={rx} cx={CX} cy={CY} rx={rx} ry={ry} strokeOpacity={op} />)}
          </g>
          <ellipse ref={rippleRef} className="ao-ripple" cx={CX} cy={CY} rx="104" ry="38" />
        </svg>
        {MARKERS.map((m, k) => <i key={k} ref={(el) => { markerRefs.current[k] = el }} className="ao-marker" aria-hidden />)}

        <button
          ref={planetRef}
          type="button"
          className={`ao-planet ${focus?.kind === 'planet' ? 'is-hover' : ''}`}
          aria-label={`Planetarium: ${LIVE_PEOPLE} people`}
          onPointerEnter={enter('planet', -1)}
          onPointerLeave={leave}
          onClick={tap('planet', -1)}
        >
          <PlanetMark />
        </button>

        {BODIES.map((b, idx) => {
          if (b.kind === 'far') {
            return <img key={idx} ref={(el) => { bodyRefs.current[idx] = el }} className="ao-body ao-far" alt="" src={`/home/people/p${b.face}.webp`} style={{ width: b.size, height: b.size }} />
          }
          const isGroup = b.kind === 'group'
          const tint = TINT[isGroup ? b.a.tint : AUDIENCES[b.gi].tint]
          const kin = focusGroup != null && (isGroup ? b.i === focusGroup : b.gi === focusGroup)
          const on = focus && focus.kind === b.kind && focus.idx === idx
          return (
            <button
              key={idx}
              ref={(el) => { bodyRefs.current[idx] = el }}
              type="button"
              className={`ao-body ao-${b.kind} ${kin ? 'is-kin' : ''} ${on ? 'is-on' : ''}`}
              style={{ width: b.size, height: b.size, '--tint': tint }}
              onPointerEnter={enter(b.kind, idx)}
              onPointerLeave={leave}
              onClick={tap(b.kind, idx)}
              aria-label={isGroup ? `${b.a.name}, ${b.a.count} people` : `${b.group}: ${b.quote}`}
            >
              <span className="ao-bezel">
                <span className="ao-ring" />
                {isGroup
                  ? PILE[b.a.id].map((n, k) => <img key={n} className={`ao-f ao-f${k}`} alt="" src={`/home/people/p${n}.webp`} />)
                  : <img className="ao-solo" alt="" src={`/home/people/p${b.face}.webp`} />}
              </span>
            </button>
          )
        })}

        {card && (
          <div ref={cardRef} className={`ao-card-pos ${shown.out ? 'is-out' : ''}`} key={`${cf.kind}-${cf.idx}`} onClick={(e) => e.stopPropagation()} onPointerEnter={() => clearTimeout(leaveTimer.current)} onPointerLeave={leave}>
            <div className="ao-card-z" style={{ scale: (1 / scale).toFixed(4) }}>{card}</div>
          </div>
        )}
      </div>
    </div>
    {/* the way in: one CTA. Sid (Nov 24): the section should say what the product does well (like the live site's
        "Four reasons"), not send people into parts of the product, so the two links became three proof points. */}
    <AskCta className="au-cta-wrap" onAsk={onAsk} links={false} />
    <ul className="ao-proof">
      {PROOF.map((p) => (
        <li key={p.title} className="ao-proof-item">
          <span className="ao-proof-icon" aria-hidden>{p.icon}</span>
          <span className="ao-proof-title">{p.title}</span>
        </li>
      ))}
    </ul>
    </>
  )
}
