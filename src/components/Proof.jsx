import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import './proof.css'
import { bezier } from './tripEase.js'
import { AXIS, GLOBE, surface, startProofMotion } from './proofMotion.js'
import FrameSky from './FrameSky.jsx'

/* "Proof", the landing page's fifth section (Figma website file, frame 961:694 in Desktop - 1, Dec 10).
   After "why teams test" the visitor asks: how do I know it's right? One real story with a before and after:
   the forecast planet (what Planetarium said before Amazon's Prime Big Deal Days) and the result planet (what real
   shoppers did, from Numerator), on one tilted orbit around the Planetarium planet. Two more checks hang from the
   orbit. Every figure is from askplanetarium.com/accuracy.

   Motion (transform and opacity only, once per visit; reduced motion shows the end frame):
   - the forecast planet is seen: it rises in, its crowd arrives face by face, 53.2% counts up, the far light comes
     on along the orbit, and the two checks light where they join it and their beams climb to their callouts
   - the result planet is seen: the near light runs in front of it, the Planetarium planet's halo comes on, and 54%
     counts up (Fitts and peak-end: the answer is the last and biggest thing on the page so far)
   While it's on screen (proofMotion.js): the planets turn on their axis, and the orbit leans toward the pointer the way
   the orbit section's plane does.
   Glows are Figma's own layers, baked to WebP (tools/bake-svg.mjs) so no blur runs live.
   Narrow windows (<= 1000) stack the planets; their glows fade inside the screen or end on its edge. */

const A = (f) => `/home/proof/${f}`
const cx = (...c) => c.filter(Boolean).join(' ')
// Dec 11: the frame is 1496 tall; everything but the sky and the header sits 24 lower (proof.css)
const W = 1440, H = 1496
const EASE = bezier(0.25, 0.55, 0.3, 1) // --gb-arrive: figures that count up
const still = () => !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

// the frame's stars (961:695): x, y, alpha. FrameSky repeats them a frame to each side so wide screens see the sky run on.
const STARS = [[120,300,.2],[260,236,.12],[392,330,.32],[610,250,.12],[700,388,.2],[820,300,.5],[560,820,.2],[680,700,.12],[790,860,.32],[300,860,.2],[140,820,.12],[1392,300,.2],[1400,860,.32],[980,404,.12],[1040,224,.2],[1252,228,.12],[36,780,.2],[1404,740,.32],[1392,770,.12],[24,790,.32],[300,980,.12],[1180,1000,.2],[720,1010,.12],[52,700,.2],[1396,660,.12],[200,1120,.2],[560,1176,.12],[1020,1180,.2],[1404,1096,.12],[880,1200,.12],[96,1188,.32],[448,1368,.2],[274,1312,.2],[274,1332,.5],[632,1368,.32],[1084,1428,.12],[469,1452,.2],[1337,1462,.5],[909,1470,.32],[637,1478,.2]]
// the crowd 994:710 (simulated US shoppers): x, y, size, on a curved line
const CROWD = [[0,2,28],[40,10,34],[86,14,38],[136,16,40],[188,14,38],[238,10,34],[284,2,28]]
// the two checks hanging from the orbit (970:695, 970:704): the beam's x (1px wide, from y 358), the joint's y where
// it meets the orbit, where the beam's white fades to ice (its gradient stops, %), and the joint's light (1033:703 /
// 1033:709 baked): its box from the joint, and the joint inside it
const CHECKS = [
  { x: 867, node: 574, stops: [26.9, 70.5, 89], joint: { src: 'joint-1.webp', w: 119, h: 61, at: [43.486, 43.255], top: -43 },
    value: 'Right 87 times in 100', context: 'when it calls a winner, across 1,500 real headline A/B tests' },
  { x: 1107, node: 520, stops: [35.8, 60.2, 84.9], joint: { src: 'joint-2.webp', w: 119, h: 52, at: [43.234, 42.573], top: -43 },
    value: '15 to 27% less error', context: 'than six AI models on their own, across 421 YouTube videos' },
]
const ACCURACY = 'https://askplanetarium.com/accuracy'

// A Figma layer whose export is bigger than its box (glows, shadows): the box, then the export spilling past it by
// [top, right, bottom, left] percent of the box, the way get_design_context places it
function Spill({ className, box: [x, y, w, h], spill = [0, 0, 0, 0], src }) {
  const [t, r, b, l] = spill
  return (
    <span className={cx('pf-spill', className)} style={{ left: x, top: y, width: w, height: h }}>
      <span className="pf-spill-in" style={{ top: `${-t}%`, right: `${-r}%`, bottom: `${-b}%`, left: `${-l}%` }}>
        <img src={A(src)} alt="" draggable="false" />
      </span>
    </span>
  )
}

// A figure that counts up: the end figure holds the width and is what screen readers and copy get; the count is
// drawn over it
function Count({ text, cRef, className }) {
  return (
    <span className={cx('pf-count', className)}>
      <span className="pf-count-end">{text}</span>
      <span className="pf-count-run" aria-hidden ref={cRef}>{text}</span>
    </span>
  )
}
function runCount(el, to, { decimals = 0, delay = 0, dur = 900 } = {}) {
  if (!el) return () => {}
  let raf = 0
  const t0 = performance.now() + delay
  const end = `${to.toFixed(decimals)}%`
  el.textContent = `${(0).toFixed(decimals)}%`
  const tick = (now) => {
    const p = Math.min(1, Math.max(0, (now - t0) / dur))
    el.textContent = `${(to * EASE(p)).toFixed(decimals)}%`
    if (p < 1) raf = requestAnimationFrame(tick)
  }
  raf = requestAnimationFrame(tick)
  return () => { cancelAnimationFrame(raf); el.textContent = end }
}

const Mark = ({ s }) => <img className="pf-mark" src={A(`mark-${s}.svg`)} width={s} height={s} alt="" draggable="false" />

// the planet's glass: the light under it, the body with its rim, then its surface: the meridians and the specks on a
// sphere around the tilted axis, drawn here as the frame has them and turned by proofMotion.js
function Globe({ k, under, underSpill, bodySpill }) {
  const { size, A: R, peak } = GLOBE[k], c = size / 2
  const pose = surface(k)
  return (
    <>
      <Spill className="pf-under" box={under} spill={underSpill} src={`${k}-under-glow.webp`} />
      <Spill className="pf-body" box={[0, 0, size, size]} spill={bodySpill} src={`${k}-body.webp`} />
      <svg className="pf-surface" data-globe={k} width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden>
        <defs>
          {/* the meridians are lit only on the lower half, toward the light under the planet */}
          <linearGradient id={`pf-meridian-${k}`} gradientUnits="userSpaceOnUse" x1="0" y1={-R} x2="0" y2={R}>
            <stop stopColor="#7FE0FF" stopOpacity="0" />
            <stop offset="0.56" stopColor="#7FE0FF" stopOpacity="0" />
            <stop offset="0.86" stopColor="#7FE0FF" stopOpacity={peak[0]} />
            <stop offset="1" stopColor="#7FE0FF" stopOpacity={peak[1]} />
          </linearGradient>
          <clipPath id={`pf-glass-${k}`}><circle cx={c} cy={c} r={c} /></clipPath>
        </defs>
        <g clipPath={`url(#pf-glass-${k})`}>
          <g transform={`translate(${c} ${c}) rotate(${AXIS})`}>
            {pose.meridians.map((m, i) => <path key={i} className="pf-meridian" d={m.d} opacity={m.o} stroke={`url(#pf-meridian-${k})`} />)}
            {pose.specks.map((p, i) => <circle key={i} className="pf-speck" cx={p.x} cy={p.y} r="1" opacity={p.o} />)}
          </g>
        </g>
      </svg>
    </>
  )
}

function Forecast({ shareRef }) {
  return (
    <div className="pf-planet pf-forecast">
      <Globe k="f" under={[68, 436, 344, 72]} underSpill={[33.33, 6.98, 33.33, 6.98]} bodySpill={[9.17, 13.33, 17.5, 13.33]} />
      {/* content 979:721 */}
      <div className="pf-content">
        <div className="pf-sender">
          <span className="pf-sender-row"><Mark s={16} /><span className="pf-title">The forecast</span></span>
          <span className="pf-meta">Locked Oct 2, before the sale</span>
        </div>
        <div className="pf-crowd" aria-hidden>
          {CROWD.map(([x, y, s], i) => (
            <span key={i} className="pf-person" style={{ left: x, top: y, width: s, height: s, '--i': i }}>
              <img src={A(`face-${i + 1}.png`)} width={s} height={s} alt="" draggable="false" />
            </span>
          ))}
        </div>
        <div className="pf-question">
          <span className="pf-asked">Asked simulated US shoppers</span>
          <span className="pf-q">How many will place 2 or more orders?</span>
        </div>
        <div className="pf-answers">
          <div className="pf-answer is-ours">
            <Count className="pf-share" text="53.2%" cRef={shareRef} />
            <span className="pf-who"><Mark s={14} /><span>Planetarium</span></span>
          </div>
          <div className="pf-answer is-ai">
            <span className="pf-share">21.4%</span>
            <span className="pf-who">Same AI, without the audience</span>
          </div>
        </div>
      </div>
    </div>
  )
}

function Result({ shareRef }) {
  return (
    <div className="pf-planet pf-result">
      <Globe k="r" under={[78, 516, 404, 72]} underSpill={[33.33, 5.94, 33.33, 5.94]} bodySpill={[7.14, 10, 12.86, 10]} />
      {/* content 980:694 */}
      <div className="pf-content">
        <div className="pf-event">
          <img className="pf-logo" src={A('amazon.svg')} width="80" height="24" alt="Amazon" draggable="false" />
          <span className="pf-sale">Prime Big Deal Days, Oct 6–7</span>
          <span className="pf-meta">Real shoppers, reported by Numerator Oct 8</span>
        </div>
        <div className="pf-real">
          <Count className="pf-big" text="54%" cRef={shareRef} />
          <span className="pf-what">placed 2 or more orders</span>
        </div>
        <p className="pf-summary">Across all six questions, the forecast was 1.5&nbsp;points off on average.</p>
        <p className="pf-limit">It’s one sale. We keep locking new forecasts and publish every result, misses&nbsp;included.</p>
        <a className="pf-link" href={ACCURACY} target="_blank" rel="noopener noreferrer">
          <span>See every check</span>
          <img src={A('chevron.svg')} width="16" height="16" alt="" draggable="false" />
        </a>
      </div>
    </div>
  )
}

// a check hanging from the orbit (970:695): the callout 12px right of its beam, the beam from the callout's cap height
// (no dot on top) down to the orbit, where it widens into the orbit with a flared joint and its light runs along the
// orbit both ways (Dec 11, Rishabh: the ring-and-core node read as AI generic). On the frame, the check's box is the
// beam's x at the frame's top and the joint is a 0 x 0 anchor where the beam meets the orbit; stacked, the beam is a
// hairline down the callout's left side that fades out, with no orbit to meet.
function Check({ x, node, stops, joint, value, context, i, stack }) {
  const [s1, s2, s3] = stops
  return (
    <div className="pf-check" style={stack ? { '--i': i } : { left: x, '--i': i, '--node': `${node}px`, '--s1': `${s1}%`, '--s2': `${s2}%`, '--s3': `${s3}%` }}
      data-x={stack ? undefined : x} data-node={stack ? undefined : node}>
      <span className="pf-beam" aria-hidden />
      {!stack && (
        <span className="pf-joint" aria-hidden>
          <img className="pf-joint-beam" src={A('beam-glow.webp')} width="7" height="46" alt="" draggable="false" />
          <img className="pf-joint-light" src={A(joint.src)} width={joint.w} height={joint.h} alt="" draggable="false"
            style={{ left: -joint.at[0], top: joint.top, transformOrigin: `${joint.at[0]}px ${joint.at[1]}px` }} />
        </span>
      )}
      <div className="pf-callout">
        <span className="pf-value">{value}</span>
        <span className="pf-context">{context}</span>
      </div>
    </div>
  )
}

function Orbit({ side }) {
  // the orbit 989:698 / 989:708 (tilted -24°, centred on the Planetarium planet): its rail and the light along it
  if (side === 'far') return (
    <div className="pf-orbit is-far" aria-hidden>
      <img className="pf-rail" src={A('far-rail.svg')} style={{ left: 133.88, top: 452.52, width: 1136.524, height: 543.659 }} alt="" draggable="false" />
      <div className="pf-orbit-light">
        <Spill className="pf-light" box={[728.33, 452.53, 542.07, 107.655]} spill={[13.93, 2.69, 13.61, 2.19]} src="far-atmosphere.webp" />
        <Spill className="pf-light" box={[728.33, 452.53, 542.07, 107.655]} spill={[5.11, 0.99, 5.01, 0.84]} src="far-glow.webp" />
        <Spill className="pf-light pf-light-core" box={[728.33, 452.53, 542.07, 107.655]} spill={[0.7, 0.13, 0.65, 0]} src="far-core.svg" />
      </div>
    </div>
  )
  return (
    <div className="pf-orbit is-near" aria-hidden>
      <img className="pf-rail" src={A('near-rail.svg')} style={{ left: 137.6, top: 491.82, width: 1136.524, height: 543.659 }} alt="" draggable="false" />
      <div className="pf-orbit-light">
        <Spill className="pf-light" box={[137.6, 491.82, 1136.524, 543.659]} spill={[2.66, 1.58, 3.31, 1.54]} src="near-atmosphere.webp" />
        <Spill className="pf-light" box={[137.6, 491.82, 1136.524, 543.659]} spill={[0.89, 0.53, 1.1, 0.51]} src="near-glow.webp" />
        <Spill className="pf-light pf-light-core" box={[137.6, 491.82, 1136.524, 543.659]} spill={[0, 0, 0.14, 0]} src="near-core.svg" />
      </div>
    </div>
  )
}

// the Planetarium planet the orbit turns around (989:705) and its halo (989:704)
function Hub() {
  return (
    <div className="pf-hub" aria-hidden>
      <img className="pf-halo" src={A('halo.svg')} width="320" height="320" alt="" draggable="false" />
      <span className="pf-hub-planet"><img src={A('mark-56.svg')} width="56" height="56" alt="" draggable="false" /></span>
    </div>
  )
}

export default function Proof() {
  const rootRef = useRef(null), fitRef = useRef(null), fRef = useRef(null), rRef = useRef(null)
  const fShare = useRef(null), rShare = useRef(null)
  const [fit, setFit] = useState({ s: 1, k: 1, kf: 1, kr: 1, stack: false })
  const [isStill] = useState(still) // reduced motion: the end frame from the start
  const [seenF, setSeenF] = useState(isStill) // the forecast planet has been looked at
  const [seenR, setSeenR] = useState(isStill) // the result planet has been looked at

  // the frame is a fixed 1440 x 1440 composition: scaled down to the column under 1440, never up. Narrow windows
  // (<= 1000) stack it; there each planet is scaled to the column, never under 0.8 (a bigger planet runs off the
  // screen's edges rather than shrinking its text). A planet that would end within 12px of the screen's edges, or just
  // past them, grows to run 20px past each side instead (Dec 14: the forecast was 4px off a 375 screen)
  useLayoutEffect(() => {
    const el = fitRef.current
    if (!el) return
    const mq = window.matchMedia('(max-width: 1000px)')
    const measure = () => {
      const stack = mq.matches
      const w = el.clientWidth
      const s = stack ? 1 : Math.min(1, w / W)
      const k = stack ? Math.max(0.8, Math.min(1, w / 520)) : 1
      const vw = rootRef.current?.clientWidth || w + 32
      const clear = (size) => (stack && size * k > vw - 24 ? Math.min(1, Math.max(k, (vw + 40) / size)) : k)
      const kf = clear(480), kr = clear(560)
      setFit((f) => (Math.abs(f.s - s) < 0.0005 && Math.abs(f.k - k) < 0.0005 && Math.abs(f.kf - kf) < 0.0005 && Math.abs(f.kr - kr) < 0.0005 && f.stack === stack ? f : { s, k, kf, kr, stack }))
    }
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    mq.addEventListener?.('change', measure)
    measure()
    return () => { ro.disconnect(); mq.removeEventListener?.('change', measure) }
  }, [])

  // seen = its top a fifth of the way up the screen (animation.md: being looked at, not arriving). Once per visit.
  useEffect(() => {
    if (isStill) return
    if (!('IntersectionObserver' in window)) { setSeenF(true); setSeenR(true); return }
    const io = new IntersectionObserver((es) => {
      for (const e of es) {
        if (!e.isIntersecting) continue
        if (e.target === fRef.current) setSeenF(true)
        if (e.target === rRef.current) setSeenR(true)
        io.unobserve(e.target)
      }
    }, { rootMargin: '0px 0px -20% 0px' })
    if (fRef.current) io.observe(fRef.current)
    if (rRef.current) io.observe(rRef.current)
    return () => io.disconnect()
  }, [fit.stack, isStill])

  // the planets turn and the orbit answers the pointer while the section is on screen (reduced motion: the still frame)
  useEffect(() => (isStill ? undefined : startProofMotion(rootRef.current)), [fit.stack, isStill])

  // the figures count up as their planet arrives (proof.css runs the rest on the same beat)
  useEffect(() => {
    if (!seenF || still()) return
    return runCount(fShare.current, 53.2, { decimals: 1, delay: 520, dur: 900 })
  }, [seenF])
  useEffect(() => {
    if (!seenR || still()) return
    return runCount(rShare.current, 54, { delay: 640, dur: 1000 })
  }, [seenR])

  const classes = cx('pf-root', fit.stack && 'is-stack', seenF && 'is-f', seenR && 'is-r', isStill && 'is-still')

  if (fit.stack) {
    return (
      <section ref={rootRef} className={classes} aria-labelledby="pf-heading">
        <div ref={fitRef} className="pf-fit">
          <header className="pf-header">
            <h2 id="pf-heading" className="pf-heading">Amazon shoppers did what we said they would.</h2>
            <p className="pf-subhead">We locked our forecast the week before Prime Big Deal Days. When Numerator reported what real shoppers did, all six answers landed within three points.</p>
          </header>
          <div ref={fRef} className="pf-slot" style={{ '--k': fit.kf, height: Math.round(480 * fit.kf) }}><Forecast shareRef={fShare} /></div>
          <div className="pf-checks">{CHECKS.map((c, i) => <Check key={c.value} {...c} i={i} stack />)}</div>
          <div className="pf-slot is-hub" style={{ '--k': fit.k, height: Math.round(160 * fit.k) }}><Hub /></div>
          <div ref={rRef} className="pf-slot" style={{ '--k': fit.kr, height: Math.round(560 * fit.kr) }}><Result shareRef={rShare} /></div>
        </div>
      </section>
    )
  }

  return (
    <section ref={rootRef} className={classes} aria-labelledby="pf-heading">
      <div ref={fitRef} className="pf-fit" style={{ height: Math.round(H * fit.s) }}>
        <div className="pf-stage" style={{ '--s': fit.s }}>
          {/* the sky 961:695, live like the hero's (FrameSky.jsx) */}
          <FrameSky className="pf-sky" stars={STARS} frameW={1440} frameH={H} view=".pf-root" area=".pf-root" />

          {/* header 961:721 */}
          <header className="pf-header">
            <h2 id="pf-heading" className="pf-heading">Amazon shoppers did what we said they would.</h2>
            <p className="pf-subhead">We locked our forecast the week before Prime Big Deal Days. When Numerator reported what real shoppers did, all six answers landed within three points.</p>
          </header>

          <Orbit side="far" />
          <Hub />
          <div className="pf-checks">{CHECKS.map((c, i) => <Check key={c.value} {...c} i={i} />)}</div>
          <div ref={fRef} className="pf-at-f"><Forecast shareRef={fShare} /></div>
          <div ref={rRef} className="pf-at-r"><Result shareRef={rShare} /></div>
          <Orbit side="near" />
        </div>
      </div>
    </section>
  )
}
