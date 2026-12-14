import { memo, useEffect, useLayoutEffect, useRef, useState } from 'react'
import './cantest.css'
import FrameSky from './FrameSky.jsx'
import PrimaryCta from './PrimaryCta.jsx'
import { SHOWS } from './CanTestWindows.jsx'
import { C, MSTEP, PIN, SPECK_LIST, align, drawDial, placeOf, tAt } from './canTestMotion.js'
import { bezier } from './tripEase.js'

/* "What you can test", the landing page's sixth section (Figma website file: state 1 is 1031:696, states 2-5 and the
   notes are in 1033:2159). After the proof the visitor asks: what can I bring? Five kinds of test sit on the rim of a
   planet; the screen holds while the wheel turns the planet and each name in turn reaches the needle. The one at the
   needle lights a trace into a real glimpse of what comes back.

   Motion (notes 1038:702-720, animation.md; transform and opacity only):
   - pinned: the planet turns with the scroll, 8 degrees a tab (canTestMotion.js), names, meridians, specks and ticks
     with it. No speed caps, no time gates.
   - crossing a tab: the name grows (scale 0.75 to 1, --ease-out); light leaves the limb and runs along the trace
     (--ease-travel, 600 ms), then flares into the window's left edge.
   - the swap: the old window lifts 16px and fades (--ease-accel, 200 ms); the new title, line, window and CTA rise
     in 60 ms apart (--ease-out, 400 ms); the lifted piece rises out of the window last. Scrolling back reverses.
   - the names are a real tablist; a click scrolls the page to that tab's place.
   - reduced motion: no turn, the scroll picks the tab and the panels crossfade in 200 ms.
   Laws: Hick (one test at a time), Jakob (tabs), serial position (Website first, Pricing last), Von Restorff (one lit
   name). Narrow screens (<= 1000) stack (Dec 14): the same dial turned on its side, the planet on top and the names
   along its lower rim. Slide it (it follows the finger and settles on the nearest name) or tap a name; the lit one
   sends its light down onto the glimpse, and the title and line follow the glimpse. */

const cx = (...c) => c.filter(Boolean).join(' ')
const W = 1440, H = 1160
// The held screen shows the frame from the tab's title (y 300) to the CTA and lifted cards (y 1062), centred in the
// screen below the landing page's sticky nav (80px). The heading sits above that band: it scrolls away as the pin
// takes hold, so the turn always has the whole screen at full size on a 900px-tall window.
const NAV = 80, BAND = [300, 1062], ROOM = 32
const still = () => !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
// phones: the dial on its side. The box shows the frame from x 130 (the planet's lower cap) to the light's foot; the
// names sit 520 out, MSTEP apart; PXT is how far a finger moves for one name
const MX0 = 130, MX1 = 420, PXT = 150
const easeOut = bezier(0.22, 1, 0.36, 1)

// the frame's stars (1031:697): x, y, alpha
const STARS = [[860,78,.2],[1230,308,.28],[866,124,.36],[388,660,.28],[744,36,.2],[172,96,.2],[564,1014,.36],[868,976,.28],[830,936,.2],[1398,232,.28],[876,1096,.2],[362,880,.2],[360,384,.2],[48,130,.2],[874,318,.28],[548,522,.36],[490,774,.2],[550,414,.2],[446,608,.28],[992,102,.36],[1344,942,.28],[204,306,.2],[816,304,.2],[516,1070,.36],[474,848,.2],[486,302,.28],[934,158,.2],[1384,406,.2],[1118,92,.36],[1030,22,.2],[416,590,.28],[722,972,.2],[298,330,.28],[418,346,.36],[1096,1052,.2],[676,1152,.2],[252,1132,.36],[656,1048,.2],[394,108,.2],[500,1070,.28],[1130,1064,.36],[1414,998,.2],[466,854,.36],[624,972,.36],[1296,146,.2],[502,452,.28]]

// the five tabs: the name on the rim, the panel's title and line, the CTA, and where the trace light starts (just
// past the lit name) and ends (the window's left edge; on the Ad tab, the front phone's)
const TABS = [
  { id: 'website', name: 'Website testing', short: 'Website', title: 'Find out why visitors leave without buying.', line: 'Bring a link. Simulated visitors browse your site and tell you what stopped them.', cta: 'Test your site free', x: 532, to: 640 },
  { id: 'ad', name: 'Ad testing', short: 'Ad', title: 'Know if your ad stops the scroll before you pay to run it.', line: 'Bring the ad. Simulated people meet it in their own feed, and you see who stops.', cta: 'Test your ad free', x: 475, to: 640 },
  { id: 'concept', name: 'Concept testing', short: 'Concept', title: 'Find out who would try your idea before you build it.', line: 'Bring it in words, images or video. Simulated customers read every line and tell you which one loses them.', cta: 'Test your concept free', x: 536, to: 640 },
  { id: 'messaging', name: 'Messaging', short: 'Messaging', title: 'Pick the headline before the budget, not after.', line: 'Bring two or more headlines, captions or emails. See which one wins, then ask the groups why.', cta: 'Test your headline free', x: 483, to: 640 },
  { id: 'pricing', name: 'Pricing', short: 'Pricing', title: 'See how a price lands before it goes on the page.', line: 'Bring the offer and its price. See who would pay it and what would get the rest to say yes.', cta: 'Test your price free', x: 440, to: 640 },
]

const T = (f) => `/home/test/${f}`
const Img = ({ src, className, style }) => <img className={className} src={T(src)} alt="" style={style} draggable="false" decoding="async" />

// The trace light for the lit name, remounted each time a tab is reached so its run plays again: the beam runs from
// the name to the window, its head flares into the edge, and the light climbs the window's left edge and over its top.
// On the Ad tab it climbs Priya's phone instead (1250:908): up from the joint, round its r60 corner, along the top.
function Light({ tab }) {
  const t = TABS[tab], ad = t.id === 'ad'
  return (
    <div className={cx('ct-run', ad && 'is-ad')} style={{ '--x': t.x, '--to': t.to }}>
      <span className="ct-beam" />
      <span className="ct-tglow" style={{ left: t.to - 40 }} />
      {ad ? (
        <>
          <Img src="bloom.svg" className="ct-pop" style={{ left: 637.05, top: 678.82, width: 12, height: 40, rotate: '-9deg' }} />
          <Img src="ad-flare.svg" className="ct-pop" style={{ left: 628.5, top: 690.12, width: 11.5, height: 19.75 }} />
          <span className="ct-edge">
            <Img src="ad-edge-b-atmosphere.webp" style={{ left: 616, top: 496, width: 364, height: 228 }} />
            <Img src="ad-edge-b-glow.webp" style={{ left: 616, top: 496, width: 364, height: 228 }} />
            <Img src="ad-edge-b-core.svg" style={{ left: 616, top: 496, width: 364, height: 228 }} />
          </span>
          <span className="ct-down is-glow" style={{ left: 638, top: 700, width: 4, height: 160 }} />
          <span className="ct-down is-core" style={{ left: 639, top: 700, width: 2, height: 160 }} />
        </>
      ) : (
        <>
          <Img src="bloom.svg" className="ct-pop" style={{ left: 634, top: 680.5, width: 12, height: 40 }} />
          <Img src="trace-flare.svg" className="ct-pop" style={{ left: 630, top: 690.5, width: 10, height: 20 }} />
          <span className="ct-edge">
            <Img src="edge-atmosphere.webp" style={{ left: 628, top: 508, width: 420, height: 200 }} />
            <Img src="edge-glow.webp" style={{ left: 635.5, top: 515.5, width: 407.5, height: 187.5 }} />
            <Img src="edge-core.svg" style={{ left: 639.24, top: 519.24, width: 400.75, height: 180.75 }} />
          </span>
          <span className="ct-down is-glow" style={{ left: 638.5, top: 700, width: 3, height: 160 }} />
          <span className="ct-down is-core" style={{ left: 639.25, top: 700, width: 1.5, height: 160 }} />
        </>
      )}
    </div>
  )
}

// One tab's panel: title, line, the glimpse with its lifted piece, and the CTA. `place` is on, ahead or behind,
// which sets where its things rest and so which way they move. The glimpse plays once each time its tab opens, from
// the moment it is well in view (its top 30% up the screen), so the first tab doesn't play below the fold.
const Panel = memo(function Panel({ i, place, onAsk, reduced }) {
  const t = TABS[i], { win: Win, lift: Lift } = SHOWS[i]
  const on = place === 'on'
  const boxRef = useRef(null)
  const [inView, setInView] = useState(false)
  useEffect(() => {
    const el = boxRef.current
    if (!el || inView) return
    if (!('IntersectionObserver' in window)) { setInView(true); return }
    const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { setInView(true); io.disconnect() } }, { rootMargin: '0px 0px -30% 0px' })
    io.observe(el)
    return () => io.disconnect()
  }, [inView])
  const play = on && inView && !reduced, armed = !reduced
  return (
    <div id={`ct-panel-${t.id}`} role="tabpanel" aria-labelledby={`ct-tab-${t.id}`} className={cx('ct-panel', `is-${place}`, `ct-p-${t.id}`)}
      inert={!on} aria-hidden={!on || undefined}>
      <h3 className="ct-title ct-x">{t.title}</h3>
      <p className="ct-line ct-x">{t.line}</p>
      <div ref={boxRef} className="ct-showbox">
        <div className="ct-show">
          <div className="ct-x ct-xwin"><Win play={play} armed={armed} /></div>
          <div className="ct-x ct-xlift"><Lift play={play} armed={armed} /></div>
        </div>
      </div>
      <div className="ct-ctabox ct-x">
        <PrimaryCta className="ct-cta" onClick={() => onAsk?.()}>{t.cta}</PrimaryCta>
      </div>
    </div>
  )
})

export default function CanTest({ onAsk }) {
  const rootRef = useRef(null), pinRef = useRef(null), stageRef = useRef(null), dialRef = useRef(null), lightRef = useRef(null), headRef = useRef(null)
  // Dec 11: room above and below the held screen, so the heading sits 168 under the section before and the CTA 128 over the next (Figma 1031:696)
  const beforeRef = useRef(null), afterRef = useRef(null)
  const tabRefs = useRef([])
  const dial = useRef({ arms: [], meridians: [], specks: [], ticks: [] }).current
  const geo = useRef({ top: 0, V: 800 }).current
  const scroller = useRef(null)
  const [stack, setStack] = useState(false)
  const [reduced] = useState(still)
  const [active, setActive] = useState(0)
  const [seen, setSeen] = useState(false)
  const [cw, setCw] = useState(820) // the stacked column's width: the glimpses scale to it
  const [skyS, setSkyS] = useState(1) // the stacked sky: the frame's stars scaled to cover the section
  const activeRef = useRef(0)

  const [dir, setDir] = useState(1) // stacked: the side the next glimpse comes in from (the way the tabs were walked)
  const pick = (k) => {
    if (k === activeRef.current) return
    setDir(k > activeRef.current ? 1 : -1)
    activeRef.current = k
    setActive(k)
  }
  // stacked: a sideways swipe on the glimpse walks to the next or previous tab (vertical drags stay the page's)
  const swipe = useRef(null)
  const onTouchStart = (e) => { const p = e.touches[0]; swipe.current = { x: p.clientX, y: p.clientY } }
  const onTouchEnd = (e) => {
    const a = swipe.current, p = e.changedTouches[0]
    swipe.current = null
    if (!a || !p) return
    const dx = p.clientX - a.x, dy = p.clientY - a.y
    if (Math.abs(dx) < 48 || Math.abs(dx) < Math.abs(dy) * 1.5) return
    pick(Math.max(0, Math.min(TABS.length - 1, activeRef.current + (dx < 0 ? 1 : -1))))
  }

  // stacked: the dial turns to the lit name (eased out), or follows the finger while it's slid; a tap on a name picks it
  const mdialRef = useRef(null), mboxRef = useRef(null)
  const md = useRef({ t: 0, raf: 0, drag: null, dragged: 0 }).current
  const drawM = (t) => drawDial(dial, t, MSTEP)
  const tweenTo = (k) => {
    cancelAnimationFrame(md.raf)
    if (reduced) { md.t = k; drawM(k); return }
    const from = md.t, t0 = performance.now(), dur = Math.min(900, 420 + 200 * Math.abs(k - from))
    const step = (now) => {
      const u = Math.min(1, (now - t0) / dur)
      md.t = from + (k - from) * easeOut(u)
      drawM(md.t)
      md.raf = u < 1 ? requestAnimationFrame(step) : 0
    }
    md.raf = requestAnimationFrame(step)
  }
  useEffect(() => { if (stack && !md.drag) tweenTo(active) }, [active, stack]) // eslint-disable-line react-hooks/exhaustive-deps
  const band = (x) => x / (1 + x * 2.5) // past the first or last name the dial gives, then stops
  const onDialDown = (e) => {
    if (e.button > 0) return
    cancelAnimationFrame(md.raf)
    md.drag = { x: e.clientX, t0: md.t, moved: false, id: e.pointerId, trail: [[e.clientX, e.timeStamp]] }
  }
  const onDialMove = (e) => {
    const d = md.drag
    if (!d || e.pointerId !== d.id) return
    const dx = e.clientX - d.x
    if (!d.moved) { if (Math.abs(dx) < 6) return; d.moved = true; e.currentTarget.setPointerCapture?.(e.pointerId) }
    let t = d.t0 - dx / PXT
    if (t < 0) t = -band(-t); else if (t > 4) t = 4 + band(t - 4)
    md.t = t
    drawM(t)
    d.trail.push([e.clientX, e.timeStamp]); if (d.trail.length > 6) d.trail.shift()
    const k = Math.max(0, Math.min(4, Math.round(t)))
    if (k !== activeRef.current) pick(k)
  }
  const onDialUp = (e) => {
    const d = md.drag
    if (!d || e.pointerId !== d.id) return
    md.drag = null
    if (!d.moved) return
    md.dragged = e.timeStamp
    // a flick carries on: the finger's last speed, projected about 140 ms ahead
    const [ax, at] = d.trail[0], [bx, bt] = d.trail[d.trail.length - 1]
    const v = (bx - ax) / Math.max(16, bt - at)
    const k = Math.max(0, Math.min(4, Math.round(md.t - (v * 140) / PXT)))
    pick(k)
    tweenTo(k)
  }
  // the dial's place: the planet centred, its cap at the top of the box (frame x -> screen y, frame y -> screen x)
  useLayoutEffect(() => {
    if (!stack) return
    const box = mboxRef.current, dl = mdialRef.current
    if (!box || !dl) return
    const place = () => {
      const w = box.clientWidth, ds = Math.min(1, Math.max(0.78, w / 460))
      dl.style.transform = `matrix(0, ${ds}, ${ds}, 0, ${(w / 2 - 700 * ds).toFixed(2)}, ${(-MX0 * ds).toFixed(2)})`
      box.style.setProperty('--ds', ds)
      box.style.height = `${Math.round((MX1 - MX0) * ds)}px`
    }
    const ro = new ResizeObserver(place)
    ro.observe(box)
    place()
    md.t = activeRef.current
    drawM(md.t)
    return () => { ro.disconnect(); cancelAnimationFrame(md.raf) }
  }, [stack]) // eslint-disable-line react-hooks/exhaustive-deps

  // wide or narrow: the held screen needs 1000px of width and 70% of the frame's height
  useLayoutEffect(() => {
    const el = rootRef.current
    if (!el) return
    const measure = () => {
      const sc = el.closest('.hm-root') || document.scrollingElement
      const Wd = el.parentElement?.clientWidth || window.innerWidth
      const V = sc === document.scrollingElement ? window.innerHeight : sc.clientHeight
      setStack(Wd <= 1000 || Math.min(Wd / W, (V - NAV - ROOM) / (BAND[1] - BAND[0])) < 0.7)
      setCw(Math.min(820, Wd - 32))
      setSkyS(Math.max(Wd / W, el.offsetHeight / H))
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el.parentElement || el)
    window.addEventListener('resize', measure)
    return () => { ro.disconnect(); window.removeEventListener('resize', measure) }
  }, [stack])

  // seen once: the first trace run waits for the visitor
  useEffect(() => {
    const el = rootRef.current
    if (!el || seen) return
    if (!('IntersectionObserver' in window)) { setSeen(true); return }
    const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { setSeen(true); io.disconnect() } }, { rootMargin: '0px 0px -20% 0px' })
    io.observe(el)
    return () => io.disconnect()
  }, [seen, stack])

  // the glimpses' loops (the ads' camera moves, the writing shimmer) pause while the section is off screen
  useEffect(() => {
    const el = rootRef.current
    if (!el || !('IntersectionObserver' in window)) return
    const io = new IntersectionObserver((es) => { if (es[es.length - 1].isIntersecting) delete el.dataset.off; else el.dataset.off = '' })
    io.observe(el)
    return () => io.disconnect()
  }, [stack])

  // once the section is near, decode every glimpse's images while the page is idle, so a swap never waits on one
  useEffect(() => {
    if (!seen) return
    const el = rootRef.current, idle = window.requestIdleCallback || ((f) => setTimeout(f, 200))
    const imgs = [...(el?.querySelectorAll('img') || [])]
    let alive = true
    const next = () => { if (!alive || !imgs.length) return; imgs.shift().decode?.().catch(() => {}).finally(() => idle(next)) }
    idle(next)
    return () => { alive = false }
  }, [seen, stack])

  // the pin: the section is PIN vh taller than the screen; the frame is scaled to fit (never up), the part from the
  // heading to the CTA centred, and the dial kept on the screen's left edge so the planet always leaves through it
  useLayoutEffect(() => {
    if (stack) return
    const root = rootRef.current, pin = pinRef.current, stage = stageRef.current, dl = dialRef.current, hb = headRef.current
    if (!root || !pin || !stage || !dl || !hb) return
    scroller.current = root.closest('.hm-root') || document.scrollingElement
    const sc = scroller.current
    const measure = () => {
      const r = root.getBoundingClientRect(), sr = sc.getBoundingClientRect?.() || { top: 0 }
      geo.top = r.top - (sc === document.scrollingElement ? 0 : sr.top) + sc.scrollTop
    }
    const layout = () => {
      const Wd = pin.clientWidth, V = sc === document.scrollingElement ? window.innerHeight : sc.clientHeight
      const band = BAND[1] - BAND[0]
      const s = Math.min(1, Wd / W, (V - NAV - ROOM) / band)
      const ox = Math.round((Wd - W * s) / 2), oy = Math.round(NAV + (V - NAV - band * s) / 2 - BAND[0] * s)
      stage.style.transform = `translate(${ox}px, ${oy}px) scale(${s})`
      // the heading lives in the section, not the pin: it lines up with the frame until the pin holds, then leaves
      hb.style.transform = `translate(${ox}px, ${oy}px) scale(${s})`
      const dx = -ox / s
      dl.style.transform = `translateX(${dx.toFixed(2)}px)`
      stage.style.setProperty('--ct-dx', `${dx.toFixed(2)}px`)
      root.style.setProperty('--ct-v', `${V}px`)
      root.style.height = `${Math.round(V * (1 + PIN / 100))}px`
      if (beforeRef.current) beforeRef.current.style.height = `${Math.max(0, -oy)}px`
      if (afterRef.current) afterRef.current.style.height = `${Math.max(0, oy + Math.round(H * s) - V)}px`
      geo.V = V
      measure()
    }
    const ro = new ResizeObserver(layout)
    ro.observe(pin)
    ro.observe(sc === document.scrollingElement ? document.documentElement : sc)
    const ro2 = new ResizeObserver(measure)
    if (root.parentElement) ro2.observe(root.parentElement)
    layout()
    return () => { ro.disconnect(); ro2.disconnect(); root.style.height = '' }
  }, [stack])

  // the scroll story: while the section is on screen, each frame reads the page's position and turns the dial
  useEffect(() => {
    if (stack) return
    const root = rootRef.current, sc = scroller.current
    if (!root || !sc) return
    let raf = 0, on = false, lastP = NaN
    const frame = (now) => {
      raf = on ? requestAnimationFrame(frame) : 0
      const y = sc.__smooth?.at ? sc.__smooth.at(now) : sc.scrollTop
      const P = ((y - geo.top) / geo.V) * 100
      if (P === lastP) return
      lastP = P
      const t = tAt(P)
      // the lit tab changes half way through a turn, with a little hysteresis so a rest near the middle can't flicker
      let k = activeRef.current
      if (t > k + 0.54 || t < k - 0.54) k = Math.round(t)
      if (k !== activeRef.current) pick(k)
      const shown = reduced ? k : t
      drawDial(dial, shown)
      const a = reduced ? 1 : align(t, k)
      if (lightRef.current) lightRef.current.style.opacity = a.toFixed(3)
    }
    const io = new IntersectionObserver((es) => {
      on = es[es.length - 1].isIntersecting
      if (on && !raf) raf = requestAnimationFrame(frame)
    })
    io.observe(root)
    drawDial(dial, 0)
    return () => { io.disconnect(); on = false; cancelAnimationFrame(raf) }
  }, [stack, reduced])

  // a name: on the held screen it scrolls the page to that tab's place; stacked, it switches
  const choose = (k) => {
    if (stack && performance.now() - md.dragged < 400) return // the end of a slide, not a tap
    if (stack || !scroller.current) { pick(k); return }
    const sc = scroller.current, y = geo.top + (placeOf(k) / 100) * geo.V
    if (sc.__smooth?.to) sc.__smooth.to(y)
    else sc.scrollTo({ top: y, behavior: reduced ? 'auto' : 'smooth' })
  }
  const onKey = (e) => {
    const k = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]
    const to = e.key === 'Home' ? 0 : e.key === 'End' ? 4 : k === undefined ? null : Math.max(0, Math.min(4, activeRef.current + k))
    if (to === null) return
    e.preventDefault()
    choose(to)
    tabRefs.current[to]?.focus()
  }

  const place = (i) => (i === active ? 'on' : i > active ? 'ahead' : 'behind')
  const head = (
    <header className="ct-head">
      <h2 id="ct-h" className="ct-h">Test the small calls and the big launch.</h2>
      <p className="ct-sub">Bring a site, an ad, a few ideas, a headline or a price. Each comes back with what to change first and why.</p>
    </header>
  )
  const tabs = (className, label) => TABS.map((t, k) => (
    <button key={t.id} ref={(el) => { tabRefs.current[k] = el }} type="button" role="tab" id={`ct-tab-${t.id}`} aria-controls={`ct-panel-${t.id}`}
      aria-selected={k === active} tabIndex={k === active ? 0 : -1} className={cx(className, `is-d${Math.abs(k - active)}`, k === active && 'is-on')}
      onClick={() => choose(k)} onKeyDown={onKey}>{label(t)}</button>
  ))
  // the dial: planet, meridians, specks, ticks, needle and names (`side`: phones, where it lies on its side)
  const dialParts = (side) => (
    <>
      <img className="ct-body" src={T('planet-body.webp')} alt="" draggable="false" decoding="async" />
      <svg className="ct-meridians" width="960" height="960" viewBox="0 0 960 960" aria-hidden="true">
        <defs>
          <linearGradient id="ct-mer" x1="480" y1="0" x2="480" y2="960" gradientUnits="userSpaceOnUse">
            <stop stopColor="#7FE0FF" stopOpacity="0.26" />
            <stop offset="0.07" stopColor="#7FE0FF" stopOpacity="0.16" />
            <stop offset="0.17" stopColor="#7FE0FF" stopOpacity="0.05" />
            <stop offset="0.3" stopColor="#7FE0FF" stopOpacity="0" />
          </linearGradient>
        </defs>
        {Array.from({ length: 6 }, (_, j) => (
          <ellipse key={j} ref={(el) => { dial.meridians[j] = el }} cx="480" cy="480" rx="0" ry="480" transform="rotate(55 480 480)" stroke="url(#ct-mer)" fill="none" />
        ))}
      </svg>
      {SPECK_LIST.map((_, i) => <span key={i} ref={(el) => { dial.specks[i] = el }} className="ct-speck" />)}
      <Img src="ticks.svg" className="ct-ticks" />
      <svg className="ct-nameticks" width="1" height="1" aria-hidden="true">
        {TABS.map((t, k) => <line key={t.id} ref={(el) => { dial.ticks[k] = el }} stroke="#fff" strokeWidth="1" />)}
      </svg>
      <span className="ct-corner-fade is-top" /><span className="ct-corner-fade is-bottom" />
      <div className="ct-needle" aria-hidden="true">
        <Img src="limb-glow.webp" style={{ left: 291.9, top: 638.3, width: 12.567, height: 123.366 }} />
        <Img src="limb-core.svg" style={{ left: 296.66, top: 649.8, width: 4.125, height: 100.497 }} />
        <Img src="bloom.svg" style={{ left: 294, top: 680.5, width: 12, height: 40 }} />
        <Img src="needle-flare.svg" style={{ left: 300, top: 690.5, width: 10, height: 20 }} />
        <span className="ct-nglow" />
        <span className="ct-nbeam" />
      </div>
      <div className="ct-names" role="tablist" aria-label="What you can test" aria-orientation={side ? 'horizontal' : 'vertical'} style={{ left: C[0], top: C[1] }}>
        {tabs('ct-name', (t) => t.name).map((b, k) => <div key={k} ref={(el) => { dial.arms[k] = el }} className="ct-arm">{b}</div>)}
      </div>
    </>
  )
  const rootClass = cx('ct-root', stack ? 'is-stack' : 'is-pin', reduced && 'is-still', seen && 'is-seen')

  if (stack) {
    return (
      <section ref={rootRef} className={rootClass} aria-labelledby="ct-h">
        <div key="msky" className="ct-msky" aria-hidden="true" style={{ '--sky-s': skyS }}><FrameSky className="ct-sky" stars={STARS} frameW={W} frameH={H} view=".ct-root" area=".ct-root" /></div>
        <div key="col" className="ct-col">
          {head}
          {/* the dial on its side; it fades into the page at its top and sides, so more names read as waiting there */}
          <div ref={mboxRef} className="ct-mdialbox" onPointerDown={onDialDown} onPointerMove={onDialMove} onPointerUp={onDialUp} onPointerCancel={onDialUp}>
            <div className="ct-mdialclip">
              <div ref={mdialRef} className="ct-dial ct-mdial">{dialParts(true)}</div>
            </div>
            {/* the lit name's light: down from the name onto the glimpse, then out along its top edge */}
            {seen && <div key={active} className={cx('ct-mray', TABS[active].id === 'ad' && 'is-ad')} aria-hidden="true"><span className="ct-mray-line" /><span className="ct-mray-glow" /><span className="ct-mray-land" /><span className="ct-mray-edge" /></div>}
          </div>
          <div className={cx('ct-mpanels', dir < 0 ? 'is-back' : 'is-fwd')} style={{ '--msw': Math.min(1, cw / 720) }} onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
            {TABS.map((t, i) => <Panel key={t.id} i={i} place={place(i)} onAsk={onAsk} reduced={reduced} />)}
          </div>
        </div>
      </section>
    )
  }

  return (
    <div className="ct-flow">
    <div ref={beforeRef} className="ct-room" aria-hidden />
    <section ref={rootRef} className={rootClass} aria-labelledby="ct-h">
      <div key="pin" ref={pinRef} className="ct-pin">
        <div ref={stageRef} className="ct-stage">
          <FrameSky className="ct-sky" stars={STARS} frameW={W} frameH={H} view=".ct-flow" area=".ct-root" />
          <div ref={dialRef} className="ct-dial">
            {dialParts(false)}
          </div>
          {TABS.map((t, i) => <Panel key={t.id} i={i} place={place(i)} onAsk={onAsk} reduced={reduced} />)}
          <div ref={lightRef} className="ct-light" aria-hidden="true">{seen && <Light key={active} tab={active} />}</div>
        </div>
      </div>
      <div key="head" ref={headRef} className="ct-headbox">{head}</div>
    </section>
    <div ref={afterRef} className="ct-room" aria-hidden />
    </div>
  )
}
