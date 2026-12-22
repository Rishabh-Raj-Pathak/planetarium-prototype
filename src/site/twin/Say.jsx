import { useEffect, useRef } from 'react'
import Btn from '../../homepage/Btn.jsx'
import { Chevron, Clip } from '../../homepage/Icons.jsx'
import { countUp, cx, still, topOf, useSeen } from '../../homepage/util.js'
import { restAt } from '../story.js'
import { GO, PIN, RAIL, startSay } from './say.js'
import './say.css'

/* Say and do (Figma 47:4308 light with 47:5288's steps, 47:7516 dark with 47:8729's). On a wide screen it is one pinned
   picture in four steps, moved by say.js. In one column it is three blocks that each draw themselves once (SayFlow).
   Laws: serial position (what they say first, what they do last), Zeigarnik (the rail shows what is left). */

const STEPS = ['Say', 'The gap', 'Do', 'Ask']
export const HEADS = [
  { h: ['Digital twins copy', <s key="s">what people say.</s>], p: 'For a hundred years, the only way to know your audience was to ask. Surveys, focus groups and panels. Now AI interviews, and the digital twins trained on them. Every one starts with a question and a person performing an\u00a0answer.' },
  { h: ['People are unreliable', 'narrators. Their', 'behavior isn’t.'], p: 'It is not dishonesty. Nobody knows what they will do until\u00a0they\u00a0do\u00a0it.' },
  { h: ['Behavioral twins model', <b key="b">what people do.</b>], p: 'A survey is a zoo. Behavior happens in the wild.' },
]
const TOPICS = ['Product reviews', 'Eco swaps', 'Price reactions', 'Label checks']
const DONE = ['Grabbed the green one. Didn’t read the back.', 'Back on the shelf. $14 for dish soap?']
const face = (n) => `/home/people/p${n}.webp`
const Face = ({ n, k, className }) => <img data-k={k} className={cx('sd-el sd-face', className)} src={face(n)} width="20" height="20" alt="" decoding="async" />

export const Survey = ({ children }) => (
  <>
    <p className="sd-meta"><span className="sd-what">What people say</span><span>In a survey</span></p>
    {children}
    <p data-k="share" className="sd-share"><b data-k="n65">65%</b><span>say they want to</span></p>
    <p data-k="bar" className="sd-bar is-65"><i data-k="b65" /></p>
    <span data-k="voice" className="sd-voice" />
  </>
)
export const Wild = () => (
  <>
    <i data-k="glow" className="sd-lit" />
    <p className="sd-meta"><span>What people do</span><span>In the wild</span></p>
    <p className="sd-asked">65% of consumers say they want to buy from purpose‑driven, sustainable brands. About&nbsp;26%&nbsp;do.</p>
    <p className="sd-share is-do"><b data-k="n26">26%</b><span>actually do</span></p>
    <p className="sd-bar is-26"><i data-k="b26" /></p>
    <p className="sd-source"><span>Source:</span> <b>Harvard Business Review</b></p>
  </>
)

function fit({ w, h: V }, dark) {
  const foot = RAIL[dark ? 'dark' : 'light'] + 20, tall = foot - 168, s = Math.min(1, w / 1440, Math.max(0.6, (V - 80 - 40) / tall))
  const ox = (w - 1440 * s) / 2, edge = Math.min(1720, (w - ox) / s)
  // the planet's fade: a sheet from well past the left of the window to where the planet is gone on the right
  return { s, ox, oy: 80 + (V - 80 - tall * s) / 2 - 168 * s, veil: -Math.ceil(ox / s) - 520, edge: Math.floor(edge) }
}

export default function Say({ geo, theme, onStart }) {
  return geo.desk ? <SayStory geo={geo} theme={theme} onStart={onStart} /> : <SayFlow theme={theme} onStart={onStart} />
}

function SayStory({ geo, theme, onStart }) {
  const root = useRef(null), canvas = useRef(null), place = useRef({ top: 0 }), dark = theme === 'dark', { w, h: V } = geo, f = fit(geo, dark)
  useEffect(() => {
    const el = root.current, sc = el.closest('.hp-root'), g = { V, ...f, top: 0 }
    const read = () => { g.top = topOf(el, sc) }
    read(); place.current = g
    const a = startSay({ root: el, canvas: canvas.current, sc, geo: g, dark, still: still() })
    const ro = new ResizeObserver(read); ro.observe(sc.firstElementChild)
    return () => { ro.disconnect(); a.stop() }
  }, [V, w, theme])
  const go = (k) => { const sc = root.current.closest('.hp-root'), y = place.current.top + (restAt(GO, PIN, k) / 100) * V; if (sc.__smooth?.to) sc.__smooth.to(y); else sc.scrollTo({ top: y, behavior: still() ? 'auto' : 'smooth' }) }
  return (
    <section ref={root} className="hp-sec sd" data-step="0" style={{ height: V + (PIN / 100) * V }} aria-label="What people say, and what they do">
      <div className="sd-hold" style={{ height: V }}>
        {!dark && <div className="sd-sky" aria-hidden="true"><div className="sd-stage" style={{ zoom: f.s, left: f.ox / f.s, top: f.oy / f.s }}><div data-k="veil" className="sd-veil" style={{ left: f.veil, width: f.edge - f.veil }}><div data-k="planet" className="sd-el sd-planet"><i /><img src="/site/say/planet-l.webp" alt="" width="1210" height="585" /><img data-k="letters" src="/site/say/letters-l.webp" alt="" width="1200" height="580" /></div></div></div></div>}
        <canvas ref={canvas} className="sd-canvas" aria-hidden="true" />
        <div className="sd-stage" style={{ zoom: f.s, left: f.ox / f.s, top: f.oy / f.s }}>
          {HEADS.map(({ h, p }, i) => (
            <div key={i} className={`sd-head is-${i}`}>
              <h2 className="hp-h2">{h.map((l, j) => <span key={j} data-h={i} className="sd-line">{l}{i === 0 && j === 1 && <i data-k="strike" className="sd-strike" />}{' '}</span>)}</h2>
              <p data-h={i} className="hp-sub">{p}</p>
            </div>
          ))}
          <div className="sd-art" aria-hidden="true">
            <div data-k="c1" className="sd-el sd-card is-say"><Survey /></div>
            <div data-k="c2" className="sd-el sd-card is-do"><Wild /></div>
            <span data-k="lead" className="sd-el sd-lead"><span>One question</span><span>What people say</span></span>
            <span data-k="chip" className="sd-el sd-chip">39-point gap</span>
            <span data-k="a0" className="sd-el sd-pill">“Price doesn’t matter to me.”</span>
            <span data-k="a2" className="sd-el sd-pill">“I always read the label.”</span>
            <span data-k="v" className="sd-el sd-said">“I’d definitely buy that.”</span>
            {['Focus group', 'Survey', 'AI interview', 'Digital twin'].map((t, i) => <span key={t} data-k={`m${i}`} className="sd-el sd-method">{t}</span>)}
            <span data-k="copy" className="sd-el sd-copy"><svg width="64" height="64"><circle cx="32" cy="32" r="31.25" /></svg><img src={face(6)} alt="" style={{ left: 22, top: 10 }} /><img src={face(7)} alt="" style={{ left: 10, top: 32 }} /><img src={face(18)} alt="" style={{ left: 34, top: 32 }} /></span>
            <span data-k="copied" className="sd-el sd-pill is-copy">“I’d definitely buy that.”</span>
            {TOPICS.map((t, i) => <span key={t} data-k={`t${i}`} className={`sd-el sd-topic is-${i}`}><span>{t}</span></span>)}
            {DONE.map((t, i) => <span key={t} className="sd-post"><i data-k={`p${i}`} className={`sd-el sd-pa is-${i}`} /><i data-k={`pb${i}`} className={`sd-el sd-pb is-${i}`} /><span data-k={`pt${i}`} className="sd-el sd-pt">{t}</span></span>)}
            <span data-k="twin" className="sd-el sd-twin" />
            <span data-k="group" className="sd-el sd-group">who post and react to brands</span>
            <div data-k="box" className="sd-el sd-box"><Box /></div>
            {['q0', 'you', 'they', 'q1', 'q2'].map((k, i) => <span key={k} data-k={k} className="sd-el sd-q">{['Would\u00a0', 'you\u00a0', 'they\u00a0', 'buy from a purpose‑driven,', 'sustainable brand?'][i]}</span>)}
            <i data-k="caret" className="sd-el sd-caret"><i /></i>
            <Face n={6} k="f0" /><Face n={7} k="f1" /><Face n={18} k="f2" />
            <Face n={10} k="g0" /><Face n={14} k="g1" /><Face n={2} k="g2" />
            <span data-k="name" className="sd-el sd-name">Conscious shoppers</span>
          </div>
          <div data-k="ask" className="sd-el sd-ask" style={{ '--same': geo.z / f.s }}><Btn onClick={onStart}>Ask them</Btn></div>
          <Rail dark={dark} go={go} />
        </div>
      </div>
    </section>
  )
}

const Arrow = () => <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round"><path d="M8 13.300V2.700M4 6.700L8 2.700L12 6.700" /></svg>
const Box = ({ children, who }) => (
  <div className="sd-boxin">
    <div className="sd-inp">{children}<div data-k="tools" className="sd-tools"><span className="sd-tool is-round"><Clip /></span><span className="sd-tool"><span>Test</span><b>Study</b><Chevron /></span><span className="sd-send"><Arrow /></span></div></div>
    <div className="sd-aud">{who}<span data-k="more" className="sd-ready">ready to answer</span><span className="sd-pick">Pick audience<Chevron /></span></div>
  </div>
)

const Rail = ({ dark, go }) => (
  <div className="sd-rail" style={{ top: RAIL[dark ? 'dark' : 'light'] }}>
    {STEPS.map((t, i) => <span key={t} className="sd-stop"><span className={cx('sd-link', !i && 'is-in')} aria-hidden="true"><i /></span><button type="button" onClick={() => go(i)}>{t}</button></span>)}
    <span className="sd-link is-in is-out" aria-hidden="true" />
  </div>
)

/* One column: the same story as three pictures, each drawing itself once when it comes into view. */
function SayFlow({ theme, onStart }) {
  const dark = theme === 'dark'
  return (
    <section className="hp-sec sd sf" aria-label="What people say, and what they do">
      <Part head={HEADS[0]} strike>
        <p className="sf-lead">One question</p>
        <p className="sf-q">Would you buy from a purpose‑driven, sustainable&nbsp;brand?</p>
        <ul className="sf-said">
          {[[6, 'Focus group', 'Price doesn’t matter to me.'], [7, 'Survey', 'I’d definitely buy that.'], [18, 'AI interview', 'I always read the label.']].map(([n, m, t], i) => (
            <li key={m} className="sf-in" style={{ '--i': i + 1 }}><img className="sd-face" src={face(n)} width="20" height="20" alt="" /><span className="sd-method">{m}</span><span className="sd-pill">“{t}”</span></li>
          ))}
        </ul>
        <p className="sf-copied sf-in" style={{ '--i': 5 }}><span className="sd-copy"><svg width="64" height="64" aria-hidden="true"><circle cx="32" cy="32" r="31.25" /></svg><img src={face(6)} alt="" style={{ left: 22, top: 10 }} /><img src={face(7)} alt="" style={{ left: 10, top: 32 }} /><img src={face(18)} alt="" style={{ left: 34, top: 32 }} /></span><span><span className="sd-method">Digital twin</span><span className="sd-pill is-copy">“I’d definitely buy that.”</span></span></p>
      </Part>
      <Part head={HEADS[1]} count>
        {!dark && <Planet className="is-gap" />}
        <div className="sd-card is-say sf-in"><Survey><p className="sd-asked">Would you buy from a purpose‑driven, sustainable&nbsp;brand?</p></Survey><span className="sf-voice">{[18, 7, 6].map((n) => <img key={n} className="sd-face" src={face(n)} width="16" height="16" alt="" />)}<span>“I’d definitely buy that.”</span></span></div>
        <p className="sf-gap sf-in" style={{ '--i': 3 }}><span className="sd-chip">39-point gap</span></p>
        <div className="sd-card is-do sf-in" style={{ '--i': 5 }}><Wild /></div>
      </Part>
      <Part head={HEADS[2]}>
        <div className="sf-did">
          {[[18, 3, 0], [6, 2, 1]].map(([n, t, d], i) => <p key={n} className={cx('sf-post sf-in', `is-${i}`)} style={{ '--i': i }}><span className={`sd-topic is-${t}`}><span>{TOPICS[t]}</span></span><span className="sf-pt"><img className="sd-face" src={face(n)} width="20" height="20" alt="" />{DONE[d]}</span></p>)}
        </div>
        <div className="sf-ask">
          {dark ? <i className="sf-limb" /> : <Planet className="is-ask" />}
          <div className="sd-box sf-in" style={{ '--i': 3 }}><Box who={<span className="sf-who">{[10, 14, 2].map((n) => <img key={n} className="sd-face" src={face(n)} width="24" height="24" alt="" />)}<b>Conscious shoppers</b></span>}><p className="sf-bq">Would they buy from a purpose‑driven, sustainable&nbsp;brand?<i className="sd-caret"><i /></i></p></Box></div>
          <div className="sf-btn sf-in" style={{ '--i': 5 }}><Btn onClick={onStart}>Ask them</Btn></div>
        </div>
      </Part>
    </section>
  )
}
const Planet = ({ className }) => <span className={cx('sf-planet', className)} aria-hidden="true"><span className="sd-planet"><i /><img src="/site/say/planet-l.webp" alt="" width="1210" height="585" loading="lazy" /><img src="/site/say/letters-l.webp" alt="" width="1200" height="580" loading="lazy" /></span></span>

function Part({ head, children, strike, count }) {
  const ref = useRef(null), seen = useSeen(ref, '0px 0px -28% 0px')
  useEffect(() => { if (seen && count) { const a = countUp(ref.current.querySelector('[data-k=n65]'), 65, { delay: 200, post: '%' }), b = countUp(ref.current.querySelector('[data-k=n26]'), 26, { delay: 700, post: '%' }); return () => { a(); b() } } }, [seen, count])
  return (
    <div className="sf-part">
      <h2 className="hp-h2">{head.h.map((l, i) => <span key={i} className="sd-line">{l}{strike && i === 1 && <i className="sd-strike" />}{' '}</span>)}</h2>
      <p className="hp-sub">{head.p}</p>
      <div ref={ref} className={cx('sf-pic', seen && 'is-seen')}>{children}</div>
    </div>
  )
}
