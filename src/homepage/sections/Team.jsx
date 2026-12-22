import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { C, SPECK_LIST, meridian, speck } from '../../components/canTestMotion.js'
import { EASE } from '../../components/tripEase.js'
import { Chevron } from '../Icons.jsx'
import { SITE, clamp, cx, scrollY, scrollerOf, still, topOf, usePauseOff, useSeen, watch } from '../util.js'
import { CASES, TEAMS } from './teamData.js'
import './team.css'

/* By team and use case (Figma 2338:8579 light, 2338:16418 dark; six more stops beside each; notes 2338:7094).
   "The section pins and each scroll step brings the next name to the needle: the planet turns 4.5 degrees until the
   name sits on it (--ease-back, 500 ms), then the light runs into the window, window and copy crossfade (240 ms)."
   The scroll only says which stop is on; the turn itself is one move that always finishes, so it never sits between
   two names. Click a name to go there. Under 1100 the dial lies on its side, the planet above and the names along its
   lower rim: slide it or tap a name. Reduced motion crossfades.
   Laws: Hick (one team at a time), Fitts (names reach the needle), serial position (all use cases last). */

const LAST = TEAMS.length - 1
const HOLD = 26, SEG = 42 // vh: the first stop's hold, then one stop per 42vh
const PIN = HOLD + SEG * LAST + 4
const placeOf = (k) => (k === 0 ? 4 : HOLD + SEG * (k - 1) + SEG * 0.45)
const TURN = 500
const RINGS = [0, 1, 2, 3, 4, 5]
const rad = (d) => (d * Math.PI) / 180
// ticks round the rim, every 1.5 degrees; every third one is the long one under a name
const FINE = Array.from({ length: 121 }, (_, i) => (i - 46) * 1.5).filter((a) => a % 4.5 || a < 0 || a > 27).map((a) => `M${(490 * Math.cos(rad(a))).toFixed(1)} ${(490 * Math.sin(rad(a))).toFixed(1)}L${(498 * Math.cos(rad(a))).toFixed(1)} ${(498 * Math.sin(rad(a))).toFixed(1)}`).join('')
const OVER = 'M0 180V16A16 16 0 0 1 16 0H400' // up the window's edge and over its corner
const OVER_PHONE = 'M0 180V62A62 62 0 0 1 62 0H318'

// the light, played once each time a stop lands: along the needle's line, into the edge, up and over
function Trace({ i }) {
  const last = i === LAST, phone = i === 1, from = Math.max(400, 186 + TEAMS[i].w + 40), x = phone ? 638 : 640
  return (
    <div className="tm-trace" aria-hidden="true">
      <i className="tm-beam" style={{ left: from, width: x - from }} />
      <i className="tm-bloom" style={{ left: x - 6 }} />
      <svg className="tm-flare" style={{ left: x - 10 }} width="10" height="20" viewBox="0 0 10 20"><path fill="var(--lite)" d="M0 9.5C6 9.5 10 5.5 10 0V20C10 14.5 6 10.5 0 10.5Z" /></svg>
      <i className={cx('tm-down', last && 'is-short')} style={{ left: x - 1 }} />
      {last ? <i className="tm-down is-short is-up" style={{ left: x - 1 }} /> : (
        <svg className="tm-over" style={{ left: x }} width="400" height="180" viewBox="0 0 400 180" fill="none">
          {[[12, 0.06], [6, 0.12], [3, 0.24]].map(([w, o]) => <path key={w} d={phone ? OVER_PHONE : OVER} pathLength="1" stroke="url(#tm-edge)" strokeWidth={w} strokeOpacity={o} />)}
          <path d={phone ? OVER_PHONE : OVER} pathLength="1" stroke="url(#tm-edge)" strokeWidth="1.5" />
        </svg>
      )}
    </div>
  )
}

export default function Team({ theme, geo }) {
  const root = useRef(null), hold = useRef(null), wheel = useRef(null), sphere = useRef(null), tabs = useRef([])
  const [i, setI] = useState(0)
  const now = useRef(0), t = useRef({ v: 0, raf: 0 }).current
  const seen = useSeen(hold, '0px 0px -40% 0px')
  usePauseOff(root)
  const dark = theme === 'dark', { h: V, z, desk } = geo
  // the held band is 290 to 1010 of the frame; it fits under the nav, and shrinks on short screens
  const s = desk ? Math.min(z, Math.max(0.62, (V - 92) / 724)) : 1
  const stick = desk ? 80 + (V - 80 - 720 * s) / 2 - 290 * s : 0

  const go = (k) => { if (k === now.current) return; now.current = k; setI(k) }
  useEffect(() => {
    if (!desk) return
    const el = root.current, sc = scrollerOf(el)
    let top = 0, on = false
    const read = () => { top = topOf(el, sc) - stick }
    const step = () => {
      if (!on) return
      const P = ((scrollY(sc, performance.now()) - top) / V) * 100, k = now.current
      const at = (P - HOLD) / SEG + 1 // stop k holds from k to k + 1
      const n = clamp(Math.floor(at), 0, LAST)
      if (n !== k && (n > k ? at > k + 1.04 : at < k - 0.04 || n < k - 1)) go(n) // a little give, so a wobble at the line doesn't flip it
    }
    read()
    const ro = new ResizeObserver(() => { read(); step() })
    ro.observe(sc.firstElementChild)
    const un = watch(el, (v) => { on = v; step() }, '0px')
    sc.addEventListener('scroll', step, { passive: true })
    return () => { ro.disconnect(); un(); sc.removeEventListener('scroll', step) }
  }, [desk, V, stick])

  // the planet's surface turns with the names: its meridians sweep and its specks travel, on the same curve
  const paint = (v) => {
    const el = sphere.current
    if (!el) return
    const u = (v * 4.5) / 8
    el.querySelectorAll('ellipse').forEach((m, j) => { const { rx, a } = meridian(j, u); m.setAttribute('rx', rx.toFixed(2)); m.setAttribute('opacity', a.toFixed(3)) })
    el.querySelectorAll('circle').forEach((d, j) => { const p = speck(SPECK_LIST[j], u); d.setAttribute('cx', (p.x + 1 - C[0]).toFixed(2)); d.setAttribute('cy', (p.y + 1 - C[1]).toFixed(2)); d.setAttribute('opacity', p.a.toFixed(3)) })
  }
  useLayoutEffect(() => { paint(t.v) }, [dark, desk]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    cancelAnimationFrame(t.raf)
    if (still() || t.v === i) { t.v = i; paint(i); return }
    const from = t.v, t0 = performance.now()
    const f = (n) => { const u = clamp((n - t0) / TURN); t.v = from + (i - from) * EASE.back(u); paint(t.v); t.raf = u < 1 ? requestAnimationFrame(f) : 0 }
    t.raf = requestAnimationFrame(f)
    return () => cancelAnimationFrame(t.raf)
  }, [i]) // eslint-disable-line react-hooks/exhaustive-deps

  const pick = (k, focus) => {
    if (focus) tabs.current[k]?.focus({ preventScroll: true })
    if (!desk) { go(k); return }
    const el = root.current, sc = scrollerOf(el), y = topOf(el, sc) - stick + (placeOf(k) / 100) * V
    if (sc.__smooth?.to) sc.__smooth.to(y); else sc.scrollTo({ top: y, behavior: still() ? 'auto' : 'smooth' })
  }
  // the footer's teams and use cases open their stop here
  const open = useRef(null)
  open.current = (k) => { if (!desk) { go(k); root.current.scrollIntoView({ block: 'start', behavior: still() ? 'auto' : 'smooth' }) } else pick(k) }
  useEffect(() => { const el = root.current, f = (e) => open.current(e.detail); el.addEventListener('hp-pick', f); return () => el.removeEventListener('hp-pick', f) }, [])
  const keys = (e) => {
    const k = { ArrowDown: i + 1, ArrowRight: i + 1, ArrowUp: i - 1, ArrowLeft: i - 1, Home: 0, End: LAST }[e.key]
    if (k == null) return
    e.preventDefault(); pick(clamp(k, 0, LAST), true)
  }

  // phones: the dial follows the finger and settles on the nearest name
  const drag = useRef(null)
  const down = (e) => { if (!desk && e.button <= 0) drag.current = { x: e.clientX, id: e.pointerId, on: false, n: 0, at: e.timeStamp } }
  const move = (e) => {
    const d = drag.current
    if (!d || d.id !== e.pointerId) return
    const dx = e.clientX - d.x
    if (!d.on) { if (Math.abs(dx) < 8) return; d.on = true; e.currentTarget.setPointerCapture?.(e.pointerId); wheel.current.style.transition = 'none' }
    let n = -dx / 170
    const at = now.current + n
    if (at < 0) n = -now.current + at / (1 - at * 2.5); else if (at > LAST) n = LAST - now.current + (at - LAST) / (1 + (at - LAST) * 2.5)
    d.n = n
    wheel.current.style.setProperty('--slide', n.toFixed(3))
  }
  const up = (e) => {
    const d = drag.current
    drag.current = null
    if (!d?.on) return
    const flick = Math.abs(d.n) > 0.12 && e.timeStamp - d.at < 260
    wheel.current.style.transition = ''; wheel.current.style.setProperty('--slide', 0)
    go(clamp(Math.round(now.current + (flick ? Math.sign(d.n) * Math.max(0.6, Math.abs(d.n)) : d.n)), 0, LAST))
  }

  const T = TEAMS[i]
  return (
    <section ref={root} id="teams" className={cx('hp-sec hp-team', seen && 'is-in')} data-lead={desk ? undefined : 40} style={{ '--s': s, '--stick': `${stick.toFixed(1)}px`, '--pin': `${PIN}vh`, '--i': i }} aria-labelledby="hp-team-h">
      <div ref={hold} className="tm-hold">
        <div className="hp-frame tm-frame">
          <div className="tm-head">
            <h2 id="hp-team-h" className="hp-h2">Bring a decision. Leave with an answer.</h2>
            <p>Pick your team, then bring the decision in front of you. Your audience answers in under a minute, with what to change first.</p>
          </div>
          <div className="tm-dial" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
            <div className="tm-orb" aria-hidden="true">
              {dark ? <i className="tm-body" /> : <><img className="tm-pearl is-wide" src="/homepage/team/body-l-wide.webp" alt="" loading="lazy" decoding="async" /><img className="tm-pearl" src="/homepage/team/body-l.webp" alt="" loading="lazy" decoding="async" /><img key={i} className="tm-letters" src="/homepage/team/letters-l.webp" alt="" loading="lazy" decoding="async" /></>}
              <svg ref={sphere} className="tm-lines" width="960" height="960" viewBox="-480 -480 960 960" fill="none">
                {RINGS.map((j) => <ellipse key={j} transform="rotate(90)" rx="100" ry="480" stroke="url(#tm-mer)" />)}
                <defs><linearGradient id="tm-mer" x1="0" y1="-480" x2="0" y2="480" gradientUnits="userSpaceOnUse">{(dark ? [[0, 0.26], [0.07, 0.16], [0.17, 0.05], [0.3, 0]] : [[0, 0.54], [0.07, 0.33], [0.17, 0.1], [0.3, 0]]).map(([o, a]) => <stop key={o} offset={o} stopColor={dark ? '#7fe0ff' : '#fff'} stopOpacity={a} />)}</linearGradient></defs>
                {dark && SPECK_LIST.map((_, j) => <circle key={j} r="1" fill="#bfeeff" />)}
              </svg>
            </div>
            <div className="tm-rim" aria-hidden="true"><svg className="tm-turn" width="1040" height="1040" viewBox="-520 -520 1040 1040" fill="none"><path className="tm-fine" d={FINE} />{TEAMS.map((x, k) => <path key={x.name} className={cx('tm-long', k === i && 'is-on')} d="M486 0H506" transform={`rotate(${k * 4.5})`} />)}</svg></div>
            <div className="tm-needle" aria-hidden="true"><svg width="52" height="120" viewBox="0 0 52 120" fill="none"><defs><linearGradient id="tm-limb" y1="1.5" y2="118.5" gradientUnits="userSpaceOnUse">{[[0, 0], [0.3, 0.55], [0.5, 1], [0.7, 0.55], [1, 0]].map(([o, a]) => <stop key={o} offset={o} stopColor="var(--hot)" stopOpacity={a} />)}</linearGradient></defs>{[[9, 0.08], [5, 0.16], [3, 0.24], [1.5, 0.95]].map(([sw, o]) => <path key={sw} d="M2.4 1.5C7.2 40.3 7.2 79.7 2.4 118.5" stroke="url(#tm-limb)" strokeWidth={sw} strokeOpacity={o} />)}<path fill="var(--lite)" d="M16 59.5C10 59.5 6 55.5 6 50V70C6 64.5 10 60.5 16 60.5Z" /></svg><i /></div>
            <div ref={wheel} className="tm-wheel tm-turn" role="tablist" aria-label="Teams" aria-orientation="vertical" onKeyDown={keys}>
              {TEAMS.map((x, k) => (
                <div key={x.name} className="tm-arm" role="presentation" style={{ '--k': k }}>
                  <button ref={(e) => { tabs.current[k] = e }} id={`tm-tab-${k}`} type="button" role="tab" aria-selected={k === i} aria-controls="tm-panel" tabIndex={k === i ? 0 : -1} className={cx('tm-name', k === i && 'is-on', Math.abs(k - i) === 1 && 'is-near')} onClick={() => pick(k)}>{x.name}</button>
                </div>
              ))}
            </div>
          </div>
          <svg width="0" height="0" className="tm-defs" aria-hidden="true"><defs><radialGradient id="tm-edge" cx="0" cy="180" r="447" gradientUnits="userSpaceOnUse">{[[0, 0.98], [0.05, 0.86], [0.14, 0.64], [0.26, 0.44], [0.38, 0.3], [0.5, 0.19], [0.62, 0.11], [0.75, 0.05], [1, 0]].map(([o, a]) => <stop key={o} offset={o} stopColor="var(--hot)" stopOpacity={a} />)}</radialGradient></defs></svg>
          <div id="tm-panel" className="tm-panels" role="tabpanel" aria-labelledby={`tm-tab-${i}`}>
            {TEAMS.map((x, k) => (
              <div key={x.name} className={cx('tm-panel', k === i && 'is-on')} aria-hidden={k !== i} inert={k !== i}>
                <div className={cx('tm-copy', k === LAST && 'is-last')}>
                  <h3>{x.title}</h3><p>{x.text}</p>
                  {x.pills && <p className="tm-pills">{x.pills.map((p) => <a key={p} className="hp-pill" href={`${SITE}/platform`}>{p}</a>)}</p>}
                </div>
                {x.pills ? (
                  <div className={cx('tm-win', k === 1 && 'is-phones')}><img src={`/homepage/team/cre-${dark ? 'd' : 'l'}-${k + 1}.webp`} width={k === 1 ? 800 : 680} height={k === 1 ? 568 : 472} alt={x.alt} loading="lazy" decoding="async" /></div>
                ) : (
                  <ul className="tm-cases">{CASES.map(([name, text, tag]) => <li key={name}>{tag ? <p className="tm-case">{name}<span className="tm-soon">{tag}</span></p> : <a className="tm-case" href={`${SITE}/platform`}>{name}<Chevron /></a>}<p>{text}</p></li>)}</ul>
                )}
              </div>
            ))}
          </div>
          {seen && <Trace key={i} i={i} />}
          <p className="hp-sr" aria-live="polite">{T.title}</p>
        </div>
      </div>
    </section>
  )
}
