import { useEffect, useRef } from 'react'
import Btn from '../../homepage/Btn.jsx'
import { Mark } from '../../homepage/Icons.jsx'
import { SITE, clamp, still, watch } from '../../homepage/util.js'
import { bezier } from '../../components/tripEase.js'
import { Face, Icon } from './parts.jsx'
import { comet, fitCanvas, lineOf } from './light.js'
import '../twin/hero.css'
import './hero.css'

/* The methodology page's hero (Figma 2355:1275 light, 2510:7677 dark). Four people do four public things, and each one
   runs down its line into one audience. The motion says exactly that: one person acts (their badge answers), the light
   takes it to the audience, the audience takes it in; after the fourth, one light leaves for the rest of the page.
   Point at a person and theirs goes now. Laws: serial position (what it is, then the proof of it), Von Restorff (one
   blue button). CRO: the claim and where to check it sit together (proof before the ask). */

const DESK = {
  w: 1440, h: 900, hub: [720, 720], face: 64,
  src: [
    { t: 'Comments', n: 5, tone: 'cyan', icon: 'comment', at: [240, 320], port: [240, 400], d: 'M240 404V480C240 580 720 596 720 664', end: 'M480 584C600 609 720 630 720 664' },
    { t: 'Follows', n: 20, tone: 'cyan', icon: 'follow', left: true, at: [1200, 320], port: [1200, 400], d: 'M1200 404V480C1200 580 720 596 720 664', end: 'M960 584C840 609 720 630 720 664' },
    { t: 'Reactions', n: 1, tone: 'blue', icon: 'heart', at: [240, 640], port: [292, 640], d: 'M296 640H400C560 640 560 720 664 720', end: 'M518 661.5C572 685 595 720 664 720' },
    { t: 'Shares', n: 7, tone: 'pale', icon: 'share', left: true, at: [1200, 640], port: [1148, 640], d: 'M1144 640H1040C880 640 880 720 776 720', end: 'M922 661.5C868 685 845 720 776 720' },
  ],
  out: [720, 816, 896],
  people: [[224, 144, 2, 'blue'], [1184, 144, 3, 'blue'], [544, 784, 15, 'pale'], [864, 784, 14, 'blue']],
  tiles: [[384, 144, 'heart'], [1024, 144, 'save'], [64, 304, 'view'], [1344, 304, 'repost'], [64, 624, 'share'], [1344, 624, 'comment']],
  // [from, to]: the light sits at the `to` end
  lanes: [[258, 160, 384, 160, 0], [240, 178, 240, 281, 1], [1182, 160, 1056, 160, 0], [1200, 178, 1200, 281, 1], [96, 320, 201, 320, 1], [1344, 320, 1239, 320, 1], [96, 640, 201, 640, 1], [1344, 640, 1239, 640, 1], [578, 800, 666, 800, 0], [862, 800, 774, 800, 0]],
}
const FLOW = {
  w: 360, h: 344, hub: [180, 224], face: 56,
  src: [
    { t: 'Comments', n: 5, tone: 'cyan', icon: 'comment', at: [44, 36], port: [44, 108], d: 'M44 112V148C44 204 84 224 124 224' },
    { t: 'Follows', n: 20, tone: 'cyan', icon: 'follow', at: [134, 36], port: [134, 108], d: 'M134 112V120C134 148 180 140 180 168' },
    { t: 'Reactions', n: 1, tone: 'blue', icon: 'heart', at: [226, 36], port: [226, 108], d: 'M226 112V120C226 148 180 140 180 168' },
    { t: 'Shares', n: 7, tone: 'pale', icon: 'share', at: [316, 36], port: [316, 108], d: 'M316 112V148C316 204 276 224 236 224' },
  ],
  out: [180, 316, 344], people: [], tiles: [], lanes: [],
}
const TRAVEL = bezier(0.45, 0, 0.25, 1), EACH = 1100, RUN = 1000, REST = 2600, FIRST = 1400

export default function Hero({ theme, geo, jump }) {
  const root = useRef(null), art = useRef(null), cv = useRef(null), send = useRef(() => {})
  const dark = theme === 'dark', { desk, w, zs } = geo, g = desk ? DESK : FLOW, zoom = desk ? zs : Math.min(w - 40, 440) / 360

  useEffect(() => {
    if (still()) return
    const box = art.current, col = dark ? {} : { tail: '208,240,255', head: '255,255,255' }
    const lines = [...g.src.map((s) => lineOf(s.d)), lineOf(`M${g.out[0]} ${g.out[1]}V${g.out[2]}`, 2)]
    const badges = [...box.querySelectorAll('.mh-badge')], rings = [...box.querySelectorAll('.mh-ring')], glow = box.querySelector('.mh-took')
    const ctx = fitCanvas(cv.current, g.w, g.h)
    const runs = new Map() // which line, when its light set off
    let raf = 0, next = performance.now() + FIRST, i = 0, on = false
    const act = (k, now) => {
      if (runs.has(k)) return
      badges[k].animate([{ transform: 'scale(1)' }, { transform: 'scale(1.22)', offset: 0.36 }, { transform: 'scale(1)' }], { duration: 440, easing: 'cubic-bezier(.22,1,.36,1)' })
      rings[k].animate([{ opacity: 0, transform: 'scale(.92)' }, { opacity: 1, transform: 'scale(1)', offset: 0.3 }, { opacity: 0, transform: 'scale(1.06)' }], { duration: 760, easing: 'cubic-bezier(.22,1,.36,1)' })
      runs.set(k, now + 140)
    }
    const step = (now) => {
      raf = on ? requestAnimationFrame(step) : 0
      if (now >= next) {
        if (i < 4) { act(i, now); next = now + EACH; i++ } else if (i === 4) { runs.set(4, now); next = now + REST; i++ } else { i = 0; next = now }
      }
      if (!runs.size) return
      ctx.clearRect(0, 0, g.w, g.h)
      ctx.lineCap = 'butt'
      for (const [k, t0] of runs) {
        const line = lines[k], len = Math.min(170, line.L * 0.6), t = Math.max(0, now - t0), end = (line.L + len) / line.L, ms = k === 4 ? 900 : RUN
        const u = TRAVEL(clamp(t / ms)) + (t > ms ? ((t - ms) / 260) * (end - 1) : 0)
        if (u >= 1 && !line.took && k < 4) { line.took = true; glow.animate([{ opacity: 0 }, { opacity: 1, offset: 0.25 }, { opacity: 0 }], { duration: 760, easing: 'ease-out' }) }
        if (u >= end) { runs.delete(k); line.took = false; continue }
        comet(ctx, line, u, { len, ...col })
      }
    }
    send.current = (k) => act(k, performance.now())
    const un = watch(box, (v) => { on = v; if (v && !raf) { next = Math.max(next, performance.now() + 300); raf = requestAnimationFrame(step) } }, '0px')
    return () => { un(); on = false; cancelAnimationFrame(raf); send.current = () => {} }
  }, [g, dark, zoom])

  const [hx, hy] = g.hub, f = g.face
  const line = dark ? [[0, '#4fd1ff', 0.16], [0.3, '#4fd1ff', 0.1], [0.6, '#fff', 0.09], [1, '#c4ecff', 0.2]] : [[0, '#fff', 0.3], [0.3, '#fff', 0.18], [0.6, '#fff', 0.18], [1, '#fff', 0.4]]
  const lit = dark ? [[0, '#1fd8ff', 0], [0.45, '#1fd8ff', 0.26], [0.85, '#84eaff', 0.76], [1, '#fff', 0.96]] : [[0, '#d0f0ff', 0], [0.45, '#d0f0ff', 0.3], [0.85, '#fff', 0.9], [1, '#fff', 1]]
  const out = dark ? [[0, '#fff', 0], [0.16, '#fff', 0.72], [0.4, '#84eaff', 0.34], [0.7, '#1fd8ff', 0.1], [1, '#1fd8ff', 0]] : [[0, '#fff', 0], [0.18, '#fff', 1], [0.45, '#d0f0ff', 0.5], [0.75, '#d0f0ff', 0.14], [1, '#d0f0ff', 0]]
  const glow = dark ? [[9, 0.06], [5, 0.12], [3, 0.26], [1.5, 1]] : [[14, 0.05], [9, 0.09], [5, 0.2], [3, 0.34], [1.5, 1]] // wide and faint under narrow and bright, so nothing is blurred
  // each line leaves its port already lit: its first 24 px
  const ports = g.src.map((s) => { const [, x, y, ax] = /^M(\S+) ([\d.]+)([VH])/.exec(s.d), v = ax === 'V', to = v ? 24 : s.at[0] > hx ? -24 : 24; return { x: +x, y: +y, x2: v ? +x : +x + to, y2: v ? +y + to : +y } })
  const stops = (a) => a.map(([o, c, k]) => <stop key={o} offset={o} stopColor={c} stopOpacity={k} />)
  const flip = (s) => (s.at[0] > hx ? { x1: 1, x2: 0 } : { x1: 0, x2: 1 })
  return (
    <section ref={root} id="top" className="hp-sec th mh" aria-labelledby="mh-h">
      {dark ? <div className="hp-hero-sky" aria-hidden="true"><img className="hp-top" src="/homepage/hero/top-d.webp" alt="" width="1440" height="300" /></div> : null}
      <div className="th-stage" aria-hidden="true">{!dark && <><i className="th-colour" /><i className="mh-grid hp-desk" /><i className="th-grain" /></>}</div>
      <div className="hp-frame is-wide mh-frame">
        <div className="th-copy">
          <h1 id="mh-h"><span>Built from behavior.</span> <span>Scored against what&nbsp;happened.</span></h1>
          <p>Every Planetarium audience is built from real public activity, and every accuracy claim is tested on data the system has never seen. This page shows how it works, what is proven and what&nbsp;is&nbsp;not.</p>
          <div className="th-ctas"><Btn kind="secondary" onClick={() => jump('#tests')}>See the accuracy results</Btn><Btn href={`${SITE}/demo`}>Book a demo</Btn></div>
        </div>
        <div ref={art} className="mh-art" style={{ width: g.w, height: g.h, zoom: desk ? undefined : zoom }} aria-hidden="true">
          <svg width={g.w} height={g.h} viewBox={`0 0 ${g.w} ${g.h}`} fill="none">
            <defs>
              {g.src.map((s, i) => <linearGradient key={i} id={`mh-t${i}`} y1="0" y2="1" {...flip(s)}>{stops(line)}</linearGradient>)}
              {g.src.map((s, i) => <linearGradient key={i} id={`mh-e${i}`} y1="0" y2="1" {...flip(s)}>{stops(s.end ? lit : lit.map(([o, ...r]) => [0.44 + o * 0.56, ...r]))}</linearGradient>)}
              <linearGradient id="mh-out" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1={g.out[1]} y2={g.out[2]}>{stops(out)}</linearGradient>
              {ports.map((p, i) => <linearGradient key={i} id={`mh-p${i}`} gradientUnits="userSpaceOnUse" x1={p.x} y1={p.y} x2={p.x2} y2={p.y2}>{stops(dark ? [[0, '#84eaff', 0.72], [0.4, '#4fd1ff', 0.26], [1, '#4fd1ff', 0]] : [[0, '#fff', 0.64], [0.4, '#d0f0ff', 0.26], [1, '#d0f0ff', 0]])}</linearGradient>)}
              {dark && <radialGradient id="mh-flare" cx="0.5" cy="0.9" r="0.7">{stops([[0, '#fff', 0.86], [0.45, '#84eaff', 0.42], [1, '#1fd8ff', 0]])}</radialGradient>}
              {dark && g.lanes.map(([x1, y1, x2, y2], i) => <linearGradient key={i} id={`mh-l${i}`} gradientUnits="userSpaceOnUse" x1={x1} y1={y1} x2={x2} y2={y2}>{stops([[0, '#fff', 0.05], [0.68, '#fff', 0.1], [1, '#fff', 0.03]])}</linearGradient>)}
              {dark && g.lanes.map(([x1, y1, x2, y2], i) => <linearGradient key={i} id={`mh-k${i}`} gradientUnits="userSpaceOnUse" x1={x1} y1={y1} x2={x2} y2={y2}>{stops([[0.6, '#1fd8ff', 0], [0.86, '#84eaff', 0.36], [1, '#fff', 0.86]])}</linearGradient>)}
            </defs>
            {dark && g.lanes.map(([x1, y1, x2, y2, l], i) => <g key={i}><path d={`M${x1} ${y1}L${x2} ${y2}`} stroke={`url(#mh-l${i})`} />{l ? <>{glow.map(([sw, o]) => <path key={sw} d={`M${x1} ${y1}L${x2} ${y2}`} stroke={`url(#mh-k${i})`} strokeWidth={sw} strokeOpacity={o} />)}<path d="M-8 0C-3.2 0 -.5 -2.4 -.5 -8H.5C.5 -2.4 3.2 0 8 0Z" fill="url(#mh-flare)" transform={`translate(${x2} ${y2}) rotate(${(Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI - 90})`} /></> : null}</g>)}
            {g.src.map((s, i) => <path key={i} d={s.d} stroke={`url(#mh-t${i})`} />)}
            {ports.map((p, i) => <path key={i} d={`M${p.x} ${p.y}L${p.x2} ${p.y2}`} stroke={`url(#mh-p${i})`} strokeWidth="1.5" />)}
            {g.src.map((s, i) => glow.map(([sw, o]) => <path key={`${i}${sw}`} d={s.end || s.d} stroke={`url(#mh-e${i})`} strokeWidth={sw} strokeOpacity={o} />))}
            {glow.map(([sw, o]) => <path key={sw} d={`M${g.out[0]} ${g.out[1]}V${g.out[2]}`} stroke="url(#mh-out)" strokeWidth={sw} strokeOpacity={o} />)}
            {g.src.map((s, i) => <circle key={i} className="mh-port" cx={s.port[0]} cy={s.port[1]} r="3.5" />)}
            <g className="mh-join" transform={`translate(${hx} ${hy})`}>
              <path d="M-10 -56C-4 -56 -.7 -59 -.7 -66H.7C.7 -59 4 -56 10 -56Z" /><path d="M-56 -10C-56 -4 -59 -.7 -66 -.7V.7C-59 .7 -56 4 -56 10Z" /><path d="M56 -10C56 -4 59 -.7 66 -.7V.7C59 .7 56 4 56 10Z" />
            </g>
          </svg>
          {g.tiles.map(([x, y, n]) => <i key={`${x}${y}`} className="mh-tile" style={{ left: x, top: y }}><Icon n={n} /></i>)}
          {g.people.map(([x, y, n, tone]) => <Face key={`${x}${y}`} n={n} s={32} tone={tone} className="mh-small" />).map((el, i) => <span key={i} className="mh-by" style={{ left: g.people[i][0], top: g.people[i][1] }}>{el}</span>)}
          {g.src.map((s, i) => (
            <div key={s.t} className={`mh-src is-${i}`} style={{ left: s.at[0] - f / 2, top: s.at[1] - f / 2, width: f }} onPointerEnter={() => send.current(i)}>
              <span className="mh-who" style={{ width: f, height: f }}><i className="mh-ring" /><i className={`mh-face is-${s.tone}`}><img src={`/site/people/p${s.n}.webp`} alt="" width={f} height={f} /></i><i className={`mh-badge${s.left ? ' is-left' : ''}`}><Icon n={s.icon} s={14} w={1.5} /></i></span>
              <span className="mh-name">{s.t}</span>
            </div>
          ))}
          <div className="mh-hub" style={{ left: hx - 56, top: hy - 56 }}><i className="mh-edge" /><i className="mh-took" /><i className="mh-core"><Mark s={40} /></i><span>One audience</span></div>
          <canvas ref={cv} />
        </div>
      </div>
    </section>
  )
}
