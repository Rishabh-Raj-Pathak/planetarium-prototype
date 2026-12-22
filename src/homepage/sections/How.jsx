import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import Btn from '../Btn.jsx'
import { Mark } from '../Icons.jsx'
import { startMotes } from '../motes.js'
import { cx, still, usePauseOff, useSeen, watch } from '../util.js'
import './how.css'

/* How it works (Figma 2338:7516 light, 2338:15087 dark; the other tabs 2338:9152/9894/12606 and 2338:17337/18133/20899).
   Notes: "the selected fill slides (--ease-out, 240 ms), copy and screen crossfade together, the beam stays on the tab
   notch, it plays every 8 s until someone clicks".
   A switch never waits for its picture: the four screens are fetched and decoded while the section is still below the
   window, and stay drawn (at next to no opacity) while it is near, and so does the copy. The new one comes up over the old one, which holds
   until it is covered, so the window never dims half way.
   Arrival, once: the audiences' light runs in, the question takes it, and it falls onto the tabs (1.4 s in all).
   Laws: Hick (four named tabs, one screen at a time), Miller (four), Jakob (tabs on the window they change). */

const TABS = [
  { tab: 'Behavioral Twins', title: 'Understand your audience', text: 'Choose from 20,000+ ready-made audiences or build your own. Every Behavioral Twin is built from real recorded behavior, not survey answers.', cta: 'Explore audiences', alt: 'An audience in Planetarium: women in the US into beauty, skincare and hair routines, 863 people and 320 real comments.' },
  { tab: 'Instant Insights', title: 'Get instant insights', text: 'Ask any question about a price, an ad, a page or an idea. Your audience answers in under a minute, with the comments behind the call.', cta: 'Explore Instant Insights', alt: 'A question answered in Planetarium, with the audience’s verdict and the comments behind it.' },
  { tab: 'Research Studies', title: 'Run full-fledged research studies', text: 'Go deeper when the decision is bigger: concept tests, message tests and website walk-throughs across several audiences, with a method you can defend.', cta: 'Explore Research Studies', alt: 'A research study in Planetarium, run across several audiences.' },
  { tab: 'Compounding Intelligence', title: 'Intelligence compounds with usage', text: 'Every study teaches Planetarium your brand. It remembers what worked, connects the results and recommends what to change next.', cta: 'Explore Intelligence', alt: 'Planetarium’s overview of a brand: what past studies found and what to change next.' },
]
const TAGS = [
  { k: 'cook', name: 'Home cooking & recipes', how: 'Ready-made', faces: [5, 10, 7] },
  { k: 'shop', name: 'Sustainable shoppers', how: 'Ready-made', faces: [8, 17, 18] },
  { k: 'foll', name: 'Your followers', how: 'From your brand', faces: [2, 15, 11] },
  { k: 'busy', name: 'Busy parents, 30-45', how: 'Described by you', faces: [6, 9, 20] },
]
const EVERY = 8000
// the window with its tab notch, as one shape
const PANEL = 'M80 688a16 16 0 0 1 16-16H378a16 16 0 0 0 16-16V640a16 16 0 0 1 16-16H1030a16 16 0 0 1 16 16V656a16 16 0 0 0 16 16H1344a16 16 0 0 1 16 16V1200H80Z'
// where each audience's light runs, outside in, and the fall from the question to the notch
const RUNS = [
  { pts: [[20, 380], [160, 391], [310, 411], [400, 424], [502, 434]], n: 7, rgb: '150,255,238' },
  { pts: [[20, 482], [160, 474], [280, 463], [370, 452], [502, 434]], n: 7, rgb: '214,190,255' },
  { pts: [[1420, 382], [1250, 391], [1110, 410], [1030, 422], [938, 434]], n: 7, rgb: '255,204,170' },
  { pts: [[1420, 486], [1250, 477], [1150, 465], [1050, 450], [938, 434]], n: 7, rgb: '255,228,160' },
  { pts: [[720, 466], [720, 510], [720, 560], [720, 622]], n: 9, rgb: '255,255,255', fall: true, spread: 26 },
]
const Art = ({ name, x, y, w, h, c }) => <img className={c} src={`/homepage/how/${name}.webp`} alt="" decoding="async" loading="lazy" style={{ left: x, top: y, width: w, height: h }} />

export default function How({ theme, geo, onStart }) {
  const root = useRef(null), stage = useRef(null), row = useRef(null), fill = useRef(null), touched = useRef(false), over = useRef(false)
  const [{ i, last }, setAt] = useState({ i: 0, last: 0 }) // the tab, and the one it came from
  const screens = useRef(null), [near, setNear] = useState(false)
  const seen = useSeen(stage, '0px 0px -30% 0px')
  usePauseOff(root)
  const dark = theme === 'dark'

  useEffect(() => watch(root.current, setNear, '100% 0px 100% 0px'), [])
  useEffect(() => { if (near) for (const im of screens.current.children) im.decode?.().catch(() => {}) }, [near, dark])
  const setI = (n) => setAt((a) => (a.i === n ? a : { i: n, last: a.i }))

  const pick = (n, focus) => {
    touched.current = true
    setI(n)
    if (focus) row.current?.children[n]?.focus({ preventScroll: true })
  }
  // plays by itself until someone picks, and only while it can be seen
  useEffect(() => {
    if (!seen) return
    let on = false, t = 0
    const plan = () => { clearTimeout(t); if (on && !touched.current) t = setTimeout(() => { if (!touched.current && !over.current && !document.hidden) setI((i + 1) % TABS.length); else plan() }, EVERY) }
    const un = watch(stage.current, (v) => { on = v; plan() }, '-20% 0px -20% 0px')
    return () => { un(); clearTimeout(t) }
  }, [seen, i])

  // the fill sits under the picked tab at that tab's own size, and a switch slides it there from the last one. Only its
  // transform moves, so nothing is painted again on the way. A click half way starts from where it is.
  const place = (n, slide) => {
    const f = fill.current, b = row.current?.children[n]
    if (!b || !f) return
    const was = f.getBoundingClientRect()
    f.getAnimations().forEach((a) => a.cancel())
    f.style.left = `${b.offsetLeft}px`; f.style.width = `${b.offsetWidth}px`
    if (!slide || !was.width || still()) return
    const is = f.getBoundingClientRect(), z = is.width / f.offsetWidth || 1
    f.animate([{ transform: `translate3d(${(was.left - is.left) / z}px, 0, 0) scaleX(${was.width / is.width})` }, { transform: 'translate3d(0, 0, 0) scaleX(1)' }], { duration: 240, easing: 'cubic-bezier(0.215, 0.61, 0.355, 1)' })
  }
  const at = useRef(-1)
  useLayoutEffect(() => {
    place(i, at.current >= 0 && at.current !== i)
    at.current = i
    // on small screens the row scrolls: keep the picked tab in it
    const wrap = row.current?.parentElement, b = row.current?.children[i]
    if (wrap && b && wrap.scrollWidth > wrap.clientWidth + 2) wrap.scrollTo({ left: b.offsetLeft - 20, behavior: still() ? 'auto' : 'smooth' })
  }, [i, geo.w])
  useEffect(() => { document.fonts?.ready.then(() => place(Math.max(0, at.current))) }, [])

  // motes of light on their way in: audience, question, tabs
  const motes = useRef(null)
  useEffect(() => {
    if (!geo.desk || !seen || still()) return
    const m = startMotes(motes.current, { w: 1440, h: 300, oy: 344, runs: RUNS, k: geo.zs, light: !dark })
    const un = watch(root.current, (v) => m.pause(!v), '0px')
    return () => { un(); m.stop() }
  }, [geo.desk, geo.zs, seen, dark])

  const onKey = (e) => {
    const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]
    if (d) { e.preventDefault(); pick((i + d + TABS.length) % TABS.length, true) }
  }
  return (
    <section ref={root} id="how" className={cx('hp-sec hp-how', seen && 'is-in', near && 'is-near')} aria-labelledby="hp-how-h">
      <div className="hp-frame is-wide">
        <div className="hw-art" aria-hidden="true">
          {!dark && <Art c="hw-surface" name="surface-l" x={32} y={48} w={1376} h={1120} />}
          {!dark && <Art c="hw-letters" name="letters-l" x={32} y={48} w={1376} h={1120} />}
          <Art c="hw-lit is-horizon" name="horizon" x={159} y={406} w={1125} h={405} />
          <Art c="hw-lit is-answers" name="answers" x={6} y={347} w={1426} h={181} />
          <div className="hw-fall"><Art c="hw-lit" name="beam" x={0} y={0} w={244} h={180} /></div>
          <canvas ref={motes} className="hw-motes hp-desk" />
        </div>
        <h2 id="hp-how-h" className="hp-h2 hw-h">Ask your audience anything. Get the answers instantly.</h2>
        <div className="hw-copy">
          {TABS.map((t, n) => (
            <div key={t.tab} className={cx('hw-pane', n === i && 'is-on')} inert={n !== i}>
              <h3>{t.title}</h3>
              <p>{t.text}</p>
              <Btn onClick={onStart}>{t.cta}</Btn>
            </div>
          ))}
        </div>
        <ul className="hw-tags" aria-label="Audiences you can ask">
          {TAGS.map((t) => (
            <li key={t.k} className={`hw-tag is-${t.k}`}>
              <span className="hw-faces">{t.faces.map((f) => <img key={f} src={`/home/people/p${f}.webp`} width="16" height="16" alt="" />)}</span>
              <b>{t.name}</b><span>{t.how}</span>
            </li>
          ))}
        </ul>
        <p className="hw-q"><Mark s={20} /><span>Drawn from 62M people modeled</span></p>
        <div ref={stage} className="hw-window" onPointerEnter={() => { over.current = true }} onPointerLeave={() => { over.current = false }}>
          <div className="hw-body">
            <svg className="hw-panel hp-desk" viewBox="80 624 1280 564" width="1280" height="564" aria-hidden="true">
              <defs><linearGradient id="hw-pf" x1="0" y1="624" x2="0" y2="680" gradientUnits="userSpaceOnUse"><stop offset="0" className="hw-p0" /><stop offset="1" className="hw-p1" /></linearGradient></defs>
              <path d={PANEL} fill="url(#hw-pf)" /><path className="hw-stroke" d={PANEL} transform="translate(0.5 0.5)" fill="none" />
            </svg>
            <div ref={screens} className="hw-screens">
              {TABS.map((t, n) => <img key={t.tab} id={`hw-screen-${n}`} role="tabpanel" className={cx(n === i ? 'is-on' : n === last && 'is-last')} src={`/homepage/how/win-${dark ? 'd' : 'l'}-${n + 1}.webp`} alt={n === i ? t.alt : ''} aria-hidden={n !== i} width="1280" height={dark ? 516 : 496} loading={near ? 'eager' : 'lazy'} decoding="async" />)}
            </div>
          </div>
          <div className="hw-tabs">
            <div ref={row} className="hw-row" role="tablist" aria-label="What Planetarium does" onKeyDown={onKey}>
              {TABS.map((t, n) => <button key={t.tab} type="button" role="tab" aria-selected={n === i} aria-controls={`hw-screen-${n}`} tabIndex={n === i ? 0 : -1} onClick={() => pick(n)}>{t.tab}</button>)}
              <i ref={fill} className="hw-fill" role="presentation" />
            </div>
          </div>
        </div>
        <div className="hw-art is-over hp-desk" aria-hidden="true">
          <Art c="hw-lit is-edge" name="edge" x={94} y={571} w={1252} h={111} />
          <Art c="hw-lit is-glint" name="glint" x={597} y={446} w={246} h={24} />
        </div>
      </div>
    </section>
  )
}
