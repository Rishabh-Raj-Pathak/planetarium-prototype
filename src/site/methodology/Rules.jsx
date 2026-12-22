import { useEffect, useRef } from 'react'
import { cx, still, topOf } from '../../homepage/util.js'
import { restAt } from '../story.js'
import { Icon } from './parts.jsx'
import { GO, PIN, bend, reach, startRules } from './rules.js'
import './rules.css'

/* Three rules every test follows (Figma 2137:307 light, 2313:841 dark; steps two and three beside the page). One test
   seen through one lens while the rules go by. The words round its rim are what people did. The third of them on the
   right is the test's own data: lit because the system never saw it, dark while the results are sealed, lit again when
   they are opened. The record in the middle says the same in plain words, one change per rule.
   Laws: Miller (three rules, one at a time), proximity (the line's bend and the light both point at the rule being
   read), Fitts (a whole rule takes you to its step). CRO: how it is scored comes before the scores. */

const RULES = [
  ['closed', 'Unseen data only', 'Every test uses data that was never used to build or tune the\u00a0system.'],
  ['flag', 'Pass marks set first', 'What counts as a pass is fixed before the results are\u00a0opened.'],
  ['ruler', 'Every number has a\u00a0range', 'No result is published without the range around\u00a0it.'],
]
const DID = { R: 'REACT', F: 'FOLLOW', S: 'SHARE', C: 'COMMENT' }
const WORDS = [...'RFRSFCFCFSCSRSCRCFRFRCFCSCSRFSCSFSCRCRSCSFCFCRCSFCRFRCFCSFRFRSFCSCFSFSRCSCRSCFSCRCRCRFSCRCRCRCRFCSRCRSFSFCRFCFSCFSFRFCSRCSCRSRFRSFCFC'].map((c) => DID[c]).join('   ')
const STATE = ['Data it never saw', 'Results still sealed', 'Result with its range']

export default function Rules({ theme, geo }) {
  const root = useRef(null), track = useRef(null), place = useRef({ top: 0, V: 1 })
  const dark = theme === 'dark', { desk, w, h: V, z } = geo
  // on desktop the frame's middle 600 fits the window under the nav; on a phone the column does
  const s = desk ? Math.min(z, Math.max(0.6, (V - 80 - 32) / 612)) : 1
  const loose = !desk && V < 620 // a phone on its side, or a zoomed page: nothing is held, all three rules are there to read
  const top = desk ? 80 + (V - 80 - 612 * s) / 2 - 116 * s : 0

  useEffect(() => {
    const el = root.current, sc = el.closest('.hp-root'), g = place.current
    const read = () => { g.V = V; g.top = topOf(track.current, sc) }
    read()
    const a = startRules({ root: el, sc, geo: g, still: still() })
    const ro = new ResizeObserver(() => { read(); a.resize() })
    ro.observe(sc.firstElementChild)
    return () => { ro.disconnect(); a.stop() }
  }, [V, w, desk, theme])
  const go = (k) => { const sc = root.current.closest('.hp-root'), y = place.current.top + (restAt(GO, PIN, k) / 100) * V; if (sc.__smooth?.to) sc.__smooth.to(y); else sc.scrollTo({ top: y, behavior: still() ? 'auto' : 'smooth' }) }

  const glow = dark ? [[0, '#40d6e8', 0.36], [0.6, '#bef0ff', 0.85], [0.9, '#fff', 1], [1, '#fff', 0]] : [[0, '#45cdf5', 0.5], [0.6, '#25b8e2', 0.9], [0.9, '#25a8e2', 1], [1, '#25a8e2', 0]]
  return (
    <section ref={root} className={cx('hp-sec ru', loose && 'is-loose')} data-step="0" aria-labelledby="ru-h" style={{ '--s': s, '--k': desk ? 1 : Math.max(0.5, Math.min((w - 40) / 496, (V - 380) / 496, 0.86)), '--v': `${V}px`, '--pin': `${(PIN / 100) * V}px`, '--at': `${top}px` }}>
      <div ref={track} className="ru-track">
        <div className="ru-hold">
          <div className="hp-frame ru-frame">
            <h2 id="ru-h" className="hp-h2">Three rules every test&nbsp;follows.</h2>
            <ol className="ru-list">
              {RULES.map(([icon, t, d], i) => (
                <li key={t} className={`ru-rule is-${i}`}>
                  <button type="button" onClick={() => go(i)} aria-label={`Go to rule ${i + 1}, ${t}`} />
                  <span className="ru-icon"><i /><Icon n={icon} s={20} w={1.5} /></span>
                  <h3>{t}</h3>
                  <p>{d}</p>
                </li>
              ))}
            </ol>
            <svg className="ru-thread hp-desk" width="120" height="520" viewBox="-8 -8 120 520" fill="none" aria-hidden="true">
              <defs>
                <linearGradient id="ru-trace" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="0" y2="504">{[[0, 0], [0.12, 0.12], [0.4, 0.16], [0.8, 0.1], [1, 0]].map(([o, a]) => <stop key={o} offset={o} stopColor={dark ? '#fff' : '#1c1e4a'} stopOpacity={dark ? a : a * 1.5} />)}</linearGradient>
                <linearGradient id="ru-lit" className="ru-grad" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="0" y2={reach(0)}>{glow.map(([o, c, a]) => <stop key={o} offset={o} stopColor={c} stopOpacity={a} />)}</linearGradient>
              </defs>
              <path className="ru-path" d={bend(0)} stroke="url(#ru-trace)" />
              {(dark ? [[7, 0.08], [4, 0.2], [1.5, 1]] : [[5, 0.12], [1.5, 1]]).map(([sw, o]) => <path key={sw} className="ru-path" d={bend(0)} stroke="url(#ru-lit)" strokeWidth={sw} strokeOpacity={o} />)}
            </svg>
            <div className="ru-lens">
              <div aria-hidden="true">
                {dark ? <>
                  <img className="ru-halo ru-turn" src="/homepage/studies/halo-d.webp" alt="" loading="lazy" decoding="async" />
                  <img className="ru-glass ru-turn" src="/homepage/studies/lens-d.webp" alt="" loading="lazy" decoding="async" />
                </> : <>
                  <i className="ru-shade" />
                  <img className="ru-body ru-turn" src="/homepage/studies/lens-l.webp" alt="" loading="lazy" decoding="async" />
                </>}
                <div className="ru-words"><pre className="ru-tune">{WORDS}</pre><div className="ru-test"><pre>{WORDS}</pre></div></div>
                {dark && <img className="ru-rim ru-turn" src="/homepage/studies/rim-d.webp" alt="" loading="lazy" decoding="async" />}
              </div>
              <div className="ru-record" aria-hidden="true">
                <p className="ru-every">Every test</p>
                <div className="ru-says">{STATE.map((t, i) => <p key={t} className={`ru-say is-${i}`}>{t}</p>)}</div>
                <div className="ru-scale">
                  <div className="ru-part is-0"><i className="ru-tuned" /><i className="ru-held" /><span style={{ left: 0 }}>Build and tune data</span><span className="is-lit" style={{ left: 232 }}><Icon n="closed" s={14} />Test data</span></div>
                  <div className="ru-part is-1"><i className="ru-dots" /><span style={{ left: 252 }}><Icon n="lock" s={14} />Results</span></div>
                  <div className="ru-part is-2"><i className="ru-axis" /><i className="ru-range" /><i className="ru-found" /><span className="is-lit" style={{ left: 160 }}><Icon n="ruler" s={14} />Range</span></div>
                  <div className="ru-mark"><i /><span><Icon n="flag" s={14} />Pass mark</span></div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="ru-run" />
      </div>
    </section>
  )
}
