import { useEffect, useRef, useState } from 'react'
import Btn from '../../homepage/Btn.jsx'
import { cx, still, usePauseOff, useSeen } from '../../homepage/util.js'
import './fourways.css'

/* Four ways to know your audience (Figma 47:4793 light, 47:8129 dark; note "Four ways"). The table and the twin's column
   are complete from the first frame. The three other methods play in once: the asked line reaches the survey and its answer
   pops, a dashed line hands that answer to the digital twin, and the stereotype just appears, from nobody. Hover or tap
   plays it again, never on top of itself.
   Laws: Von Restorff (one lit column), similarity (the other three share one look), Jakob (it stays a table). */

const COLS = ['Survey or panel', 'Digital twin', 'AI model asked directly', 'Behavioral twin']
const ROWS = [
  ['Built from', 'Answers to questions', 'Interviews and survey\u00a0answers', 'A prompt', 'What real people do in\u00a0public'],
  ['Starts with', 'Asking', 'Asking', 'Imagining', 'Observing'],
  ['Tells you', 'What people say', 'What people would say', 'The stereotype', 'How the audience reacts'],
  ['Good for', 'Depth on why, from real\u00a0respondents', 'Replaying what a known group\u00a0said', 'A quick first guess', 'Seeing how groups would actually react based on past\u00a0behaviors'],
]
const SAID = ['“I’d pick the green one.”', '“I’d pay more for it.”', '“Millennials only buy green.”']
const FOLDS = [[-8, 30, '#2e8df7', 0.32], [21, 14, '#3fd3f0', 0.3], [36, 25, '#c3b5ff', 0.3], [61, 34, '#7b61ff', 0.22], [94, 19, '#2e8df7', 0.28], [113, 42, '#c3b5ff', 0.24], [155, 23, '#3fd3f0', 0.26], [178, 32, '#7b61ff', 0.22], [210, 17, '#2e8df7', 0.3], [226, 46, '#3fd3f0', 0.28]]
const MARKS = ['M3.27 15.3C2.42 14.19 2 13.64 2 12C2 10.36 2.42 9.81 3.27 8.7C4.97 6.5 7.82 4 12 4C16.18 4 19.03 6.5 20.73 8.7C21.58 9.81 22 10.36 22 12C22 13.64 21.58 14.19 20.73 15.3C19.03 17.5 16.18 20 12 20C7.82 20 4.97 17.5 3.27 15.3ZM15 12A3 3 0 1 1 9 12A3 3 0 1 1 15 12Z',
  'M12 22C17.52 22 22 17.52 22 12C22 6.48 17.52 2 12 2C6.48 2 2 6.48 2 12C2 13.6 2.38 15.11 3.04 16.45C3.22 16.81 3.28 17.22 3.18 17.6L2.58 19.83C2.32 20.79 3.21 21.68 4.17 21.42L6.4 20.82C6.78 20.72 7.19 20.78 7.55 20.96C8.89 21.62 10.4 22 12 22ZM8 10.5H16M8 14H13.5',
  'M4.73 16.14C3.18 14.59 2.41 13.82 2.12 12.82C1.84 11.81 2.08 10.75 2.57 8.62L2.86 7.39C3.27 5.6 3.48 4.7 4.09 4.09C4.7 3.48 5.6 3.27 7.39 2.86L8.62 2.57C10.75 2.08 11.81 1.84 12.82 2.12C13.82 2.41 14.59 3.18 16.14 4.73L17.97 6.56C20.66 9.25 22 10.59 22 12.26C22 13.93 20.66 15.28 17.97 17.97C15.28 20.66 13.93 22 12.26 22C10.59 22 9.25 20.66 6.56 17.97ZM10.02 7.95A2 2 0 1 1 7.2 10.78A2 2 0 1 1 10.02 7.95M11.54 18.5L18.52 11.52']
const LIVE = 'M211 408C235 408 235 376 259 376H1056'

function Card({ children }) {
  return (
    <div className="fw-card">
      <div className="fw-folds" aria-hidden="true">{FOLDS.map(([x, w, c, a], i) => <i key={i} style={{ left: x, width: w * 1.7, marginLeft: -w * 0.35, '--c': c, '--a': a, '--k': i }} />)}<b style={{ left: 180 }} /><b style={{ left: 224 }} /></div>
      <div className="fw-did" aria-hidden="true">{MARKS.map((d) => <span key={d}><svg className="fw-bub" width="40" height="40" viewBox="0 0 40 40"><path d="M10 0H30A10 10 0 0 1 40 10V24A10 10 0 0 1 30 34H24.5L21.4 38.6Q20 40.4 18.6 38.6L15.5 34H10A10 10 0 0 1 0 24V10A10 10 0 0 1 10 0Z" /></svg><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.875" strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg></span>)}</div>
      {children}
    </div>
  )
}

export default function FourWays({ onDetail }) {
  const root = useRef(null), box = useRef(null), seen = useSeen(box, '0px 0px -30% 0px')
  const [run, setRun] = useState(0), busy = useRef(0)
  usePauseOff(root)
  const play = () => { const now = performance.now(); if (still() || now < busy.current) return; busy.current = now + 2700; setRun((n) => n + 1) }
  useEffect(() => { if (seen) play() }, [seen])
  return (
    <section ref={root} className={cx('hp-sec fw', run > 0 && 'is-in')} aria-labelledby="fw-h">
      <div className="hp-frame fw-frame">
        <div className="fw-head">
          <h2 id="fw-h" className="hp-h2"><span>Four ways to know your&nbsp;audience.</span> <b>One is built on&nbsp;behavior.</b></h2>
          <Btn onClick={onDetail}>Behavioral vs. digital twins, in detail</Btn>
        </div>
        <div ref={box} className="fw-map hp-desk">
          <Card><i className="fw-edge" aria-hidden="true" /></Card>
          <svg className="fw-wire" width="1440" height="956" viewBox="0 0 1440 956" fill="none" aria-hidden="true">
            <defs>
              <linearGradient id="fw-live" gradientUnits="userSpaceOnUse" x1="211" x2="1056" y1="0" y2="0"><stop offset="0.9" stopColor="var(--live)" /><stop offset="0.96" stopColor="#45cdf5" stopOpacity="0.6" /><stop offset="1" stopColor="#45cdf5" /></linearGradient>
              <linearGradient id="fw-soft" gradientUnits="userSpaceOnUse" x1="988" x2="1056" y1="0" y2="0"><stop offset="0" stopColor="#45cdf5" stopOpacity="0" /><stop offset="1" stopColor="#45cdf5" stopOpacity="0.28" /></linearGradient>
              <radialGradient id="fw-up" gradientUnits="userSpaceOnUse" cx="1056" cy="376" r="205"><stop offset="0" stopColor="#45cdf5" /><stop offset="0.2" stopColor="#45cdf5" stopOpacity="0.55" /><stop offset="0.5" stopColor="#45cdf5" stopOpacity="0.18" /><stop offset="1" stopColor="#45cdf5" stopOpacity="0" /></radialGradient>
              <radialGradient id="fw-joint" gradientUnits="userSpaceOnUse" cx="1056" cy="376" r="11.5"><stop offset="0" stopColor="#45cdf5" /><stop offset="0.75" stopColor="#45cdf5" stopOpacity="0.22" /><stop offset="1" stopColor="#45cdf5" stopOpacity="0" /></radialGradient>
              <mask id="fw-m" maskUnits="userSpaceOnUse" x="470" y="430" width="80" height="20"><path key={run} className="fw-hand" pathLength="1" d="M475 440H541" stroke="#fff" strokeWidth="6" /></mask>
            </defs>
            <path d={LIVE} stroke="url(#fw-live)" strokeWidth="1.5" /><path d="M988 376H1056" stroke="url(#fw-soft)" strokeWidth="6" /><path d="M988 376H1056" stroke="url(#fw-soft)" strokeWidth="3" />
            <g stroke="url(#fw-up)"><path d="M1056.5 376V356C1056.5 345 1065 336.5 1076 336.5H1256" strokeWidth="1.5" /><path d="M1056.5 376V516" strokeWidth="1.5" /><path opacity="0.24" d="M1056.5 376V356C1056.5 345 1065 336.5 1076 336.5H1256M1056.5 376V516" strokeWidth="5" /></g>
            <path fill="url(#fw-joint)" d="M1044.5 376C1050.500 376 1056 374.900 1056 373.600V378.400C1056 377.100 1050.500 376 1044.500 376Z" />
            <g key={run}>
              <path className="fw-pulse" pathLength="1000" d={LIVE} stroke="#45cdf5" strokeWidth="1.5" strokeLinecap="round" />
              <path className="fw-asked" pathLength="1" d="M211 408C235 408 235 440 259 440H277" stroke="var(--asked)" />
              <path d="M475 440H541" stroke="var(--told)" strokeDasharray="3 3" mask="url(#fw-m)" />
              {[[211, 0], [277, 1], [475, 2], [541, 3]].map(([x, k]) => <circle key={k} className={cx('fw-port', `is-${k}`)} cx={x} cy={k ? 440 : 408} r="3" />)}
            </g>
          </svg>
          <div className="fw-people" aria-hidden="true">{['#b8bdff', '#aef1ff', '#ffc0f1'].map((c, i) => <span key={c} style={{ background: c }}><img src={`/site/people/p${[19, 5, 2][i]}.webp`} alt="" width="36" height="36" loading="lazy" decoding="async" /></span>)}</div>
          <div key={run} className="fw-said" aria-hidden="true">{SAID.map((t, i) => <span key={t} className={`fw-chip is-${i}`} onPointerEnter={(e) => e.pointerType === 'mouse' && play()} onClick={play}>{t}</span>)}</div>
          <div className="fw-table" role="table" aria-label="Four ways to know your audience, compared" onPointerDown={play}>
            <div role="row" className="fw-row is-names"><span role="columnheader" className="hp-sr">Question</span>{COLS.map((c, i) => <span key={c} role="columnheader" className={cx('fw-cell', i === 3 && 'is-twin')} style={{ '--c': i }}>{c}</span>)}</div>
            {ROWS.map(([l, ...v]) => <div key={l} role="row" className="fw-row"><span role="rowheader" className="fw-label">{l}</span>{v.map((t, i) => <span key={i} role="cell" className={cx('fw-cell', i === 3 && 'is-twin')} style={{ '--c': i }}>{t}</span>)}</div>)}
          </div>
        </div>
        <div className="fw-stack hp-flow">
          {[0, 1, 2, 3].map((c) => {
            const list = <><h3>{COLS[c]}</h3><dl>{ROWS.map(([l, ...v]) => <div key={l}><dt>{l}</dt><dd>{v[c]}</dd></div>)}</dl></>
            return c === 3 ? <Card key={c}>{list}</Card> : <div key={c} className="fw-way"><span className={`fw-chip is-${c}`} aria-hidden="true">{SAID[c]}</span>{list}</div>
          })}
        </div>
      </div>
    </section>
  )
}
