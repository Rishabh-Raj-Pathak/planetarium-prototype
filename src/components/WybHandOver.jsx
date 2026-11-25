import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import './what-you-get-back.css'
import './wyb-handover.css'
import { HANDOVER as STUDIES, TONES } from './wybHandover.js'
import { startStarSky } from './homeStars.js'
import { still, rng } from './audiencesData.js'

/* "What you get back", layout 1: "Hand it over" (Figma section 309:2, row "Layout 1: hand it over", Nov 25).
   What the section says: you hand over the thing you're about to launch, you get back a call you can act on, with the
   people's own words and the numbers behind it. Three beats, played by the scroll (desktop pins the section):
     0  You give it: the real creative (Washed's product card, two feed ads, their site) in front of the product's
        Overview, which waits behind it, soft and dim (the dashboard under an overlay, as in the references).
     1  They answer in their own words: live quotes pin onto the creative where they bite; the part they react to is
        marked like a highlighter swipe.
     2  You get back a call: the creative tucks into the dashboard's subject chip, the comments gather into its face
        pile, the blur lifts and the call, the split (alt-look donut) and "Do this first" land.
   The four studies are tabs with their creative as the thumbnail: the new creative grows out of its tab and the story
   replays. Dashboard look = product alt direction (EXTERNAL 1029:66807).
   Motion rules (animation.md): transform + opacity only; every move starts from where the thing is (computed style is
   read once per change, then a Web Animation runs to the target); exits are their own, shorter and accelerating; the
   blur is three static copies cross-faded on the compositor (§6.2), never an animated filter. */

const W = 1280, H = 900
const STEP_VH = 0.8 // pinned: scroll per beat, in screens
const EASE = {
  out: 'cubic-bezier(0.22, 1, 0.36, 1)', flight: 'cubic-bezier(0.45, 0, 0.15, 1)', travel: 'cubic-bezier(0.45, 0, 0.25, 1)',
  accel: 'cubic-bezier(0.4, 0, 1, 1)', pop: 'cubic-bezier(0.3, 1.4, 0.5, 1)', marker: 'cubic-bezier(0.3, 0.1, 0.5, 1)',
}

function bezier(x1, y1, x2, y2) {
  const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx
  const cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by
  const X = (t) => ((ax * t + bx) * t + cx) * t
  const Y = (t) => ((ay * t + by) * t + cy) * t
  const dX = (t) => (3 * ax * t + 2 * bx) * t + cx
  return (x) => {
    if (x <= 0) return 0
    if (x >= 1) return 1
    let t = x
    for (let i = 0; i < 8; i++) { const e = X(t) - x, d = dX(t); if (Math.abs(e) < 1e-5 || !d) break; t -= e / d }
    return Y(Math.min(1, Math.max(0, t)))
  }
}
const easeOut = bezier(0.22, 1, 0.36, 1)
const smooth = (x) => x * x * (3 - 2 * x)

function offsetIn(el, anc) {
  let x = 0, y = 0
  while (el && el !== anc) { x += el.offsetLeft; y += el.offsetTop; el = el.offsetParent }
  return { x, y }
}
const boxIn = (el, anc) => { const o = offsetIn(el, anc); return { x: o.x, y: o.y, w: el.offsetWidth, h: el.offsetHeight } }
const centre = (b) => ({ x: b.x + b.w / 2, y: b.y + b.h / 2 })

/* Move an element to a transform/opacity target from wherever it is right now (mid-flight included). The end state is
   written to style, so nothing is left attached when the animation finishes.
   Inside batch(), moves are queued: every "where is it now" is read first, then every write happens, so one beat costs
   one style recalc instead of one per element (a read after a write forces the whole page to recalc). */
let queue = null
function batch(fn) {
  queue = []
  try { fn() } finally {
    const q = queue
    queue = null
    const froms = q.map(([el]) => readNow(el))
    q.forEach(([el, tgt, opts], i) => applyMove(el, tgt, opts, froms[i]))
  }
}
function readNow(el) {
  const cs = getComputedStyle(el)
  return { transform: cs.transform === 'none' ? 'none' : cs.transform, opacity: cs.opacity }
}
function moveTo(el, tgt, opts = {}) {
  if (!el) return
  if (queue) { queue.push([el, tgt, opts]); return }
  applyMove(el, tgt, opts, readNow(el))
}
function applyMove(el, { transform, opacity }, { dur = 480, ease = EASE.out, delay = 0, frames } = {}, from) {
  el.getAnimations().forEach((a) => a.cancel())
  if (transform !== undefined) el.style.transform = transform
  if (opacity !== undefined) el.style.opacity = String(opacity)
  if (still()) return
  const to = { transform: transform ?? from.transform, opacity: opacity !== undefined ? String(opacity) : from.opacity }
  if (to.transform === from.transform && to.opacity === from.opacity) return
  const kf = frames ? frames(from, to) : [from, to]
  el.animate(kf, { duration: dur, delay, easing: ease, fill: 'backwards' })
}

// the three copies of the dashboard (sharp, a third soft, fully soft) and how much of each shows at softness k
const MID = 1 / 3
const weights = (k) => (k <= MID ? [1 - smooth(k / MID), smooth(k / MID), 0] : [0, (1 - k) / (1 - MID), (k - MID) / (1 - MID)])
const bright = (k) => 1 - 0.58 * k

function makeStars(w, h) {
  const r = rng(91), out = []
  const n = Math.round(((w * h) / (1440 * 900)) * 90)
  for (let i = 0; i < n; i++) {
    const x = r() * w, y = r() * h, q = r()
    const kind = q < 0.04 ? 2 : q < 0.2 ? 1 : 0
    const o = kind === 2 ? 0.7 + r() * 0.2 : kind === 1 ? 0.36 + r() * 0.2 : 0.12 + r() * 0.18
    out.push({ x, y, o, kind, far: kind === 0 && r() < 0.5, rgb: x < w / 2 ? '214,240,255' : '230,224,255' })
  }
  return out
}

/* ---------------- the creative: what they were shown ---------------- */
function Copy({ parts }) {
  return parts.map((p, i) => (typeof p === 'string' ? <span key={i}>{p}</span> : <mark key={i} className={`ho-mark is-${p.tone}`}><span>{p.m}</span></mark>))
}
function Creative({ c, leaving }) {
  const cls = leaving ? ' is-leaving' : ''
  if (c.kind === 'card') {
    return (
      <div className={`ho-cr ho-card${cls}`} style={{ left: c.x, top: c.y }} data-rot={c.rot}>
        <img className="ho-card-photo" src={c.photo} alt="" width="336" height="236" draggable="false" />
        <div className="ho-card-body">
          <div className="ho-card-rate"><span>★★★★★</span><span className="ho-dim">{c.rating}</span></div>
          <div className="ho-card-name">{c.name}</div>
          <p className="ho-card-what">{c.what}</p>
          <div className="ho-card-price"><mark className={`ho-mark is-${c.mark}`}><span>{c.price}</span></mark></div>
        </div>
      </div>
    )
  }
  if (c.kind === 'posts') {
    return c.posts.map((p, i) => (
      <div key={p.v} className={`ho-cr ho-post${cls}`} style={{ left: 352 + i * 304, top: 196 }} data-rot={p.rot}>
        <span className="ho-version">{p.v}</span>
        <div className="ho-post-card">
          <div className="ho-post-head">
            <span className="ho-post-brand">w.</span>
            <span className="ho-post-who"><b>washed.</b><span>Sponsored</span></span>
          </div>
          <div className="ho-post-photo">
            <img src={c.photo} alt="" width="272" height="272" draggable="false" />
            {p.badge && <span className="ho-post-badge">{p.badge}</span>}
          </div>
          <p className="ho-post-copy"><Copy parts={p.copy} /></p>
          <div className="ho-post-shop"><span>Shop now</span><span aria-hidden>›</span></div>
        </div>
      </div>
    ))
  }
  return (
    <div className={`ho-cr ho-site${cls}`} style={{ left: c.x, top: c.y }} data-rot={c.rot}>
      <div className="ho-site-bar"><span className="ho-site-dots"><i /><i /><i /></span><span className="ho-site-url">{c.url}</span></div>
      <div className="ho-site-page">
        <img src={c.shot} alt="" width="576" height="360" draggable="false" />
        {c.spots.map((s, i) => <i key={i} className={`ho-spot is-${s.tone}`} style={{ left: s.x, top: s.y, width: s.w, height: s.h }} />)}
      </div>
    </div>
  )
}

function Comment({ c, i, leaving }) {
  const left = c.side === 'left'
  return (
    <div className={`ho-cm is-${c.side}${leaving ? ' is-leaving' : ''}`} style={{ left: left ? c.ax + 12 - 280 : c.ax - 12, top: c.ay - 32 }} data-i={i}>
      <span className="ho-pin"><img src={c.face} alt="" width="28" height="28" draggable="false" /></span>
      <div className="ho-bubble">
        <div className="ho-bubble-who">
          {c.who ? <><span className="ho-dim">{c.who}</span><span style={{ color: c.outcome[1] }}>{c.outcome[0]}</span></> : <span className="ho-tint">{c.group}</span>}
        </div>
        <p>“{c.quote}”</p>
      </div>
    </div>
  )
}

/* ---------------- the dashboard (alt look) ---------------- */
const ICONS = { users: '/home/wyb/ui/users.svg', doc: '/home/wyb/ui/doc.svg', cal: '/home/wyb/ui/calendar.svg' }

function drawDonut(cv, segs, tick, t, focus = null) {
  const dpr = Math.min(2, window.devicePixelRatio || 1)
  const S = 196
  if (cv.width !== S * dpr) { cv.width = S * dpr; cv.height = S * dpr }
  const ctx = cv.getContext('2d')
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  ctx.clearRect(0, 0, S, S)
  const c = S / 2, R = 93, r = 77
  // matte track: lit from the upper left, sunk a touch
  ctx.save()
  ctx.shadowColor = 'rgba(0,0,0,0.45)'; ctx.shadowBlur = 12; ctx.shadowOffsetY = 4
  const tg = ctx.createLinearGradient(c - R, c - R, c + R, c + R)
  tg.addColorStop(0, '#3C3E44'); tg.addColorStop(0.55, '#28292D'); tg.addColorStop(1, '#1D1E21')
  ctx.beginPath(); ctx.arc(c, c, R, 0, Math.PI * 2); ctx.arc(c, c, r, 0, Math.PI * 2, true); ctx.fillStyle = tg; ctx.fill('evenodd')
  ctx.restore()
  ctx.beginPath(); ctx.arc(c, c, R - 0.5, Math.PI * 1.05, Math.PI * 1.95); ctx.strokeStyle = 'rgba(255,255,255,0.1)'; ctx.lineWidth = 1; ctx.stroke()
  // dotted inner ring, lit in each answer's colour as far as the sweep has gone
  const total = Math.PI * 2, start = -Math.PI / 2
  const spans = []
  let a = start
  for (const s of segs) { spans.push([a, a + s.p * total, s]); a += s.p * total }
  const sweep = start + t * total
  for (let i = 0; i < 72; i++) {
    const ang = start + (i / 72) * total
    const hit = spans.find(([a0, a1]) => ang >= a0 && ang < a1 && ang <= sweep)
    ctx.beginPath(); ctx.arc(c + Math.cos(ang) * 69, c + Math.sin(ang) * 69, 1, 0, Math.PI * 2)
    ctx.fillStyle = hit ? `${TONES[hit[2].tone].g[1]}80` : 'rgba(255,255,255,0.12)'
    ctx.fill()
  }
  // the answers: gradient arcs with a glow in their own colour
  const GAP = 0.03
  for (const [a0, a1, s] of spans) {
    if (sweep <= a0 + GAP) break
    ctx.globalAlpha = focus === null || segs[focus] === s ? 1 : 0.28
    const e = Math.min(a1 - GAP, sweep)
    if (e <= a0 + GAP) continue
    const tone = TONES[s.tone]
    const x0 = c + Math.cos(a0) * R, y0 = c + Math.sin(a0) * R, x1 = c + Math.cos(a1) * R, y1 = c + Math.sin(a1) * R
    const g = ctx.createLinearGradient(x0, y0, x1, y1)
    g.addColorStop(0, `${tone.g[0]}38`); g.addColorStop(0.45, `${tone.g[1]}bf`); g.addColorStop(0.8, tone.g[1]); g.addColorStop(1, tone.g[2])
    ctx.save()
    ctx.shadowColor = `${tone.g[1]}${tone.dim ? '30' : '73'}`; ctx.shadowBlur = 14
    ctx.beginPath(); ctx.arc(c, c, R, a0 + GAP, e); ctx.arc(c, c, r, e, a0 + GAP, true); ctx.closePath()
    ctx.fillStyle = g; ctx.fill()
    ctx.restore()
    ctx.beginPath(); ctx.arc(c, c, R - 0.75, a0 + GAP, e); ctx.strokeStyle = 'rgba(255,255,255,0.22)'; ctx.lineWidth = 1; ctx.stroke()
  }
  ctx.globalAlpha = 1
  // the line a version has to cross to be called the winner
  if (tick && t >= tick) {
    const ang = start + tick * total
    ctx.beginPath(); ctx.moveTo(c + Math.cos(ang) * (r - 6), c + Math.sin(ang) * (r - 6)); ctx.lineTo(c + Math.cos(ang) * (R + 6), c + Math.sin(ang) * (R + 6))
    ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 2; ctx.lineCap = 'round'; ctx.stroke()
  }
  // a few crisp pixel stars just outside the lit arcs (alt look)
  ctx.fillStyle = 'rgba(255,255,255,0.47)'
  for (const [x, y, f] of [[150, 168, 0.3], [158, 152, 0.28], [172, 138, 0.25], [24, 140, 0.7], [36, 158, 0.66], [76, 12, 0.95], [60, 20, 0.92]]) if (t >= f) ctx.fillRect(x, y, 2, 2)
}

function Donut({ d, play, focus = null }) {
  const cv = useRef(null)
  const num = useRef(null)
  const done = useRef(null) // the sweep has played for this study
  useEffect(() => {
    const el = cv.current
    if (!el) return
    const setNum = (k) => { if (num.current && d.centre.n !== undefined) num.current.textContent = `${Math.round(d.centre.n * k)}${d.centre.suffix || ''}` }
    // soft copies, the sharp copy at rest and reduced motion: the whole donut, the real figure
    if (!play || still()) { drawDonut(el, d.segs, d.tick, 1, focus); setNum(1); return }
    if (done.current === d) { drawDonut(el, d.segs, d.tick, 1, focus); return } // a hover after the sweep: redraw only
    let raf = 0
    const t0 = performance.now() + 260, dur = 1100
    const tick = (now) => {
      const u = Math.min(1, Math.max(0, (now - t0) / dur))
      const e = easeOut(u)
      drawDonut(el, d.segs, d.tick, e)
      setNum(e)
      if (u < 1) raf = requestAnimationFrame(tick)
      else done.current = d
    }
    drawDonut(el, d.segs, d.tick, 0); setNum(0)
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [d, play, focus])
  useEffect(() => { if (!play) done.current = null }, [play])
  return (
    <div className="ho-donut">
      <canvas ref={cv} width="196" height="196" style={{ width: 196, height: 196 }} aria-hidden />
      <div className="ho-donut-c">
        <span ref={num} className="ho-donut-n">{d.centre.text || `${d.centre.n}${d.centre.suffix || ''}`}</span>
        <span className="ho-donut-sub">{d.centre.sub}</span>
      </div>
    </div>
  )
}

function Dash({ s, kind, play, focus = null, onFocus }) {
  const d = s.dash
  const faces = s.comments.map((c) => c.face)
  while (faces.length < 3) faces.push(`/home/people/p${faces.length * 6 + 2}.webp`)
  return (
    <div className={`ho-win is-${kind}`} data-in={kind === 'sharp' ? (play ? 'true' : 'false') : 'true'} aria-hidden={kind !== 'sharp'}>
      <div className="ho-top">
        <div className="ho-crumbs"><span className="ho-dim">Tests</span><i>/</i><span className="ho-dim">{d.crumb}</span><i>/</i><b>{d.page}</b></div>
        <div className="ho-acts">
          <span className="ho-btn"><img src="/home/wyb/ui/restart.svg" alt="" width="14" height="14" />{d.run}<img src="/home/wyb/ui/chev-down.svg" alt="" width="12" height="12" /></span>
          <span className="ho-btn"><img src="/home/wyb/ui/compare.svg" alt="" width="14" height="14" />Compare</span>
          <img className="ho-more" src="/home/wyb/ui/dots.svg" alt="" width="16" height="16" />
        </div>
      </div>
      <div className="ho-tabsrow">
        <div className="ho-tabs">{d.tabs.map((t, i) => <span key={t} className={i === 0 ? 'is-on' : ''}>{t}</span>)}</div>
        <div className="ho-chips">
          {d.chips.map(([ic, label]) => (
            ic === 'thumb'
              ? <span key={label} className="ho-chip is-subject"><span className={`ho-chip-thumb ${kind === 'sharp' ? '' : 'is-slot'}`}>{kind === 'sharp' && <img src={s.thumb} alt="" width="16" height="16" />}</span>{label}</span>
              : <span key={label} className="ho-chip"><img src={ICONS[ic]} alt="" width="14" height="14" />{label}</span>
          ))}
        </div>
      </div>
      <div className="ho-hero">
        <div className="ho-answer">
          <div className="ho-hl">
            <h3 className="ho-in" style={{ '--d': '0ms' }}>{d.headline}</h3>
            <p className="ho-in" style={{ '--d': '70ms' }}>{d.why}</p>
          </div>
          <div className="ho-asked ho-in" style={{ '--d': '140ms' }}><span className="ho-asked-k"><img src="/home/wyb/ui/chat.svg" alt="" width="14" height="14" />Asked</span><span>{d.asked}</span></div>
          <div className="ho-groups">
            <span className="ho-faces">{faces.slice(0, 3).map((f, i) => <img key={i} className="ho-face" src={f} alt="" width="20" height="20" style={{ '--d': `${520 + i * 60}ms` }} />)}</span>
            <span className="ho-in" style={{ '--d': '700ms' }}><span className="ho-bright">{d.groups[0]}</span> <span className="ho-dim">{d.groups[1]}</span></span>
          </div>
        </div>
        <div className="ho-split">
          <div className={`ho-legend ${focus !== null ? 'is-focus' : ''}`} onPointerLeave={() => onFocus?.(null)}>
            {d.segs.map((g, i) => (
              <div key={g.label} className={`ho-leg ho-in ${focus === i ? 'is-focus' : ''}`} style={{ '--d': `${360 + i * 90}ms` }}
                onPointerEnter={(e) => { if (e.pointerType !== 'touch') onFocus?.(i) }}>
                <i className="ho-sw" style={{ backgroundImage: `linear-gradient(135deg, ${TONES[g.tone].g[0]}99 14%, ${TONES[g.tone].g[1]}f2 57%, ${TONES[g.tone].g[2]} 86%)` }} />
                <span className="ho-leg-t"><b>{g.label}</b><span><span style={{ color: TONES[g.tone].text }}>{g.v}</span>{g.extra && <span className="ho-dim"> {g.extra}</span>}</span></span>
              </div>
            ))}
          </div>
          <Donut d={d} play={kind === 'sharp' ? play : false} focus={kind === 'sharp' ? focus : null} />
        </div>
      </div>
      <div className="ho-next">
        <div className="ho-ncard is-first ho-lift">
          <img className="ho-ncard-art" src="/home/wyb/card-art.webp" alt="" width="485" height="158" />
          <div className="ho-ncard-text">
            <span className="ho-nchip is-blue"><img src="/home/wyb/ui/bulb-blue.svg" alt="" width="12" height="12" />Do this first</span>
            <div className="ho-ncard-body"><b>{d.first.title}</b><span>{d.first.sub}</span></div>
            <span className="ho-nbtn">{d.first.action}</span>
          </div>
          <span className="ho-copy"><img src="/home/wyb/ui/copy.svg" alt="" width="12" height="12" /></span>
        </div>
        <div className="ho-ncard ho-lift is-second">
          <div className="ho-ncard-text">
            <span className="ho-nchip"><img src="/home/wyb/ui/bulb.svg" alt="" width="12" height="12" />Next up</span>
            <div className="ho-ncard-body"><b>{d.next.title}</b><span>{d.next.sub}</span></div>
            <span className="ho-nbtn">{d.next.action}</span>
          </div>
          <span className="ho-copy"><img src="/home/wyb/ui/copy.svg" alt="" width="12" height="12" /></span>
        </div>
      </div>
      <div className="ho-peek"><b>{d.peek[0]}</b><span>{d.peek[1]}</span></div>
    </div>
  )
}

/* ---------------- the section ---------------- */
export default function WybHandOver({ onAsk, switcher }) {
  const rootRef = useRef(null)
  const canvasRef = useRef(null)
  const skyRef = useRef(null)
  const stackRef = useRef(null)
  const layerRefs = useRef([])
  const frontRef = useRef(null)
  const backRef = useRef(null)
  const parReset = useRef(null)
  const [focus, setFocus] = useState(null)
  const [study, setStudy] = useState(0)
  const [dashStudy, setDashStudy] = useState(0) // the dashboard swaps a beat later, once it is soft
  const [stage, setStage] = useState(0)
  const [leaving, setLeaving] = useState(null) // the previous study's creative and comments, on their way out
  const [cap, setCap] = useState({ key: '0-0', words: STUDIES[0].caption[0], prev: null })
  const [mode, setMode] = useState({ pinned: false, s: 1, vh: 0, narrow: false })
  const [seen, setSeen] = useState(false)
  const stageRef = useRef(0)
  const studyRef = useRef(0)
  const kAnim = useRef({ k0: 1, k1: 1, t0: 0, dur: 1, delay: 0 })
  const seq = useRef({ timers: [], from: -1 })
  const fromTab = useRef(null)
  const scrollStage = useRef(0)

  const clearSeq = () => { seq.current.timers.forEach(clearTimeout); seq.current.timers = []; seq.current.from = -1 }

  // ---- the blur: three copies, the softness k pre-sampled into keyframes (no frame loop, no animated filter) ----
  const softTo = useCallback((k1, { dur = 680, delay = 0 } = {}) => {
    const A = kAnim.current, now = performance.now()
    const u = Math.min(1, Math.max(0, (now - A.t0 - A.delay) / A.dur))
    const k0 = A.k0 + (A.k1 - A.k0) * easeOut(u)
    kAnim.current = { k0, k1, t0: now, dur, delay }
    const layers = layerRefs.current
    const N = 16
    layers.forEach((el, li) => {
      if (!el) return
      el.getAnimations().forEach((a) => a.cancel())
      const op = (k) => (weights(k)[li] * bright(k)).toFixed(4)
      el.style.opacity = op(k1)
      if (still() || Math.abs(k1 - k0) < 0.001) return
      const kf = []
      for (let i = 0; i <= N; i++) kf.push({ opacity: op(k0 + (k1 - k0) * easeOut(i / N)), offset: i / N })
      el.animate(kf, { duration: dur, delay, easing: 'linear', fill: 'backwards' })
    })
  }, [])

  // ---- the choreography between beats: what moves where, for one beat (run inside batch(), see play) ----
  const playMoves = (to, from, cv) => {
    const crs = [...cv.querySelectorAll('.ho-cr:not(.is-leaving)')]
    const cms = [...cv.querySelectorAll('.ho-cm:not(.is-leaving)')]
    const sharp = cv.querySelector('.ho-win.is-sharp')
    const thumb = sharp?.querySelector('.ho-chip-thumb')
    const faces = sharp ? [...sharp.querySelectorAll('.ho-face')] : []
    const restT = (el) => (to === 0 ? `rotate(${+el.dataset.rot || 0}deg)` : 'none')

    if (to < 2) {
      // the creative is out front (coming back out of the chip if it was tucked in)
      crs.forEach((el, i) => moveTo(el, { transform: restT(el), opacity: 1 }, from === 2
        ? { dur: 640, ease: EASE.out, delay: i * 60, frames: (f, t) => [f, { opacity: 1, offset: 0.3 }, t] }
        : { dur: 620, ease: EASE.out }))
      softTo(1, { dur: from === 2 ? 420 : 680 })
      moveTo(stackRef.current, { transform: 'translateY(16px) scale(0.985)' }, { dur: 620, ease: EASE.out })
      cms.forEach((el, i) => {
        const pin = el.querySelector('.ho-pin'), bub = el.querySelector('.ho-bubble')
        const left = el.classList.contains('is-left')
        if (to === 1) {
          const d = (from === 0 ? 280 : 120) + i * 260
          moveTo(pin, { transform: 'none', opacity: 1 }, { dur: 420, ease: EASE.pop, delay: d })
          moveTo(bub, { transform: 'none', opacity: 1 }, { dur: 460, ease: EASE.out, delay: d + 120 })
        } else {
          moveTo(pin, { transform: 'scale(0.6)', opacity: 0 }, { dur: 160, ease: EASE.accel })
          moveTo(bub, { transform: `translateX(${left ? 8 : -8}px)`, opacity: 0 }, { dur: 140, ease: EASE.accel })
        }
      })
      cv.querySelectorAll('.ho-cr:not(.is-leaving) .ho-spot').forEach((m, i) => {
        if (to === 1) moveTo(m, { transform: 'none', opacity: 1 }, { dur: 520, ease: EASE.out, delay: 240 + i * 180 })
        else moveTo(m, { transform: 'scale(0.98)', opacity: 0 }, { dur: 160, ease: EASE.accel })
      })
      return
    }

    // to 2: the comments gather into the face pile, the creative tucks into the subject chip, the blur lifts
    cms.forEach((el, i) => {
      const pin = el.querySelector('.ho-pin'), bub = el.querySelector('.ho-bubble')
      moveTo(bub, { transform: 'translateY(-4px)', opacity: 0 }, { dur: 160, ease: EASE.accel, delay: i * 40 })
      const face = faces[i % Math.max(1, faces.length)]
      if (face && pin) {
        const pc = centre(boxIn(pin, cv)), fc = centre(boxIn(face, cv))
        moveTo(pin, { transform: `translate(${(fc.x - pc.x).toFixed(1)}px, ${(fc.y - pc.y).toFixed(1)}px) scale(${(20 / 32).toFixed(3)})`, opacity: 0 },
          { dur: 640, ease: EASE.travel, delay: 60 + i * 70, frames: (f, t) => [f, { opacity: f.opacity, offset: 0.78 }, t] })
      } else moveTo(pin, { opacity: 0 }, { dur: 160, ease: EASE.accel })
    })
    if (thumb) {
      const tc = centre(boxIn(thumb, cv))
      crs.forEach((el, i) => {
        const b = { x: el.offsetLeft, y: el.offsetTop, w: el.offsetWidth, h: el.offsetHeight }
        const c = centre(b)
        const k = 16 / b.w
        moveTo(el, { transform: `translate(${(tc.x - c.x).toFixed(1)}px, ${(tc.y - c.y).toFixed(1)}px) scale(${k.toFixed(4)})`, opacity: 0 },
          { dur: 780, ease: EASE.flight, delay: 120 + i * 70, frames: (f, t) => [f, { opacity: f.opacity, offset: 0.72 }, t] })
      })
    }
    cv.querySelectorAll('.ho-cr:not(.is-leaving) .ho-spot').forEach((m) => moveTo(m, { opacity: 0 }, { dur: 200, ease: EASE.accel }))
    softTo(0, { dur: 720, delay: 180 })
    moveTo(stackRef.current, { transform: 'none' }, { dur: 760, ease: EASE.out, delay: 180 })
  }

  // one beat: all reads first, then all writes
  const play = useCallback((to, from) => {
    const cv = canvasRef.current
    if (!cv) return
    // all reads (where things are) first, all writes after: see batch()
    batch(() => playMoves(to, from, cv))
    // the highlighter marks are a class change, after the batch so they don't force a recalc between reads
    cv.querySelectorAll('.ho-cr:not(.is-leaving) .ho-mark').forEach((m, i) => { m.style.transitionDelay = to === 1 ? `${240 + i * 180}ms` : '0ms'; m.classList.toggle('is-on', to === 1) })
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  // run the beat whenever the stage changes (and lay out the start pose on mount)
  const lastStage = useRef(-1)
  useLayoutEffect(() => {
    const from = lastStage.current
    lastStage.current = stage
    stageRef.current = stage
    if (from === stage) return
    if (stage === 2) parReset.current?.()
    play(stage, from < 0 ? 0 : from)
  }, [stage, play])
  useEffect(() => { if (stage !== 2) setFocus(null) }, [stage]) // eslint-disable-line react-hooks/set-state-in-effect

  /* depth while the creative is out front: it leans a few px toward the pointer, the product behind drifts the other
     way (frame-rate independent follow, one short loop that stops once it has caught up). Mouse only. */
  useEffect(() => {
    const root = rootRef.current, front = frontRef.current, back = backRef.current
    if (!root || !front || !back || still()) return
    const st = { x: 0, y: 0, tx: 0, ty: 0, raf: 0, last: 0 }
    const write = () => {
      const rest = !st.x && !st.y
      front.style.transform = rest ? '' : `translate3d(${(st.x * 8).toFixed(2)}px, ${(st.y * 6).toFixed(2)}px, 0)`
      back.style.transform = rest ? '' : `translate3d(${(st.x * -4).toFixed(2)}px, ${(st.y * -3).toFixed(2)}px, 0)`
    }
    const loop = (now) => {
      const dt = Math.min(0.1, (now - (st.last || now)) / 1000)
      st.last = now
      const k = 1 - Math.exp(-dt / 0.18)
      st.x += (st.tx - st.x) * k; st.y += (st.ty - st.y) * k
      if (Math.abs(st.tx - st.x) + Math.abs(st.ty - st.y) > 0.002) { write(); st.raf = requestAnimationFrame(loop) }
      else { st.x = st.tx; st.y = st.ty; st.raf = 0; st.last = 0; write() }
    }
    const kick = () => { if (!st.raf) st.raf = requestAnimationFrame(loop) }
    const move = (e) => {
      if (e.pointerType === 'touch') return
      if (stageRef.current === 2) { if (st.tx || st.ty) { st.tx = 0; st.ty = 0; kick() } return }
      const r = canvasRef.current.getBoundingClientRect()
      st.tx = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width - 0.5) * 2))
      st.ty = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height - 0.5) * 2))
      kick()
    }
    const leave = () => { st.tx = 0; st.ty = 0; kick() }
    parReset.current = leave
    root.addEventListener('pointermove', move)
    root.addEventListener('pointerleave', leave)
    return () => { root.removeEventListener('pointermove', move); root.removeEventListener('pointerleave', leave); cancelAnimationFrame(st.raf); parReset.current = null }
  }, [])

  // a new study: its creative grows out of its tab, the last one steps back
  useLayoutEffect(() => {
    studyRef.current = study
    const cv = canvasRef.current
    if (!cv || fromTab.current === null) return
    const tabThumb = cv.querySelector(`.ho-tab[data-k="${study}"] .ho-tab-thumb`)
    fromTab.current = null
    const tb = tabThumb ? centre(boxIn(tabThumb, cv)) : null
    const crs = [...cv.querySelectorAll('.ho-cr:not(.is-leaving)')]
    crs.forEach((el, i) => {
      const b = { x: el.offsetLeft, y: el.offsetTop, w: el.offsetWidth, h: el.offsetHeight }
      const c = centre(b)
      if (!tb || still()) return
      const start = `translate(${(tb.x - c.x).toFixed(1)}px, ${(tb.y - c.y).toFixed(1)}px) scale(${(24 / b.w).toFixed(4)})`
      el.getAnimations().forEach((a) => a.cancel())
      const end = stageRef.current === 0 ? `rotate(${+el.dataset.rot || 0}deg)` : 'none'
      el.style.transform = end; el.style.opacity = '1'
      el.animate([{ transform: start, opacity: 0.2 }, { opacity: 1, offset: 0.25 }, { transform: end, opacity: 1 }], { duration: 720, delay: i * 70, easing: EASE.flight, fill: 'backwards' })
    })
    // comments of the new study wait for their beat
    cv.querySelectorAll('.ho-cm:not(.is-leaving)').forEach((el) => {
      const pin = el.querySelector('.ho-pin'), bub = el.querySelector('.ho-bubble')
      if (stageRef.current === 1) {
        moveTo(pin, { transform: 'scale(0.6)', opacity: 0 }, { dur: 1 }); moveTo(bub, { transform: 'translateX(8px)', opacity: 0 }, { dur: 1 })
      }
    })
    if (stageRef.current === 1) requestAnimationFrame(() => play(1, 0))
  }, [study, play])

  // ---- caption: words leave (140 ms, accelerating), then the next ones rise ----
  useEffect(() => {
    const key = `${study}-${stage}`
    if (key === cap.key) return
    const words = STUDIES[study].caption[stage]
    setCap((c) => ({ key, words, prev: c.words })) // eslint-disable-line react-hooks/set-state-in-effect
    const t = setTimeout(() => setCap((c) => (c.key === key ? { ...c, prev: null } : c)), 160)
    return () => clearTimeout(t)
  }, [study, stage]) // eslint-disable-line react-hooks/exhaustive-deps

  // ---- layout: pinned on desktop; the 1280x900 frame scales to fit ----
  useEffect(() => {
    const root = rootRef.current
    if (!root) return
    const measure = () => {
      const scroller = root.closest('.hm-root')
      const vw = scroller ? scroller.clientWidth : window.innerWidth
      const vh = scroller ? scroller.clientHeight : window.innerHeight
      const narrow = vw < 1100
      const pinned = !narrow && vh >= 640 && !still() && !!root.closest('.hm-root:not(.is-phone)')
      const s = narrow ? Math.min(1, vw / W) : Math.min(1, vh / H, (vw - 16) / W)
      setMode((m) => (m.pinned === pinned && m.vh === vh && m.narrow === narrow && Math.abs(m.s - s) < 0.001 ? m : { pinned, s, vh, narrow }))
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(root.closest('.hm-root') || document.documentElement)
    return () => ro.disconnect()
  }, [])

  // pinned: the scroll through the section plays the three beats (back goes back)
  useEffect(() => {
    const root = rootRef.current
    if (!root || !mode.pinned) return
    const scroller = root.closest('.hm-root')
    if (!scroller) return
    let raf = 0
    const read = () => {
      raf = 0
      const vh = scroller.clientHeight
      const top = root.getBoundingClientRect().top - scroller.getBoundingClientRect().top
      const span = root.offsetHeight - vh
      const p = Math.min(1, Math.max(0, -top / span))
      const k = p < 0.3 ? 0 : p < 0.66 ? 1 : 2
      if (k === scrollStage.current) return
      scrollStage.current = k
      // the reader scrolled into another beat: that wins over a replay in progress
      if (seq.current.timers.length) clearSeq()
      setStage(k)
    }
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(read) }
    scroller.addEventListener('scroll', onScroll, { passive: true })
    read()
    return () => { scroller.removeEventListener('scroll', onScroll); cancelAnimationFrame(raf) }
  }, [mode.pinned])

  // the reviewers' layout chip sits where the sticky nav passes: it steps out of the way (any mode, no re-render)
  useEffect(() => {
    const root = rootRef.current
    const scroller = root?.closest('.hm-root')
    if (!root || !scroller) return
    let raf = 0
    const read = () => { raf = 0; root.classList.toggle('is-docked', root.getBoundingClientRect().top - scroller.getBoundingClientRect().top < 80) }
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(read) }
    scroller.addEventListener('scroll', onScroll, { passive: true })
    read()
    return () => { scroller.removeEventListener('scroll', onScroll); cancelAnimationFrame(raf) }
  }, [])

  // the story for one study on a clock: from the creative to the call (a tab click, or not pinned)
  const replay = useCallback((startAt = 0) => {
    clearSeq()
    if (still()) { setStage(2); return }
    const t = seq.current.timers
    setStage(startAt)
    if (startAt < 1) t.push(setTimeout(() => setStage(1), 1500))
    t.push(setTimeout(() => { setStage(2); seq.current.timers = [] }, startAt < 1 ? 3900 : 2400))
  }, [])

  // not pinned: play once when it comes into view
  useEffect(() => {
    const root = rootRef.current
    if (!root || mode.pinned) return
    let done = false
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting || done) return
      done = true; setSeen(true)
      replay(0)
    }, { threshold: 0.35 })
    io.observe(root)
    return () => io.disconnect()
  }, [mode.pinned, replay])

  const pick = (k) => {
    if (k === studyRef.current) { if (stageRef.current === 2) replay(0); return }
    const prev = studyRef.current
    const wasTucked = stageRef.current === 2
    fromTab.current = k
    setLeaving(wasTucked ? null : prev)
    setTimeout(() => setLeaving(null), 220)
    setStudy(k)
    if (wasTucked || !mode.pinned) {
      replay(0)
      setTimeout(() => setDashStudy(k), 300) // once the dashboard has gone soft
    } else setDashStudy(k)
  }

  // ---- own sky inside the pin (the page sky stops where this section starts, Home.jsx PageStars) ----
  useEffect(() => {
    const host = skyRef.current, root = rootRef.current
    if (!host || !root) return
    const pointer = { x: 0, y: 0, on: false }
    let sky = null, key = '', visible = false, timer = 0
    const build = () => {
      const w = host.clientWidth, h = host.clientHeight
      if (!w || !h || `${w}x${h}` === key) return
      key = `${w}x${h}`
      sky?.stop()
      sky = startStarSky(host, { stars: makeStars(w, h), w, h, pointer, still: still() })
      sky.pause(!visible)
    }
    const ro = new ResizeObserver(() => { clearTimeout(timer); timer = setTimeout(build, sky ? 240 : 0) })
    ro.observe(host)
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; sky?.pause(!visible) })
    io.observe(root)
    const move = (e) => { if (e.pointerType === 'touch') return; const r = host.getBoundingClientRect(); pointer.x = e.clientX - r.left; pointer.y = e.clientY - r.top; pointer.on = true }
    const out = () => { pointer.on = false }
    root.addEventListener('pointermove', move)
    root.addEventListener('pointerleave', out)
    return () => { ro.disconnect(); io.disconnect(); clearTimeout(timer); root.removeEventListener('pointermove', move); root.removeEventListener('pointerleave', out); sky?.stop() }
  }, [])

  useEffect(() => () => clearSeq(), [])

  // decode every study's pictures at idle, so a tab switch never waits on an image
  useEffect(() => {
    const urls = STUDIES.flatMap((st) => [`/home/wyb/dash-${st.id}-soft.webp`, `/home/wyb/dash-${st.id}-mid.webp`, st.thumb,
      st.creative.photo, st.creative.shot, ...st.comments.map((c) => c.face)]).filter(Boolean)
    const go = () => [...new Set(urls)].forEach((u) => { const i = new Image(); i.src = u; i.decode?.().catch(() => {}) })
    const id = window.requestIdleCallback ? window.requestIdleCallback(go, { timeout: 2000 }) : setTimeout(go, 600)
    return () => (window.cancelIdleCallback ? window.cancelIdleCallback(id) : clearTimeout(id))
  }, [])

  const s = STUDIES[study]
  const ds = STUDIES[dashStudy]
  const lv = leaving === null ? null : STUDIES[leaving]
  const stepPx = mode.vh ? Math.round(mode.vh * STEP_VH) : 0
  const frameH = mode.pinned ? undefined : Math.round(H * mode.s)

  return (
    <section
      ref={rootRef}
      className={`wb-root ho-root ${mode.pinned ? 'is-pinned' : ''} ${mode.narrow ? 'is-narrow' : 'is-wide'} ${seen ? 'is-seen' : ''}`}
      style={mode.pinned ? { height: mode.vh + 2 * stepPx, '--s': mode.s } : { '--s': mode.s }}
    >
      {switcher && <div className="ho-switch">{switcher}</div>}
      <div className="wb-pin ho-pin-box" style={frameH ? { height: frameH } : undefined}>
        <div ref={skyRef} className="wb-sky" aria-hidden />
        <div ref={canvasRef} className="ho-canvas" data-stage={stage} style={{ '--s': mode.s }}>
          <header className="ho-header">
            <h2 className="ho-heading">What you get back</h2>
            <div className="ho-studies" role="tablist" aria-label="Studies">
              {STUDIES.map((st, i) => (
                <button key={st.id} type="button" role="tab" aria-selected={i === study} data-k={i} className={`ho-tab ${i === study ? 'is-on' : ''}`} onClick={() => pick(i)}>
                  <img className="ho-tab-thumb" src={st.thumb} alt="" width="24" height="24" draggable="false" />
                  <span>{st.tab}</span>
                </button>
              ))}
            </div>
          </header>

          {/* the product, behind: three copies of the same Overview cross-faded: the live one and two baked blurs (a third
              soft, soft; tools/bake-wyb.mjs bakes them from the live one, re-run it after changing the dashboard) */}
          <div ref={backRef} className="ho-par">
          <div className="ho-dash" aria-hidden={stage < 2}>
            <div ref={stackRef} className="ho-stack" style={{ transform: 'translateY(16px) scale(0.985)' }}>
              <div ref={(el) => { layerRefs.current[2] = el }} className="ho-layer is-soft" style={{ opacity: bright(1) }}><img className="ho-bake" src={`/home/wyb/dash-${ds.id}-soft.webp`} alt="" width="1280" height="800" draggable="false" /></div>
              <div ref={(el) => { layerRefs.current[1] = el }} className="ho-layer is-mid" style={{ opacity: 0 }}><img className="ho-bake" src={`/home/wyb/dash-${ds.id}-mid.webp`} alt="" width="1280" height="800" draggable="false" /></div>
              <div ref={(el) => { layerRefs.current[0] = el }} className="ho-layer is-sharp-l" style={{ opacity: 0 }}><Dash s={ds} kind="sharp" play={stage === 2} focus={focus} onFocus={setFocus} /></div>
            </div>
          </div>
          </div>

          {/* what they were shown, and what they said about it */}
          <div ref={frontRef} className="ho-par is-front">
          {lv && <Creative key={`l${lv.id}`} c={lv.creative} leaving />}
          <Creative key={s.id} c={s.creative} />
          {lv && stage === 1 && lv.comments.map((c, i) => <Comment key={`l${lv.id}${i}`} c={c} i={i} leaving />)}
          {s.comments.map((c, i) => <Comment key={`${s.id}${i}`} c={c} i={i} />)}
          </div>

          <div className="ho-caption" aria-live="polite">
            <div className="ho-steps" aria-hidden>{[0, 1, 2].map((i) => <i key={i} className={i <= stage ? 'is-on' : ''}><b /></i>)}</div>
            <div className="ho-words">
              {cap.prev && <div className="ho-words-in is-out" key={`p${cap.key}`}><b>{cap.prev[0]}</b><span>{cap.prev[1]}</span></div>}
              {!cap.prev && <div className="ho-words-in" key={cap.key}><b>{cap.words[0]}</b><span>{cap.words[1]}</span></div>}
            </div>
          </div>
          <button type="button" className="wb-cta ho-cta" onClick={() => onAsk?.()}>
            <span className="wb-cta-flow" aria-hidden><span /></span>
            <span>Full report</span>
            <span className="wb-cta-arrow" aria-hidden>↗</span>
          </button>
        </div>
      </div>
    </section>
  )
}
