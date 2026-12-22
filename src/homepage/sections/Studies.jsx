import { useEffect, useRef, useState } from 'react'
import { Ads, Offers, Price, Website } from '../Icons.jsx'
import { cx, usePauseOff, useSeen, watch } from '../util.js'
import './studies.css'

/* Real studies (Figma 2338:8535 light, 2338:16312 dark; the other three beside them; notes 2338:7094).
   Hover a question (tap on touch): its segment fills blue, the light on the rim slides round to face it and the answer
   crossfades inside the lens. It plays from the price every 6 s until someone picks. Reduced motion swaps.
   The pill in the lens names what was tested. The heading already says the studies are real, so the pill doesn't repeat it.
   The four segments sit 26° apart, so one turn moves the blue segment, the rim light and the light planet together.
   Laws: Hick (four real questions), Doherty (the answer is there on hover), proximity (question faces its answer). */

const STEP = -26
const STUDIES = [
  { q: ['Would you buy the', 'Wash Away 4-Pack at $40?'], y: 396, r: 574, Icon: Price, type: 'A price', verdict: 'Rework pricing', text: 'Most twins balked at $40. The full report shows the answer split, the price that would land, and the comments behind it.', faces: true, scope: '3 audiences', at: [714, 502, 300] },
  { q: ['Which ad would make you', 'stop scrolling?'], y: 520, r: 528, Icon: Ads, type: 'Two ads', verdict: 'Too close to call', text: 'An honest answer: sharpen the hook and re-run.', faces: true, scope: '3 audiences', at: [750, 514, 228] },
  { q: ['Full price, or 30% off for', 'Black Friday?'], y: 656, r: 528, Icon: Offers, type: 'Two offers', verdict: 'Discount strongly favored', text: 'The split by audience shows where the discount matters most.', scope: 'Same product', at: [682, 516, 364] },
  { q: ['20 simulated visitors', 'walked the site'], y: 780, r: 574, Icon: Website, type: 'Website test', verdict: '0 of 20 acted', text: 'A score out of 100, who visited, how each visit ended, and the top fix flagged.', scope: 'getwashedaway.com', at: [714, 516, 300] },
]
const EVERY = 6000
// answers people type, running round inside the rim: each line starts 11 letters further on
const WORDS = 'NIGHT   PRICE   ONE FOR ME   WAIT FOR SALE   EASY YES   MAYBE LATER   BUY   NOT NOW   TO GIFT   TAKE IT   TOO MUCH   STOP   '
const LINES = Array.from({ length: 28 }, (_, i) => (WORDS + WORDS).slice((i * 11) % WORDS.length).concat(WORDS).slice(0, 40)).join('\n')
const arc = (mid) => { const a = mid - 0.21, b = mid + 0.21, p = (t) => `${(306 + 305 * Math.cos(t)).toFixed(2)} ${(306 + 305 * Math.sin(t)).toFixed(2)}`; return `M${p(a)}A305 305 0 0 1 ${p(b)}` }
const MID = [0, 1, 2, 3].map((i) => 3.822 - i * 0.4538)

export default function Studies({ theme, geo }) {
  const root = useRef(null), stage = useRef(null), touched = useRef(false), intent = useRef(0)
  const [i, setI] = useState(0)
  const seen = useSeen(stage, '0px 0px -30% 0px')
  usePauseOff(root)
  const dark = theme === 'dark'

  const pick = (n) => { touched.current = true; setI(n) }
  const hover = (n) => (e) => { if (e.pointerType !== 'mouse') return; clearTimeout(intent.current); intent.current = setTimeout(() => pick(n), 70) }
  useEffect(() => () => clearTimeout(intent.current), [])
  useEffect(() => {
    if (!seen) return
    let on = false, t = 0
    const plan = () => { clearTimeout(t); if (on && !touched.current) t = setTimeout(() => { if (touched.current) return; if (document.hidden) plan(); else setI((n) => (n + 1) % 4) }, EVERY) }
    const un = watch(stage.current, (v) => { on = v; plan() }, '-20% 0px -20% 0px')
    return () => { un(); clearTimeout(t) }
  }, [seen, i])

  return (
    <section ref={root} id="studies" className={cx('hp-sec hp-studies', seen && 'is-in')} style={{ '--turn': `${i * STEP}deg` }} aria-labelledby="hp-studies-h">
      <div className="hp-frame">
        <div className="st-head">
          <p className="hp-pill">Real studies</p>
          <h2 id="hp-studies-h" className="hp-h2">What you get back, in under a minute.</h2>
          <p className="hp-sub st-sub">Four real questions from one consumer brand, answered by behavioral twins.</p>
        </div>
        <div ref={stage} className="st-stage">
          <div className="st-lens" aria-hidden="true">
            {dark ? <>
              <img className="st-halo st-turn" src="/homepage/studies/halo-d.webp" alt="" loading="lazy" decoding="async" />
              <img className="st-glass" src="/homepage/studies/lens-d.webp" alt="" loading="lazy" decoding="async" />
            </> : <>
              <i className="st-shade" />
              <img className="st-body st-turn" src="/homepage/studies/lens-l.webp" alt="" loading="lazy" decoding="async" />
            </>}
            <pre className="st-words">{LINES}</pre>
            {dark && <img className="st-rim st-turn" src="/homepage/studies/rim-d.webp" alt="" loading="lazy" decoding="async" />}
          </div>
          <svg className="st-ring" width="612" height="612" viewBox="0 0 612 612" fill="none" aria-hidden="true">
            <defs><linearGradient id="st-lit" x1="0" y1="60" x2="0" y2="190" gradientUnits="userSpaceOnUse"><stop stopColor={dark ? '#8fd0ff' : '#2e8df7'} /><stop offset="1" stopColor={dark ? '#2180ff' : '#1d68dc'} /></linearGradient></defs>
            {MID.map((m) => <path key={m} className="st-seg" d={arc(m)} strokeWidth="2" />)}
            <g className="st-turn st-lit"><path d={arc(MID[0])} stroke="url(#st-lit)" strokeWidth="6" opacity="0.14" strokeLinecap="round" /><path d={arc(MID[0])} stroke="url(#st-lit)" strokeWidth="2" /></g>
          </svg>
          <div className="st-answers" aria-live="polite">
            {STUDIES.map(({ Icon, ...s }, n) => (
              <div key={s.type} className={cx('st-answer', n === i && 'is-on')} aria-hidden={n !== i} style={geo.desk ? { left: s.at[0] - 584, top: s.at[1] - 336, width: s.at[2] } : undefined}>
                <p className="st-type"><Icon />{s.type}</p>
                <p className="st-verdict">{s.verdict}</p>
                <p className="st-text">{s.text}</p>
                <p className="st-scope">{s.faces && <span className="hp-faces">{[3, 7, 18].map((f) => <img key={f} src={`/home/people/p${f}.webp`} width="24" height="24" alt="" />)}</span>}{s.scope}</p>
              </div>
            ))}
          </div>
          <div className="st-qs" role="group" aria-label="Pick a study">
            <i className="st-mark" aria-hidden="true" style={{ '--n': i }} />
            {STUDIES.map((s, n) => (
              <button key={s.type} type="button" className={cx('st-q', n === i && 'is-on')} aria-pressed={n === i} style={geo.desk ? { top: s.y, right: 1440 - s.r } : undefined} onPointerEnter={hover(n)} onPointerLeave={() => clearTimeout(intent.current)} onClick={() => pick(n)} onFocus={(e) => { if (e.currentTarget.matches(':focus-visible')) pick(n) }}>
                {s.q[0]} <br className="hp-desk" />{s.q[1]}
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
