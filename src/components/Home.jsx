import { startHeroDrop } from './heroDrop.js'
import { startOrbitThread } from './orbitThread.js'
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import Audiences from './Audiences.jsx'
import GetBack from './GetBack.jsx'
// Dec 10: the page is the five sections of Figma Desktop - 1 (473:2): hero, audiences, what you get back, why teams
// test, proof. The rest (crowd, proof, pricing, FAQ, finale, and the old trip and "they say one thing") are out of the code;
// they're in git history (commit d154370) if any comes back
import WhyTest from './WhyTest.jsx'
import Proof from './Proof.jsx'
import CanTest from './CanTest.jsx'
import Pricing from './Pricing.jsx'
import Faq from './Faq.jsx'
import Room from './Room.jsx'
import PrimaryCta from './PrimaryCta.jsx'
import { PlanetMark } from './AudiencesOrbit.jsx'
import TypeMenu from './TypeMenu.jsx'
import { startHomeFlow, TRACES } from './homeFlow.js'
import { startAura } from './homeAura.js'
import { startStarSky } from './homeStars.js'
import { startSmoothScroll } from './smoothScroll.js'
import './home.css'
// phones and tablets: every section's small-screen layout, kept in one place and loaded last
import './landing-mobile.css'

/* Landing page: Figma "hero exploration 6" (Planetarium - Website INTERNAL, 4niVRUV3fHhFLSLKdkE3Nt, node 77:643).

   Two planes:
   - The sky (stars 105:2, top light 77:644, streams 77:664, the people, the stream light, entry light 77:983) is
     full-bleed. It's mapped so the streams always converge on the bottom centre of the prompt box and fan out to the
     screen's corners and bottom, on any width (see homeFlow.js `geo`).
   - The content: on desktop the 1440x900 frame (nav, headline, box, test nodes, traces) scaled to fit, top-aligned;
     on phones a stacked layout with the same box, the sky under it.
   Soft glows are baked WebP renders of their Figma layers; traces are the exported vectors.

   The prompt box is live. It types an example question on load; the example is a suggestion: the first key
   replaces it, Enter sends it. Picking a test (node or menu) rewrites the example for that test.
   Send or "Pick audience" opens Setup (the dashboard flow), "Sign in" opens the product's own chat box.
   Reduced motion: the people are shown standing still mid-flow, nothing moves. */

const W = 1440
// source id → its trace in homeFlow.js (Concept and Spread sit on the floor lines)
const TRACE_OF = { website: 'website', ad: 'ad', study: 'study', logo: 'logo', copy: 'copy', backlash: 'backlash', concept: 'floorL', spread: 'floorR' }
const H = 900
const PHONE = (w, h) => w < 760 || (w < 1000 && h > w * 1.05)

// example questions per test, from the website Figma explorations
const EXAMPLES = {
  Website: 'Which of these two homepages makes you want to sign up?',
  Ads: 'Would you click this ad to hire a freelancer?',
  Logo: 'Would you sign up for a crypto platform that uses this logo?',
  Study: 'Would you upgrade to Pro at $29 a month?',
}

const SOURCES = [
  { id: 'website', label: 'Website', type: 'Website', x: 224, y: 264, tint: 'cyan' },
  { id: 'ad', label: 'Ad', type: 'Ads', x: 160, y: 448, tint: 'cyan' },
  { id: 'study', label: 'Study', type: 'Study', x: 1168, y: 264, tint: 'violet' },
  { id: 'logo', label: 'Logo', type: 'Logo', x: 1232, y: 448, tint: 'violet' },
]
// wide screens only (Figma 118:94, in 1440-frame coords): two on short lines into the Website / Study traces,
// two sitting on the floor lines
const EXTRA_SOURCES = [
  { id: 'copy', label: 'Copy', type: 'Copy', x: -32, y: 356, tint: 'cyan' },
  { id: 'concept', label: 'Concept', type: 'Concept', x: 8, y: 580, tint: 'cyan' },
  { id: 'backlash', label: 'Backlash risk', type: 'Backlash risk', x: 1410, y: 356, tint: 'violet', w: 76 },
  { id: 'spread', label: 'Spread', type: 'Spread', x: 1384, y: 580, tint: 'violet' },
]

// stars 105:2 (faint / mid / lit), [x, y, opacity]; left half is cyan-white, right half lavender-white.
// They sit exactly where Figma puts them (stretched across the screen with the sky) and drift slowly sideways.
const FAINT = [[1266,368,.18],[82,368,.29],[1356,108,.2],[1322,340,.19],[954,128,.26],[1282,196,.21],[1430,192,.22],[1402,38,.26],[1098,648,.19],[418,152,.29],[1320,452,.23],[150,354,.27],[1426,274,.28],[58,116,.27],[1158,164,.3],[1360,188,.22],[190,400,.2],[242,154,.24],[78,64,.3],[76,438,.24],[1342,52,.25],[522,102,.28],[134,138,.31],[1200,124,.32],[20,24,.31],[100,658,.23],[1280,256,.25],[1380,476,.21],[128,48,.32]]
const MID = [[984,654,.56],[1228,670,.4],[1422,126,.42],[36,492,.51],[182,188,.54],[1342,290,.47],[1222,396,.49],[204,116,.45]]
const LIT = [[42,188,.84],[1116,124,.9],[170,290,.86],[88,510,.88],[1402,334,.8],[1304,130,.78],[30,246,.82]]

const still = () => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

// the sky's mapping from Figma frame coords to page px (see homeFlow.js)
const skyX = (L, x) => L.ax + (x - 720) * L.sx
const skyY = (L, y) => (y < 548 ? L.yTop + y * L.kTop : L.ay + (y - 548) * L.sy)

const starColor = (x, w) => (x < w / 2 ? '214,240,255' : '230,224,255')
function seeded(n) { let a = n >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 } }

/* The sky: the Figma stars 105:2 plus a fainter filler layer behind them that keeps the sky evenly starry edge to
   edge. They are drawn and moved on one canvas by homeStars.js: every star drifts slowly in its own random
   direction from the first frame, mid and lit ones twinkle, the sky leans away from the pointer, and stars near
   it lean away, grow and light up on their own springs. */
function Stars({ L, pointer }) {
  const stars = useMemo(() => {
    const star = (x, y, o, kind, far) => ({ x, y, o, kind, far, rgb: starColor(x, L.w) })
    const rnd = seeded(11)
    const n = Math.round(36 * Math.max(1, L.w / 1440))
    return [
      ...Array.from({ length: n }, () => star(rnd() * L.w, rnd() * (L.ay + 40), 0.12 + rnd() * 0.14, 0, true)),
      ...FAINT.map(([x, y, o]) => star(skyX(L, x), skyY(L, y), o, 0, false)),
      ...MID.map(([x, y, o]) => star(skyX(L, x), skyY(L, y), o, 1, false)),
      ...LIT.map(([x, y, o]) => star(skyX(L, x), skyY(L, y), o, 2, false)),
    ]
  }, [L])
  const hostRef = useRef(null)
  useEffect(() => {
    if (!hostRef.current) return
    const sky = startStarSky(hostRef.current, { stars, w: L.w, h: L.pageH, pointer, still: still() })
    return () => sky.stop()
  }, [stars]) // eslint-disable-line react-hooks/exhaustive-deps
  return <div ref={hostRef} className="hm-stars" aria-hidden />
}

/* One sky for the whole page on desktop (Rishabh, Nov 24: the stars looked like they stopped and the next section
   started another sky). The hero's stars (Figma 105:2 + the filler) and the same sky on down the page are drawn on
   one canvas behind both sections. It moves at half the scroll speed, the parallax the hero always had, on the
   page's ScrollTimeline (compositor), so the stars carry on unbroken under the orbit. Phones keep their own skies. */
function pageStarList(L, h) {
  const star = (x, y, o, kind, far) => ({ x, y, o, kind, far, rgb: starColor(x, L.w) })
  const rnd = seeded(11)
  const n = Math.round(36 * Math.max(1, L.w / 1440))
  const out = [
    ...Array.from({ length: n }, () => star(rnd() * L.w, rnd() * (L.ay + 40), 0.12 + rnd() * 0.14, 0, true)),
    ...FAINT.map(([x, y, o]) => star(skyX(L, x), skyY(L, y), o, 0, false)),
    ...MID.map(([x, y, o]) => star(skyX(L, x), skyY(L, y), o, 1, false)),
    ...LIT.map(([x, y, o]) => star(skyX(L, x), skyY(L, y), o, 2, false)),
  ]
  // below the box: the orbit section's density (90 a 1440x900 screen), same mix of faint, mid and lit
  const r = seeded(31)
  const y0 = L.ay + 40
  const m = Math.round(((L.w * Math.max(0, h - y0)) / (1440 * 900)) * 90)
  for (let i = 0; i < m; i++) {
    const x = r() * L.w, y = y0 + r() * (h - y0), q = r()
    const kind = q < 0.04 ? 2 : q < 0.2 ? 1 : 0
    let o = kind === 2 ? 0.7 + r() * 0.2 : kind === 1 ? 0.36 + r() * 0.2 : 0.12 + r() * 0.18
    // on the first screen the streams fan out under the box: stars there sit further back
    if (y < L.pageH && Math.abs(x - L.ax) < 160 + (y - L.ay) * 2.4) o *= 0.45
    out.push(star(x, y, o, kind, kind === 0 && r() < 0.5))
  }
  return out
}
/* Calls back with true / false as `el` comes within a quarter screen of the page's view or leaves it (the page scrolls
   inside .hm-root). The hero's loops use it to stop drawing for nobody once the page has moved on (animation.md 10). */
function watchOnScreen(el, root, cb) {
  if (!el) return () => {}
  const io = new IntersectionObserver((es) => cb(es[es.length - 1].isIntersecting), { root, rootMargin: '25% 0px 25% 0px' })
  io.observe(el)
  return () => io.disconnect()
}

function PageStars({ L, rootRef }) {
  const hostRef = useRef(null)
  useEffect(() => {
    const host = hostRef.current, root = rootRef.current
    if (!host || !root || !L) return
    const pointer = { x: 0, y: 0, vy: 0, on: false }
    let sky = null, anim = null, key = '', timer = 0, onScroll = null, shown = true
    // the sky ends where "why teams test" starts (it has its own): past it, the canvas stops redrawing
    const unwatch = watchOnScreen(host, root, (v) => { shown = v; sky?.pause(!v) })
    const build = () => {
      const V = root.clientHeight
      // one sky for the whole page: "What you get back" is see-through too (Nov 27, Rishabh: the stars carry on into it,
      // with the orbit's thread), so it runs to the page's foot
      let M = Math.max(0, root.scrollHeight - V)
      // "Why teams test" pins with its own sky, which travels sideways per reason: the page's sky ends where it starts
      const trip = root.querySelector('.wt-root:not(.is-stack)')
      if (trip) M = Math.min(M, Math.max(0, Math.round(trip.getBoundingClientRect().top - root.getBoundingClientRect().top + root.scrollTop)))
      // tall enough to fill the screen at the very bottom of the page, and never past it (no extra scroll)
      const h = Math.round(V + 0.5 * M)
      const next = `${L.w}x${h}x${M}`
      if (next === key) return
      key = next
      sky?.stop(); anim?.cancel(); anim = null
      if (onScroll) { root.removeEventListener('scroll', onScroll); onScroll = null }
      host.style.height = `${h}px`
      // every frame, never half rate: an every-other-frame redraw made every other frame heavier, which showed as a
      // judder in the scroll (Nov 24, "vibrating")
      sky = startStarSky(host, { stars: pageStarList(L, h), w: L.w, h, pointer, still: still() })
      sky.pause(!shown)
      if (still() || M < 1) return
      const kf = [{ transform: 'translate3d(0,0,0)' }, { transform: `translate3d(0,${(0.5 * M).toFixed(1)}px,0)` }]
      let tl = null
      try { if (typeof window.ScrollTimeline === 'function') tl = new window.ScrollTimeline({ source: root, axis: 'block' }) } catch { tl = null }
      if (tl) anim = host.animate(kf, { timeline: tl, fill: 'both', easing: 'linear', rangeStart: '0px', rangeEnd: `${M}px` })
      else {
        anim = host.animate(kf, { duration: 1000, fill: 'both', easing: 'linear' })
        anim.pause()
        onScroll = () => { anim.currentTime = Math.min(1, root.scrollTop / M) * 1000 }
        root.addEventListener('scroll', onScroll, { passive: true })
        onScroll()
      }
    }
    const soon = () => { clearTimeout(timer); timer = setTimeout(build, sky ? 200 : 0) }
    const ro = new ResizeObserver(soon)
    ro.observe(root)
    const below = root.querySelector('.hm-below')
    if (below) ro.observe(below.firstElementChild || below)
    // the stars answer the pointer like the hero's did: in canvas px for the touch, screen px for the lean
    const move = (e) => {
      const rr = root.getBoundingClientRect(), hr = host.getBoundingClientRect()
      pointer.x = e.clientX - rr.left
      pointer.y = e.clientY - hr.top
      pointer.vy = e.clientY - rr.top
      pointer.on = e.pointerType !== 'touch'
    }
    const leave = () => { pointer.on = false }
    root.addEventListener('pointermove', move, { passive: true })
    root.addEventListener('pointerleave', leave)
    build()
    return () => {
      clearTimeout(timer); ro.disconnect(); unwatch()
      root.removeEventListener('pointermove', move)
      root.removeEventListener('pointerleave', leave)
      if (onScroll) root.removeEventListener('scroll', onScroll)
      anim?.cancel(); sky?.stop()
    }
  }, [L, rootRef])
  return <div ref={hostRef} className="hm-pagesky" aria-hidden />
}

// a 1440x900 Figma render placed on the sky: horizontally stretched by sx around the box centre
const artStyle = (L, { sy, top }) => ({
  transform: `translate(${(L.ax - 720 * L.sx).toFixed(2)}px, ${top.toFixed(2)}px) scale(${L.sx.toFixed(5)}, ${sy.toFixed(5)})`,
})

let pileId = 4

const NAV_LINKS = ['Product', 'Accuracy', 'Pricing', 'Compare', 'Partnerships', 'Resources']

/* Phones: the nav's links and Sign in, in a tray that grows out of the nav pill (Family's trays: it opens from the
   control that asked for it, on top of the page, and goes back the same way). Book a demo stays in the bar.
   In: the tray scales up from under the menu button and its rows rise 18 ms apart (--ease-out, 320 ms). Out: one
   quicker accelerating move (180 ms). Closes on a row, the scrim, Escape, or once the page scrolls. */
function NavTray({ open, onClose, onSignIn, root }) {
  const trayRef = useRef(null)
  useEffect(() => {
    if (!open) return
    const el = root.current
    const y0 = el ? el.scrollTop : 0
    const onScroll = () => { if (Math.abs(el.scrollTop - y0) > 24) onClose() }
    const onKey = (e) => { if (e.key === 'Escape') onClose() }
    el?.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('keydown', onKey)
    return () => { el?.removeEventListener('scroll', onScroll); window.removeEventListener('keydown', onKey) }
  }, [open, onClose, root])
  return (
    <>
      <div className={`hm-scrim ${open ? 'is-open' : ''}`} onClick={onClose} aria-hidden />
      <div ref={trayRef} id="hm-tray" className={`hm-tray ${open ? 'is-open' : ''}`} inert={!open} aria-label="Menu">
        <ul className="hm-tray-links">
          {NAV_LINKS.map((l, i) => (
            <li key={l} style={{ '--i': i }}><a href="#" onClick={(e) => { e.preventDefault(); onClose() }}>{l}</a></li>
          ))}
        </ul>
        <button type="button" className="hm-tray-signin" style={{ '--i': NAV_LINKS.length }} onClick={() => { onClose(); onSignIn?.() }}>Sign in</button>
      </div>
    </>
  )
}

export default function Home({ onSignIn }) {
  const wrapRef = useRef(null)
  const pageRef = useRef(null)
  const boxWrapRef = useRef(null)
  const inputRef = useRef(null)
  const fileRef = useRef(null)
  const typeRef = useRef(null)
  const arrowRef = useRef(null)
  const peopleRef = useRef(null)
  const streamsRef = useRef(null)
  const tracesRef = useRef(null)
  const glintsRef = useRef(null)
  const cardsRef = useRef(null)
  const boxRef = useRef(null)
  const auraRef = useRef(null)
  const flowRef = useRef(null)
  // where the pointer is, in sky px; read by the stream light (homeFlow.js) and the star parallax
  const pointer = useRef({ x: 0, y: 0, on: false }).current
  // hero -> orbit: heroDrop.js writes the column's geometry here, the stream light (homeFlow.js) reads it each frame
  const drop = useRef({ geo: null }).current
  // The sections below the hero never read the hero's state, so they are built once: typing in the box (a render
  // per character) and the face pile re-render the hero only, not the whole page (Dec 3: the page re-rendered every
  // 80 ms while the example question typed itself out)
  const signInRef = useRef(onSignIn)
  useEffect(() => { signInRef.current = onSignIn })
  const ask = useCallback((...a) => signInRef.current?.(...a), [])
  const below = useMemo(() => (
    <>
      <Audiences onAsk={ask} />
      <GetBack onAsk={ask} />
      <WhyTest onAsk={ask} />
      <Proof />
      <CanTest onAsk={ask} />
      <Pricing onAsk={ask} />
      <Faq onAsk={ask} />
      <Room onAsk={ask} />
    </>
  ), [ask])
  const [L, setL] = useState(null) // layout + sky mapping
  const [flowKey, setFlowKey] = useState('')
  const [text, setText] = useState(() => (still() ? EXAMPLES.Website : ''))
  const [type, setType] = useState('Website')
  const [file, setFile] = useState(null)
  const [menuOpen, setMenuOpen] = useState(false)
  const [menuPos, setMenuPos] = useState(null) // where the type menu opens, in page px (it lives on the top layer)
  const menuRef = useRef(null)
  const [focused, setFocused] = useState(false)
  const [sending, setSending] = useState(false)
  const [pile, setPile] = useState(() => [1, 2, 3, 4].map((n) => ({ id: n, src: `/home/faces/bar-${n}.png`, ring: false })))
  const authored = useRef(false) // false while the text is our example
  const typingRun = useRef(0) // bumping it cancels a typing run in flight
  const lastPile = useRef(0)
  const ready = text.trim().length > 0
  const phone = L?.mode === 'phone'

  // the app zooms itself on very wide screens; this page scales itself, so it opts out while it's open
  useLayoutEffect(() => {
    window.__plNoZoom = true
    document.documentElement.style.zoom = ''
    return () => { window.__plNoZoom = false; window.dispatchEvent(new Event('resize')) }
  }, [])

  // layout: measure the viewport (and on phones, where the box landed) and derive the sky mapping
  useLayoutEffect(() => {
    const el = wrapRef.current
    if (!el) return
    let raf = 0
    const measure = () => {
      raf = 0
      const w = el.clientWidth, h = el.clientHeight
      if (!PHONE(w, h)) {
        // Figma 1280 (130:2) / 1440 (113:491) / 1920 (118:2): the content is never scaled up, only centred;
        // extra height goes 40% above it (1080 → +72). It shrinks only when it can't fit (under 1280 wide or
        // ~860 tall). Big monitors get more sky and more room around the content, never bigger type
        // (Sid, Nov 23: scaling up read as "super blown up" on a 5K screen).
        const s = Math.min(1, w / 1280, h / 860)
        const x0 = (w - W * s) / 2
        const y0 = Math.max(0, (h - H * s) * 0.4)
        const ay = y0 + 548 * s
        const view = w / s // visible width in frame px
        setL({
          mode: 'desk', w, h, pageH: h, s, x0, y0, size: s,
          ax: w / 2, ay, sx: Math.max(w / W, s), sy: Math.max(s, (h - ay) / 352), yTop: y0, kTop: s,
          left: -x0 / s, right: W + x0 / s, // the screen edges in frame coords (floor traces run to them)
          navWide: view >= 1600, // 1920 frame: nav 1280 wide
          // Nov 24 (Rishabh: the hero -> orbit drop felt rushed): a little more room between the hero and the
          // orbit (a third of a screen), so the question's fall down the column gets its own stretch of scroll
          gap: still() ? 0 : Math.round(0.35 * h),
          extras: view >= 1680, // 1920 frame: Copy, Concept, Backlash risk, Spread join the test sources
        })
      } else {
        const box = boxWrapRef.current
        // anchor from the box's top + its resting height, so a box growing with a long question never re-lays the sky
        const top = box ? box.offsetTop : h * 0.6
        const size = Math.min(Math.max(w / 600, 0.55), 0.75)
        const ay = top + 156
        const pageH = Math.max(h, ay + 320)
        setL({
          mode: 'phone', w, h, pageH, s: size, size, x0: 0, y0: 0,
          // Dec 14 (Rishabh: the light under the box was a blown-out white wall on phones): the fan is drawn wider than
          // the screen (1040 of its 1440 across the phone), so its threads spread out with dark between them, as on
          // desktop, instead of the bright centre squeezed into 390px
          ax: w / 2, ay, sx: Math.max(w / 1040, 0.34), sy: Math.max(size, (pageH - ay) / 352), yTop: 0, kTop: ay / 548,
          left: 0, right: W,
        })
      }
    }
    measure()
    const on = () => { if (!raf) raf = requestAnimationFrame(measure) }
    const ro = new ResizeObserver(on)
    ro.observe(el)
    if (pageRef.current) ro.observe(pageRef.current.querySelector('.hm-m-hero') || pageRef.current)
    document.fonts?.ready.then(on)
    return () => { ro.disconnect(); cancelAnimationFrame(raf) }
  }, [phone])

  // the motion restarts on a new layout, once resizing has settled (the paths are pre-sampled for one layout)
  const layoutKey = L ? `${L.mode}|${Math.round(L.w / 8)}|${Math.round(L.pageH / 8)}|${Math.round(L.ay / 4)}` : ''
  useEffect(() => {
    if (!layoutKey) return
    const t = setTimeout(() => setFlowKey(layoutKey), flowKey ? 260 : 0)
    return () => clearTimeout(t)
  }, [layoutKey]) // eslint-disable-line react-hooks/exhaustive-deps

  const seamRef = useRef(null)
  const navRef = useRef(null)
  const sceneRef = useRef(null)
  // phones: the nav's links and Sign in live in a tray that grows out of the nav pill (NavTray)
  const [trayOpen, setTrayOpen] = useState(false)
  const closeTray = useCallback(() => setTrayOpen(false), [])
  const menuAt = useRef(0) // where the page was when the test menu opened
  // Scrolling into the next section: the hero scene sinks at half speed and the audiences section slides over it
  // (CSS scroll timeline in home.css, on the compositor). Here only the cheap discrete bits: the seam's opacity,
  // the nav stepping back once the page leaves the top, and the test menu closing so it never floats loose.
  useEffect(() => {
    const root = wrapRef.current
    if (!root) return
    let docked = null, seam = ''
    const on = () => {
      const st = root.__smooth ? root.__smooth.y() : root.scrollTop // (no forced style pass when the glide moved it)
      // written only when it changes: past the first 160px every scroll event would dirty the style for nothing
      const op = Math.min(1, st / 160).toFixed(3)
      if (op !== seam && seamRef.current) { seam = op; seamRef.current.style.opacity = op }
      const d = st > 24
      if (d !== docked) { docked = d; navRef.current?.classList.toggle('is-docked', d) }
      // the test menu never floats loose: it closes once the page has moved 48px from where it opened (phones open it
      // part-way down the page, so "past the top 48px" would shut it on the first nudge)
      if (Math.abs(st - menuAt.current) > 48) setMenuOpen(false)
    }
    root.addEventListener('scroll', on, { passive: true })
    on()
    return () => root.removeEventListener('scroll', on)
  }, [L?.mode])

  // Smooth wheel scrolling on desktop (smoothScroll.js): the page goes where the wheel says, as fast as it says, and
  // eases in and out of each move on the device-pixel grid
  useEffect(() => {
    const root = wrapRef.current
    if (!root || L?.mode !== 'desk') return
    return startSmoothScroll(root, { still: still() })
  }, [L?.mode])

  // Hero -> audiences orbit: the question drops into Planetarium (heroDrop.js). Rebuilt when the layout, the
  // section below (layout switch, orbit fit) or the page height changes; the paths are sampled for one layout.
  useEffect(() => {
    const root = wrapRef.current
    if (!root || !L || L.mode !== 'desk' || still()) return
    const below = root.querySelector('.hm-below')
    let stop = () => {}, t = 0, sig = ''
    const build = () => {
      t = 0
      const orbit = root.querySelector('.au-root.is-orbit .ao-planet')
      const pr = orbit?.getBoundingClientRect()
      const at = pr ? `${Math.round(pr.left + pr.width / 2)},${Math.round(pr.top + pr.height / 2 + root.scrollTop)}` : '-'
      const gb = root.querySelector('.gb-root')
      const gt = gb ? Math.round(gb.getBoundingClientRect().top + root.scrollTop) : '-'
      const next = `${at}|${gt}|${root.scrollHeight}|${root.clientWidth}|${root.clientHeight}`
      if (next === sig) return
      sig = next
      stop(); stop = () => {}
      if (orbit) {
        const a = startHeroDrop(root, { L, drop })
        // the orbit unspools into the next section's timeline (measured after the drop, with nothing moved)
        const b = startOrbitThread(root, { L })
        stop = () => { b(); a() }
      }
    }
    const soon = () => { clearTimeout(t); t = setTimeout(build, 120) }
    const ro = new ResizeObserver(soon)
    if (below) ro.observe(below.firstElementChild || below)
    // the layout switch (section class + its children); not the orbit's hover classes
    const mo = new MutationObserver(soon)
    if (below) mo.observe(below, { subtree: true, childList: true })
    if (below?.firstElementChild) mo.observe(below.firstElementChild, { attributes: true, attributeFilter: ['class'] })
    document.fonts?.ready.then(soon)
    build()
    return () => { clearTimeout(t); ro.disconnect(); mo.disconnect(); stop() }
  }, [L])

  const Lref = useRef(L)
  Lref.current = L
  const typeNow = useRef(type)
  typeNow.current = type
  const [hoverSrc, setHoverSrc] = useState(null) // the test source under the pointer: its line lights and runs
  useEffect(() => {
    if (!flowKey || !peopleRef.current) return
    const flow = startHomeFlow({
      people: peopleRef.current,
      streams: streamsRef.current,
      traces: Lref.current.mode === 'desk' ? tracesRef.current : null,
      glints: glintsRef.current,
      cards: cardsRef.current,
      ask: () => ({ type: typeNow.current, authored: authored.current }), // what a hovered person answers
      box: () => boxRef.current, // the border light finds the box's real bottom edge when it fires
      geo: () => Lref.current,
      pointer,
      drop,
      frozen: still(),
      onArrive: (src) => {
        // a group that reached the box joins the face pile, at most every 3.2 s so the bar stays calm
        const now = performance.now()
        if (now - lastPile.current < 3200) return
        lastPile.current = now
        setPile((p) => [{ id: ++pileId, src, ring: true }, ...p].slice(0, 5))
      },
    })
    flowRef.current = flow
    // the hero off screen: its people hold and its strands stop drawing
    const unwatch = watchOnScreen(sceneRef.current || boxRef.current, wrapRef.current, (v) => flow.pause(!v))
    return () => { unwatch(); flow.stop(); flowRef.current = null }
  }, [flowKey])

  // where the pointer is, in sky px (stream light in homeFlow.js, star lean + touch in homeStars.js)
  useEffect(() => {
    const root = wrapRef.current
    if (!root || still()) return
    const onMove = (e) => {
      const r = root.getBoundingClientRect()
      pointer.x = e.clientX - r.left
      // the scene sinks while the page scrolls (home.css: half its height over the first screen), so sky px = page px
      // minus that drift. Worked out from the scroll, not read back from the style (a style read on every move cost
      // the scroll frames)
      const Ln = Lref.current
      const drift = Ln && Ln.mode === 'desk' && sceneRef.current ? 0.5 * Ln.pageH * Math.min(1, root.scrollTop / root.clientHeight) : 0
      pointer.y = e.clientY - r.top + root.scrollTop - drift
      pointer.on = e.pointerType !== 'touch'
      // a person under the pointer turns and answers, unless the pointer is on a control or the content
      const busy = e.target.closest?.('button, textarea, a, .hm-box, .hm-nav, .hm-menu, .hm-headline, .hm-subhead, .au-root')
      flowRef.current?.hoverAt(pointer.on && !busy ? pointer.x : null, pointer.y)
    }
    const onLeave = () => { pointer.on = false; flowRef.current?.hoverAt(null) }
    root.addEventListener('pointermove', onMove, { passive: true })
    root.addEventListener('pointerleave', onLeave)
    return () => { root.removeEventListener('pointermove', onMove); root.removeEventListener('pointerleave', onLeave) }
  }, [pointer])

  // edge light inside the box (homeAura.js, Figma `edge light` in 229:2). Always running, very quiet; it lifts
  // (.is-lit) once the person engages: a click into the box or their first key. The page focuses the box on load,
  // so focus alone doesn't count. Rebuilt when the box changes size (phones grow it with the question).
  const [engaged, setEngaged] = useState(false)
  useEffect(() => { if (!focused) setEngaged(false) }, [focused])
  const auraRimRef = useRef(null)
  const auraKey = L ? (phone ? "phone" : "desk") : "" // the box only exists once the layout is measured
  useEffect(() => {
    const box = boxRef.current
    if (!box || !auraRef.current) return
    let aura = startAura(auraRef.current, auraRimRef.current, { still: still() })
    let size = `${box.offsetWidth}x${box.offsetHeight}`, t = 0, off = false
    const ro = new ResizeObserver(() => {
      const next = `${box.offsetWidth}x${box.offsetHeight}`
      if (next === size) return
      size = next
      clearTimeout(t)
      t = setTimeout(() => { aura.stop(); setTimeout(() => { aura = startAura(auraRef.current, auraRimRef.current, { still: still() }); aura.pause(off) }, 380) }, 200)
    })
    ro.observe(box)
    // the box off screen: its edge lights hold where they are
    const unwatch = watchOnScreen(box, wrapRef.current, (v) => { off = !v; aura.pause(off) })
    return () => { ro.disconnect(); unwatch(); clearTimeout(t); aura.stop() }
  }, [auraKey])

  // typing: erase 16 ms a character, pause 140 ms, type 30 ms ±22 ms (animation.md §3). Interruptible.
  const typeTo = useCallback(async (target, { delay = 0 } = {}) => {
    const run = ++typingRun.current
    const alive = () => run === typingRun.current && !authored.current
    if (delay) { await sleep(delay); if (!alive()) return }
    let cur = inputRef.current?.value ?? ''
    if (cur === target) return
    if (still()) { setText(target); return }
    while (cur.length) {
      cur = cur.slice(0, -1)
      setText(cur)
      await sleep(16)
      if (!alive()) return
    }
    await sleep(140)
    for (let i = 1; i <= target.length; i++) {
      if (!alive()) return
      setText(target.slice(0, i))
      await sleep(30 + (Math.random() * 2 - 1) * 22)
    }
  }, [])

  // first visit: the box asks its own example question once the page has settled
  useEffect(() => {
    typeTo(EXAMPLES.Website, { delay: 900 })
    return () => { typingRun.current++ }
  }, [typeTo])
  // the box is ready for typing as soon as it exists (phones: no focus, it would raise the keyboard over the page)
  const focusedOnce = useRef(false)
  useEffect(() => {
    if (!L || focusedOnce.current) return
    focusedOnce.current = true
    if (L.mode === 'desk') inputRef.current?.focus({ preventScroll: true })
  }, [L])

  // keep the caret at the end while we type for the user; phones grow the field with the question
  useEffect(() => {
    const el = inputRef.current
    if (!el) return
    if (phone) { el.style.height = '0px'; el.style.height = `${Math.min(el.scrollHeight, 120)}px` } else el.style.height = ''
    if (authored.current || document.activeElement !== el) return
    el.setSelectionRange(el.value.length, el.value.length)
    el.scrollLeft = el.scrollWidth
  }, [text, phone])

  // the product menu is a static Figma state ("pick Logo"); here its one selected row follows the chosen test
  useLayoutEffect(() => {
    if (!menuOpen) return
    menuRef.current?.querySelectorAll('.pl-menu > div').forEach((row) => {
      row.classList.toggle('is-sel', row.querySelector('p')?.textContent?.trim() === type)
    })
  }, [menuOpen, menuPos, type]) // menuPos: the menu only exists on its layer once it has a position

  useEffect(() => {
    if (!menuOpen) return
    const onDown = (e) => { if (!typeRef.current?.contains(e.target) && !menuRef.current?.contains(e.target)) setMenuOpen(false) }
    const onKey = (e) => { if (e.key === 'Escape') setMenuOpen(false) }
    window.addEventListener('pointerdown', onDown)
    window.addEventListener('keydown', onKey)
    return () => { window.removeEventListener('pointerdown', onDown); window.removeEventListener('keydown', onKey) }
  }, [menuOpen])

  // the menu opens on the page's top layer, so the light under the box can never sit on top of it
  useLayoutEffect(() => {
    if (!menuOpen) { setMenuPos(null); return }
    const btn = typeRef.current, root = wrapRef.current
    if (!btn || !root || !L) return
    const b = btn.getBoundingClientRect(), r = root.getBoundingClientRect()
    const k = L.mode === 'desk' ? L.s : 1
    const left = Math.max(8, Math.min(b.left - r.left, r.width - 320 * k - 8))
    setMenuPos({ left, top: b.bottom - r.top + root.scrollTop + 8 * k, k })
  }, [menuOpen, L])

  const pickType = (t, { fromSource = false } = {}) => {
    setMenuOpen(false)
    if (fromSource) flowRef.current?.fireSource(t)
    if (t === type) return
    setType(t)
    if (!authored.current && EXAMPLES[t]) typeTo(EXAMPLES[t])
    if (!phone) inputRef.current?.focus({ preventScroll: true })
  }
  const onMenuClick = (e) => {
    const label = e.target.closest('.pl-menu > div')?.querySelector('p')?.textContent?.trim()
    if (label) pickType(label)
  }

  // Send answers with its arrow (it leaves upward and a fresh one rises back in) but goes nowhere for now:
  // opening the dashboard from the website hero isn't an intended flow yet (Rishabh, Nov 23).
  const send = () => {
    if (!ready || sending) return
    setSending(true)
    const el = arrowRef.current
    if (el && !still()) {
      el.animate(
        [
          { transform: 'none', opacity: 1, offset: 0, easing: 'cubic-bezier(0.4, 0, 1, 1)' },
          { transform: 'translate3d(0,-16px,0)', opacity: 0, offset: 0.4 },
          { transform: 'translate3d(0,12px,0)', opacity: 0, offset: 0.41, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' },
          { transform: 'none', opacity: 1, offset: 1 },
        ],
        { duration: 460 },
      )
    }
    setTimeout(() => setSending(false), 460)
    // onSend?.({ text: (inputRef.current?.value || text).trim(), file, type }) // dashboard handoff, off for now
  }

  const onKeyDown = (e) => {
    if (!engaged && !e.metaKey && !e.ctrlKey) setEngaged(true)
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); return }
    // the example is a suggestion: the first real key replaces it
    if (!authored.current && (e.key.length === 1 || e.key === 'Backspace' || e.key === 'Delete') && !e.metaKey && !e.ctrlKey && !e.altKey) {
      typingRun.current++
      e.currentTarget.select()
    }
  }

  // ---- shared pieces ----
  const nav = (
    // the nav stays pinned 16px from the top while the hero moves down with extra height (Figma 1920)
    <nav ref={navRef} className={`hm-nav ${L?.navWide ? 'is-wide' : ''}`}>
      {/* once the page scrolls, a near-solid base keeps the links readable over the next section (no live blur) */}
      <div className="hm-nav-solid" aria-hidden />
      {/* Nov 24 (Sid): the aurora wash + lit bottom edge are gone, "too much happening". Neutral glass only. */}
      <div className="hm-nav-left">
        <div className="hm-logo">
          <img alt="" src="/home/icons/planetarium-mark.svg" />
          <span>Planetarium</span>
        </div>
        <div className="hm-links">
          {NAV_LINKS.map((l) => (
            <a key={l} href="#" onClick={(e) => e.preventDefault()}>{l}</a>
          ))}
        </div>
      </div>
      <div className="hm-nav-right">
        <button type="button" className="hm-signin" onClick={onSignIn}>Sign in</button>
        <PrimaryCta size="sm" className="hm-demo" onClick={onSignIn}>Book a demo</PrimaryCta>
        {phone && (
          <button type="button" className={`hm-burger ${trayOpen ? 'is-open' : ''}`} aria-label={trayOpen ? 'Close menu' : 'Menu'} aria-expanded={trayOpen} aria-controls="hm-tray" onClick={() => setTrayOpen((o) => !o)}>
            <i /><i />
          </button>
        )}
      </div>
      <div className="hm-rim-catch" />
    </nav>
  )

  const heroText = (
    <>
      {/* first test pill 145:1717: tag, then the offer + credits and the arrow as one 4px-gap group */}
      <button type="button" className="hm-pill" onClick={onSignIn}>
        <span className="hm-pill-sheen" aria-hidden />
        <span className="hm-pill-tag">First test free</span>
        <span className="hm-pill-more">
          <span className="hm-offer">
            <span className="hm-offer-text">Up to 30 visitors or</span>
            <span className="hm-credits">
              <img alt="" src="/home/icons/credits.svg" />
              <span className="hm-credits-n">10,000</span>
              <span className="hm-offer-text">credits</span>
            </span>
          </span>
          <img alt="" className="hm-pill-arrow" src="/home/icons/arrow.svg" />
        </span>
      </button>
      <h1 className="hm-headline">Customer research in minutes</h1>
      <p className="hm-subhead">
        Ask an audience of behavioral twins, built from what real people do online. A clear answer comes back, with what to do next.
      </p>
    </>
  )

  const box = (
    <div ref={boxRef} className={`hm-box ${focused ? 'is-focus' : ''} ${engaged ? 'is-lit' : ''} ${sending ? 'is-sending' : ''}`} onPointerDown={() => setEngaged(true)}>
      <div className="hm-input" onPointerDown={(e) => { if (e.target === e.currentTarget) { e.preventDefault(); inputRef.current?.focus() } }}>
        <textarea
          ref={inputRef}
          rows={1}
          value={text}
          spellCheck={false}
          placeholder="What do you want to test?"
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          onChange={(e) => { authored.current = true; typingRun.current++; setText(e.target.value) }}
          onKeyDown={onKeyDown}
          onPaste={(e) => { if (!authored.current) { typingRun.current++; e.currentTarget.select() } }}
        />
        <div className="hm-actions">
          <div className="hm-tools">
            <button
              type="button"
              className={`hm-attach pl-btn ${file ? 'is-on' : ''}`}
              title={file ? file.name : 'Attach'}
              aria-label="Attach"
              onClick={() => fileRef.current?.click()}
            >
              <img alt="" src="/home/icons/paperclip.svg" />
            </button>
            <input
              ref={fileRef}
              type="file"
              hidden
              onChange={(e) => {
                const f = e.target.files?.[0]
                if (f) setFile({ name: f.name, url: URL.createObjectURL(f), isImage: f.type.startsWith('image/') })
              }}
            />
            <div ref={typeRef} className="relative">
              <button type="button" className={`hm-type pl-btn ${menuOpen ? 'is-open' : ''}`} onClick={() => { const r = wrapRef.current; menuAt.current = r ? (r.__smooth ? r.__smooth.y() : r.scrollTop) : 0; setMenuOpen((o) => !o) }}>
                <span className="hm-muted">Test</span>
                <span key={type} className="hm-swap">{type}</span>
                <img alt="" src="/home/icons/chevron.svg" />
              </button>
            </div>
          </div>
          <div className="hm-send-group">
            <button type="button" className="hm-send pl-btn" disabled={!ready} onClick={send} aria-label="Send">
              <img ref={arrowRef} alt="" src="/home/icons/arrow-up.svg" />
            </button>
          </div>
        </div>
      </div>
      <button type="button" className="hm-audience" onClick={send}>
        <span className="hm-aud-left">
          <span className="hm-faces">
            {pile.map((f, i) => (
              <img
                key={f.id}
                alt=""
                src={f.src}
                className={`${f.ring ? 'is-ring' : ''} ${i === 4 ? 'is-leaving' : ''} ${f.id > 4 ? 'is-new' : ''}`}
                style={{ transform: `translate3d(${Math.min(i, 3) * 16}px,0,0)`, zIndex: i === 4 ? 0 : i + 1 }}
              />
            ))}
          </span>
          <span className="hm-aud-label">
            <span className="hm-aud-groups">12 audience groups</span>
            <span className="hm-muted hm-aud-status">ready to answer</span>
          </span>
        </span>
        <span className="hm-pick">
          <span>Pick audience</span>
          <img alt="" src="/home/icons/chevron.svg" />
        </span>
      </button>
      {/* edge light: last, so it lies over the audience bar too (Figma `edge light` sits on top of the box) */}
      <div ref={auraRef} className="hm-aura" aria-hidden />
      <div ref={auraRimRef} className="hm-aura-rim" aria-hidden />
    </div>
  )

  const typeMenu = menuOpen && menuPos && (
    <div ref={menuRef} className="hm-menu" style={{ left: menuPos.left, top: menuPos.top, transform: `scale(${menuPos.k})` }}>
      <div className="pl-menu-pos">
        <TypeMenu onMenuClick={onMenuClick} />
      </div>
    </div>
  )

  // the sky behind everything: light, stars, streams, light on the threads, people, tags.
  // On tall screens the top light sits lower with the content; its top edge fades so it never shows as a line.
  const skyBack = L && (
    <div className="hm-sky" style={{ height: L.pageH }} aria-hidden>
      <img alt="" className="hm-art hm-skyart hm-toplight" src="/home/light.webp" style={{ transform: `translate(${(L.ax - 720 * L.s).toFixed(2)}px, ${L.yTop.toFixed(2)}px) scale(${L.s.toFixed(5)})`, ...(L.yTop > 0 ? { maskImage: 'linear-gradient(180deg, transparent 0, #000 140px)', WebkitMaskImage: 'linear-gradient(180deg, transparent 0, #000 140px)' } : null) }} />
      {/* desktop: the stars are one sky for the whole page (PageStars); phones keep them here */}
      {phone && <Stars L={L} pointer={pointer} />}
      {/* the light floor: the painted streams (plus their soft tail below the fold) and the live threads. On the way
          to the audiences orbit the threads gather into the column the question falls down (heroDrop.js) */}
      <div className="hm-floorlight">
        {/* desktop: the painted streams' last 160px are split in two, a soft masked foot and its exact complement added
            back on top (plus-lighter), so at rest it is the Figma render pixel for pixel. Once the page scrolls the
            complement fades (heroDrop.js) and the bottom edge that rises into view is soft, never a straight cut
            (Rishabh, Nov 24: "this random line appears at the bottom"). */}
        <div className="hm-streams">
          <img alt="" className="hm-art hm-skyart hm-streams-art" src="/home/streams.webp" style={artStyle(L, { sy: L.sy, top: L.ay - 548 * L.sy })} />
          {!phone && <img alt="" className="hm-art hm-skyart hm-streams-foot" src="/home/streams.webp" style={artStyle(L, { sy: L.sy, top: L.ay - 548 * L.sy })} />}
        </div>
        <div ref={streamsRef} className="hm-layer hm-live" />
      </div>
      <div ref={peopleRef} className="hm-layer hm-live" />
      {/* the light the box lets out underneath. It sits behind the box, its bright line moved onto the bottom border
          (Figma's line is 2.5px inside it), so the light shows on the edge and below it, never inside the box */}
      <img
        alt=""
        className="hm-art hm-skyart hm-entry"
        src="/home/entry.webp"
        style={{ transform: `translate(${(L.ax - 720 * L.size).toFixed(2)}px, ${(L.ay - 545.5 * L.size).toFixed(2)}px) scale(${L.size.toFixed(5)})` }}
      />
    </div>
  )
  // in front of the box: where people pass in, a light running along its bottom border
  const skyFront = L && (
    <div className="hm-sky hm-sky-front" style={{ height: L.pageH }} aria-hidden>
      <div ref={glintsRef} className="hm-layer hm-live" />
      <div ref={cardsRef} className="hm-layer" />
    </div>
  )

  return (
    <div ref={wrapRef} className={`hm-root ${phone ? 'is-phone' : ''} ${L && !phone ? 'has-pagesky' : ''}`}>
      {L && !phone && <PageStars L={L} rootRef={wrapRef} />}
      {/* the nav is sticky: pinned 16px from the top of the screen the whole way down (Figma position at rest) */}
      {L && (
        <div className="hm-dock">
          <div className={`hm-dock-in ${phone ? 'is-flow' : ''}`} style={phone ? undefined : { transform: `translate(${L.x0}px, 0) scale(${L.s})` }}>
            {phone && <NavTray open={trayOpen} onClose={closeTray} onSignIn={onSignIn} root={wrapRef} />}
            {nav}
          </div>
        </div>
      )}
      {!phone && (
        <>
          {L && <div ref={sceneRef} className="hm-scene" style={{ height: L.pageH }}>
          {skyBack}
          {L && (
            <div className="hm-stage" style={{ transform: `translate(${L.x0}px, ${L.y0}px) scale(${L.s})` }}>
              {/* details 77:654: traces (floors run on to the screen edges), pulses, test sources */}
              <img alt="" className="hm-art" src="/home/traces-left.svg" />
              <img alt="" className="hm-art" src="/home/traces-right.svg" />
              <svg className="hm-floor" viewBox={`0 0 ${W} ${H}`} width={W} height={H} aria-hidden>
                <defs>
                  <linearGradient id="hm-copy" gradientUnits="userSpaceOnUse" x1="16" y1="0" x2="288" y2="0">
                    <stop stopColor="#fff" stopOpacity="0.05" />
                    <stop offset="1" stopColor="#fff" stopOpacity="0.16" />
                  </linearGradient>
                  <linearGradient id="hm-backlash" gradientUnits="userSpaceOnUse" x1="1152" y1="0" x2="1424" y2="0">
                    <stop stopColor="#fff" stopOpacity="0.16" />
                    <stop offset="1" stopColor="#fff" stopOpacity="0.05" />
                  </linearGradient>
                </defs>
                {L.left < 40 && <path d={`M${L.left} 604.5H40.5`} stroke="#fff" strokeOpacity="0.12" />}
                {L.right > 1400 && <path d={`M1399.5 604.5H${L.right}`} stroke="#fff" strokeOpacity="0.12" />}
                {L.extras && <path d="M16 380.5H288" stroke="url(#hm-copy)" />}
                {L.extras && <path d="M1152 380.5H1424" stroke="url(#hm-backlash)" />}
              </svg>
              {/* the hovered source's own line lights up under its running pulses */}
              <svg className="hm-floor hm-lit" viewBox={`0 0 ${W} ${H}`} width={W} height={H} aria-hidden>
                {Object.entries(TRACE_OF).map(([id, k]) => (
                  <path key={id} className={hoverSrc === id ? 'is-on' : ''} d={TRACES[k].d(L)} stroke={`rgb(${TRACES[k].c})`} />
                ))}
              </svg>
              <div ref={tracesRef} className="hm-layer hm-live" aria-hidden />
              {[...SOURCES, ...(L.extras ? EXTRA_SOURCES : [])].map((s) => (
                <button
                  key={s.id}
                  type="button"
                  className={`hm-source ${type === s.type ? 'is-on' : ''}`}
                  style={{ left: s.x, top: s.y, width: s.w }}
                  onClick={() => pickType(s.type, { fromSource: true })}
                  onPointerEnter={(e) => { if (e.pointerType !== 'touch') { setHoverSrc(s.id); flowRef.current?.hoverSource(s.type, true) } }}
                  onPointerLeave={() => { setHoverSrc((h) => (h === s.id ? null : h)); flowRef.current?.hoverSource(s.type, false) }}
                >
                  <span className={`hm-node hm-node-${s.tint}`}>
                    <img alt="" className={s.w !== undefined || ['copy', 'concept', 'spread'].includes(s.id) ? 'is-fig' : ''} src={`/home/icons/src-${s.id}.svg`} />
                  </span>
                  <span className="hm-source-label">{s.label}</span>
                </button>
              ))}

              <div className={`hm-bezel ${focused ? 'is-focus' : ''}`} />
              {/* the question on its way down: the box hands its shape to this pod, which rounds into a pill, then a
                  ball whose surface becomes the planet's (heroDrop.js). Rim pieces first, so the fill sits on them. */}
              <div className="hm-pod" aria-hidden>
                {['a', 'b', '0', '1', '2', '3'].map((p) => <i key={`r${p}`} className={`hm-pod-p is-rim ${p === 'a' || p === 'b' ? '' : 'is-disc'}`} data-p={p} />)}
                {['a', 'b', '0', '1', '2', '3'].map((p) => <i key={`f${p}`} className={`hm-pod-p ${p === 'a' || p === 'b' ? '' : 'is-disc'}`} data-p={p} />)}
                <span className="hm-pod-twin"><PlanetMark /></span>
              </div>
              <div className="hm-hero">
                {heroText}
                {box}
              </div>
            </div>
          )}
          {skyFront}
          </div>}
          {typeMenu}
          {/* the next section starts where the first screen ends; the page scrolls into it */}
          {/* once the page scrolls, the first screen's bottom edge fades into the next section (no hard cut
              through the streams); unscrolled, the first screen looks exactly like Figma */}
          {L && <div ref={seamRef} className="hm-seam" style={{ top: L.pageH - 320 }} aria-hidden />}
          {L && (
            <div className="hm-below" style={{ top: L.pageH + (L.gap || 0) }}>
              <div className="hm-below-in">{below}</div>
            </div>
          )}
        </>
      )}

      {phone && (
        <div ref={pageRef} className="hm-page" style={{ minHeight: L?.pageH }}>
          {skyBack}
          <div className="hm-m-content">
            <div className="hm-m-hero">
              {heroText}
              <div ref={boxWrapRef} className="hm-m-boxwrap">
                <div className={`hm-bezel hm-bezel-flow ${focused ? 'is-focus' : ''}`} />
                {box}
              </div>
            </div>
          </div>
          {skyFront}
          {typeMenu}
        </div>
      )}
      {phone && below}
    </div>
  )
}
