import { Fragment, useEffect, useLayoutEffect, useRef, useState } from 'react'
import './getback.css'
import { bezier } from './tripEase.js'

/* "What you get back", the landing page's third section (Figma website file, frame 778:177, Dec 10).
   One question in the middle. The orbit's thread comes down the page between the heading and the subhead
   (orbitThread.js) and comes to rest on the question. Then, on time (not the scroll):
   1. the question lights up (Lit text, the pill's rim and the light under it)
   2. it streams out to the four answers, 90 ms apart (ease-flight), and each answer arrives as its stream reaches it,
      its share counting up on the same curve
   3. the light pours from the question onto the product window below, like water: light gathers on the pill's edge,
      then the stream falls (ease-drop), its leading end stretching as it speeds up, the stream uncovered right behind
      it. It lands: the stream spreads into the window's edge, the light runs out along the edge both ways and a dome of
      light rises behind it. Then the water keeps running: brighter stretches slide down the stream
   4. the study in the window fills in: the donut's arcs one by one and 33% counting up.
   Scrolling back above the hand-over puts it all away (one quick, accelerating move) and it plays again next time.
   Light layers are Figma's own light, exported and turned into transparent images (light on black, alpha = the
   brightest channel), so they sit over the page's star sky as they do over the dark frame. Transform + opacity only.
   Dec 11, later (Rishabh: the code had none of Figma's detailing, "the glow should be more"): every light layer is
   Figma 778:177's own, exported at 2x from its nodes and composed as Figma stacks them: the needle with both halos
   (845:1312), its pulses, the landing bell (845:1318), the motes round the beam (844:1369), the light under the
   question (844:1370), the rim with the card catch and the bands on the edge (847:1306-1309), the impact and its
   spill (847:1310-1313), the dome with its hot core, band and grain (842:1308) and the dust (842:1388). The motion is
   the same pour: the front falls, the light lands, runs out along the edge, and the pulses keep falling. */

const A = (f) => `/home/wyb6/${f}`
const cx = (...c) => c.filter(Boolean).join(' ')

// Figma 778:177, in frame px (1440 x 1176). Dec 11 (one rhythm for the page: heading 168 from the top, content 96
// under the header block, 128 under the last content): the frame is 1248 tall and the 1176 composition sits ROOM
// lower in it; the header stays at 168 (getback.css). Positions below stay in the 1176 composition's px.
const W = 1440, H = 1176, ROOM = 38, BOX = 1248
// render bounds of each light layer (Figma absoluteRenderBounds; composed at 2x by scratchpad fig/build.py), [x, y, w, h]
const LIGHT = {
  dome: [94, 312, 1252, 296], // cut at y 608: the window covers the rest
  dust: [154, 373, 1134, 222],
  stream: [685, 414, 70, 200],
  pulse: [708, 0, 24, 48], // its core is 30px down; the flow moves it down the needle
  landing: [593, 466, 254, 142],
  motes: [668, 444, 104, 145],
  lip: [706, 426, 28, 16],
  glint: [597, 414, 246, 24],
  edge: [65, 577, 1310, 42],
  impact: [580, 558, 280, 68],
  spill: [120, 506, 1200, 176],
}
// the four answers (778:224), each with the stream of light that carries it out (778:195). Order = the order the
// streams leave the question in: the two "definitely"s first, then the two "probably"s.
const ANSWERS = [
  { k: 'defbuy', side: 'l', y: 338, rgb: '0,212,146', faces: [1, 2, 3], v: 8, label: 'Definitely would buy', quote: '“One for me, one to gift.”', s: [0, 308, 592, 148] },
  { k: 'defnot', side: 'r', y: 338, rgb: '255,153,84', faces: [10, 11, 12], v: 26, label: 'Definitely would not buy', quote: '“$40 for bath tea? Hard pass.”', s: [840, 300, 600, 164] },
  { k: 'probbuy', side: 'l', y: 442, rgb: '158,113,255', faces: [4, 5, 6], v: 25, label: 'Probably would buy', quote: '“A little treat-yourself bundle.”', s: [0, 344, 600, 164] },
  { k: 'probnot', side: 'r', y: 442, rgb: '255,199,102', faces: [7, 8, 9], v: 41, label: 'Probably would not buy', quote: '“At $40 I’d wait for a sale.”', s: [824, 328, 616, 180] },
]
const QUESTION = 'How likely are you to buy the Wash Away 4-Pack at $40?'

// phones: the falling light as fine threads, like the desktop's answer streams (778:195) and not a single needle. A flat
// ribbon of eight threads twists on its way down: pinched under the question, between the two rows of answers and where
// it lands, widest beside each pair. Each thread runs white out of the question, takes the colour of the answer it
// passes (it changes sides at the middle twist, so it changes colour there too) and lands white-hot. Sparkles ride it.
const BRAID_RGB = { l1: '0,212,146', r1: '255,153,84', l2: '255,199,102', r2: '158,113,255' } // row 1: defbuy | defnot; row 2 swaps sides
function Braid({ h, mid }) {
  const W = 40, cx = W / 2, E = 7 // widest 7 + 0.8 each side of the middle: 4px clear of the cards (they start 12 out)
  const th = (y) => (y < mid ? -Math.PI / 2 + (Math.PI * y) / mid : Math.PI / 2 + (Math.PI * (y - mid)) / Math.max(1, h - mid))
  const xAt = (k, i, y) => { const c = Math.cos(th(y)); return cx + E * k * c + 0.8 * Math.sin(y / 21 + i * 1.7) * Math.abs(c) }
  const threads = Array.from({ length: 8 }, (_, i) => {
    const k = (i - 3.5) / 3.5
    let d = ''
    for (let y = 0; y <= h; y += 4) d += `${y ? 'L' : 'M'}${xAt(k, i, y).toFixed(2)} ${y}`
    d += `L${xAt(k, i, h).toFixed(2)} ${h}`
    return { d, k, i, a: (0.5 + 0.45 * (1 - Math.abs(k))).toFixed(2), w: Math.abs(k) > 0.8 ? 0.75 : 1 }
  })
  const f = (y) => (y / h).toFixed(4)
  const stops = (a, b) => [[0, '232,250,255', 0.9], [f(Math.min(mid * 0.32, 40)), a, 0.9], [f(mid - 10), a, 0.8], [f(mid + 10), b, 0.8], [f(h - Math.min((h - mid) * 0.3, 40)), b, 0.9], [1, '232,250,255', 1]]
  const grads = { n: stops(BRAID_RGB.l1, BRAID_RGB.l2), p: stops(BRAID_RGB.r1, BRAID_RGB.r2) }
  // sparkles: fixed spots along the threads (thread, share of the way down, delay)
  const SP = [[1, 0.14, 0], [5, 0.22, 900], [3, 0.31, 1700], [6, 0.38, 400], [2, 0.6, 1200], [4, 0.66, 200], [0, 0.72, 2100], [7, 0.81, 700], [3, 0.88, 1500]]
  return (
    <svg className="gb-m-braid" width={W} height={h} viewBox={`0 0 ${W} ${h}`} aria-hidden>
      <defs>
        {Object.entries(grads).map(([id, s]) => (
          <linearGradient key={id} id={`gb-br-${id}`} x1="0" y1="0" x2="0" y2={h} gradientUnits="userSpaceOnUse">
            {s.map(([o, c, a], j) => <stop key={j} offset={o} stopColor={`rgb(${c})`} stopOpacity={a} />)}
          </linearGradient>
        ))}
        <radialGradient id="gb-br-halo"><stop offset="0" stopColor="#fff" stopOpacity="0.9" /><stop offset="0.35" stopColor="rgb(127,224,255)" stopOpacity="0.4" /><stop offset="1" stopColor="rgb(127,224,255)" stopOpacity="0" /></radialGradient>
      </defs>
      {/* each thread twice: a wide faint stroke for its bloom (no blur filter), then the line itself */}
      {threads.map((t) => <path key={`b${t.i}`} d={t.d} fill="none" stroke={`url(#gb-br-${t.k < 0 ? 'n' : 'p'})`} strokeWidth="3" strokeOpacity={(t.a * 0.2).toFixed(2)} strokeLinecap="round" />)}
      {threads.map((t) => <path key={t.i} d={t.d} fill="none" stroke={`url(#gb-br-${t.k < 0 ? 'n' : 'p'})`} strokeWidth={t.w} strokeOpacity={t.a} strokeLinecap="round" />)}
      {SP.map(([i, s, dl], j) => {
        const y = s * h, x = xAt((i - 3.5) / 3.5, i, y)
        return <g key={j} className="gb-m-spark" style={{ '--d': `${dl}ms` }}><circle cx={x} cy={y} r="4" fill="url(#gb-br-halo)" /><circle cx={x} cy={y} r="0.8" fill="#fff" /></g>
      })}
    </svg>
  )
}

// the beat, in ms after the light reaches the question (getback.css carries the same numbers as delays)
const T = { stream: 240, step: 90, tag: 640, gather: 1300, fall: 1460, impact: 2060, donut: 2260 }
const EASE = { out: bezier(0.22, 1, 0.36, 1), arrive: bezier(0.25, 0.55, 0.3, 1) }
// Phones (stacked): the answers sit in a column under the question, so the light can't stream out sideways. It drops
// down a rail from under the question's mark instead, lighting each answer as its falling front passes it, and lands on
// the window's edge. The beat in ms after the question lights (getback.css .is-stack carries the same numbers): light
// gathers 160, falls 320 for 1200 (FALL, a softer gravity than the desktop's 152px drop), lands 1520, donut 1720.
// Each answer's moment (--at) is measured from where it sits on the rail.
const M = { fall: 320, dur: 1200, donut: 1720 }
const FALL = bezier(0.4, 0, 0.75, 0.3)
const invert = (f, y) => { let lo = 0, hi = 1; for (let k = 0; k < 24; k++) { const m = (lo + hi) / 2; if (f(m) < y) lo = m; else hi = m } return (lo + hi) / 2 }
// phones (under 640): the window is laid out as the product lays the study out on a phone, at full size, instead of
// the desktop window shrunk to a third (getback.css .is-mob)
const MOB = 640
export const still = () => !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

// Text the light lights up: a dim copy and, over it, a lit copy whose words fade in one after the other (opacity
// only). The lit copy is hidden from screen readers; both wrap the same.
function Lit({ as: Tag = 'span', text, className, ...rest }) {
  const w = text.split(' ')
  return (
    <Tag className={cx('lit', className)} {...rest}>
      <span className="lit-base">{text}</span>
      <span className="lit-top" aria-hidden>
        {w.map((word, i) => <Fragment key={i}><span className="lw" style={{ '--i': i }}>{word}</span>{i < w.length - 1 ? ' ' : ''}</Fragment>)}
      </span>
    </Tag>
  )
}

// A figure that counts up: the final figure holds the box's width and is what screen readers get; the count is
// drawn over it
function Count({ to, suffix = '%', className, cRef }) {
  return (
    <span className={cx('gb-count', className)}>
      <span className="gb-count-end">{to}{suffix}</span>
      <span className="gb-count-run" aria-hidden ref={cRef}>{to}{suffix}</span>
    </span>
  )
}

const Icon = ({ n, s = 16, className }) => <img className={className} src={A(`${n}.svg`)} width={s} height={s} alt="" draggable="false" />

// The study as it looks in the product (Figma 788:425, from the product file's Wash Away summary)
function ProductWindow({ donutRef }) {
  const btn = (icon, label, chev) => (
    <span className={cx('pw-btn', !label && 'is-icon', chev && 'has-chev')}>
      <Icon n={icon} s={label ? 14 : 16} />
      {label && <span>{label}</span>}
      {chev && <Icon n="chev-down" s={12} />}
    </span>
  )
  const nav = [['search', 'Search'], ['chat', 'New test'], ['widget', 'Overview'], ['people', 'Audiences'], ['forward', 'Shared with me']]
  const folders = [['Website tests'], ['Hiring freelancers'], ['Onboarding emails']]
  const recent = ['Freelancer video ad', 'How teams hire freelancers']
  const legend = [['Definitely', '8%', 'def'], ['Probably', '25%', 'prob'], ['Probably not', '41%', 'probnot'], ['Definitely not', '26%', 'defnot']]
  return (
    <div className="pw-app">
      <aside className="pw-side">
        <div className="pw-side-top">
          <Icon n="mark" s={20} />
          <span className="pw-collapse"><Icon n="sidebar" /></span>
        </div>
        <div className="pw-side-stack">
          <div className="pw-side-col">
            <div className="pw-studio">
              <span className="pw-studio-name"><Icon n="studio" s={20} /><span>Studio Maydit</span></span>
              <Icon n="sort" s={14} />
            </div>
            <div className="pw-nav">
              {nav.map(([i, l]) => <div className="pw-nav-row" key={l}><Icon n={i} /><span>{l}</span></div>)}
            </div>
          </div>
          <div className="pw-side-scroll">
            <div className="pw-folders">
              <span className="pw-tree" aria-hidden><i className="pw-tree-trunk" /><i className="pw-tree-branch" /><i className="pw-tree-elbow" /></span>
              <div className="pw-group-label"><span>Folders</span><Icon n="alt-down" s={12} /></div>
              <div className="pw-row"><Icon n="folder" /><span className="pw-row-name">Seasonal ads <Icon n="alt-down" s={12} /></span></div>
              <div className="pw-row is-sub"><Icon n="layers" /><span>Spring sale</span></div>
              <div className="pw-row is-sub"><Icon n="layers" /><span>Prime Day</span></div>
              {folders.map(([l]) => <div className="pw-row" key={l}><Icon n="folder" /><span>{l}</span></div>)}
            </div>
            <div className="pw-group">
              <div className="pw-group-label"><span>Running</span><Icon n="alt-down" s={12} /></div>
              <div className="pw-row is-run"><span className="pw-shimmer">Welcome email test</span><Icon n="run-badge" /></div>
            </div>
            <div className="pw-group">
              <div className="pw-group-label"><span>Recent</span><Icon n="alt-down" s={12} /></div>
              <div className="pw-row is-on"><span>Wash Away 4-Pack: would they buy?</span></div>
              {recent.map((l) => <div className="pw-row is-plain" key={l}><span>{l}</span></div>)}
              <div className="pw-row is-plain is-unread"><span>Freelancer hiring: headline</span><Icon n="unread" /></div>
              <div className="pw-row is-plain"><span>Prime Day banner</span></div>
              <div className="pw-row is-plain"><span>Holiday landing page</span></div>
            </div>
          </div>
          <span className="pw-side-fade" />
        </div>
        <div className="pw-side-foot">
          <div className="pw-credits"><Icon n="star-circle" /><span><b>1,096,672</b> credits left</span></div>
          <div className="pw-user">
            <span className="pw-user-name"><img src={A('zac.png')} width="20" height="20" alt="" draggable="false" /><span>Zac Stern</span></span>
            <Icon n="sort-2" />
          </div>
        </div>
      </aside>
      <div className="pw-content">
        <div className="pw-panel">
          <div className="pw-top">
            <div className="pw-crumbs">
              <span>Overview</span><i>/</i><span className="pw-crumb-test">Wash Away 4-Pack: would they buy at $40?</span><i>/</i><b>Summary</b>
            </div>
            <div className="pw-actions">
              <span className="pw-actions-group">{btn('restart', 'Run with changes', true)}{btn('compare', 'Compare')}</span>
              <span className="pw-actions-group">
                {btn('share')}{btn('download')}
                <span className="pw-bell">{btn('bell')}<i className="pw-bell-dot" /></span>
              </span>
              <Icon n="dots" />
            </div>
          </div>
          <div className="pw-tabs-row">
            <div className="pw-tabs">
              {['Summary', 'Data', 'Interview', 'Write-up'].map((t, i) => <span key={t} className={cx('pw-tab', !i && 'is-on')}>{t}<i /></span>)}
            </div>
            <div className="pw-chips">
              <span className="pw-chip is-concept"><Icon n="bulb-lime" s={14} />Concept</span>
              <span className="pw-chip"><Icon n="users" s={14} />3 audience groups</span>
              <span className="pw-chip"><Icon n="calendar" s={14} />Nov 17</span>
            </div>
          </div>
          <div className="pw-hero">
            <div className="pw-hero-main">
              <div className="pw-hero-text">
                <div className="pw-idea"><b>Wash Away 4-Pack</b><span>4 bath teas and 4 mini loofahs. Clean ingredients, no microplastics.</span></div>
                <p className="pw-title">They like the treat, but not at $40.</p>
                <p className="pw-para">33% would buy it at $40. Only 8% would for sure, and 37% would pay $20 to $29.99 at most.</p>
              </div>
              <div className="pw-asked">
                <span className="pw-asked-tag"><Icon n="chat-line" s={14} />Asked</span>
                <span className="pw-asked-q">{QUESTION}</span>
              </div>
            </div>
            <div className="pw-trust">
              <div className="pw-legend">
                {legend.map(([l, v, k]) => (
                  <div className="pw-legend-row" key={k}>
                    <span className={`pw-swatch is-${k}`} />
                    <span className="pw-legend-text"><b>{l}</b><span>{v}</span></span>
                  </div>
                ))}
              </div>
              <div className="pw-donut">
                <img className="pw-track" src={A('track.svg')} alt="" draggable="false" />
                {['def', 'prob', 'probnot', 'defnot'].map((k, i) => (
                  <span className={`pw-arc is-${k}`} style={{ '--i': i }} key={k}><img src={A(`arc-${k}.svg`)} alt="" draggable="false" /></span>
                ))}
                <span className="pw-donut-mid"><Count to={33} className="pw-donut-num" cRef={donutRef} /><span>would buy it</span></span>
              </div>
            </div>
          </div>
          <div className="pw-cards">
            <div className="pw-card is-first">
              <span className="pw-card-art" aria-hidden>
                <img className="pw-art-wash" src={A('blue-wash.svg')} alt="" draggable="false" />
                <img className="pw-art-hot" src={A('hotspot.svg')} alt="" draggable="false" />
                <span className="pw-art-sheen" />
                <span className="pw-art-mark"><span className="pw-art-glass"><img src={A('mark-glass.svg')} alt="" draggable="false" /></span></span>
              </span>
              <div className="pw-card-text">
                <span className="pw-card-chip is-blue"><Icon n="bulb-blue" s={12} />Do this first</span>
                <div className="pw-card-body">
                  <div className="pw-card-head"><b>Launch at $28, not $40.</b><span>A second study at $28 (30% off for Black Friday) took would-buy from 33% to 56%.</span></div>
                  <span className="pw-card-btn"><span className="pw-btn">Test it at $28</span></span>
                </div>
              </div>
              <span className="pw-copy"><Icon n="copy" s={12} /></span>
            </div>
            <div className="pw-card is-next">
              <div className="pw-card-text">
                <span className="pw-card-chip"><Icon n="bulb-grey" s={12} />Next up</span>
                <div className="pw-card-body">
                  <div className="pw-card-head"><b>Win over the 41% on the fence.</b><span>Most of the no’s are only a “probably”. Ask them what would change their mind.</span></div>
                  <span className="pw-card-btn"><span className="pw-btn">Ask them</span></span>
                </div>
              </div>
              <span className="pw-copy"><Icon n="copy" s={12} /></span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

// a count from 0 on a curve; the element keeps its final text when motion is off
function runCount(el, to, { delay = 0, dur = 700, ease = EASE.out, suffix = '%' } = {}) {
  if (!el) return () => {}
  let raf = 0
  const t0 = performance.now() + delay
  el.textContent = `0${suffix}`
  const tick = (now) => {
    const p = Math.min(1, Math.max(0, (now - t0) / dur))
    el.textContent = `${Math.round(to * ease(p))}${suffix}`
    if (p < 1) raf = requestAnimationFrame(tick)
  }
  raf = requestAnimationFrame(tick)
  return () => { cancelAnimationFrame(raf); el.textContent = `${to}${suffix}` }
}

export default function GetBack() {
  const rootRef = useRef(null), fitRef = useRef(null), winRef = useRef(null), donutRef = useRef(null)
  const countRefs = useRef([]), railRef = useRef(null), listRef = useRef(null)
  const [fit, setFit] = useState({ s: 1, stack: false, mob: false })
  const [at, setAt] = useState(null) // phones: when the falling light reaches each answer (ms after the question lights)
  const [braid, setBraid] = useState(null) // phones: the rail's height and where its middle twist sits (between the rows)
  const [seen, setSeen] = useState(false) // the window has been looked at (it rises in once)
  const [arrived, setArrived] = useState(true) // the orbit's light has reached the question (no thread = always)
  const on = seen && arrived

  // the frame is a fixed 1440 x 1176 composition: scaled down to the column under 1440, never up. Phones and narrow
  // windows (<= 1000) get the stacked layout (getback.css .is-stack).
  useLayoutEffect(() => {
    const el = fitRef.current
    if (!el) return
    const mq = window.matchMedia('(max-width: 1000px)')
    const measure = () => {
      const stack = mq.matches, cw = el.clientWidth
      const mob = stack && cw < MOB
      const s = mob ? 1 : stack ? Math.min(1, cw / 1280) : Math.min(1, cw / W)
      setFit((f) => (Math.abs(f.s - s) < 0.0005 && f.stack === stack && f.mob === mob ? f : { s, stack, mob }))
    }
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    mq.addEventListener?.('change', measure)
    measure()
    return () => { ro.disconnect(); mq.removeEventListener?.('change', measure) }
  }, [])

  // phones: where each answer sits on the rail decides when the falling light reaches it
  useLayoutEffect(() => {
    const rail = railRef.current, list = listRef.current
    if (!fit.stack || !rail || !list) { setAt(null); setBraid(null); return }
    const measure = () => {
      const r0 = rail.getBoundingClientRect(), H = r0.height || 1
      const next = [...list.querySelectorAll('.gb-tag')].map((t) => {
        const r = t.getBoundingClientRect()
        // the two answers of a row meet the light together; the "would not" side a beat after
        const late = t.classList.contains('is-r') ? 70 : 0
        return late + Math.round(M.fall + M.dur * invert(FALL, Math.min(1, Math.max(0, (r.top + r.height / 2 - r0.top) / H))))
      })
      setAt((a) => (a && a.length === next.length && a.every((v, i) => v === next[i]) ? a : next))
      const rs = [...list.querySelectorAll('.gb-tag')].map((t) => t.getBoundingClientRect())
      const h = Math.round(H), mid = Math.round((Math.min(...rs.map((r) => r.bottom)) + Math.max(...rs.map((r) => r.top))) / 2 - r0.top)
      setBraid((b) => (b && b.h === h && b.mid === mid ? b : { h, mid }))
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(list)
    return () => ro.disconnect()
  }, [fit.stack])

  // the orbit's light: orbitThread.js marks the section .is-awaiting until the light reaches the question, and says so
  // with a 'gbthread' event each time that changes (both ways)
  useEffect(() => {
    const el = rootRef.current
    if (!el) return
    const onThread = (e) => setArrived(!!e.detail?.on)
    el.addEventListener('gbthread', onThread)
    return () => el.removeEventListener('gbthread', onThread)
  }, [])

  // seen = the window's top a fifth of the way up the screen (animation.md: being looked at, not arriving); the loops
  // pause whenever the section is off screen
  useEffect(() => {
    const el = rootRef.current, win = winRef.current
    if (!el || !win) return
    if (still() || !('IntersectionObserver' in window)) { setSeen(true); return }
    // phones: the light starts once the answers are on screen (the window is still below them)
    const watch = fit.stack && listRef.current ? listRef.current : win
    const once = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { setSeen(true); once.disconnect() } }, { rootMargin: fit.stack ? '0px 0px -35% 0px' : '0px 0px -20% 0px' })
    once.observe(watch)
    const vis = new IntersectionObserver((es) => { const v = es[es.length - 1].isIntersecting; if (v) delete el.dataset.off; else el.dataset.off = '' })
    vis.observe(el)
    return () => { once.disconnect(); vis.disconnect() }
  }, [fit.stack])

  // the figures count up as their part arrives (getback.css runs the rest)
  useEffect(() => {
    if (!on) return
    if (still()) return
    const stops = ANSWERS.map((a, i) => runCount(countRefs.current[i], a.v, { delay: at ? at[i] : T.stream + i * T.step + T.tag, dur: 700, ease: EASE.arrive }))
    stops.push(runCount(donutRef.current, 33, { delay: at ? M.donut : T.donut, dur: 900 }))
    return () => stops.forEach((f) => f())
  }, [on, at])

  // decode the light at idle, so the beat never waits on an image
  useEffect(() => {
    const keep = []
    const files = [...Object.keys(LIGHT).map((k) => `${k}.webp`), 's-defbuy.webp', 's-defnot.webp', 's-probbuy.webp', 's-probnot.webp']
    const go = () => files.forEach((f) => { const im = new Image(); im.src = A(f); keep.push(im); im.decode?.().catch(() => {}) })
    const id = window.requestIdleCallback ? window.requestIdleCallback(go, { timeout: 2500 }) : setTimeout(go, 1200)
    return () => (window.cancelIdleCallback ? window.cancelIdleCallback(id) : clearTimeout(id))
  }, [])

  const box = ([x, y, w, h]) => ({ left: x, top: y, width: w, height: h })
  const light = (k, extra) => <img className={cx('gb-light', `gb-l-${k}`, extra)} src={A(`${k}.webp`)} style={box(LIGHT[k])} alt="" draggable="false" />

  return (
    // is-awaiting is orbitThread.js's, mirrored here: a re-render writing className would otherwise wipe it, and the
    // heading and subhead would stay lit when the reader scrolls back above the light
    <section ref={rootRef} className={cx('gb-root', fit.stack && 'is-stack', seen && 'is-seen', on && 'is-on', !arrived && 'is-awaiting')} aria-labelledby="gb-heading">
      <div ref={fitRef} className={cx('gb-fit', fit.mob && 'is-mob')} style={fit.stack ? { '--s': fit.s } : { height: Math.round(BOX * fit.s) }}>
        <div className="gb-stage" style={fit.stack ? undefined : { '--s': fit.s, top: ROOM * fit.s }}>
          {/* header 778:280 */}
          <header className="gb-header">
            <Lit as="h2" id="gb-heading" className="gb-heading lit-pass" text="Know what to change before you launch." />
            <Lit as="p" className="gb-subhead lit-pass" text="Ask one question, hear every side, and get the one change that wins the most people over. Here, three self-care audiences size up a $40 bath tea pack." />
          </header>

          {/* behind the window: the dome of light and its dust (810:541), the four streams (778:195) and the beam (788:426) */}
          <div className="gb-back" aria-hidden>
            {light('dome')}
            {light('dust')}
            {ANSWERS.map((a, i) => {
              const [x, y, w, h] = a.s
              const left = a.side === 'l'
              return (
                <span key={a.k} className={cx('gb-stream', left ? 'is-l' : 'is-r')} style={{ left: left ? x - 120 : x, top: y, width: w + 120, height: h, '--i': i, '--w': `${w + 120}px` }}>
                  <img src={A(`s-${a.k}.webp`)} style={{ left: left ? 120 : 0, width: w, height: h, '--b': `${i * 1.3}s` }} alt="" draggable="false" />
                </span>
              )
            })}
            {/* the beam, in Figma's order: the motes round it (844:1369), the light under the question (844:1370), the
                landing bell (845:1318), the needle with its halos (845:1312) uncovered right behind its falling front,
                the pulses running down it, and the front itself (one of the needle's pulses, drawn out as it falls) */}
            {light('motes')}
            <img className="gb-lip" src={A('lip.webp')} style={box(LIGHT.lip)} alt="" draggable="false" />
            <img className="gb-landing" src={A('landing.webp')} style={box(LIGHT.landing)} alt="" draggable="false" />
            <span className="gb-pour" style={{ left: LIGHT.stream[0], top: LIGHT.stream[1], width: LIGHT.stream[2], height: LIGHT.stream[3] + 24 }}>
              <img src={A('stream.webp')} style={{ width: LIGHT.stream[2], height: LIGHT.stream[3] }} alt="" draggable="false" />
            </span>
            <span className="gb-flow">
              {[0, 1, 2].map((k) => <img key={k} src={A('pulse.webp')} style={{ '--k': k }} width={LIGHT.pulse[2]} height={LIGHT.pulse[3]} alt="" draggable="false" />)}
            </span>
            <span className="gb-head"><img src={A('pulse.webp')} width={LIGHT.pulse[2]} height={LIGHT.pulse[3]} alt="" draggable="false" /></span>
          </div>

          {/* the question 778:238 and the light leaving it (831:838) */}
          <div className="gb-q">
            <span className="gb-q-rim" aria-hidden />
            <img className="gb-q-mark" src={A('q-mark.svg')} width="20" height="20" alt="" draggable="false" />
            <Lit className="gb-q-text" text={QUESTION} />
          </div>
          <div className="gb-qlight" aria-hidden>{light('glint')}</div>

          {/* the answers 778:224 */}
          <ul className="gb-answers" ref={listRef}>
            {ANSWERS.map((a, i) => (
              <li key={a.k} className={cx('gb-tag', `is-${a.side}`)} style={{ top: a.y, '--i': i, '--c': a.rgb, '--at': at ? `${at[i]}ms` : undefined }}>
                <span className="gb-faces" aria-hidden>
                  {a.faces.map((f, j) => <span className="gb-face" key={f} style={{ '--j': j }}><img src={A(`face-${f}.png`)} width="16" height="16" alt="" draggable="false" /></span>)}
                </span>
                <span className="gb-sr">{a.label}<span className="gb-colon">:</span></span>
                <Count to={a.v} className="gb-tag-v" cRef={(n) => { countRefs.current[i] = n }} />
                <span className="gb-tag-q">{a.quote}</span>
              </li>
            ))}
            {/* phones: the rail the light falls down, from under the question's mark to the window's edge, with the same
                Figma light as the desktop pour (the light under the question, the braid of threads and its front, the pulses,
                the landing bell, the motes, the dome and dust behind the window, the impact, its splash, the spill and
                the light running along the edge) */}
            {fit.stack && (
              <li className="gb-rail" ref={railRef} aria-hidden>
                <img className="gb-m gb-m-dome" src={A('dome.webp')} alt="" draggable="false" />
                <img className="gb-m gb-m-dust" src={A('dust.webp')} alt="" draggable="false" />
                <img className="gb-m gb-m-landing" src={A('landing.webp')} alt="" draggable="false" />
                <img className="gb-m gb-m-motes" src={A('motes.webp')} alt="" draggable="false" />
                <img className="gb-m gb-m-lip" src={A('lip.webp')} alt="" draggable="false" />
                <span className="gb-m-pour"><span className="gb-m-haze" />{braid && <Braid h={braid.h} mid={braid.mid} />}</span>
                <span className="gb-m-flow">
                  {[0, 1, 2].map((k) => <span className="gb-m-track" key={k} style={{ '--k': k }}><img src={A('pulse.webp')} alt="" draggable="false" /></span>)}
                </span>
                <span className="gb-m-front"><img src={A('pulse.webp')} alt="" draggable="false" /></span>
                <span className="gb-m-run"><img src={A('edge.webp')} alt="" draggable="false" /></span>
                <img className="gb-m gb-m-spill" src={A('spill.webp')} alt="" draggable="false" />
                <img className="gb-m gb-m-impact" src={A('impact.webp')} alt="" draggable="false" />
                <img className="gb-m gb-m-impact gb-m-splash" src={A('impact.webp')} alt="" draggable="false" />
              </li>
            )}
          </ul>

          {/* the product window, its top part (810:543): the window rises in once it's looked at, and fades into the
              page under a soft arch (812:534) */}
          <div className="gb-lower">
            <div ref={winRef} className="gb-pw" role="img" aria-label="The Wash Away 4-Pack study in Planetarium: they like the treat, but not at $40. 33% would buy it, and the first thing to do is launch at $28.">
              <div aria-hidden><ProductWindow donutRef={donutRef} /></div>
            </div>
            <span className="gb-arch" aria-hidden />
          </div>
          {/* the light on the window's edge (788:430): the spill over the window's top, the rim and its bands running out
              both ways from where the light landed, and the impact where it hits (with a brief splash as it lands) */}
          <div className="gb-front" aria-hidden>
            {light('spill')}
            {['l', 'r'].map((s) => (
              <span key={s} className={`gb-run is-${s}`}>
                <span className="gb-run-in"><img src={A('edge.webp')} width={LIGHT.edge[2]} height={LIGHT.edge[3]} alt="" draggable="false" /></span>
              </span>
            ))}
            {light('impact')}
            {light('impact', 'gb-splash')}
          </div>
        </div>
      </div>
    </section>
  )
}
