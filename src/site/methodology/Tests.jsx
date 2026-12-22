import { useRef } from 'react'
import Btn from '../../homepage/Btn.jsx'
import { Mark } from '../../homepage/Icons.jsx'
import { cx, useSeen } from '../../homepage/util.js'
import { TESTS } from '../links.js'
import { Icon } from './parts.jsx'
import './tests.css'

// the roles say what the markup already does, because a table laid out as blocks (one column) stops being one
/* Five tests (Figma 2137:354 light, 2313:1265 dark). The table is the proof, so it stays plain text. The line over it is
   how each row was made: Planetarium predicts, the prediction is sealed, and only then does it meet what people really
   did, in the column it lights. It draws once, in that order.
   Laws: Von Restorff (the results are the one lit column), Jakob (a table reads like a table). CRO: proof with its source
   and its size beside it, misses included. */

const ROWS = [
  ['A/B winners', '1,500 held-out headline tests', 'Named a winner on 660 and was right on 575, or\u00a087%. Called the other 840 too\u00a0close.'],
  ['Survey splits', '772 Pew questions across seven waves', '94% similarity to the real split. Beat the same AI\u00a0model asked directly in all seven\u00a0waves.'],
  ['Known channels', '1,780 fresh cases', '86.5% accurate'],
  ['Retail forecast', 'Prime Big Deal Days, October 2026, locked before the\u00a0sale', '1.5 points average miss against Numerator\u2019s\u00a0results'],
  ['Comment prediction', '421 YouTube videos, with predictions sealed before the comments were\u00a0opened', '15 to 27% less error than each of six leading AI\u00a0models asked\u00a0directly'],
]
const BEAMS = [[-16, 56, 'a', 0.52], [38, 26, 'b', 0.68], [64, 46, 'c', 0.6], [110, 62, 'd', 0.58], [170, 36, 'a', 0.54], [206, 76, 'c', 0.64], [282, 42, 'b', 0.7], [324, 58, 'd', 0.56], [382, 32, 'a', 0.5], [410, 86, 'b', 0.62]]
// the light that enters the card's edge where the line meets it: up and over the corner, and down
const RIM = [['te-over', 40, 200, [[0, 1], [0.06, 0.9], [0.2, 0.55], [0.5, 0.18], [1, 0]]], ['te-down', 40, 140, [[0, 1], [0.1, 0.7], [0.3, 0.3], [0.6, 0.08], [1, 0]]]]
const DID = [['cursor', 'Clicked'], ['cart', 'Bought'], ['comment', 'Commented']]

export default function Tests() {
  const line = useRef(null), seen = useSeen(line, '0px 0px -26% 0px')
  return (
    <section id="tests" className={cx('hp-sec te', seen && 'is-in')} aria-labelledby="te-h">
      <div className="hp-frame te-frame">
        <div className="te-head">
          <h2 id="te-h" className="hp-h2"><span>Five tests.</span> <span>All on data it had never&nbsp;seen.</span></h2>
          <Btn href={TESTS}>Read every test in full</Btn>
        </div>
        <div className="te-body">
          <div className="te-card" aria-hidden="true">
            <div className="te-curtain">{BEAMS.map(([x, w, c, f]) => <i key={x} className={`is-${c}`} style={{ left: x - 6, width: w + 12, height: 128 * f + 16 }} />)}<b style={{ left: 328 }} /><b style={{ left: 408 }} /></div>
            <svg className="te-rim" width="200" height="180" viewBox="0 0 200 180" fill="none">
              <defs>
                {RIM.map(([id, cy, r, s]) => <radialGradient key={id} id={id} gradientUnits="userSpaceOnUse" cx="0" cy={cy} r={r}>{s.map(([o, a]) => <stop key={o} offset={o} stopColor="#45cdf5" stopOpacity={a} />)}</radialGradient>)}
              </defs>
              {[[8, 0.08], [5, 0.16], [3, 0.3], [1.5, 1]].map(([sw, o]) => <g key={sw} strokeWidth={sw} strokeOpacity={o}><path d="M0 40V20A20 20 0 0 1 20 0H200" stroke="url(#te-over)" /><path d="M0 40V180" stroke="url(#te-down)" /></g>)}
              <path d="M-12 39.2C-5 39.2 -1 38.6 0 37.6V42.4C-1 41.4 -5 40.8 -12 40.8Z" fill="#45cdf5" />
            </svg>
          </div>
          <div ref={line} className="te-line" aria-hidden="true">
            <i className="te-mark"><Mark s={16} /></i>
            <i className="te-run is-1"><i /></i>
            <span className="te-seal"><Icon n="lock" s={14} />Prediction sealed</span>
            <i className="te-run is-2"><i /></i>
            <span className="te-did">{DID.map(([n, t], i) => <i key={n} className={`te-chip is-${i}`}><svg width="40" height="40" viewBox="0 0 40 40"><path d="M12 .5H28C34.2 .5 39.5 5.7 39.5 12V22C39.5 28.2 34.2 33.5 28 33.5H25L21.2 38.6C20.6 39.4 19.3 39.4 18.7 38.6L15 33.5H12C5.7 33.5 .5 28.2 .5 22V12C.5 5.7 5.7 .5 12 .5Z" /></svg><Icon n={n} s={16} /><em>{t}</em></i>)}</span>
          </div>
          <table role="table">
            <thead role="rowgroup"><tr role="row">{['Test', 'What it checked', 'Result'].map((t) => <th key={t} scope="col" role="columnheader">{t}</th>)}</tr></thead>
            <tbody role="rowgroup">{ROWS.map(([a, b, c]) => <tr key={a} role="row"><th scope="row" role="rowheader">{a}</th><td role="cell">{b}</td><td role="cell">{c}</td></tr>)}</tbody>
          </table>
        </div>
      </div>
    </section>
  )
}
