import { memo } from 'react'
import Btn from '../../homepage/Btn.jsx'
import { SITE, cx } from '../../homepage/util.js'
import './plans.css'

/* The pricing page's hero (Figma 6:21378 light, 6:21894 dark): four plans on one grid, each fact at the same height in
   every card, and only Growth lit. The cards land left to right 60 ms apart, then the light comes up from under Get Growth
   and runs up its sides; after that nothing moves but the smoke in the button (components/Pricing.jsx is where it comes
   from). Pointing at a plan brings its own sky and edge up a little, so it's clear which card you're reading.
   Laws: Jakob (the live page's order), similarity (one grid of facts), Von Restorff (one lit plan). Every figure and every
   address is the live page's. */

const go = (plan) => `${SITE}/signup?plan=${plan}&period=monthly`
const PLANS = [
  { id: 'starter', name: 'Starter', who: 'For one person', price: '$99', per: 'a month', cta: 'Get Starter', href: go('starter'),
    facts: [['15,000', 'credits a month'], ['1', 'seat'], ['1', 'brand'], ['Standard', 'level']] },
  { id: 'pro', name: 'Pro', who: 'For a small team', price: '$399', per: 'a month', cta: 'Get Pro', href: go('pro'),
    facts: [['75,000', 'credits a month'], ['3', 'seats'], ['1', 'brand'], ['Standard', 'level']] },
  { id: 'growth', name: 'Growth', who: 'For teams with brands and\u00a0clients', price: '$999', per: 'a month', cta: 'Get Growth', href: go('growth'), lit: true,
    facts: [['250,000', 'credits a month'], ['5', 'seats'], ['3', 'brands'], ['Standard and Deep', 'levels']] },
  { id: 'enterprise', name: 'Enterprise', who: 'For agencies and large\u00a0teams', price: 'Custom', per: 'priced with sales', cta: 'Talk to sales', href: `${SITE}/demo`,
    facts: [['500,000', 'credits a month'], ['Unlimited', 'seats'], ['3', 'brands'], ['Standard, Deep and Max', 'levels'], ['SSO, SCIM, an audit log', 'and a DPA', true]] },
]

// the pixel sky at the top of every card, baked from Figma in two depths (the haze with the fine pixels, then the bright
// ones), and in dark a few stars over it (x, y, kind)
const STARS = [[296, 20, 2], [372, 56, 1], [412, 28, 0], [276, 104, 0], [340, 124, 1], [420, 152, 0], [396, 204, 0], [180, 14, 1], [312, 176, 0], [84, 12, 0], [428, 92, 2], [244, 140, 0]]
const Pixels = memo(function Pixels({ dark, lit }) {
  const src = (n) => `/site/pricing/sky-${dark ? 'd' : 'l'}-${lit ? 'g' : 'q'}-${n}.webp`
  return (
    <span className="pn-crop" aria-hidden="true"><span className="pn-sky">
      <img src={src(1)} width="448" height="288" alt="" draggable="false" />
      <img src={src(2)} width="448" height="140" alt="" draggable="false" />
      {dark && <span className="pn-stars">{STARS.map(([x, y, k]) => <i key={`${x},${y}`} className={`is-${k}`} style={{ left: x, top: y }} />)}</span>}
    </span></span>
  )
})

// Growth's light, baked from Figma's three strokes: a window rises over it while the picture stays put. The picture is
// cut in three (corner, foot, corner), so a wider card keeps its round corners
const Edge = () => <span className="pn-edge" aria-hidden="true"><i /></span>

export default function Plans({ theme }) {
  const dark = theme === 'dark'
  return (
    <section id="top" className="hp-sec pn" aria-labelledby="pn-h">
      <div className="hp-hero-sky" aria-hidden="true">
        {dark ? <img className="hp-top" src="/homepage/hero/top-d.webp" alt="" width="1440" height="300" /> : <><i className="hp-grid" /><i className="hp-hatch is-l" /><i className="hp-hatch is-r" /></>}
      </div>
      <div className="hp-frame">
        <header className="pn-copy">
          <p className="hp-pill">Pricing</p>
          <h1 id="pn-h">Choose the plan that fits how much you&nbsp;test.</h1>
          <p className="pn-sub">Every plan runs on credits.</p>
        </header>
        <ul className="pn-row">
          {PLANS.map((p, i) => (
            <li key={p.id} className={cx('pn-slot', p.lit && 'is-lit')} style={{ '--i': i }}>
              {p.lit && <i className="pn-spill" aria-hidden="true" />}
              <article className="pn-card" aria-labelledby={`pn-${p.id}`}>
                <Pixels dark={dark} lit={p.lit} />
                {p.lit && <i className="pn-glow" aria-hidden="true" />}
                <div className="pn-title"><h2 id={`pn-${p.id}`}>{p.name}</h2><p>{p.who}</p></div>
                <p className="pn-price"><span className="pn-amount">{p.price}</span><span className="pn-per">{p.per}</span></p>
                <ul className="pn-facts">
                  {p.facts.map(([v, what, wrap]) => <li key={what} className={wrap ? 'is-two' : undefined}><span className="pn-v">{v}</span> <span>{what}</span></li>)}
                </ul>
                <Btn kind={p.lit ? 'primary' : 'secondary'} className="pn-cta" href={p.href}>{p.cta}</Btn>
              </article>
              {p.lit && <Edge />}
            </li>
          ))}
        </ul>
        <p className="pn-note">Your first test is&nbsp;free.</p>
      </div>
    </section>
  )
}
