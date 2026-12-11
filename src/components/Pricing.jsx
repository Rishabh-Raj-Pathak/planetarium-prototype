import { memo, useEffect, useLayoutEffect, useRef, useState } from 'react'
import './pricing.css'
import FrameSky from './FrameSky.jsx'
import PrimaryCta from './PrimaryCta.jsx'

/* "Pricing", the landing page's seventh section (Figma website file: 1084:1180 in Desktop - 1, 1440 x 1000 since Dec 11; the state
   before the light and the notes are in 1089:705). After "what you can test" the visitor asks: what does it cost?
   Four plans on one grid, each fact at the same height in every card (similarity, Jakob: the live pricing table's
   order). Only Growth is lit: blue pixel sky, Recommended, the light under its button (Von Restorff). Starter, Pro and
   Enterprise carry the same sky in gray and dissolve into the page at the bottom. Start free sits at the end of the
   reading path with the three lines that answer "what if" (Fitts, CRO #4).
   Every figure is the live askplanetarium.com/pricing page's (checked Dec 11).

   Motion (note 1089:1352, animation.md; transform and opacity only): no pin. Once, when 40% of the section is in view,
   the cards land left to right 60 ms apart, then the light comes up under Get Growth and runs up the card's sides.
   Nothing loops but the smoke inside the two primary buttons (PrimaryCta.jsx), and nothing follows the pointer.
   Reduced motion: the end state, crossfaded in 240 ms.

   Layout: the 1440 frame is kept to the pixel from 1440 down to 1000 with CSS zoom (layout stays real, text stays
   crisp); 1000 and under, the cards stack two to a row, then one. */

const A = (f) => `/home/pricing/${f}`
const cx = (...c) => c.filter(Boolean).join(' ')
const W = 1440
const still = () => !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

// the frame's stars (1084:1181): x, y, alpha
const STARS = [[578,78,.2],[208,308,.28],[572,124,.36],[1050,660,.28],[694,36,.2],[1266,96,.2],[608,936,.2],[40,232,.28],[1076,880,.2],[1078,384,.2],[1390,130,.2],[564,318,.28],[820,470,.36],[1010,800,.2],[888,414,.2],[992,608,.28],[446,102,.36],[94,942,.28],[1234,306,.2],[622,304,.2],[964,848,.2],[952,302,.28],[504,158,.2],[54,406,.2],[320,92,.36],[408,22,.2],[1068,604,.28],[1300,262,.28],[1020,346,.36],[1044,108,.2],[972,854,.36],[142,146,.2],[936,452,.28],[29,970,.28],[311,974,.2],[1139,972,.2],[725,976,.28],[1081,986,.28]]

// the plans, as on the live pricing page. `facts` are [value, what it counts]; the value is the brighter text
const PLANS = [
  { id: 'starter', name: 'Starter', who: 'One person', price: '$99', test: '$33 a test', cta: 'Get Starter',
    facts: [['15,000', 'credits a month'], ['1', 'seat'], ['1', 'brand']] },
  { id: 'pro', name: 'Pro', who: 'A small team', price: '$399', test: '$26.50 a test', cta: 'Get Pro',
    facts: [['75,000', 'credits a month'], ['3', 'seats'], ['1', 'brand']] },
  { id: 'growth', name: 'Growth', who: 'Teams with brands and clients', price: '$999', test: '$20 a test', cta: 'Get Growth', lit: true,
    facts: [['250,000', 'credits a month'], ['5', 'seats'], ['3', 'brands']] },
  { id: 'enterprise', name: 'Enterprise', who: 'Agencies and large teams', quote: 'Priced with sales', cta: 'Talk to sales',
    facts: [['500,000', 'credits a month'], ['Unlimited', 'seats'], ['3', 'brands'], ['SSO, SCIM, audit log', 'and DPA']] },
]

// the line next to Start free (1200:182): Solar Linear icons, 16
const PROMISES = [
  { icon: 'restart.svg', text: 'Plan credits roll over for a month. Top up at $1.20 per 100 credits.' },
  { icon: 'shield-check.svg', text: 'Never a surprise bill' },
  { icon: 'calendar.svg', text: 'Cancel any time' },
]

// the pixel sky at the top of every card (1200:159 blue on Growth, 1213:907 gray on the rest): an aurora, four layers
// of pixels and a few star pixels (x, y, kind: 2 bright, 1 mid, 0 dim)
const SKY_STARS = [[296,20,2],[372,56,1],[412,28,0],[276,104,0],[340,124,1],[420,152,0],[396,204,0],[180,14,1],[312,176,0],[84,12,0],[428,92,2],[244,140,0]]
const PIXELS = [[0, 446, 262], [0, 446, 206], [36, 410, 134], [172, 274, 82]] // left, width, height
const Sky = memo(function Sky({ blue }) {
  return (
    <span className={cx('pr-sky', blue && 'is-blue')} aria-hidden>
      <span className="pr-aurora" />
      {PIXELS.map(([x, w, h], i) => (
        <img key={i} src={A(`pixels-${blue ? 'blue-' : ''}${i + 1}.svg`)} alt="" draggable="false" decoding="async" style={{ left: x, width: w, height: h }} />
      ))}
      <span className="pr-sky-stars">
        {SKY_STARS.map(([x, y, k]) => <i key={`${x},${y}`} className={`is-${k}`} style={{ left: x, top: y }} />)}
      </span>
    </span>
  )
})

const Chevron = () => <img className="pr-chev" src="/home/icons/chevron-right.svg" width="16" height="16" alt="" draggable="false" />

function Plan({ p, i, onAsk }) {
  return (
    <article className={cx('pr-card', p.lit ? 'is-lit' : 'is-quiet')} style={{ '--i': i }} aria-labelledby={`pr-${p.id}`}>
      {p.lit ? <Sky blue /> : <span className="pr-crop"><Sky /></span>}
      {p.lit && <span className="pr-g-light" aria-hidden />}
      <div className="pr-plan">
        <div className="pr-top">
          <div className="pr-title">
            <div className="pr-name-row">
              <h3 id={`pr-${p.id}`} className="pr-name">{p.name}</h3>
              {p.lit && (
                <span className="pr-rec">
                  <img src="/home/icons/planetarium-mark-14.svg" width="14" height="14" alt="" />
                  <span>Recommended</span>
                </span>
              )}
            </div>
            <p className="pr-who">{p.who}</p>
          </div>
          {p.quote ? (
            <div className="pr-price is-quote"><p className="pr-quote">{p.quote}</p></div>
          ) : (
            <div className="pr-price">
              <p className="pr-price-row"><span className="pr-amount">{p.price}</span><span className="pr-per">a month</span></p>
              <p className="pr-test">{p.test}</p>
            </div>
          )}
        </div>
        <div className="pr-get">
          <ul className="pr-facts">
            {p.facts.map(([v, what]) => <li key={what}><span className="pr-v">{v}</span><span className="pr-what">{what}</span></li>)}
          </ul>
          {p.lit
            ? <PrimaryCta className="pr-cta-main" onClick={() => onAsk?.()}>{p.cta}</PrimaryCta>
            : <button type="button" className="pr-cta" onClick={() => onAsk?.()}><span>{p.cta}</span><Chevron /></button>}
        </div>
      </div>
    </article>
  )
}

// Growth's light (1200:178-180), baked from Figma: it comes up under Get Growth, then runs up the card's sides. Each
// layer sits in a mask that is revealed from the bottom by counter-moving it and its content (transform only).
const LIGHT = [
  { src: 'edge-atmosphere.webp', spill: [-2.86, -4.07, -4.29, -4.07] },
  { src: 'edge-glow.webp', spill: [-1.07, -1.53, -1.61, -1.53] },
  { src: 'edge-core.svg', spill: [0, -0.25, -0.27, -0.25] },
]
function EdgeLight() {
  return (
    <span className="pr-edge" aria-hidden>
      <span className="pr-edge-in">
        {LIGHT.map(({ src, spill: [t, r, b, l] }) => (
          <span key={src} style={{ top: `${t}%`, right: `${r}%`, bottom: `${b}%`, left: `${l}%` }}>
            <img src={A(src)} alt="" draggable="false" />
          </span>
        ))}
      </span>
    </span>
  )
}

function Pricing({ onAsk }) {
  const rootRef = useRef(null)
  const [fit, setFit] = useState({ z: 1, stack: false })
  const [isStill] = useState(still)
  const [seen, setSeen] = useState(false)

  // the 1440 frame zoomed to the column under 1440 (never up); 1000 and under it stacks
  useLayoutEffect(() => {
    const el = rootRef.current
    if (!el) return
    const measure = () => {
      const w = el.clientWidth
      const stack = w <= 1000
      const z = stack ? 1 : Math.min(1, w / W)
      setFit((f) => (Math.abs(f.z - z) < 0.0005 && f.stack === stack ? f : { z, stack }))
    }
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    measure()
    return () => ro.disconnect()
  }, [])

  // plays once when 40% of the section is in view (or 40% of the screen is the section, on short windows)
  useEffect(() => {
    const el = rootRef.current
    if (!el || seen) return
    if (!('IntersectionObserver' in window)) { setSeen(true); return }
    const io = new IntersectionObserver((es) => {
      const e = es[es.length - 1]
      if (!e.isIntersecting) return
      const share = e.intersectionRect.height / Math.min(e.boundingClientRect.height, window.innerHeight || 1)
      if (share >= 0.4) { setSeen(true); io.disconnect() }
    }, { threshold: [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.8, 1] })
    io.observe(el)
    return () => io.disconnect()
  }, [seen])

  return (
    <section ref={rootRef} className={cx('pr-root', fit.stack && 'is-stack', seen && 'is-seen', isStill && 'is-still')} aria-labelledby="pr-heading">
      <div className="pr-stage" style={{ '--z': fit.z }}>
        <FrameSky className="pr-starsky" stars={STARS} frameW={1440} frameH={1000} view=".pr-root" area=".pr-root" />
        <header className="pr-header">
          <h2 id="pr-heading" className="pr-heading">Your first test is free.</h2>
          <p className="pr-subhead">After that, pick a plan by how much your team tests. Each test price is for 10 questions to 5 audiences.</p>
        </header>
        <div className="pr-plans">
          {PLANS.map((p, i) => (
            <div key={p.id} className={cx('pr-slot', p.lit && 'is-lit')}>
              <Plan p={p} i={i} onAsk={onAsk} />
              {p.lit && <EdgeLight />}
            </div>
          ))}
        </div>
        <div className="pr-start">
          <PrimaryCta onClick={() => onAsk?.()}>Start free</PrimaryCta>
          <ul className="pr-promises">
            {PROMISES.map((p) => <li key={p.icon}><img src={A(p.icon)} width="16" height="16" alt="" /><span>{p.text}</span></li>)}
          </ul>
        </div>
      </div>
    </section>
  )
}

export default memo(Pricing)
