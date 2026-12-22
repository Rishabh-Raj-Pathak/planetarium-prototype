import { useEffect, useRef, useState } from 'react'
import { startProofMotion } from '../../components/proofMotion.js'
import { countUp, cx, scrollerOf, useSeen } from '../../homepage/util.js'
import { Face, Glass, Icon } from './parts.jsx'
import { FAR, NEAR, angle, startOrbit } from './orbit.js'
import './real.css'

/* Real audiences (Figma 2137:292 light, 2313:826 dark). The planet is the audiences; the people it is made of circle it
   and leave their comments behind them; whoever only watches stays outside. The three figures are the page's own, each
   on the thing it counts. Point at a figure, or at a line of the text that has a place in the picture, and the rest steps
   back. Laws: proximity (each figure touches what it counts), Von Restorff (one planet). CRO: what the data doesn't
   cover is said next to what it does (trust before the ask). */

const PEOPLE = [[107, 311, 14, 'green'], [240, 380, 12, 'pink'], [448, 444, 8, 'cyan'], [644, 470, 7, 'lilac'], [86, 194, 3, 'peach'], [629, 309, 10, 'pale']]

export default function Real({ theme, geo }) {
  const root = useRef(null), pic = useRef(null), near = useRef(null), far = useRef(null), n1 = useRef(null), n2 = useRef(null), n3 = useRef(null)
  const [on, setOn] = useState(null)
  const dark = theme === 'dark', { desk, w, zs } = geo, seen = useSeen(pic, '0px 0px -30% 0px')
  const zoom = desk ? 1 : Math.min(w, 640) / 800

  useEffect(() => startOrbit({ root: pic.current, faces: [...pic.current.querySelectorAll('.rl-who')], near: near.current, far: far.current, dark }), [dark, desk, w, zs])
  useEffect(() => (dark ? startProofMotion(root.current, { p: 'gl', scroller: scrollerOf(root.current) }) : undefined), [dark, desk])
  useEffect(() => {
    if (!seen) return
    const off = [countUp(n1.current, 3.4, { dec: 1, post: 'M' }), countUp(n2.current, 42.3, { dec: 1, post: 'B', delay: 160 }), countUp(n3.current, 62, { post: 'M', delay: 280 })]
    return () => off.forEach((f) => f())
  }, [seen])
  const aim = (k) => ({ onPointerEnter: (e) => { if (e.pointerType === 'mouse') setOn(k) }, onPointerLeave: () => setOn(null) })
  const rail = (id, stops) => <linearGradient id={id} gradientUnits="userSpaceOnUse" x1="40" x2="760">{stops.map(([o, a]) => <stop key={o} offset={o} stopColor={dark ? '#fff' : '#1c1e4a'} stopOpacity={a} />)}</linearGradient>
  const arc = dark ? '#e8faff' : '#2e9fee'

  const figures = <>
    <div className="rl-fig is-comments" {...aim('comments')}><i className="rl-beam" /><img className="rl-joint" src={`/site/method/joint-${dark ? 'd' : 'l'}.webp`} alt="" width="140" height="72" loading="lazy" decoding="async" /><p><b ref={n2}>42.3B</b><span>recorded comments</span></p></div>
    <div className="rl-fig is-people" {...aim('people')}><i className="rl-beam" /><p><b ref={n3}>62M</b><span>people</span></p></div>
  </>
  return (
    <section ref={root} className="hp-sec rl" aria-labelledby="rl-h">
      <div className="hp-frame is-wide rl-frame">
        <div ref={pic} className={cx('rl-pic', seen && 'is-in')} data-on={on || undefined} style={desk ? undefined : { zoom, marginLeft: (w - 800 * zoom) / 2 / zoom - (w > 720 ? (w - 720) / 2 + 20 : 20) / zoom }}>
          <svg className="rl-rail is-far" width="800" height="658" viewBox="0 0 800 658" fill="none" aria-hidden="true"><defs>{rail('rl-far', [[0, 0.16], [0.5, 0.03], [1, 0.16]])}
            <linearGradient id="rl-lit-far" gradientUnits="userSpaceOnUse" x1="72" x2="240">{[[0, 0], [0.5, 0.8], [1, 0]].map(([o, a]) => <stop key={o} offset={o} stopColor={arc} stopOpacity={a} />)}</linearGradient></defs>
            <path d={FAR} stroke="url(#rl-far)" /><path d={FAR} stroke="url(#rl-lit-far)" strokeWidth="1.5" /></svg>
          <canvas ref={far} className="rl-cv is-far" aria-hidden="true" />
          {PEOPLE.map(([x, y, n, tone]) => <span key={n} className="rl-who" data-q={angle(x, y)} aria-hidden="true"><Face n={n} s={40} tone={tone} /></span>)}
          <div className="rl-planet" {...aim('planet')}>
            {dark ? <Glass /> : <img className="rl-ball" src="/site/method/planet-l.webp" alt="" loading="lazy" decoding="async" />}
          </div>
          <canvas ref={near} className="rl-cv is-near" aria-hidden="true" />
          <svg className="rl-rail is-near" width="800" height="658" viewBox="0 0 800 658" fill="none" aria-hidden="true"><defs>{rail('rl-near', [[0, 0.16], [0.5, 0.3], [1, 0.16]])}
            <linearGradient id="rl-lit-near" gradientUnits="userSpaceOnUse" x1="524" x2="764">{[[0, 0], [0.5, 0.86], [1, 0]].map(([o, a]) => <stop key={o} offset={o} stopColor={arc} stopOpacity={a} />)}</linearGradient></defs>
            <path d={NEAR} stroke="url(#rl-near)" />{(dark ? [[6, 0.09], [3, 0.22], [1.5, 1]] : [[1.5, 0.8]]).map(([sw, o]) => <path key={sw} d={NEAR} stroke="url(#rl-lit-near)" strokeWidth={sw} strokeOpacity={o} />)}</svg>
          <p className="rl-total"><b ref={n1}>3.4M</b><span>audiences</span><small>At least 100 real accounts in&nbsp;each</small></p>
          {desk && figures}
          <div className="rl-watcher" {...aim('watch')}><span className="rl-out"><Face n={16} s={44} tone="grey" /><i><Icon n="closed" s={12} w={1} /></i></span><p><b>Only watches</b><span>not represented</span></p></div>
        </div>
        {!desk && <div className="rl-figs">{figures}</div>}
        <div className="rl-copy">
          <h2 id="rl-h" className="hp-h2">Real audiences, built from what people do in&nbsp;public.</h2>
          <p className="rl-lead">People are grouped into audiences by what they engage with: the topics, creators and brands they follow, comment on and react&nbsp;to.</p>
          <ul className="rl-points">
            <li {...aim('planet')}><i><Icon n="people" s={14} /></i>Every audience has at least 100 real accounts behind&nbsp;it.</li>
            <li><i><Icon n="flag" s={14} /></i>Audiences with thin evidence are&nbsp;flagged.</li>
          </ul>
          <p className="rl-lead is-two">The signal is public engagement.</p>
          <ul className="rl-points is-not">
            <li {...aim('watch')}><i><Icon n="closed" s={14} /></i>People who only watch and never engage are not&nbsp;represented.</li>
            <li><i><Icon n="cart" s={14} /></i>Planetarium does not use purchase or click&nbsp;data.</li>
          </ul>
        </div>
      </div>
    </section>
  )
}
