import { useRef } from 'react'
import { Mark } from '../../homepage/Icons.jsx'
import { cx, useSeen } from '../../homepage/util.js'
import { Face } from './parts.jsx'
import './steps.css'

/* From question to answer in four steps (Figma 2137:337 light, 2313:1248 dark). One line climbs from the question to the
   answer and is, at each point, what the study is there: a thread for the question, a sheaf of people once audiences are
   picked, a turn for every round they respond in, one planet for the result. It plays once, in that order, about as fast
   as it reads: the line draws to a number, the number lights, and what happens there appears.
   Laws: goal gradient (it gets brighter toward the answer), peak-end (the result is the brightest thing and the last),
   Miller (four steps, one line each). CRO: how it works, in the time it takes to look at it. */

const STEPS = [
  ['Describe', 'State the question and add the ad, post, page or\u00a0claim.'],
  ['Choose audiences', 'Pick them by topic, or let Planetarium suggest\u00a0them.'],
  ['The twins respond', 'Each audience is simulated as a whole. Audiences can influence each other over rounds, the way reactions spread in\u00a0public.'],
  ['Read the result', 'A recommendation, its confidence, and each audience\u2019s split with a\u00a0range.'],
]

// one step. On desktop they light in turn on the section's clock; in one column each lights when it is reached.
function Step({ i, on, desk, start, m, children }) {
  const li = useRef(null), seen = useSeen(li, '0px 0px -30% 0px'), [t, d] = STEPS[i]
  return (
    <li ref={li} className={cx('sp-step', `is-${i + 1}`, (desk ? on : seen) && 'is-in')}>
      <span ref={i ? undefined : start} className="sp-node" aria-hidden="true">{i === 3 && m === 'l' ? <img src="/site/method/node-l.webp" alt="" width="168" height="168" loading="lazy" decoding="async" /> : null}<i />{`0${i + 1}`}</span>
      <h3>{t}</h3>
      <p>{d}</p>
      {i < 2 ? <i className="sp-beam" aria-hidden="true" /> : null}
      <div className="sp-art">{children}</div>
    </li>
  )
}

export default function Steps({ theme, geo }) {
  const start = useRef(null), m = theme === 'dark' ? 'd' : 'l'
  const seen = useSeen(start, '0px 0px -12% 0px') // the first number is in view, so the whole climb is
  const pieces = [
    <div className="sp-card"><p>Would you buy the</p><p>Wash Away 4-Pack at&nbsp;$40?</p><small><span>Test</span><b>A price</b></small></div>,
    <div className="sp-pick"><Mark s={14} /><b>Recommended</b><i><Face n={3} s={20} tone="blue" /><Face n={7} s={20} tone="pale" /><Face n={5} s={20} tone="cyan" /></i></div>,
    <div className="sp-rounds">{[1, 2, 3].map((n) => <span key={n} className={`is-${n}`}>Round {n}</span>)}</div>,
    <div className="sp-result"><small>Recommendation</small><b>Rework pricing</b><p>Most twins balked at&nbsp;$40.</p></div>,
  ]
  return (
    <section className={cx('hp-sec sp', seen && 'is-on')} aria-labelledby="sp-h">
      <div className="hp-frame sp-frame">
        <h2 id="sp-h" className="hp-h2">From question to answer in four&nbsp;steps.</h2>
        <p className="sp-time">Half of all studies finish in about <b>34&nbsp;seconds.</b></p>
        <div className="sp-line hp-desk" aria-hidden="true">
          <img className="sp-ghost" src={`/site/method/ribbon-${m}.webp`} alt="" width="1000" height="440" loading="lazy" decoding="async" />
          <div className="sp-wipe"><img src={`/site/method/ribbon-${m}.webp`} alt="" width="1000" height="440" loading="lazy" decoding="async" /></div>
        </div>
        <ol>
          {pieces.map((piece, i) => <Step key={i} i={i} on={seen} desk={geo.desk} start={start} m={m}>{piece}</Step>)}
        </ol>
      </div>
    </section>
  )
}
