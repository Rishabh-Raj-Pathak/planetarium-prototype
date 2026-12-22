import { useRef } from 'react'
import { cx, useSeen } from '../../homepage/util.js'
import { HALO, taper } from './light.js'
import './not.css'

/* What a behavioral twin is not (Figma 47:4912 light, 47:8248 dark; note "What it is not"). One pen: it draws the thread
   to the twin, and the twin takes the thread's red as the pen arrives. Then each wrong idea peels off and stops at its own
   dead end, and the cross is struck last, stroke by stroke. The thread is uncovered by a sliding window rather than a
   dash, so the line and the pen's tip are always on the same frame. Everything runs once, on not.css's delays.
   Laws: Von Restorff (red is only ever the verdict), similarity (four ideas, one shape). */

const ICON = {
  person: <><circle cx="12" cy="6" r="4" /><ellipse cx="12" cy="17.5" rx="7" ry="4" /></>,
  chat: <><path d="M12 22C17.52 22 22 17.52 22 12C22 6.48 17.52 2 12 2C6.48 2 2 6.48 2 12C2 13.6 2.38 15.11 3.04 16.45C3.22 16.81 3.28 17.22 3.18 17.6L2.58 19.83C2.32 20.79 3.21 21.68 4.17 21.42L6.4 20.82C6.78 20.72 7.19 20.78 7.55 20.96C8.89 21.62 10.4 22 12 22Z" /><path strokeWidth="3" d="M8 12h.01M12 12h.01M16 12h.01" /></>,
  bill: <><path transform="translate(3 2)" d="M13.75 0L4.25 0C3.09 0 2.51 0 2.04 .16C1.15 .47 .46 1.19 .16 2.1C0 2.58 0 3.18 0 4.37V18.37C0 19.23 .98 19.69 1.61 19.12C1.97 18.78 2.53 18.78 2.89 19.12L3.38 19.56C4.02 20.15 4.98 20.15 5.63 19.56C6.27 18.97 7.23 18.97 7.88 19.56C8.52 20.15 9.48 20.15 10.13 19.56C10.77 18.97 11.73 18.97 12.38 19.56C13.02 20.15 13.98 20.15 14.63 19.56L15.11 19.12C15.47 18.78 16.03 18.78 16.39 19.12C17.02 19.69 18 19.23 18 18.37V4.37C18 3.18 18 2.58 17.84 2.1C17.54 1.19 16.85 .47 15.96 .16C15.49 0 14.91 0 13.75 0Z" /><path d="M7 7.5h.5M10.5 7.5H17M7 11h.5M10.5 11H17M7 14.5h.5M10.5 14.5H17" /></>,
  shield: <><path transform="translate(3 2)" d="M0 8.42C0 5.22 0 3.62 .38 3.08C.76 2.54 2.26 2.03 5.26 1L5.84 .8C7.4 .27 8.19 0 9 0C9.81 0 10.6 .27 12.16 .8L12.74 1C15.74 2.03 17.24 2.54 17.62 3.08C18 3.62 18 5.22 18 8.42V9.99C18 15.63 13.76 18.37 11.1 19.53C10.38 19.84 10.02 20 9 20C7.98 20 7.62 19.84 6.9 19.53C4.24 18.37 0 15.63 0 9.99Z" /><path d="M12 8v4" /><path strokeWidth="2.5" d="M12 15h.01" /></>,
}
const UP = 'M0 110.5C26.7 110.5 40 97.2 40 70.5L40 0', DOWN = 'M0 0C26.7 0 40 13.3 40 40L40 63.5'
// the light where the thread lands: down the tile's left side from the thread's height, and round its r40 corners
const side = (d) => {
  const s = Math.sign(d), m = Math.abs(d)
  if (m <= 44) return [1152, 386.5 + d, -1, 0]
  const a = (m - 44) / 40
  return [1192 - 40 * Math.cos(a), 386.5 + s * (44 + 40 * Math.sin(a)), -Math.cos(a), s * Math.sin(a)]
}
const land = (w, reach) => taper(side, 84 * reach, 84 * reach, w)
const ENDS = [
  { icon: 'person', up: 1, x: 96, t: 'Not a person', d: 'A twin models an audience. Results are aggregates, never one\u00a0individual.' },
  { icon: 'chat', up: 0, x: 324, t: 'Not a chatbot persona', d: 'Nothing is invented from a prompt. Every audience is real accounts and their public\u00a0activity.' },
  { icon: 'bill', up: 1, x: 552, t: 'Not purchase data', d: 'Today the signal is public engagement: comments, follows and reactions. It is not clicks\u00a0or\u00a0receipts.' },
  { icon: 'shield', up: 0, x: 780, t: 'Not a guarantee', d: 'Every result is a simulated estimate with a range. When it is too close to call, Planetarium\u00a0says\u00a0so.' },
]

export default function Not() {
  const box = useRef(null), twin = useRef(null)
  // in one column the twin is a screen further down, so its verdict waits until the reader gets there
  const seen = useSeen(box, '0px 0px -28% 0px'), end = useSeen(twin, '0px 0px -16% 0px')
  return (
    <section className={cx('hp-sec nt', seen && 'is-in', end && 'is-end')} aria-labelledby="nt-h">
      <div className="hp-frame nt-frame">
        <h2 id="nt-h" className="hp-h2">What a behavioral twin is&nbsp;not.</h2>
        <div ref={box} className="nt-map">
          <svg className="nt-wire hp-desk" width="1440" height="656" viewBox="0 0 1440 656" fill="none" aria-hidden="true">
            <defs>
              {['up', 'down'].map((d) => <linearGradient key={d} id={`nt-${d}`} gradientUnits="userSpaceOnUse" x1="0" x2="0" y1={d === 'up' ? 110.5 : 0} y2={d === 'up' ? 0 : 63.5}><stop offset="0.3" stopColor="var(--wire)" /><stop offset="1" stopColor="var(--no)" /></linearGradient>)}
              {ENDS.map((e, i) => <mask key={i} id={`nt-m${i}`} maskUnits="userSpaceOnUse" x="-4" y="-4" width="60" height="120"><path className="nt-peel" pathLength="1" style={{ '--i': i }} d={e.up ? UP : DOWN} stroke="#fff" strokeWidth="6" /></mask>)}
            </defs>
            {ENDS.map((e, i) => <g key={i} transform={`translate(${e.x} ${e.up ? 276 : 386.5})`}><path d={e.up ? UP : DOWN} stroke={`url(#nt-${e.up ? 'up' : 'down'})`} strokeDasharray="3 3" mask={`url(#nt-m${i})`} /></g>)}
          </svg>
          <span className="nt-cut hp-desk" aria-hidden="true"><i><b className="is-glow" /><b className="is-core" /></i></span>
          <svg className="nt-wire hp-desk" width="1440" height="656" viewBox="0 0 1440 656" fill="none" aria-hidden="true">
            <defs><radialGradient id="nt-fall" gradientUnits="userSpaceOnUse" cx="1152" cy="386.5" r="84"><stop offset="0" stopColor="var(--no)" /><stop offset="0.35" stopColor="var(--no)" stopOpacity="0.6" /><stop offset="1" stopColor="var(--no)" stopOpacity="0" /></radialGradient></defs>
            {ENDS.map((e, i) => <circle key={i} className="nt-port" style={{ '--i': i }} cx={e.x} cy="386.5" r="3" />)}
            <g className="nt-land">
              {HALO.slice(2).map(([w, reach, o]) => <path key={w} d={land(w, reach)} fill="url(#nt-fall)" opacity={o * 1.4} />)}
              <path d={land(1, 1)} fill="url(#nt-fall)" />
              <path d="M1140 386C1147 386 1151.500 383 1151.500 376L1151.500 397C1151.500 390 1147 387 1140 387Z" fill="url(#nt-fall)" />
            </g>
          </svg>
          <i className="nt-pen hp-desk" aria-hidden="true" />
          <span className="nt-line hp-flow" aria-hidden="true"><i /></span>
          <ul>
            {ENDS.map((e, i) => (
              <li key={e.t} style={{ '--i': i, '--x': `${e.x + 24}px`, '--y': e.up ? '244px' : '450px', '--in': e.up ? '100%' : '0%' }}>
                <span className="nt-tile" aria-hidden="true"><svg className="nt-dash" width="32" height="32"><rect x="0.5" y="0.5" width="31" height="31" rx="9.5" /></svg><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round">{ICON[e.icon]}</svg></span>
                <div className="nt-text"><h3>{e.t}</h3><p>{e.d}</p></div>
              </li>
            ))}
          </ul>
          <div ref={twin} className="nt-twin" aria-hidden="true">
            <i className="nt-floor" />
            <div className="nt-body">
              <i className="nt-red" />
              <img src="/site/people/p19.webp" alt="" style={{ left: -26, top: 58, width: 124 }} loading="lazy" decoding="async" />
              <img src="/site/people/p16.webp" alt="" style={{ left: 70, top: 58, width: 124 }} loading="lazy" decoding="async" />
              <img src="/site/people/p5.webp" alt="" style={{ left: 10, top: 26, width: 148 }} loading="lazy" decoding="async" />
              <i className="nt-shade" /><i className="nt-sheen" />
            </div>
            <span className="nt-verdict"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"><circle cx="12" cy="12" r="10" /><path className="nt-x is-1" pathLength="1" d="M14.5 9.5L9.5 14.5" /><path className="nt-x is-2" pathLength="1" d="M9.5 9.5L14.5 14.5" /></svg></span>
          </div>
        </div>
      </div>
    </section>
  )
}
