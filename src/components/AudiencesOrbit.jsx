import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { AUDIENCES, PILE, still, rng } from './audiencesData.js'
import './audiences-orbit.css'

/* Layout 2, Figma 202:2 "audiences 1280: layout 2": the audiences orbit Planetarium.
   - Big orbit: the six audience groups (a bezel holding three of its people, ring in the group's tint).
   - Inner orbit: single people, each from one of the groups. Outer rail: far, faint people for depth.
   - The plane leans a little toward the pointer. Hovering a group (or tapping it) slows the system to a stop,
     lights the group's ring, brings its people forward and opens its card; "Ask them" opens the product.
   - Hover a person: who they are and what they said. Hover the planet: what's in orbit.
   - On first view the groups spin out from the planet. Positions are written straight to the DOM each frame
     (transform/opacity only), React only renders when what's hovered changes. */

const W = 1120, H = 640, CX = 560, CY = 328, TILT = -14
const TINT = { cyan: '#2EC8FF', blue: '#5EABFF', indigo: '#7C83FF', violet: '#B22DFF' }
const TEXT = { cyan: '#77DBFF', blue: '#96C8FF', indigo: '#AAAEFF', violet: '#DC9FFF' }
const ORBIT = { group: [500, 176], person: [300, 100], far: [600, 232] }
const SPEED = { group: 3, person: 4.6, far: 1.8 } // degrees per second

const GROUPS = AUDIENCES.map((a, i) => ({ kind: 'group', a, i, deg: [24, 82, 140, 206, 268, 326][i], size: 88 }))
const PEOPLE = [[44, 1, 0], [104, 6, 2], [164, 9, 3], [224, 3, 1], [284, 13, 4], [344, 7, 5]].map(([deg, face, gi], k) => {
  const a = AUDIENCES[gi]
  const pool = [...a.yes, ...a.unsure, ...a.no]
  const said = pool[k % pool.length]
  const ans = a.yes.includes(said) ? 'yes' : a.unsure.includes(said) ? 'unsure' : 'no'
  return { kind: 'person', deg, face, gi, group: said[0], quote: said[1], ans, size: 52 }
})
const FAR = [[60, 2], [118, 10], [176, 5], [300, 12], [244, 14]].map(([deg, face]) => ({ kind: 'far', deg, face, size: 32 }))
const BODIES = [...GROUPS, ...PEOPLE, ...FAR]
const TOTAL = AUDIENCES.reduce((s, a) => s + Number(a.count.replace(/,/g, '')), 0).toLocaleString('en-US')
const LABEL = { yes: 'Yes', unsure: 'Not sure', no: 'No' }

const STARS = (() => {
  const r = rng(23), out = []
  let tries = 0
  while (out.length < 72 && tries++ < 4000) {
    const x = Math.round((r() * (W - 16)) / 2) * 2 + 8, y = Math.round((r() * (H - 16)) / 2) * 2 + 8
    if (Math.hypot(x - CX, y - CY) < 130) continue
    out.push({ x, y, o: [0.12, 0.2, 0.32, 0.5][Math.floor(r() * 4)], tw: r() < 0.22, d: 3 + r() * 5, dl: -r() * 8 })
  }
  return out
})()

const ease = (t) => 1 - Math.pow(1 - t, 3)

export default function AudiencesOrbit({ onAsk }) {
  const wrapRef = useRef(null)
  const bodyRefs = useRef([])
  const ringsRef = useRef(null)
  const cardRef = useRef(null)
  const [scale, setScale] = useState(1)
  const [focus, setFocus] = useState(null) // { kind: 'group'|'person'|'planet', idx, pinned }
  const focusRef = useRef(null)
  focusRef.current = focus
  const pointer = useRef({ x: 0, y: 0, on: false }).current
  const inView = useRef(false)
  const placeRef = useRef(null)
  const leaveTimer = useRef(0)
  // the card opens/moves in the same frame its focus changes (also when motion is reduced)
  useLayoutEffect(() => { placeRef.current?.() }, [focus, scale])

  // fit the 1120x640 system to the column, never scaled up
  useLayoutEffect(() => {
    const el = wrapRef.current
    if (!el) return
    const ro = new ResizeObserver(() => setScale(Math.min(1, el.clientWidth / 1080)))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  // the orbit clock
  useEffect(() => {
    const el = wrapRef.current
    if (!el) return
    const reduced = still()
    const ang = BODIES.map((b) => b.deg)
    let speed = reduced ? 0 : 1, tilt = TILT, squash = 1, intro = reduced ? 1 : 0, introStart = 0
    let raf = 0, last = 0
    const io = new IntersectionObserver(([e]) => {
      inView.current = e.isIntersecting
      if (e.isIntersecting && !raf && !reduced) { last = performance.now(); raf = requestAnimationFrame(frame) }
    }, { threshold: 0.2 })
    io.observe(el)

    const place = () => {
      const t = (tilt * Math.PI) / 180, c = Math.cos(t), s = Math.sin(t)
      if (ringsRef.current) ringsRef.current.style.transform = `rotate(${tilt.toFixed(3)}deg) scaleY(${squash.toFixed(4)})`
      const k = ease(intro)
      BODIES.forEach((b, i) => {
        const node = bodyRefs.current[i]
        if (!node) return
        const [A, B] = ORBIT[b.kind]
        const r = (ang[i] * Math.PI) / 180
        // groups spin out from the planet; the rest fade in a beat later
        const grow = b.kind === 'group' ? k : ease(Math.max(0, intro * 1.4 - 0.4))
        const u = A * Math.cos(r) * grow, v = B * squash * Math.sin(r) * grow
        const x = CX + c * u - s * v, y = CY + s * u + c * v
        const depth = (Math.sin(r) + 1) / 2
        const front = Math.sin(r) > 0
        const sz = b.size * (b.kind === 'far' ? 0.75 + 0.25 * depth : 0.8 + 0.2 * depth)
        const op = (b.kind === 'far' ? 0.2 + 0.2 * depth : 0.6 + 0.4 * depth) * Math.min(1, grow * 1.6)
        node.style.transform = `translate3d(${(x - b.size / 2).toFixed(2)}px, ${(y - b.size / 2).toFixed(2)}px, 0) scale(${(sz / b.size).toFixed(4)})`
        node.style.opacity = op.toFixed(3)
        node.style.zIndex = front ? 30 + Math.round(depth * 20) : 1 + Math.round(depth * 10)
        node.__pos = { x, y, sz }
      })
      // the open card follows its body
      const f = focusRef.current
      const card = cardRef.current
      if (card && f) {
        let px = CX, py = CY, half = 92
        if (f.kind !== 'planet') { const p = bodyRefs.current[f.idx]?.__pos; if (p) { px = p.x; py = p.y; half = p.sz / 2 } }
        const cw = card.offsetWidth, ch = card.offsetHeight
        // beside the body, centred on it; the side away from the planet; kept inside the system
        let cx, cy
        if (f.kind === 'planet') { cx = px - cw / 2; cy = py + half + 16 }
        else {
          const right = px >= CX ? px + cw + half + 16 < W - 8 : px - cw - half - 16 < 8
          cx = right ? px + half + 12 : px - half - 12 - cw
          cy = py - ch / 2
        }
        cx = Math.min(W - cw - 8, Math.max(8, cx))
        cy = Math.min(H - ch - 8, Math.max(8, cy))
        card.style.transform = `translate3d(${Math.round(cx)}px, ${Math.round(cy)}px, 0)`
      }
    }

    function frame(now) {
      raf = 0
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      if (!introStart) introStart = now
      intro = Math.min(1, (now - introStart) / 1400)
      const target = focusRef.current && focusRef.current.kind !== 'planet' ? 0 : 1
      speed += (target - speed) * Math.min(1, dt * 3.2)
      // the plane leans toward the pointer (a few degrees, never a spin)
      const tTilt = pointer.on ? TILT + pointer.x * 4 : TILT
      const tSquash = pointer.on ? 1 + pointer.y * 0.08 : 1
      tilt += (tTilt - tilt) * Math.min(1, dt * 2.4)
      squash += (tSquash - squash) * Math.min(1, dt * 2.4)
      BODIES.forEach((b, i) => { ang[i] = (ang[i] + SPEED[b.kind] * speed * dt) % 360 })
      place()
      if (inView.current) raf = requestAnimationFrame(frame)
    }
    placeRef.current = place
    place()
    return () => { io.disconnect(); cancelAnimationFrame(raf) }
  }, [pointer])

  const onMove = (e) => {
    const r = wrapRef.current.getBoundingClientRect()
    pointer.x = ((e.clientX - r.left) / r.width) * 2 - 1
    pointer.y = ((e.clientY - r.top) / r.height) * 2 - 1
    pointer.on = e.pointerType !== 'touch'
  }
  // a short grace period lets the pointer travel from a body onto its card (to reach "Ask them")
  const enter = (kind, idx) => (e) => {
    if (e.pointerType === 'touch') return
    clearTimeout(leaveTimer.current)
    setFocus((f) => (f?.pinned ? f : { kind, idx }))
  }
  const leave = () => {
    clearTimeout(leaveTimer.current)
    leaveTimer.current = setTimeout(() => setFocus((f) => (f?.pinned ? f : null)), 220)
  }
  useEffect(() => () => clearTimeout(leaveTimer.current), [])
  const tap = (kind, idx) => (e) => { e.stopPropagation(); setFocus((f) => (f?.pinned && f.kind === kind && f.idx === idx ? null : { kind, idx, pinned: true })) }

  const fb = focus && focus.kind !== 'planet' ? BODIES[focus.idx] : null
  const focusGroup = fb?.kind === 'group' ? fb.i : fb?.kind === 'person' ? fb.gi : null

  const card = useMemo(() => {
    if (!focus) return null
    if (focus.kind === 'planet') {
      return (
        <div className="ao-card ao-card-planet">
          <span className="ao-name">In orbit right now</span>
          <span className="ao-count"><span>{AUDIENCES.length} audiences</span> <span className="ao-muted">{TOTAL} people</span></span>
        </div>
      )
    }
    const b = BODIES[focus.idx]
    if (b.kind === 'group') {
      const a = b.a
      return (
        <div className="ao-card">
          <span className="ao-who">
            <span className="ao-name">{a.name}</span>
            <span className="ao-count"><span>{a.count}</span> <span className="ao-muted">people</span></span>
          </span>
          <span className="ao-said">
            <span className="ao-q">{a.question}</span>
            <span className="ao-a"><span className="ao-yes">{a.split[0]}%</span> <span>said yes</span></span>
          </span>
          <button type="button" className="ao-ask" onClick={(e) => { e.stopPropagation(); onAsk?.() }}>
            <span>Ask them</span>
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden><path d="M3 7H11M11 7L7.5 3.5M11 7L7.5 10.5" stroke="#fff" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </button>
        </div>
      )
    }
    if (b.kind === 'person') {
      const a = AUDIENCES[b.gi]
      return (
        <div className="ao-card ao-card-person">
          <span className="ao-head">
            <span className="ao-group" style={{ color: TEXT[a.tint] }}>{b.group}</span>
            <span className={`ao-ans ao-ans-${b.ans}`}>{LABEL[b.ans]}</span>
          </span>
          <span className="ao-quote">“{b.quote}”</span>
          <span className="ao-from ao-muted">From {a.name}</span>
        </div>
      )
    }
    return null
  }, [focus, onAsk])

  return (
    <div
      ref={wrapRef}
      className={`ao-root ${focusGroup != null ? 'has-focus' : ''}`}
      style={{ height: H * scale }}
      onPointerMove={onMove}
      onPointerLeave={() => { pointer.on = false }}
      onClick={() => setFocus(null)}
    >
      <div className="ao-system" style={{ transform: `scale(${scale})` }}>
        <div className="ao-sky" aria-hidden>
          {STARS.map((s, i) => (
            <i key={i} className={s.tw ? 'is-tw' : ''} style={{ left: s.x, top: s.y, opacity: s.tw ? undefined : s.o, animationDuration: `${s.d}s`, animationDelay: `${s.dl}s` }} />
          ))}
        </div>

        <svg className="ao-rings" width={W} height={H} viewBox={`0 0 ${W} ${H}`} aria-hidden>
          <defs>
            <linearGradient id="ao-rail" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#fff" stopOpacity="0.4" />
              <stop offset="1" stopColor="#fff" stopOpacity="1" />
            </linearGradient>
          </defs>
          <g ref={ringsRef} className="ao-rings-g">
            <ellipse cx={CX} cy={CY} rx="600" ry="232" strokeOpacity="0.08" />
            <ellipse cx={CX} cy={CY} rx="500" ry="176" strokeOpacity="0.14" />
            <ellipse cx={CX} cy={CY} rx="492" ry="168" strokeOpacity="0.06" />
            <ellipse cx={CX} cy={CY} rx="300" ry="100" strokeOpacity="0.12" />
            <ellipse cx={CX} cy={CY} rx="292" ry="92" strokeOpacity="0.05" />
          </g>
        </svg>

        <button
          type="button"
          className={`ao-planet ${focus?.kind === 'planet' ? 'is-hover' : ''}`}
          aria-label={`Planetarium: ${AUDIENCES.length} audiences, ${TOTAL} people`}
          onPointerEnter={enter('planet', -1)}
          onPointerLeave={leave}
          onClick={tap('planet', -1)}
        >
          <svg width="56" height="56" viewBox="0 0 24 24" fill="none" aria-hidden>
            <path fillRule="evenodd" clipRule="evenodd" fill="#fff" fillOpacity="0.88" d="M12.8275 22.6291C14.4809 21.533 14.3722 20.1096 15.3479 18.69L15.3894 18.6638C16.2182 18.1536 17.1998 17.9729 18.1061 17.6162C19.8259 16.9394 21.0506 15.2545 21.4789 13.5013C21.8762 11.8604 21.6053 10.1289 20.7258 8.68787C19.7654 7.12325 18.421 6.3697 16.7136 5.85257C13.4743 4.87128 15.2591 0.920329 11.1625 1.21573C5.29115 1.88558 1.9122 7.60234 2.3864 13.2092C2.78645 17.9395 7.56779 23.8876 12.8275 22.6291ZM15.8801 6.5672C15.6107 5.63328 14.8883 5.50822 14.0332 5.58959C12.9424 5.81916 11.6948 6.29407 10.9525 7.1372C7.67459 10.8599 8.42797 15.1092 12.3066 17.709C15.4692 19.184 16.0908 17.841 16.3544 14.728C16.5786 12.0793 16.5737 9.14198 15.8801 6.5672Z" />
          </svg>
        </button>

        {BODIES.map((b, idx) => {
          if (b.kind === 'far') {
            return <img key={idx} ref={(el) => { bodyRefs.current[idx] = el }} className="ao-body ao-far" alt="" src={`/home/people/p${b.face}.webp`} style={{ width: b.size, height: b.size }} />
          }
          const isGroup = b.kind === 'group'
          const tint = TINT[isGroup ? b.a.tint : AUDIENCES[b.gi].tint]
          const kin = focusGroup != null && (isGroup ? b.i === focusGroup : b.gi === focusGroup)
          const on = focus && focus.kind === b.kind && focus.idx === idx
          return (
            <button
              key={idx}
              ref={(el) => { bodyRefs.current[idx] = el }}
              type="button"
              className={`ao-body ao-${b.kind} ${kin ? 'is-kin' : ''} ${on ? 'is-on' : ''}`}
              style={{ width: b.size, height: b.size, '--tint': tint }}
              onPointerEnter={enter(b.kind, idx)}
              onPointerLeave={leave}
              onClick={tap(b.kind, idx)}
              aria-label={isGroup ? `${b.a.name}, ${b.a.count} people` : `${b.group}: ${b.quote}`}
            >
              <span className="ao-bezel">
                <span className="ao-ring" />
                {isGroup
                  ? PILE[b.a.id].map((n, k) => <img key={n} className={`ao-f ao-f${k}`} alt="" src={`/home/people/p${n}.webp`} />)
                  : <img className="ao-solo" alt="" src={`/home/people/p${b.face}.webp`} />}
              </span>
            </button>
          )
        })}

        {card && (
          <div ref={cardRef} className="ao-card-pos" key={`${focus.kind}-${focus.idx}`} onClick={(e) => e.stopPropagation()} onPointerEnter={() => clearTimeout(leaveTimer.current)} onPointerLeave={leave}>
            {card}
          </div>
        )}
      </div>
    </div>
  )
}
