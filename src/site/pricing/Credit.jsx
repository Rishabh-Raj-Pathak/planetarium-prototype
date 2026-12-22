import { useCallback, useEffect, useRef } from 'react'
import { bezier } from '../../components/tripEase.js'
import { cx, still, useSeen } from '../../homepage/util.js'
import './credit.css'

/* "What a credit buys" (Figma 6:21561 light, 6:22169 dark). The credit on the left sends its light along the line; at the
   rail it splits and lights the three prices. It plays once on arrival. After that, pointing at a price (or tapping it)
   sends one light to that price alone, and pointing at the credit sends it to all three, so the picture answers the
   question it asks. On phones the credit sits on top of the rail and its light runs down past the prices.
   Laws: proximity (one price per row), similarity (the figures you scan for are the bright ones). */

const ROWS = [
  ['A study', [['A 10-question study on 5\u00a0audiences costs'], ['5,000\u00a0credits.', true]]],
  ['A website test', [['250 credits', true], ['per visitor, with a 20\u2011visitor\u00a0minimum.']]],
  ['A top-up', [['$1.20', true], ['per 100 credits, sold in 5,000\u2011credit blocks\u00a0for'], ['$60.', true]]],
]
const FLIGHT = 'cubic-bezier(0.45, 0, 0.15, 1)', OUT = 'cubic-bezier(0.22, 1, 0.36, 1)', travel = bezier(0.45, 0, 0.25, 1)
const TRAVEL = 'cubic-bezier(0.45, 0, 0.25, 1)'
const when = (p) => { let a = 0, b = 1; for (let i = 0; i < 20; i++) { const m = (a + b) / 2; if (travel(m) < p) a = m; else b = m } return a } // when an eased move has covered p of its way

export default function Credit({ theme, geo }) {
  const root = useRef(null), art = useRef(null), seen = useSeen(art, '0px 0px -22% 0px')
  const run = useRef({ busy: false, want: null, lit: false, anims: [] }).current
  const { desk } = geo

  const send = useCallback(async (rows) => {
    if (still() || !root.current) return
    run.want = rows
    if (run.busy) return
    run.busy = true
    const $ = (s) => root.current.querySelector(s), all = (s) => [...root.current.querySelectorAll(s)]
    const go = (el, frames, o) => { const a = el.animate(frames, { fill: 'backwards', ...o }); run.anims.push(a); return a }
    const lightUp = (i, delay) => {
      go(all('.cdt-tick')[i], [{ opacity: 0, transform: 'scaleX(0)' }, { opacity: 1, transform: 'none', offset: 0.25, easing: 'linear' }, { opacity: 1, offset: 0.55 }, { opacity: 0, transform: 'none' }], { duration: 1100, delay, easing: OUT })
      const glow = { duration: 1400, delay: delay + 60, easing: 'linear' }
      all('.cdt-row')[i].querySelectorAll('.cdt-cost > *').forEach((el, k) => { const a = k % 2, b = 1 - a; go(el, [{ opacity: b }, { opacity: a, offset: 0.12 }, { opacity: a, offset: 0.5 }, { opacity: b }], glow) }) // the figure turns to light, then back to ink
    }
    const first = !run.lit
    run.lit = true
    go($('.cdt-coin'), [{ transform: 'none' }, { transform: 'scale(1.05)', offset: 0.4 }, { transform: 'none' }], { duration: 420, easing: 'ease-in-out' })
    try {
      if (desk) {
        const T = 640, D = 120
        const flight = go($('.cdt-bead'), [{ transform: 'translate3d(0,0,0)', opacity: 0 }, { opacity: 1, offset: 0.12 }, { opacity: 1, offset: 0.94 }, { transform: 'translate3d(312px,0,0)', opacity: 0 }], { duration: T, delay: D, easing: FLIGHT })
        if (first) {
          go($('.cdt-ray'), [{ transform: 'translate3d(-100%,0,0)' }, { transform: 'none' }], { duration: T, delay: D, easing: FLIGHT })
          go($('.cdt-ray > i'), [{ transform: 'translate3d(100%,0,0)' }, { transform: 'none' }], { duration: T, delay: D, easing: FLIGHT })
          go($('.cdt-rail'), [{ transform: 'scaleY(0.12)', opacity: 0 }, { opacity: 1, offset: 0.4 }, { transform: 'none', opacity: 1 }], { duration: 640, delay: D + T - 60, easing: OUT })
          $('.cdt-art').classList.add('is-lit')
        }
        await flight.finished
        if (!root.current) return
        go($('.cdt-joint'), [{ transform: 'none' }, { transform: 'scale(1.3)', offset: 0.3 }, { transform: 'none' }], { duration: 480, easing: OUT })
        const to = run.want
        for (const i of to) {
          const d = [-87, -11, 65][i], el = all('.cdt-drop')[i]
          if (i !== 1) go(el, [{ transform: 'translate3d(0,0,0)', opacity: 0 }, { opacity: 1, offset: 0.2 }, { opacity: 1, offset: 0.7 }, { transform: `translate3d(0,${d}px,0)`, opacity: 0 }], { duration: 420, easing: OUT })
          lightUp(i, i === 1 ? 20 : 170)
        }
        await new Promise((r) => setTimeout(r, 420))
        run.busy = false
        if (run.want !== to) send(run.want)
        return
      }
      // phones: one light runs down the rail and lights each price as it passes
      const rail = $('.cdt-rail'), top = rail.getBoundingClientRect().top, H = rail.offsetHeight
      const at = all('.cdt-tick').map((el) => el.getBoundingClientRect().top - top), to = run.want, end = at[to[to.length - 1]], T = 300 + end * 3
      go($('.cdt-bead'), [{ transform: 'translate3d(0,0,0)', opacity: 0 }, { opacity: 1, offset: 0.1 }, { opacity: 1, offset: 0.92 }, { transform: `translate3d(0,${end}px,0)`, opacity: 0 }], { duration: T, delay: 100, easing: TRAVEL })
      if (first) {
        go(rail, [{ transform: 'translate3d(0,-100%,0)' }, { transform: 'none' }], { duration: (T * H) / end, delay: 100, easing: TRAVEL })
        go(rail.firstElementChild, [{ transform: 'translate3d(0,100%,0)' }, { transform: 'none' }], { duration: (T * H) / end, delay: 100, easing: TRAVEL })
        $('.cdt-art').classList.add('is-lit')
      }
      for (const i of to) lightUp(i, 100 + when(at[i] / end) * T - 40)
      await new Promise((r) => setTimeout(r, T + 200))
    } catch { /* left the page mid-flight */ }
    run.busy = false
  }, [desk, run])

  useEffect(() => { if (seen) send([0, 1, 2]) }, [seen, send])
  useEffect(() => () => { run.anims.forEach((a) => a.cancel()); run.anims = []; run.busy = false }, [run, desk, theme])

  const point = (rows) => (e) => { if (e.pointerType === 'mouse' && run.lit) send(rows) }
  const tap = (rows) => (e) => { if (e.nativeEvent.pointerType !== 'mouse' && run.lit) send(rows) }
  const quiet = still()
  return (
    <section ref={root} className="hp-sec cdt" aria-labelledby="cdt-h">
      <div className="hp-frame">
        <h2 id="cdt-h" className="hp-h2">What a credit buys</h2>
        <div className="cdt-map">
          <div ref={art} className={cx('cdt-art', (quiet || run.lit) && 'is-lit')} aria-hidden="true">
            <i className="cdt-halo" />
            <i className="cdt-line" /><span className="cdt-ray"><i /></span>
            <i className="cdt-post" /><span className="cdt-rail"><i /></span>
            <i className="cdt-joint" />
            <i className="cdt-bead" />
            {ROWS.map((r) => <i key={r[0]} className="cdt-drop" />)}
            <img className="cdt-coin" src={`/site/pricing/credit-${theme === 'dark' ? 'd' : 'l'}.webp`} width="84" height="84" alt="" draggable="false" onPointerEnter={point([0, 1, 2])} onClick={tap([0, 1, 2])} />
          </div>
          <dl className="cdt-rows">
            {ROWS.map(([name, parts], i) => (
              <div key={name} className="cdt-row" onPointerEnter={point([i])} onClick={tap([i])}>
                <dt>{name}</dt>
                <dd>{parts.map(([t, big]) => (big ? <span key={t} className="cdt-cost"><span>{t}</span><span className="cdt-shine" aria-hidden="true">{t}</span></span> : <span key={t}>{t}</span>)).flatMap((x, k) => (k ? [' ', x] : [x]))}</dd>
                <i className="cdt-tick" aria-hidden="true" />
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  )
}
