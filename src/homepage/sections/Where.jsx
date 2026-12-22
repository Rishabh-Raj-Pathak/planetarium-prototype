import { useEffect, useRef, useState } from 'react'
import { Mark } from '../Icons.jsx'
import { clamp, cx, still, usePauseOff, useSeen, watch } from '../util.js'
import './where.css'

/* Where this goes (Figma 2338:8842 light, 2338:16878 dark; note: "audience groups circle on rings, inner fastest (40,
   60, 90 s per turn); stop off screen"). Three rings around Planetarium: single people inside, whole audiences on the
   middle ring, far people outside. The audience at the front has its ring lit, as in the frame. The plane leans a
   little toward the pointer; resting on an audience slows the rings to a stop and says who it is (the way the orbit on
   the old page works). Positions go straight to the DOM each frame, transform and opacity only.
   Laws: Von Restorff (one lit ring), proximity (an audience is its people). */

const GROUPS = [
  { deg: 24, name: 'Home cooking and recipes', tint: '#2ec8ff', faces: [10, 14, 2] },
  { deg: 82, name: 'Family life and mom content', tint: '#5eabff', faces: [17, 5, 11] },
  { deg: 140, name: 'Gym culture and fitness debates', tint: '#7c83ff', faces: [8, 20, 9] },
  { deg: 206, name: 'Side hustles and remote income', tint: '#b22dff', faces: [13, 6, 15] },
  { deg: 268, name: 'Global news, finance and investing', tint: '#5eabff', faces: [3, 7, 18] },
  { deg: 326, name: 'Skincare and dermatology questions', tint: '#b22dff', faces: [12, 10, 5] },
]
const PEOPLE = [[44, 14], [104, 8], [164, 13], [224, 17], [284, 7], [344, 20]]
const FAR = [[60, 2], [118, 6], [176, 11], [244, 18], [300, 3]]
const BODIES = [...GROUPS.map((g) => ({ ...g, ring: 1, size: 78.58 })), ...PEOPLE.map(([deg, f]) => ({ deg, f, ring: 0, size: 46.44 })), ...FAR.map(([deg, f]) => ({ deg, f, ring: 2, size: 28.58 }))]
const MARKS = [[2, 40], [1, 118], [1, 300], [0, 64], [0, 212], [2, 166]]
const TURN = [40, 60, 90] // seconds a turn: people, audiences, far people
const TILT = -14, OPEN = 1100
const out3 = (t) => 1 - (1 - t) ** 3
const face = (n) => `/home/people/p${n}.webp`

export default function Where({ theme, geo }) {
  const root = useRef(null), stage = useRef(null), rails = useRef(null), els = useRef([]), marks = useRef([]), seen = useSeen(stage, '0px 0px -30% 0px')
  const [hover, setHover] = useState(-1), hov = useRef(-1), lit = useRef(-1)
  const { desk, w } = geo, W = Math.min(w, 640)
  // each ring's half-width and half-height; phones get a rounder plane, so the audiences keep their size
  const R = desk ? [[267.9, 89.3], [446.5, 157.17], [535.8, 207.18]] : [[W * 0.265, W * 0.175], [W * 0.415, W * 0.33], [W * 0.455, W * 0.44]]
  const box = desk ? { w: 1144, h: 640 } : { w: W, h: Math.round(W * 1.1) }, k = desk ? 1 : clamp(W / 560, 0.74, 1)
  const shape = `${desk}-${W}`
  usePauseOff(root)

  useEffect(() => {
    const el = stage.current, reduced = still(), ang = [0, 0, 0], p = { x: 0, y: 0, on: false }
    let raf = 0, last = 0, go = 1, tilt = TILT, open = 1, at = reduced ? 1 : 0
    const front = els.current.map(() => null)
    const place = () => {
      const o = out3(at), a = (tilt * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a)
      rails.current.style.transform = `rotate(${tilt.toFixed(3)}deg) scale(${(0.3 + 0.7 * o).toFixed(4)}, ${((0.3 + 0.7 * o) * open).toFixed(4)})`
      rails.current.style.opacity = Math.min(1, o * 1.4).toFixed(3)
      const put = (ring, deg, grow) => { const r = ((deg + ang[ring]) * Math.PI) / 180, u = R[ring][0] * Math.cos(r) * grow, v = R[ring][1] * open * Math.sin(r) * grow; return [c * u - s * v, s * u + c * v, Math.sin(r)] }
      let top = -1, best = -2
      BODIES.forEach((b, i) => {
        const n = els.current[i], grow = b.ring === 1 ? o : out3(clamp(at * 1.4 - 0.4)), [x, y, d] = put(b.ring, b.deg, 0.2 + 0.8 * grow)
        const far = b.ring === 2, scale = far ? 0.875 + 0.125 * d : 0.9 + 0.1 * d, near = clamp((d + 0.2) / 0.4)
        n.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) translate(-50%, -50%) scale(${(scale * (0.6 + 0.4 * grow)).toFixed(4)})`
        n.style.opacity = ((far ? 0.24 + 0.16 * near : 0.72 + 0.28 * near) * Math.min(1, grow * 1.5)).toFixed(3)
        if (front[i] !== d > 0) { front[i] = d > 0; n.style.zIndex = d > 0 ? 3 : 1 }
        if (b.ring === 1 && d > best) { best = d; top = i }
      })
      const now = hov.current >= 0 ? hov.current : top
      if (now !== lit.current) { els.current[lit.current]?.classList.remove('is-lit'); els.current[now].classList.add('is-lit'); lit.current = now }
      MARKS.forEach(([ring, deg], i) => { const [x, y, d] = put(ring, deg, o), n = marks.current[i]; n.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`; n.style.opacity = ((d > 0 ? 1 : 0.4) * o).toFixed(2) })
    }
    place()
    if (reduced) return
    const frame = (t) => {
      raf = requestAnimationFrame(frame)
      const dt = clamp((t - last) / 1000, 0, 0.05); last = t
      if (seenAt.current && at < 1) at = clamp((t - seenAt.current) / OPEN)
      go += ((hov.current >= 0 ? 0 : 1) - go) * (1 - Math.exp(-dt / 0.26))
      for (let i = 0; i < 3; i++) ang[i] = (ang[i] + (360 / TURN[i]) * go * dt) % 360
      const e = 1 - Math.exp(-dt / 0.42)
      tilt += (TILT + (p.on ? p.x * 4 : 0) - tilt) * e; open += (1 + (p.on ? p.y * 0.08 : 0) - open) * e
      place()
    }
    const un = watch(el, (on) => { cancelAnimationFrame(raf); raf = 0; if (on) { last = performance.now(); raf = requestAnimationFrame(frame) } }, '0px')
    const move = (e) => { if (e.pointerType === 'touch') return; const r = el.getBoundingClientRect(); p.x = clamp(((e.clientX - r.left) / r.width) * 2 - 1, -1, 1); p.y = clamp(((e.clientY - r.top) / r.height) * 2 - 1, -1, 1); p.on = true }
    const leave = () => { p.on = false }
    el.addEventListener('pointermove', move, { passive: true }); el.addEventListener('pointerleave', leave)
    return () => { un(); cancelAnimationFrame(raf); el.removeEventListener('pointermove', move); el.removeEventListener('pointerleave', leave) }
  }, [shape]) // eslint-disable-line react-hooks/exhaustive-deps
  const seenAt = useRef(0)
  useEffect(() => { if (seen && !seenAt.current) seenAt.current = performance.now() }, [seen])

  const on = (i) => { hov.current = i; setHover(i) }
  const dark = theme === 'dark'
  const RAILS = dark
    ? [[2, 0, [0, 0.04, 0.14, 0.1]], [1, 0, [0, 0.09, 0.3, 0.22]], [1, 7.145, [0, 0.02, 0.08, 0.06]], [0, 0, [0, 0.08, 0.26, 0.19]], [0, 7.145, [0, 0.02, 0.07, 0.05]]]
    : [[2, 0, 0.12], [1, 0, 0.18], [0, 0, 0.18]]
  return (
    <section ref={root} className="hp-sec hp-where" aria-labelledby="hp-where-h">
      <div className="hp-frame wh-frame">
        <div className="wh-head">
          <h2 id="hp-where-h" className="hp-h2">The survey era is ending. The behavior era starts here.</h2>
          <p>Every company makes thousands of decisions about people, and almost none are tested, because asking has always been slow, expensive and rationed. Planetarium is building the behavioral layer every decision runs through: for every team, and for the AI agents that will work beside&nbsp;them.</p>
        </div>
        <div ref={stage} className="wh-stage" style={desk ? undefined : { height: box.h }}>
          <svg ref={rails} className="wh-rails" width={box.w} height={box.h} viewBox={`${-box.w / 2} ${-box.h / 2} ${box.w} ${box.h}`} fill="none" aria-hidden="true">
            {RAILS.map(([r, inset, o], i) => {
              const ry = R[r][1] - inset
              return (
                <g key={i}>
                  {dark && <linearGradient id={`wh-r${i}`} gradientUnits="userSpaceOnUse" x1="0" x2="0" y1={-ry} y2={ry}>{o.map((a, j) => <stop key={j} offset={[0, 0.3, 0.72, 1][j]} stopColor="#fff" stopOpacity={a} />)}</linearGradient>}
                  <ellipse rx={R[r][0] - inset} ry={ry} stroke={dark ? `url(#wh-r${i})` : '#1c1e4a'} strokeOpacity={dark ? undefined : o} strokeDasharray={dark ? undefined : '2 6'} vectorEffect="non-scaling-stroke" />
                </g>
              )
            })}
          </svg>
          <div className="wh-hub" style={{ '--k': k }} aria-hidden="true"><img src={`/homepage/where/hub-${dark ? 'd' : 'l'}.webp`} alt="" loading="lazy" decoding="async" /><Mark /></div>
          {MARKS.map((m, i) => <i key={i} ref={(e) => { marks.current[i] = e }} className="wh-dot" />)}
          {BODIES.map((b, i) => {
            const st = { width: b.size * k, height: b.size * k, '--t': b.tint }, ref = (e) => { els.current[i] = e }
            return b.faces ? (
              <button key={i} ref={ref} type="button" className="wh-body wh-group" style={st} aria-label={b.name} onPointerEnter={(e) => e.pointerType !== 'touch' && on(i)} onPointerLeave={() => on(-1)} onFocus={(e) => e.currentTarget.matches(':focus-visible') && on(i)} onBlur={() => on(-1)} onClick={() => on(hover === i ? -1 : i)}>
                {b.faces.map((f) => <img key={f} src={face(f)} alt="" loading="lazy" decoding="async" />)}
                <span className={cx('wh-name', hover === i && 'is-on')} aria-hidden="true">{b.name}</span>
              </button>
            ) : <span key={i} ref={ref} className={cx('wh-body', b.ring === 2 && 'is-far')} style={st} aria-hidden="true"><img src={face(b.f)} alt="" loading="lazy" decoding="async" /></span>
          })}
        </div>
      </div>
    </section>
  )
}
