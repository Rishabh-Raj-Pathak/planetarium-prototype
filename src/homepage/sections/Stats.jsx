import { useEffect, useRef } from 'react'
import { countUp, useSeen } from '../util.js'

/* The numbers under the hero (Figma 2338:7502). They count up once, when they come into view. */
const STATS = [
  { n: 62, post: 'M', text: '62M', label: 'people modeled' },
  { n: 19000, post: '+', text: '19,000+', label: 'ready-made audiences' },
  { n: 34, post: ' sec', text: '34 sec', label: 'median answer' },
  { n: 87, post: '%', text: '87%', label: 'right when it calls a winner' },
]
export default function Stats() {
  const ref = useRef(null), seen = useSeen(ref, '0px 0px -8% 0px')
  useEffect(() => {
    if (!seen) return
    const stops = [...ref.current.querySelectorAll('dd')].map((el, i) => countUp(el, STATS[i].n, { post: STATS[i].post, ms: 1100, delay: i * 80 }))
    return () => stops.forEach((s) => s())
  }, [seen])
  return (
    <section className="hp-sec" aria-label="Planetarium in numbers">
      <dl ref={ref} className="hp-frame hp-stats">{STATS.map((s) => <div key={s.label} className="hp-stat"><dt>{s.label}</dt><dd>{s.text}</dd></div>)}</dl>
    </section>
  )
}
