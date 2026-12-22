import { useEffect, useRef } from 'react'
import Btn from '../../homepage/Btn.jsx'
import { countUp, cx, usePauseOff, useSeen } from '../../homepage/util.js'
import './stats.css'

/* The four checks (Figma 47:4958 light, 47:8294 dark; pricing 6:21593 and 6:22201 without the line above). One light runs
   along the rail and drops off a light at each figure; the beam rises out of it and the figure counts up. The label under
   each figure is there from the start, so the section reads at any moment.
   Laws: Miller (four short groups), Von Restorff (only the figures are bright). */
const STATS = [
  { n: 87, post: '%', text: '87%', label: 'right when it names a winner, on 1,500\u00a0A/B\u00a0tests it had never seen' },
  { n: 94, post: '%', text: '94%', label: 'similarity to real survey splits, across 772\u00a0Pew\u00a0questions' },
  { n: 1.5, dec: 1, post: ' pts', text: '1.5 pts', label: 'average miss forecasting Prime Big Deal Days, locked before the\u00a0sale' },
  { n: 34, post: ' sec', text: '34 sec', label: 'median time to run a\u00a0study' },
]
export default function Stats({ label, onMethod }) {
  const root = useRef(null), list = useRef(null), seen = useSeen(list, '0px 0px -12% 0px')
  usePauseOff(root)
  useEffect(() => {
    if (!seen) return
    const stops = [...list.current.querySelectorAll('dd')].map((el, i) => countUp(el, STATS[i].n, { dec: STATS[i].dec, post: STATS[i].post, ms: 900, delay: 360 + i * 130 }))
    return () => stops.forEach((s) => s())
  }, [seen])
  return (
    <section ref={root} className={cx('hp-sec ck', !label && 'is-bare', seen && 'is-in')} aria-label="How Planetarium checks its answers">
      <div className="hp-frame ck-frame">
        {label && <p className="ck-label">{label}</p>}
        <dl ref={list} className="ck-row">
          {STATS.map((s, i) => (
            <div key={s.text} className="ck-stat" style={{ '--i': i }}>
              <i className="ck-beam" aria-hidden="true" />
              <i className="ck-node" aria-hidden="true"><i /></i>
              <dt>{s.label}</dt><dd>{s.text}</dd>
            </div>
          ))}
        </dl>
        <i className="ck-rail" aria-hidden="true" />
        <Btn className="ck-cta" href={onMethod}>See how we score accuracy</Btn>
      </div>
    </section>
  )
}
