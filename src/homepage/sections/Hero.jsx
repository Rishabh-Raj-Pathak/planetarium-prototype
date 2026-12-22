import { useEffect, useRef, useState } from 'react'
import Btn from '../Btn.jsx'
import PromptBox from '../PromptBox.jsx'
import { Bulb, Danger, Gallery, Globe } from '../Icons.jsx'
import { startStrands } from '../strands.js'
import { SITE, clamp, cx, still, usePauseOff, watch } from '../util.js'

/* Hero (Figma 2338:7212 light, 2338:14714 dark; notes 2338:7094).
   Motion: the example question types itself; the streams rise from under the fold into the box and keep carrying light;
   each kind of test on the sides has its own trace, lit while you point at it, and a click hands that test to the box.
   Laws: Jakob (a prompt box, used like the ones people know), paradox of the active user (a working example instead
   of a tour), Fitts (the ask sits on the box). CRO: one promise, one primary action, proof right under the fold. */

const FLOOR = (dx) => `M${-dx} 604H252C260 604 266.828 601.172 272.485 595.515L311.515 556.485C317.172 550.828 324 548 332 548H348`
const TRACE = {
  site: 'M272 288H280C285.333 288 288 290.667 288 296V400C288 408 290.828 414.828 296.485 420.485L303.515 427.515C309.172 433.172 316 436 324 436H348',
  ad: 'M208 472H232C240 472 246.828 474.828 252.485 480.485L279.515 507.515C285.172 513.172 292 516 300 516H348',
}
const SOURCES = [
  { k: 'site', side: 'l', test: 'Website copy', Icon: Globe, x: 241, y: 414, d: TRACE.site },
  { k: 'ad', side: 'l', test: 'Two ads', Icon: Gallery, x: 184, y: 598, d: TRACE.ad },
  { k: 'idea', side: 'r', test: 'A new idea', Icon: Bulb, x: 1199, y: 414, d: TRACE.site },
  { k: 'risk', side: 'r', test: 'Backlash risk', Icon: Danger, x: 1269, y: 598, d: TRACE.ad },
]

// one run of light along a trace: a dash of a unit-length path, so every trace takes the same light
function pulse(path, { ms, delay = 0 }) {
  return path.animate([{ strokeDashoffset: 0.24, opacity: 0 }, { opacity: 1, offset: 0.12 }, { opacity: 1, offset: 0.86 }, { strokeDashoffset: -1, opacity: 0 }], { duration: ms, delay, easing: 'cubic-bezier(0.45, 0, 0.25, 1)', fill: 'both' })
}

export default function Hero({ theme, geo, onStart }) {
  const root = useRef(null), art = useRef(null), svg = useRef(null)
  const [type, setType] = useState('A price')
  const [hot, setHot] = useState(null)
  usePauseOff(root)
  const { w, z, desk } = geo
  const dark = theme === 'dark'
  const over = desk ? Math.max(0, (w / z - 1440) / 2) : 0 // how far the page runs past the frame on each side

  // the streams, anchored under the box: on desktop at the frame's own place, on phones wherever the box landed
  useEffect(() => {
    const host = art.current, sec = root.current
    if (!host || !sec || !w) return
    const pointer = { x: 0, y: 0, on: false }
    let s = null, key = '', t = 0, on = true
    const build = () => {
      const box = sec.querySelector('.hp-bezel').getBoundingClientRect(), hr = host.getBoundingClientRect()
      const ay = box.bottom - hr.top - 12 * z, ax = box.left - hr.left + box.width / 2
      const W = Math.round(hr.width), H = Math.round(hr.height)
      const next = [W, H, Math.round(ay), Math.round(ax), dark].join()
      if (next === key || H < 40) return
      key = next
      s?.stop()
      const sx = Math.max(1, W / (1440 * z)), sy = desk ? z : (H - ay) / 344, sk = desk ? z : clamp(W / 760, 0.6, 1)
      const map = (x, y) => { const u = clamp((y - 710) / 340); return [ax + (x - 720) * sk * (1 + (sx - 1) * u * u), ay + (y - 706) * sy] }
      s = startStrands(host, { W, H, map, k: sk, dark, still: still(), pointer })
      s.pause(!on)
    }
    build()
    const ro = new ResizeObserver(() => { clearTimeout(t); t = setTimeout(build, 160) })
    ro.observe(host)
    ro.observe(sec.querySelector('.hp-bezel'))
    const un = watch(host, (v) => { on = v; s?.pause(!v) }, '0px')
    const move = (e) => { const r = host.getBoundingClientRect(); pointer.x = e.clientX - r.left; pointer.y = e.clientY - r.top; pointer.on = e.pointerType === 'mouse' }
    const leave = () => { pointer.on = false }
    sec.addEventListener('pointermove', move, { passive: true })
    sec.addEventListener('pointerleave', leave)
    return () => { clearTimeout(t); ro.disconnect(); un(); s?.stop(); sec.removeEventListener('pointermove', move); sec.removeEventListener('pointerleave', leave) }
  }, [w, z, desk, dark])

  // light along the traces: each on its own clock, and at once for the one under the pointer
  useEffect(() => {
    if (!desk || still()) return
    const el = svg.current, timers = new Map(), live = new Set()
    let on = true
    const fire = (k, ms) => el.querySelectorAll(`[data-p="${k}"]`).forEach((p) => { const a = pulse(p, { ms }); live.add(a); a.onfinish = () => live.delete(a) })
    const loop = (k) => { if (on && !document.hidden) fire(k, k.startsWith('floor') ? 2600 : 1900); timers.set(k, setTimeout(() => loop(k), 4200 + Math.random() * 3600)) }
    ;['site', 'floorl', 'idea', 'ad', 'floorr', 'risk'].forEach((k, i) => timers.set(k, setTimeout(() => loop(k), 1500 + i * 700)))
    el.fire = fire
    const un = watch(root.current, (v) => { on = v }, '0px')
    return () => { un(); timers.forEach(clearTimeout); live.forEach((a) => a.cancel()) }
  }, [desk])
  useEffect(() => {
    if (!hot || still()) return
    const run = () => svg.current?.fire?.(hot, 1300)
    run()
    const t = setInterval(run, 900)
    return () => clearInterval(t)
  }, [hot])

  const lines = (side) => {
    const list = [...SOURCES.filter((s) => s.side === side), { k: side === 'l' ? 'floorl' : 'floorr', d: FLOOR(dark ? over - 40 : -80), floor: true }]
    return (
      <g key={side} transform={side === 'l' ? undefined : 'translate(1440 0) scale(-1 1)'}>
        {list.map((s) => (
          <g key={s.k} className={cx('hp-trace', `is-${side}`, s.floor && 'is-floor', hot === s.k && 'is-hot')}>
            <path className="t-groove" d={s.d} transform="translate(1 1)" />
            <path className="t-line" d={s.d} />
            <path className="t-lit" d={s.d} />
            {['glow', 'tint', 'core'].map((c) => <path key={c} data-p={s.k} className={`t-p is-${c}`} d={s.d} pathLength="1" />)}
          </g>
        ))}
      </g>
    )
  }

  return (
    <section ref={root} id="top" className="hp-sec hp-hero" aria-labelledby="hp-h1">
      <div className="hp-hero-sky" aria-hidden="true">
        {dark ? <img className="hp-top" src="/homepage/hero/top-d.webp" alt="" width="1440" height="300" /> : <><i className="hp-grid" /><i className="hp-hatch is-l" /><i className="hp-hatch is-r" /></>}
      </div>
      <div ref={art} className="hp-streams" aria-hidden="true">
        {dark && <div className="hp-wipe"><img src="/homepage/hero/streams-d.webp" alt="" width="1440" height="900" /></div>}
      </div>
      <div className="hp-frame">
        <svg ref={svg} className="hp-traces hp-desk" width="1440" height="900" viewBox="0 0 1440 900" fill="none" aria-hidden="true">
          <defs><linearGradient id="hp-floor" gradientUnits="userSpaceOnUse" x1={40 - over} y1="0" x2="348" y2="0"><stop stopColor="#fff" stopOpacity="0" /><stop offset="1" stopColor="#fff" stopOpacity="0.14" /></linearGradient></defs>
          {lines('l')}{lines('r')}
          <g className="t-pads">{[433, 513, 545].flatMap((y) => [[345, y], [1089, y]]).concat([[77, 601], [1357, 601]]).map(([x, y]) => <rect key={`${x}${y}`} x={x} y={y} width="6" height="6" rx="2" />)}</g>
        </svg>
        <div className="hp-hero-copy">
          <p className="hp-eyebrow"><span className="hp-tag">Customer insights</span><span>in minutes, not weeks.</span></p>
          <h1 id="hp-h1">Never make another decision without your customer in the room.</h1>
          <p className="hp-lede">Research used to take weeks. Now it takes a question. Behavioral Twins let anyone ask, so every team decides faster and with more confidence.</p>
          <div className="hp-ctas"><Btn onClick={onStart}>Start free</Btn><Btn kind="secondary" href={`${SITE}/demo`}>Book a demo</Btn></div>
        </div>
        <PromptBox className="hp-hero-box" example autoFocus type={type} onType={setType} cta="Ask your audience" label="Ask your audience a question"
          faces={[3, 7, 18]} name="Home cooking & recipes" status="behavioral twins" onAsk={onStart}
          edge={dark && <img className="hp-entry" src="/homepage/hero/entry-d.webp" width="511" height="125" alt="" aria-hidden="true" />} />
        <div className="hp-sources" role="group" aria-label="Kinds of test">
          {SOURCES.map(({ k, side, test, Icon, x, y }) => (
            <button key={k} type="button" className={cx('hp-src', `is-${side}`, type === test && 'is-on')} style={{ '--x': `${x}px`, '--y': `${y}px` }} aria-pressed={type === test}
              onPointerEnter={(e) => e.pointerType === 'mouse' && setHot(k)} onPointerLeave={() => setHot(null)} onFocus={() => setHot(k)} onBlur={() => setHot(null)} onClick={() => { setType(test); svg.current?.fire?.(k, 900) }}>
              <span className="hp-node"><Icon /></span><span>{test}</span>
            </button>
          ))}
        </div>
      </div>
    </section>
  )
}
