import { useEffect, useRef } from 'react'
import Btn from '../../homepage/Btn.jsx'
import { cx, still, topOf } from '../../homepage/util.js'
import { restAt } from '../story.js'
import { GO, PIN, startBuilt } from './built.js'
import './built.css'

/* How a twin is built (Figma 47:4470 light with 47:5607's steps, 47:7757 dark with 47:9228's). The card stays on screen
   while the story runs: people act, gather, fold into one twin, and the question comes down to it. The picture is two
   canvases, the curtain (curtain.js) and the people (people.js); built.js moves both from the scroll. */

const STEPS = [
  ['Observe', 'Millions of people leave a public record of what they follow, comment on and react to. Nobody asked them a question.'],
  ['Group', 'People are grouped into audiences by what they engage with, not by a demographic guess. Every audience has at least 100 real accounts behind it.'],
  ['Model', 'Planetarium models how the audience behaves as a whole. It never invents a persona, and it never models one person.'],
  ['Ask', 'Show the twin an ad, a message, a price or a page. It returns how the audience splits, with a range, a confidence level and the reasons behind it.'],
]

// The heading and the card stay on screen together: as drawn on a tall one, with the heading on two lines on a laptop.
// On a shorter screen still, the card holds alone and the heading fades as it leaves under the nav.
export function fit(geo) {
  const { h: V, z } = geo, room = V - 80 - 32
  const tall = room / 832, low = room / 760, share = (k, h) => { const s = Math.min(z, k); return { s, card: h - 600, top: 80 + (V - 80 - h * s) / 2 } }
  if (tall >= 0.94) return share(tall, 832)
  if (low >= 0.86) return { ...share(low, 760), low: true }
  const s = Math.min(z, Math.max(0.66, (V - 80 - 48) / 600))
  return { s, card: 232, alone: true, top: Math.min(140, 80 + (V - 80 - 600 * s) / 2) - 232 * s }
}

export default function Built({ geo, theme, onMethod }) {
  const root = useRef(null), track = useRef(null), sheet = useRef(null), canvas = useRef(null), api = useRef(null)
  const { desk, h: V, w } = geo
  const f = desk ? fit(geo) : { s: 1, top: 0, card: 232 }
  const place = useRef({})
  useEffect(() => {
    const el = root.current, sc = el.closest('.hp-root')
    const g = { V, desk, top: 0, fade: !desk ? 56 : f.alone ? 100 - f.top : 0 } // fade: how early the heading starts to leave, where the card holds alone
    // on a phone the heading scrolls away and the card alone holds, 76 from the top
    const read = () => { const top = desk ? f.top : 76 - el.querySelector('.bt-card').offsetTop; if (!desk) el.style.setProperty('--top', `${top}px`); g.top = topOf(track.current, sc) - top }
    read(); place.current = g
    const a = (api.current = startBuilt({ root: el, sheet: sheet.current, canvas: canvas.current, sc, geo: g, dark: theme === 'dark', still: still() }))
    const ro = new ResizeObserver(() => { read(); a.resize() })
    ro.observe(sc.firstElementChild); ro.observe(canvas.current)
    return () => { ro.disconnect(); a.stop() }
  }, [V, w, desk, theme, f.s, f.top, f.alone])
  const go = (k) => { const sc = root.current.closest('.hp-root'), y = place.current.top + (restAt(GO, PIN, k) / 100) * V; if (sc.__smooth?.to) sc.__smooth.to(y); else sc.scrollTo({ top: y, behavior: still() ? 'auto' : 'smooth' }) }
  return (
    <section id="built" ref={root} className={cx('hp-sec bt', f.low && 'is-low')} data-step="0" aria-labelledby="bt-h" style={{ '--s': f.s, '--card': `${f.card}px`, '--pin': `${(PIN / 100) * V}px`, '--top': `${f.top}px`, '--ch': `${Math.min(V - 92, 640)}px` }}>
      <div ref={track} className="bt-track">
        <div className="bt-hold">
          <div className="hp-frame bt-frame">
            <div className="bt-head">
              <h2 id="bt-h" className="hp-h2"><span>Built from what people do.</span> <span>Never from what they tell&nbsp;a&nbsp;researcher.</span></h2>
              <Btn href={onMethod}>See the full methodology</Btn>
            </div>
            <div className="bt-card">
              <div className="bt-stage" aria-hidden="true">
                <canvas ref={sheet} className="bt-cloth" />
                <canvas ref={canvas} className="bt-people" />
                <div className="bt-ask">
                  <p className="bt-asked"><Chat />Asked</p>
                  <p className="bt-q"><span>Would you pay $150 a month for a coworking membership?</span><span className="bt-more">and 7 more</span></p>
                </div>
                <div className="bt-reply">
                  <svg className="bt-bub" viewBox="0 0 224 132" width="224" height="132"><path d="M16 8L104 8L110.4 1C111.2 -.33 112.8 -.33 113.6 1L120 8L208 8C216.84 8 224 15.16 224 24V116C224 124.84 216.84 132 208 132H16C7.16 132 0 124.84 0 116V24C0 15.16 7.16 8 16 8Z" /></svg>
                  <p className="bt-verdict bt-rise">Too much for 4 in 5.</p>
                  <p className="bt-split bt-rise">{[0, 1, 2, 3, 4].map((i) => <i key={i} className="bt-mark" />)}<b>79%</b><span>77 to 83</span></p>
                  <p className="bt-only bt-rise"><b>58%</b><span>say only if work pays</span></p>
                </div>
              </div>
              <div className="bt-rail hp-desk" aria-hidden="true"><i className="bt-gone" /><i className="bt-beam" /></div>
              <div className="bt-seg hp-flow" aria-hidden="true">{STEPS.map(([t]) => <span key={t}><i /></span>)}</div>
              <ol className="bt-steps">
                {STEPS.map(([t, d], i) => (
                  <li key={t} className={cx('bt-step', `is-${i}`)}>
                    <button type="button" onClick={() => go(i)} aria-label={`Go to step ${i + 1}, ${t}`} />
                    <h3>{t}</h3>
                    <p>{d}</p>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
        <div className="bt-run" />
      </div>
    </section>
  )
}

const Chat = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" aria-hidden="true"><path d="M12 22C17.52 22 22 17.52 22 12C22 6.48 17.52 2 12 2C6.48 2 2 6.48 2 12C2 13.6 2.38 15.11 3.04 16.45C3.22 16.81 3.28 17.22 3.18 17.6L2.58 19.83C2.32 20.79 3.21 21.68 4.17 21.42L6.4 20.82C6.78 20.72 7.19 20.78 7.55 20.96C8.89 21.62 10.4 22 12 22ZM8 10.5H16M8 14H13.5" /></svg>
