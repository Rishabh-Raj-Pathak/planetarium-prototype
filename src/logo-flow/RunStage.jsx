import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import RingFill from './RingFill.jsx'
import {
  STAGE, PLANET, STEPS, RING, LEVELS, levelSlots, levelSeat, levelShape, stepAngle, stepPoint,
  arcPath, arcPoints, bbox, moonLayout, moonAt, seatAt,
} from './geometry.js'
import { EASE, css, play, tr, sampled, springTrack, reduced } from './motion.js'

/* The run stage (Figma 3777:13041 and the dev handoff 3827:13952): the user's logo as a planet,
   one seat per group on a tilted floor, the step ring on the floor, a live card top right and one quote
   at a time. Everything sits in the 1042×792 stage box, centred in the content panel. */

const F = '/figma/logo-flow'
const BLUE = '#5EABFF'
const YELLOW = '#F5C400'

// Figma 3777:13638: crisp 2px stars (x, y, opacity)
const STARS = [
  [16, 714, 0.24], [554, 300, 0.48], [938, 706, 0.24], [210, 706, 0.16], [386, 310, 0.48], [302, 326, 0.32], [636, 234, 0.56],
  [370, 302, 0.24], [94, 354, 0.16], [614, 166, 0.56], [910, 706, 0.48], [294, 78, 0.24], [92, 72, 0.48], [510, 72, 0.56],
  [660, 716, 0.16], [994, 466, 0.48], [284, 226, 0.24], [586, 106, 0.48], [520, 92, 0.16], [54, 688, 0.56], [758, 304, 0.48],
  [442, 210, 0.24], [502, 202, 0.32], [42, 280, 0.32], [310, 236, 0.48], [940, 708, 0.48], [102, 76, 0.48], [150, 212, 0.48],
  [1020, 366, 0.48], [140, 218, 0.48], [1020, 122, 0.32], [334, 72, 0.16], [252, 716, 0.48], [594, 314, 0.32], [980, 620, 0.24],
  [122, 710, 0.56], [416, 202, 0.32], [250, 700, 0.56],
]

/* keeps the last child on screen while it plays its exit (old and new cross over, never two quotes for long) */
export function Swap({ k, children, className = '', inClass = 'lf-in', outClass = 'lf-out', outMs = 200, style }) {
  const [items, setItems] = useState(() => (k == null ? [] : [{ k, node: children }]))
  const [lastK, setLastK] = useState(k)
  if (k !== lastK) {
    setLastK(k)
    const kept = items.filter((it) => it.k === lastK).map((it) => ({ ...it, leaving: true }))
    setItems(k == null ? kept : [...kept, { k, node: children, fresh: true }])
  }
  useEffect(() => {
    if (!items.some((it) => it.leaving)) return
    const id = setTimeout(() => setItems((xs) => xs.filter((it) => !it.leaving)), outMs)
    return () => clearTimeout(id)
  }, [items, outMs])
  return items.map((it) => (
    <div key={it.k} className={`${className} ${it.leaving ? outClass : it.fresh ? inClass : ''}`} style={style} aria-hidden={it.leaving || undefined}>
      {it.leaving ? it.node : children}
    </div>
  ))
}

// a number written straight to the DOM as it counts (no re-render per frame)
function Count({ value, ms = 700 }) {
  const ref = useRef(null)
  const shown = useRef(value)
  useEffect(() => {
    const el = ref.current
    const a = shown.current, b = value
    if (a === b || reduced()) { shown.current = b; el.textContent = b.toLocaleString('en-US'); return }
    const t0 = performance.now()
    let raf
    const tick = (t) => {
      const k = Math.min(1, (t - t0) / ms), e = 1 - Math.pow(1 - k, 3)
      shown.current = Math.round(a + (b - a) * e)
      el.textContent = shown.current.toLocaleString('en-US')
      if (k < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [value, ms])
  return <span ref={ref} className="tabular">{shown.current.toLocaleString('en-US')}</span>
}

/* ---------------- seats ---------------- */

function Seat({ seat, group, dealt, answered, pos, z, glide, faceOpacity, ring, first }) {
  const outer = useRef(null)
  const deal = useRef(null)
  const wasDealt = useRef(dealt)
  const at = useRef(null)
  const half = seat.size / 2

  /* position: glides between the ring and its level. The seat takes the size of its new depth at once
     and starts scaled back to its old size (FLIP), so the move is translate + scale only and it lands crisp. */
  useLayoutEffect(() => {
    const el = outer.current
    const to = { transform: tr(pos[0] - half, pos[1] - half) }
    const from = at.current
    at.current = { x: pos[0], y: pos[1], size: seat.size }
    if (!from || first.current) { el.__anim?.cancel(); Object.assign(el.style, to); return }
    if (from.x === pos[0] && from.y === pos[1]) return
    const k = from.size / seat.size
    play(el, [{ transform: tr(from.x - half, from.y - half, k) }, to], { duration: glide.duration, delay: glide.delay, easing: css(glide.ease) })
  }, [pos[0], pos[1]]) // eslint-disable-line react-hooks/exhaustive-deps

  // dealt in like a card: a soft spring (response .46, damping .8), the fade masks the start
  useLayoutEffect(() => {
    const el = deal.current
    if (first.current || wasDealt.current === dealt) {
      wasDealt.current = dealt
      el.style.opacity = dealt ? '' : '0'
      el.style.transform = dealt ? '' : 'translate3d(0, 14px, 0) scale(0.6)'
      return
    }
    wasDealt.current = dealt
    if (!dealt) { el.style.opacity = '0'; return }
    const { values, duration } = springTrack({ response: 0.46, damping: 0.8 })
    const frames = values.map((v) => ({ transform: `translate3d(0, ${(14 * (1 - v)).toFixed(2)}px, 0) scale(${(0.6 + 0.4 * v).toFixed(4)})` }))
    frames[frames.length - 1] = { transform: 'none' }
    play(el, frames, { duration })
    el.style.opacity = '1'
    el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 160, easing: css(EASE.fadeIn) })
  }, [dealt]) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div ref={outer} className="lf-seat" style={{ width: seat.size, height: seat.size, zIndex: z }} data-group={group.name}>
      {/* empty seat: dashed until its group sits down (Figma 3782:13861) */}
      <div className={`lf-empty ${dealt ? 'is-gone' : ''}`} style={{ left: 3, top: 3, width: seat.disc + 2, height: seat.disc + 2, opacity: seat.opacity }} />
      <div ref={deal} className="lf-deal">
        <div className="lf-seat-body" style={{ opacity: faceOpacity }}>
          <RingFill size={seat.size} progress={answered / 6} color={ring.color} track="rgba(255,255,255,0.1)" duration={first.current ? 0 : 560} />
          <div className="lf-disc" style={{ left: 4, top: 4, width: seat.disc, height: seat.disc }} />
          {group.more
            ? <div className="lf-face lf-more" style={{ left: 7, top: 7, width: seat.face, height: seat.face }}>{group.name}</div>
            : <img alt="" src={`${F}/faces/p${group.face}.webp`} className="lf-face" style={{ left: 7, top: 7, width: seat.face, height: seat.face }} />}
        </div>
      </div>
    </div>
  )
}

/* ---------------- step ring ---------------- */

const stepById = Object.fromEntries(STEPS.map((s) => [s.id, s]))

function svgBox(points, pad = 3) {
  const b = bbox(points, pad)
  return { style: { left: b.x, top: b.y, width: b.w, height: b.h }, viewBox: `${b.x} ${b.y} ${b.w} ${b.h}` }
}

// a stretch of step ring as its own small layer
function RingPiece({ a0, a1, color, opacity = 1, className = '', style }) {
  const box = svgBox(arcPoints(a0, a1, RING.step, undefined, 12), 3)
  return (
    <svg className={`lf-abs ${className}`} style={{ ...box.style, ...style }} viewBox={box.viewBox} width={box.style.width} height={box.style.height} aria-hidden>
      <path d={arcPath(a0, a1, RING.step)} stroke={color} strokeOpacity={opacity} strokeWidth="3" strokeLinecap="round" fill="none" />
    </svg>
  )
}

/* Blue shows how far it really is. Each batch of answers adds a stretch that fades in while the head
   glides over it; a finished step turns to the done white. The head turns hollow when nothing lands. */
function StepRing({ steps, head, waiting, first }) {
  const [pieces, setPieces] = useState([])
  const last = useRef(null)
  const headRef = useRef(null)
  const id = useRef(0)

  useLayoutEffect(() => {
    const step = stepById[head.step]
    const a = stepAngle(step, head.p)
    const prev = last.current
    last.current = { step: head.step, p: head.p, a }
    const el = headRef.current
    const [x, y] = stepPoint(a)
    if (!prev || first.current) {
      setPieces(head.p > 0 ? [{ id: id.current++, step: head.step, a0: step.from, a1: a, instant: true }] : [])
      el.__anim?.cancel()
      el.style.transform = tr(x - 6, y - 6)
      return
    }
    if (prev.a === a) return
    // glide along the ring from where the head is
    const from = prev.a
    const frames = sampled((e) => { const [px, py] = stepPoint(from + (a - from) * e); return { transform: tr(px - 6, py - 6) } }, { duration: 560, ease: EASE.out })
    play(el, frames, { duration: 560 })
    if (prev.step === head.step && head.p > prev.p) {
      setPieces((ps) => [...ps, { id: id.current++, step: head.step, a0: prev.a, a1: a }])
    } else if (prev.step !== head.step && head.p > 0) {
      setPieces((ps) => [...ps, { id: id.current++, step: head.step, a0: step.from, a1: a }])
    }
  }, [head.step, head.p]) // eslint-disable-line react-hooks/exhaustive-deps

  // pieces of a finished step fade with it, then go
  useEffect(() => {
    const doneSteps = STEPS.filter((s) => steps[s.id] === 'done').map((s) => s.id)
    if (!pieces.some((p) => doneSteps.includes(p.step))) return
    const t = setTimeout(() => setPieces((ps) => ps.filter((p) => !doneSteps.includes(p.step))), 420)
    return () => clearTimeout(t)
  }, [steps, pieces])

  return (
    <div className="lf-abs lf-full" style={{ zIndex: 10 }}>
      {/* to go: every step at 10% white */}
      {STEPS.map((s) => <RingPiece key={s.id} a0={s.from} a1={s.to} color="#fff" opacity={0.1} />)}
      {/* done: 40% white, fades in over the blue */}
      {STEPS.map((s) => <RingPiece key={'d' + s.id} a0={s.from} a1={s.to} color="#fff" opacity={0.4} className={`lf-fade ${steps[s.id] === 'done' ? 'is-on' : ''}`} />)}
      {pieces.map((p) => (
        <RingPiece key={p.id} a0={p.a0} a1={p.a1} color={BLUE} className={`${p.instant ? '' : 'lf-piece'} ${steps[p.step] === 'done' ? 'lf-piece-done' : ''}`} />
      ))}
      <div ref={headRef} className="lf-head">
        <div className={`lf-head-dot ${waiting ? 'is-off' : ''}`} />
        <div className={`lf-head-dot lf-head-hollow ${waiting ? '' : 'is-off'}`} />
      </div>
    </div>
  )
}

function StepLabel({ step, state }) {
  const [x, y] = step.anchor
  return (
    <div className="lf-abs" style={{ left: x, top: y, zIndex: 800 }}>
      <Swap k={state} className="lf-step-label" inClass="lf-fade-in" outClass="lf-fade-out" outMs={180}>
        <div className="lf-pill">
          {state !== 'next' && <span className="lf-dot" style={{ background: state === 'now' ? BLUE : 'rgba(255,255,255,0.4)' }} />}
          <span style={{ color: state === 'now' ? '#fff' : state === 'done' ? '#9e9e9e' : 'rgba(255,255,255,0.4)' }}>{step.label}</span>
        </div>
      </Swap>
    </div>
  )
}

/* ---------------- planet ---------------- */

function Planet({ logo, loader }) {
  const light = logo.disc === 'light'
  return (
    <>
      <img alt="" src={`${F}/contact-shadow.webp`} className="lf-abs" style={{ left: 445, top: 458, width: 152, height: 44, zIndex: 460 }} />
      <div className={`lf-planet ${light ? 'is-light' : ''}`} style={{ left: PLANET.cx - 72, top: PLANET.cy - 72, zIndex: 470 }}>
        <div className="lf-logo-box">
          <img alt="" src={logo.src} className="lf-logo" />
        </div>
      </div>
      {/* the Planetarium loader orbits their logo while it writes up (Figma 3791:14315) */}
      <div className={`lf-loader ${loader ? 'is-on' : ''}`} style={{ left: PLANET.cx - 86, top: PLANET.cy - 86, zIndex: 475 }}>
        <img alt="" src={`${F}/loader-track.svg`} className="lf-abs" style={{ inset: 0, width: 172, height: 172 }} />
        <div className="lf-loader-spin">
          <img alt="" src={`${F}/loader-orbit.png`} className="lf-abs" style={{ left: 0, top: 0, width: 161, height: 172 }} />
          <img alt="" src={`${F}/loader-head.webp`} className="lf-abs" style={{ left: 79, top: -6, width: 14, height: 14 }} />
        </div>
      </div>
    </>
  )
}

/* ---------------- brand moons ---------------- */

function Moon({ m, show, first }) {
  const ref = useRef(null)
  const label = useRef(null)
  const shown = useRef(show)
  useLayoutEffect(() => {
    const el = ref.current
    const was = shown.current
    shown.current = show
    if (first.current) { el.style.opacity = show ? '1' : '0'; label.current.style.opacity = show ? '1' : '0'; return }
    if (was === show) return
    const dir = Math.cos((m.angle * Math.PI) / 180) < 0 ? -1 : 1
    const [x1, y1] = moonAt(m.r, m.angle)
    if (show) {
      // drifts round its orbit into its slot, coming up from the side
      const a0 = m.angle + dir * 24
      const frames = sampled((e, t) => {
        const [x, y] = moonAt(m.r, a0 + (m.angle - a0) * e)
        return { transform: tr(x - x1, y - y1), opacity: Math.min(1, t * 2.6) }
      }, { duration: 900, ease: EASE.out })
      play(ref.current, frames, { duration: 900, delay: 260 + m.rank * 160 })
      play(label.current, [{ opacity: 0, transform: tr(0, 3) }, { opacity: 1, transform: 'none' }], { duration: 240, delay: 820 + m.rank * 160, easing: css(EASE.out) })
    } else {
      const a1 = m.angle + dir * 16
      const frames = sampled((e) => {
        const [x, y] = moonAt(m.r, m.angle + (a1 - m.angle) * e)
        return { transform: tr(x - x1, y - y1), opacity: 1 - e }
      }, { duration: 320, ease: EASE.accel })
      play(ref.current, frames, { duration: 320 })
      play(label.current, [{ opacity: 1 }, { opacity: 0 }], { duration: 140, easing: css(EASE.accel) })
    }
  }, [show]) // eslint-disable-line react-hooks/exhaustive-deps

  const lp = m.side === 'above'
    ? { left: m.x, top: m.y - m.size / 2 - 8, transform: 'translate(-50%, -100%)' }
    : m.side === 'left'
      ? { left: m.x - m.size / 2 - 8, top: m.y, transform: 'translate(-100%, -50%)' }
      : { left: m.x + m.size / 2 + 8, top: m.y, transform: 'translate(0, -50%)' }
  return (
    <>
      <div ref={ref} className="lf-moon" style={{ left: m.x - m.size / 2, top: m.y - m.size / 2, width: m.size, height: m.size }}>
        <img alt="" src={m.logo} style={{ width: m.tile, height: m.tile }} />
      </div>
      <div className="lf-abs" style={{ ...lp, zIndex: 480 }}>
        <div ref={label} className="lf-moon-label">
          <span className="text-[rgba(255,255,255,0.88)]">{m.name}</span>
          <span className="text-[#9e9e9e]">{m.count}</span>
        </div>
      </div>
    </>
  )
}

function Moons({ brands, show, first }) {
  const moons = useMemo(() => moonLayout(brands), [brands])
  return (
    <div className="lf-abs lf-full" style={{ zIndex: 480 }}>
      <img alt="" src={`${F}/orbits.webp`} className={`lf-abs lf-fade lf-orbits ${show ? 'is-on' : ''}`} style={{ left: 0, top: 0, width: STAGE.w, height: STAGE.h }} />
      {moons.map((m) => <Moon key={m.name} m={m} show={show} first={first} />)}
    </div>
  )
}

/* ---------------- levels ---------------- */

const WALL_FILL = {
  inner: ['#0B0B0C', 0.14, 0.03],
  outer: ['#0C0C0D', 0.3, 0.05],
  end: ['#0C0C0D', 0.4, 0.1],
}

function Level({ id, show, first }) {
  const shape = useMemo(() => levelShape(id), [id])
  const { color, lift, order } = LEVELS[id]
  const parts = useRef([])
  const top = useRef(null)
  const shadow = useRef(null)
  const was = useRef(show)

  useLayoutEffect(() => {
    const prev = was.current
    was.current = show
    const movers = parts.current.filter(Boolean)
    const set = (up) => {
      for (const el of movers) { el.__anim?.cancel(); el.style.transform = up ? 'none' : tr(0, lift) }
      top.current.style.opacity = up ? '1' : '0'
      if (shadow.current) shadow.current.style.opacity = up ? '1' : '0'
    }
    if (first.current || prev === show) { set(show); return }
    const delay = order * 120
    if (show) {
      // rises out of the floor, front first; the walls grow because each is clipped at its own footprint
      for (const el of movers) play(el, [{ transform: tr(0, lift) }, { transform: 'none' }], { duration: 700, delay, easing: css(EASE.lift) })
      play(top.current, [{ opacity: 0 }, { opacity: 1 }], { duration: 200, delay, easing: css(EASE.fadeIn) })
      if (shadow.current) play(shadow.current, [{ opacity: 0 }, { opacity: 1 }], { duration: 300, delay: delay + 420, easing: css(EASE.out) })
    } else {
      for (const el of movers) play(el, [{ transform: 'none' }, { transform: tr(0, lift) }], { duration: 380, easing: css(EASE.accel) })
      play(top.current, [{ opacity: 1 }, { opacity: 0 }], { duration: 160, delay: 220, easing: css(EASE.accel) })
      if (shadow.current) play(shadow.current, [{ opacity: 1 }, { opacity: 0 }], { duration: 160, easing: css(EASE.accel) })
    }
  }, [show]) // eslint-disable-line react-hooks/exhaustive-deps

  const outer = shape.walls.find((w) => w.kind === 'outer')
  let i = 0
  return (
    <div className="lf-abs lf-full" style={{ zIndex: 20 }} data-level={id}>
      {/* the outer wall's deep shadow, blurred once on its own layer (it never repaints) */}
      {outer && (
        <svg ref={shadow} className="lf-abs" style={{ left: outer.box.x - 40, top: outer.box.y - 28, width: outer.box.w + 80, height: outer.box.h + 92, opacity: 0 }}
          viewBox={`${outer.box.x - 40} ${outer.box.y - 28} ${outer.box.w + 80} ${outer.box.h + 92}`} aria-hidden>
          <defs><filter id={`lf-sh-${id}`} x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="12" /></filter></defs>
          <path d={outer.d} transform="translate(0 12)" fill="#000" fillOpacity="0.7" filter={`url(#lf-sh-${id})`} />
        </svg>
      )}
      {shape.walls.map((w) => {
        const [base, o0, o1] = WALL_FILL[w.kind]
        const k = i++
        return (
          <div key={k} className="lf-abs" style={{ left: w.box.x, top: w.box.y, width: w.box.w, height: w.box.h, clipPath: w.clip }}>
            <svg ref={(el) => { parts.current[k] = el }} className="lf-abs" style={{ left: 0, top: 0, width: w.box.w, height: w.box.h }}
              viewBox={`${w.box.x} ${w.box.y} ${w.box.w} ${w.box.h}`} aria-hidden>
              <defs>
                <linearGradient id={`lf-w-${id}-${k}`} x1="0" y1="0" x2="0" y2="1">
                  <stop stopColor={color} stopOpacity={o0} /><stop offset="1" stopColor={color} stopOpacity={o1} />
                </linearGradient>
              </defs>
              <path d={w.d} fill={base} />
              <path d={w.d} fill={`url(#lf-w-${id}-${k})`} />
            </svg>
          </div>
        )
      })}
      {/* the top rides up with the walls; it fades in first so the footprint never pops */}
      <div ref={top} className="lf-abs" style={{ left: shape.box.x, top: shape.box.y, width: shape.box.w, height: shape.box.h }}>
        <svg ref={(el) => { parts.current[99] = el }} className="lf-abs" style={{ left: 0, top: 0, width: shape.box.w, height: shape.box.h }}
          viewBox={`${shape.box.x} ${shape.box.y} ${shape.box.w} ${shape.box.h}`} aria-hidden>
          <path d={shape.topPath} fill="#151517" />
          <path d={shape.topEdge} stroke={color} strokeWidth="1.5" strokeLinecap="round" fill="none" />
          <path d={shape.innerEdge} stroke={color} strokeOpacity="0.32" fill="none" />
        </svg>
      </div>
    </div>
  )
}

function LevelLabel({ id, label, value, range, pos, show }) {
  return (
    <div className="lf-abs" style={{ left: pos[0], top: pos[1], zIndex: 800 }}>
      <div className={`lf-level-label ${pos[2] ? 'is-below' : ''} ${show ? 'is-on' : ''}`}>
        <div className="lf-pill">
          <span className="lf-dot" style={{ background: LEVELS[id].color }} />
          <span className="text-white">{label}</span>
          <span className="text-white font-medium">{value}%</span>
          <span className="text-[#9e9e9e]">{range}</span>
        </div>
      </div>
    </div>
  )
}

/* ---------------- quote ---------------- */

function Quote({ q, seat, pos }) {
  const place = q.place || 'above'
  const half = seat.size / 2
  const anchor = place === 'left'
    ? { left: pos[0] - half - 14, top: pos[1] - 4, transform: 'translate(-100%, -50%)' }
    : place === 'below'
      ? { left: Math.min(Math.max(pos[0] + 14, 100), 940), top: pos[1] + half + 8, transform: 'translate(-50%, 0)' }
      : { left: Math.min(Math.max(pos[0] + 14, 128), 914), top: pos[1] - half - 10, transform: 'translate(-50%, -100%)' }
  const rot = q.callout ? 0 : place === 'left' ? 2 : -2
  return (
    <div className="lf-abs" style={{ ...anchor, zIndex: 900 }}>
      <div className={`lf-quote lf-quote-${place}`} style={{ rotate: `${rot}deg` }}>
        <div className="lf-quote-who">
          <span>{q.group}</span>
          {q.pill && <span className="lf-quote-pill">{q.pill}</span>}
        </div>
        <p className="lf-quote-text">{q.text}</p>
      </div>
    </div>
  )
}

/* ---------------- live card ---------------- */

function WordChip({ word, count, big }) {
  return (
    <div className="lf-word lf-pop-in">
      <span className={big ? 'lf-word-big' : 'lf-word-small'}>{word}</span>
      <span key={count} className="lf-marker lf-count-pop">{count}</span>
    </div>
  )
}

function LiveCard({ card, study, total }) {
  const q = study.questions[card.question]
  const head = (
    <div className="lf-card-q">
      <p className="text-[12px] leading-[16px] text-[#9e9e9e]">Question {card.question + 1} of {study.questions.length}</p>
      <p className="text-[14px] leading-[18px] font-medium text-white">{q.text}</p>
    </div>
  )
  if (card.kind === 'words') {
    const top2 = [...card.words].sort((a, b) => b[1] - a[1]).slice(0, 2).map(([w]) => w)
    return (
      <div className="lf-card">
        {head}
        <div className="lf-words">
          {card.words.map(([w, c]) => <WordChip key={w} word={w} count={c} big={top2.includes(w)} />)}
        </div>
      </div>
    )
  }
  if (card.kind === 'picks') {
    return (
      <div className="lf-card">
        {head}
        <div className="flex flex-col gap-[4px] px-[8px] text-[12px] leading-[16px]">
          <p className="text-[#9e9e9e]">Inner orbit means named more often.</p>
          <p className="flex gap-[4px]"><span className="text-white">{study.noBrand}</span><span className="text-[#9e9e9e]">couldn’t name one</span></p>
        </div>
      </div>
    )
  }
  // yes / not sure / no: one bar, report colours
  const inner = 280 - 2 * (study.split.length - 1)
  let used = 0
  const widths = study.split.map((s, i) => {
    const w = i === study.split.length - 1 ? inner - used : Math.round((s.value / 100) * inner)
    used += w
    return w
  })
  return (
    <div className="lf-card">
      {head}
      <div className="flex gap-[2px] px-[8px]">
        {study.split.map((s, i) => (
          <div key={s.id} className="lf-bar" style={{ width: widths[i], background: LEVELS[s.id].color, animationDelay: `${120 + i * 60}ms` }} />
        ))}
      </div>
    </div>
  )
}

/* ---------------- typing headline ---------------- */

// 30ms ±22ms a character, seeded so it types the same every time (animation.md §3)
function charTimes(text) {
  let h = 1779033703 ^ text.length
  for (let i = 0; i < text.length; i++) { h = Math.imul(h ^ text.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19) }
  let a = h >>> 0
  const rnd = () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
  const out = []
  let t = 0
  for (let i = 0; i < text.length; i++) { t += 30 + (rnd() * 2 - 1) * 22; out.push(t) }
  return out
}

function Typed({ text, start, clock }) {
  const ref = useRef(null)
  const caret = useRef(null)
  const times = useMemo(() => charTimes(text), [text])
  useEffect(() => {
    let raf, shown = -1
    const tick = () => {
      const el = ref.current
      if (!el) return
      const n = reduced() ? text.length : times.findIndex((x) => x > clock.now() - start)
      const k = n < 0 ? text.length : n
      if (k !== shown) { shown = k; el.textContent = text.slice(0, k) }
      if (k < text.length) raf = requestAnimationFrame(tick)
      else caret.current?.classList.add('is-done')
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [text, start, clock, times])
  return (
    <div className="flex items-center gap-[2px]">
      <p ref={ref} className="lf-title" />
      <span ref={caret} className="lf-caret" />
    </div>
  )
}

/* ---------------- the stage ---------------- */

export default function RunStage({ study, built, state, clock, box }) {
  // first paint after (re)mount shows the state as it is, no entrances
  const first = useRef(true)
  useEffect(() => { first.current = false }, [])

  const seats = built.seats
  const long = !!state.slow
  // over 12 groups: 11 seats plus a +N seat
  const groups = useMemo(() => {
    const extra = study.groups.length - seats.length
    return seats.map((_, i) => (extra > 0 && i === seats.length - 1 ? { ...study.groups[i], name: `+${extra + 1}`, more: extra + 1 } : study.groups[i]))
  }, [study.groups, seats])

  // each group's slot on its answer's level: members keep their order round the ring, so paths never cross much
  const onLevels = useMemo(() => {
    const out = seats.map(() => null)
    const labels = {}
    for (const id of Object.keys(LEVELS)) {
      const centre = (LEVELS[id].arc[0] + LEVELS[id].arc[1]) / 2
      const rel = (a) => ((((a - centre) % 360) + 540) % 360) - 180
      const members = seats.map((s, i) => i).filter((i) => groups[i]?.answer === id).sort((a, b) => rel(seats[a].angle) - rel(seats[b].angle))
      if (!members.length) continue
      const slots = levelSlots(id, members.length)
      members.forEach((i, k) => { const [x, y] = levelSeat(id, slots[k]); out[i] = [x, y, id, slots[k]] })
      // label above the level's back seat; below the front seat on the front level (seats keep their own size)
      const front = LEVELS[id].order === 0
      const pick = members.reduce((b, i) => ((front ? out[i][1] > out[b][1] : out[i][1] < out[b][1]) ? i : b), members[0])
      const half = seatAt(out[pick][3]).size / 2
      labels[id] = front ? [out[pick][0], out[pick][1] + half + 10, true] : [out[pick][0], out[pick][1] - half - 10, false]
    }
    return { slots: out, labels }
  }, [seats, groups])

  // where each seat sits: on the ring, or on its answer's level
  const targets = useMemo(
    () => seats.map((s, i) => (state.levels && onLevels.slots[i] ? onLevels.slots[i] : [s.x, s.y, null, s.angle])),
    [state.levels, seats, onLevels],
  )
  // a seat's size and brightness follow its depth wherever it sits (36→56 disc, .64→1 opacity)
  const looks = useMemo(() => targets.map((p, i) => (p[2] ? seatAt(p[3]) : seats[i])), [targets, seats])
  const levelLabels = onLevels.labels

  // seats glide up with their level (front level first), and straight back when it sinks
  const seatGlide = (i) => (state.levels
    ? { duration: 760, ease: EASE.lift, delay: targets[i][2] ? LEVELS[targets[i][2]].order * 120 + 40 : 0 }
    : { duration: 520, ease: EASE.travel, delay: 0 })

  const quote = state.quote
  const callouts = state.callouts || []
  const dimmed = state.dim

  return (
    <div className="lf-stage-root">
      {/* sky: the stars spread over the whole panel */}
      <div className="lf-sky">
        {STARS.map(([x, y, o], i) => (
          <span key={i} className="lf-star" style={{ left: Math.round((x / STAGE.w) * box.w), top: Math.round((y / STAGE.h) * box.h), opacity: o }} />
        ))}
      </div>

      <div className="lf-stage" style={{ left: box.x, top: box.y }}>
        <img alt="" src={`${F}/floor.webp`} className="lf-abs" style={{ left: 0, top: -40, width: STAGE.w, height: STAGE.h, zIndex: 1 }} />
        <StepRing steps={state.steps} head={state.head} waiting={long && state.waiting} first={first} />
        {Object.keys(LEVELS).map((id) => <Level key={id} id={id} show={state.levels} first={first} />)}

        <div className={`lf-seats ${dimmed ? 'is-dim' : ''}`}>
          {seats.map((_, i) => {
            const g = groups[i]
            const slow = long && state.slow.includes(i)
            const pos = targets[i]
            const s = looks[i]
            return (
              <Seat
                key={i} seat={s} group={g} dealt={state.dealt[i]} answered={state.answered[i]} pos={pos}
                z={Math.round(pos[1])} glide={seatGlide(i)} first={first}
                faceOpacity={long ? (slow ? 1 : s.opacity * 0.555) : s.opacity}
                ring={{ color: long ? (slow ? YELLOW : 'rgba(255,255,255,0.4)') : 'rgba(255,255,255,0.88)' }}
              />
            )
          })}
        </div>

        <Planet logo={study.logo} loader={state.loader} />
        <Moons brands={study.brands} show={state.moons} first={first} />

        {STEPS.map((s) => <StepLabel key={s.id} step={s} state={state.steps[s.id]} />)}
        {study.split.map((s) => levelLabels[s.id] && (
          <LevelLabel key={s.id} id={s.id} label={s.label} value={s.value} range={s.range} pos={levelLabels[s.id]} show={state.levelLabels} />
        ))}

        <Swap k={quote ? quote.key : null} className="lf-abs lf-full lf-noevents" inClass="lf-quote-in" outClass="lf-quote-out" outMs={180} style={{ zIndex: 900 }}>
          {quote && <Quote q={quote} seat={looks[quote.seat]} pos={targets[quote.seat]} />}
        </Swap>
        {callouts.map((c) => (
          <div key={c.group} className="lf-abs lf-full lf-noevents lf-callout" style={{ zIndex: 900 }}>
            <Quote q={{ ...c, callout: true }} seat={looks[c.seat]} pos={targets[c.seat]} />
          </div>
        ))}
      </div>

      {/* status: what's happening, in one line, where the headline will type */}
      <div className="lf-status">
        {state.typing ? (
          <Typed text={state.typing.text} start={state.typing.start} clock={clock} />
        ) : (
          <div className="lf-title-slot">
            <Swap k={state.title} className="lf-title-swap" outMs={160}>
              <p className="lf-title">{state.title}</p>
            </Swap>
          </div>
        )}
        <div className="lf-meta">
          <div className="flex gap-[4px] items-baseline">
            <span className="text-white"><Count value={state.answers} /> of {state.total}</span>
            <span className="text-[#9e9e9e]">answers in</span>
          </div>
          {state.warn ? (
            <span className="text-[#f5c400]">{state.warn}</span>
          ) : state.left ? (
            <div className="flex gap-[4px] items-baseline">
              <span className="text-[#9e9e9e]">About</span>
              <span className="lf-left-slot"><Swap k={state.left} className="lf-left-swap" outMs={160}><span className="text-white">{state.left}</span></Swap></span>
              <span className="text-[#9e9e9e]">left</span>
            </div>
          ) : null}
        </div>
      </div>

      {/* live card: the question most groups are on and what leads so far */}
      <Swap k={state.card ? state.card.key : null} className="lf-card-slot" inClass="lf-card-in" outClass="lf-card-out" outMs={180}>
        {state.card && <LiveCard card={state.card} study={study} total={state.total} />}
      </Swap>
    </div>
  )
}
