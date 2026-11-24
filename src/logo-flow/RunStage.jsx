import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import RingFill from './RingFill.jsx'
import {
  STAGE, PLANET, FLOOR, STEPS, RING, LEVELS, levelSlots, levelSeat, levelShape, stepAngle, stepPoint,
  arcPath, arcPoints, bbox, moonLayout, moonAt, seatAt, onEllipse, depthAt,
} from './geometry.js'
import { EASE, css, play, tr, sampled, springTrack, reduced } from './motion.js'
import { createOrbit, seatPose, PERIOD, SEAT_MAX } from './orbit.js'
import { startStarSky } from '../components/homeStars.js'

/* The run stage (Figma 3777:13041 and the dev handoff 3827:13952): the user's logo as a planet,
   one seat per group on a tilted floor, the step ring on the floor, a live card top right and one quote
   at a time. Everything sits in the 1042×792 stage box, centred in the content panel.

   Motion, and what each piece says (animation.md §1: motion means something):
   - the groups orbit their logo (orbit.js): people looking at it from every side, the run alive between answers
   - a question going out is a ripple across the floor from the logo to the seats
   - an answer landing: its seat's ring fills and the seat nods; a spark runs the step ring to where progress is
   - brands sway on their orbits; markers ride the rails; the sky drifts and twinkles like the landing page's
   - hover a seat: the system eases to a stop under the pointer and says who they are and how far they are
   Everything is transform and opacity on the compositor; the sky is the landing page's one-canvas engine. */

const F = '/figma/logo-flow'
const YELLOW = '#F5C400'
const HALF = SEAT_MAX / 2

// Figma 3777:13638: crisp 2px stars (x, y, opacity), kept where Figma put them; the engine adds far specks around them
const STARS = [
  [16, 714, 0.24], [554, 300, 0.48], [938, 706, 0.24], [210, 706, 0.16], [386, 310, 0.48], [302, 326, 0.32], [636, 234, 0.56],
  [370, 302, 0.24], [94, 354, 0.16], [614, 166, 0.56], [910, 706, 0.48], [294, 78, 0.24], [92, 72, 0.48], [510, 72, 0.56],
  [660, 716, 0.16], [994, 466, 0.48], [284, 226, 0.24], [586, 106, 0.48], [520, 92, 0.16], [54, 688, 0.56], [758, 304, 0.48],
  [442, 210, 0.24], [502, 202, 0.32], [42, 280, 0.32], [310, 236, 0.48], [940, 708, 0.48], [102, 76, 0.48], [150, 212, 0.48],
  [1020, 366, 0.48], [140, 218, 0.48], [1020, 122, 0.32], [334, 72, 0.16], [252, 716, 0.48], [594, 314, 0.32], [980, 620, 0.24],
  [122, 710, 0.56], [416, 202, 0.32], [250, 700, 0.56],
]

/* ---------------- sky ---------------- */

// the landing page's star engine (homeStars.js): drift, uneven twinkle, the odd glint, a lean from the pointer
function makeStars(w, h) {
  let a = 31
  const r = () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
  const rgb = (x) => (x < w / 2 ? '214,240,255' : '230,224,255')
  const out = STARS.map(([x, y, o], i) => {
    const sx = (x / STAGE.w) * w, sy = (y / STAGE.h) * h
    const kind = o >= 0.56 && i % 3 === 0 ? 2 : o >= 0.48 ? 1 : 0
    return { x: sx, y: sy, o: kind === 2 ? 0.8 : o, kind, far: false, rgb: rgb(sx) }
  })
  const n = Math.round(((w * h) / (1440 * 900)) * 60)
  for (let i = 0; i < n; i++) { const x = r() * w; out.push({ x, y: r() * h, o: 0.1 + r() * 0.16, kind: 0, far: true, rgb: rgb(x) }) }
  return out
}

function Sky({ w, h }) {
  const host = useRef(null)
  useEffect(() => {
    const el = host.current
    const root = el?.parentElement
    if (!el || !root || !w || !h) return
    const pointer = { x: 0, y: 0, on: false }
    const sky = startStarSky(el, { stars: makeStars(w, h), w, h, pointer, still: reduced() })
    const move = (e) => { if (e.pointerType === 'touch') return; const r = el.getBoundingClientRect(); pointer.x = e.clientX - r.left; pointer.y = e.clientY - r.top; pointer.on = true }
    const leave = () => { pointer.on = false }
    root.addEventListener('pointermove', move, { passive: true })
    root.addEventListener('pointerleave', leave)
    return () => { root.removeEventListener('pointermove', move); root.removeEventListener('pointerleave', leave); sky.stop() }
  }, [w, h])
  return <div ref={host} className="lf-sky" aria-hidden />
}

/* ---------------- floor ---------------- */

// Figma's six markers on the outer rail (3777:13680…), riding it slowly
const MARKERS = [[200, 0.2], [248, 0.16], [322, 0.2], [20, 0.56], [64, 0.64], [128, 0.56]]
const MARKER_PERIOD = 300000 // 1.2°/s, slower than the seats: the rails turn under them

function Floor({ orbit, seatRing, ripple, first }) {
  const marks = useRef([])
  const rip = useRef(null)
  useLayoutEffect(() => {
    const spins = marks.current.map((el, i) => el && orbit.spin(el, MARKERS[i][0], (a) => {
      const [x, y] = onEllipse(a, RING.outer)
      return { transform: tr(x - 1, y - 1), opacity: (0.16 + 0.48 * depthAt(a)).toFixed(3) }
    }, { period: MARKER_PERIOD }))
    return () => spins.forEach((s) => s?.stop())
  }, [orbit])
  // a question going out: one ring runs out from the logo across the floor to the seats
  useLayoutEffect(() => {
    if (!ripple || first.current || reduced()) return
    rip.current.animate(
      [{ transform: 'scale(0.17)', opacity: 0 }, { transform: 'scale(0.3)', opacity: 0.55, offset: 0.12 }, { transform: 'scale(1.16)', opacity: 0 }],
      { duration: 1700, easing: css(EASE.out) },
    )
  }, [ripple]) // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="lf-abs lf-full" style={{ zIndex: 1 }}>
      <img alt="" src={`${F}/floor-outer.webp`} className="lf-abs" style={{ left: 0, top: -40, width: STAGE.w, height: STAGE.h }} />
      {/* the seat ring steps back when the seats leave it for their levels (Figma 3823:13881 hides it) */}
      <img alt="" src={`${F}/floor-seat.webp`} className={`lf-abs lf-fade ${seatRing ? 'is-on' : ''}`} style={{ left: 0, top: -40, width: STAGE.w, height: STAGE.h }} />
      <div ref={rip} className="lf-ripple" style={{ left: FLOOR.cx - RING.seat.rx, top: FLOOR.cy - RING.seat.ry, width: RING.seat.rx * 2, height: RING.seat.ry * 2 }} />
      {MARKERS.map((m, i) => <span key={i} ref={(el) => { marks.current[i] = el }} className="lf-marker-dot" />)}
    </div>
  )
}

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

/* A seat orbits with the system (drawn at its front size, scaled and dimmed by depth on the way round), or sits
   still on its answer's level. Leaving the orbit it glides from wherever it is now; coming back it glides to where
   the orbit will be when it lands, then joins it, so it never jumps. */
const poseFrames = (p) => [{ transform: tr(p.x - HALF, p.y - HALF) }, { transform: `scale(${p.s.toFixed(4)})`, opacity: p.o.toFixed(3) }]

function Seat({ base, slot, glide, group, dealt, answered, faceOpacity, ring, orbit, first, hovered, onHover }) {
  const outer = useRef(null)
  const depth = useRef(null)
  const deal = useRef(null)
  const nod = useRef(null)
  const wasDealt = useRef(dealt)
  const spins = useRef(null)
  const onSlot = useRef(null)
  const lastAnswered = useRef(answered)

  useLayoutEffect(() => {
    const el = outer.current, dp = depth.current
    const join = () => {
      spins.current = [
        orbit.spin(el, base, (a) => poseFrames(seatPose(a))[0]),
        orbit.spin(dp, base, (a) => poseFrames(seatPose(a))[1]),
      ]
    }
    const leave = () => { spins.current?.forEach((s) => s.stop()); spins.current = null }
    const was = onSlot.current
    onSlot.current = slot
    if (first.current || (!was && !slot && !spins.current)) {
      leave()
      if (slot) { el.style.transform = tr(slot.x - HALF, slot.y - HALF); Object.assign(dp.style, poseFrames(seatPose(slot.angle))[1]) }
      else join()
      return
    }
    if (slot && !was) {
      // off the orbit, up to its level: from exactly where it is now
      const p = seatPose(base - orbit.turned())
      const q = { ...seatPose(slot.angle), x: slot.x, y: slot.y }
      leave()
      const opts = { duration: glide.duration, delay: glide.delay, easing: css(glide.ease) }
      play(el, [poseFrames(p)[0], poseFrames(q)[0]], opts)
      play(dp, [poseFrames(p)[1], poseFrames(q)[1]], opts)
    } else if (!slot && was) {
      // back down: aim for where the orbit will be when it lands, then ride on
      const p = { ...seatPose(was.angle), x: was.x, y: was.y }
      const q = seatPose(base - orbit.turned() - (360 * glide.duration * orbit.rate()) / PERIOD)
      const opts = { duration: glide.duration, easing: css(glide.ease) }
      const a = play(el, [poseFrames(p)[0], poseFrames(q)[0]], opts)
      play(dp, [poseFrames(p)[1], poseFrames(q)[1]], opts)
      if (a) a.finished.then(() => { if (!onSlot.current && !spins.current) join() }, () => {})
      else join()
    }
  }, [slot?.x, slot?.y]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => { spins.current?.forEach((s) => s.stop()); spins.current = null }, [])

  // an answer landing: the ring fills (RingFill) and the seat nods once
  useEffect(() => {
    const was = lastAnswered.current
    lastAnswered.current = answered
    if (first.current || answered <= was || reduced()) return
    nod.current.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.08)', offset: 0.35 }, { transform: 'scale(1)' }], { duration: 480, easing: css(EASE.ui) })
  }, [answered]) // eslint-disable-line react-hooks/exhaustive-deps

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

  // drawn at the front size (64: ring 64, disc 56, face 50); depth scales it
  return (
    <div ref={outer} className={`lf-seat ${hovered ? 'is-hover' : ''}`} style={{ width: SEAT_MAX, height: SEAT_MAX }} data-group={group.name}
      onPointerEnter={(e) => { if (e.pointerType !== 'touch') onHover(true) }} onPointerLeave={() => onHover(false)} onClick={() => onHover(true, true)}>
      <div ref={depth} className="lf-seat-depth">
        {/* empty seat: dashed until its group sits down (Figma 3782:13861) */}
        <div className={`lf-empty ${dealt ? 'is-gone' : ''}`} style={{ left: 3, top: 3, width: 58, height: 58 }} />
        <div ref={deal} className="lf-deal">
          <div ref={nod} className="lf-nod">
            <div className="lf-seat-body" style={{ opacity: faceOpacity }}>
              <RingFill size={SEAT_MAX} progress={answered / 6} color={ring.color} track="rgba(255,255,255,0.1)" duration={first.current ? 0 : 560} />
              <div className="lf-disc" style={{ left: 4, top: 4, width: 56, height: 56 }} />
              <div className="lf-hover-ring" style={{ left: 3, top: 3, width: 58, height: 58 }} />
              {group.more
                ? <div className="lf-face lf-more" style={{ left: 7, top: 7, width: 50, height: 50 }}>{group.name}</div>
                : <img alt="" src={`${F}/faces/p${group.face}.webp`} className="lf-face" style={{ left: 7, top: 7, width: 50, height: 50 }} />}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

// hovering a seat: who they are and how far they are, right by the seat (the system has eased to a stop)
function HoverCard({ h, questions }) {
  const anchor = { left: Math.min(Math.max(h.x + 14, 112), 930), top: h.y - h.size / 2 - 10, transform: 'translate(-50%, -100%)' }
  return (
    <div className="lf-abs" style={{ ...anchor, zIndex: 950 }}>
      <div className="lf-quote lf-quote-above">
        <div className="lf-quote-who"><span>{h.group}</span></div>
        <p className="lf-quote-text">{h.more ? `${h.more} more groups` : !h.dealt ? 'Taking a seat' : `${h.answered} of ${questions} answered`}</p>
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

// length along the step ring from angle a0 to a1 (Simpson), so every stretch keeps one dot rhythm
function arcLen(a0, a1) {
  const n = 48, h = ((a1 - a0) * Math.PI) / 180 / n
  const f = (t) => Math.hypot(RING.step.rx * Math.sin(t), RING.step.ry * Math.cos(t))
  let s = 0
  for (let i = 0; i <= n; i++) { const t = (a0 * Math.PI) / 180 + h * i; s += f(t) * (i === 0 || i === n ? 1 : i % 2 ? 4 : 2) }
  return Math.abs((s * h) / 3)
}

/* A stretch of the dotted step ring as its own small layer (Figma 3817:76787: 2px dots every 8px, butt ends).
   `phase` is how far along its step the stretch starts, so its dots fall on the step's own rhythm. */
function RingPiece({ a0, a1, opacity, phase = 0, className = '', style }) {
  const box = svgBox(arcPoints(a0, a1, RING.step, undefined, 12), 3)
  return (
    <svg className={`lf-abs ${className}`} style={{ ...box.style, ...style }} viewBox={box.viewBox} width={box.style.width} height={box.style.height} aria-hidden>
      <path d={arcPath(a0, a1, RING.step)} stroke="#fff" strokeOpacity={opacity} strokeWidth="2" strokeDasharray="2 6" strokeDashoffset={(phase % 8).toFixed(2)} fill="none" />
    </svg>
  )
}

/* A spark runs the step ring from the start of the current step to where it has got to, again and again while
   answers are landing: the answers flowing in. Nothing landing (runs long, or done), no spark: it never fakes it. */
function Spark({ step, tip, live }) {
  const el = useRef(null)
  const tipRef = useRef(tip)
  tipRef.current = tip
  useEffect(() => {
    if (!live || reduced()) return
    let dead = false, timer = 0, anim = null
    const run = () => {
      if (dead) return
      const a1 = stepAngle(step, tipRef.current)
      const len = arcLen(step.from, a1)
      if (len < 24) { timer = setTimeout(run, 600); return }
      const duration = Math.min(2200, Math.max(700, len * 4.2))
      const frames = sampled((e, t) => {
        const [x, y] = stepPoint(step.from + (a1 - step.from) * e)
        return { transform: tr(x - 5, y - 5), opacity: (t < 0.12 ? t / 0.12 : t > 0.82 ? (1 - t) / 0.18 : 1).toFixed(3) }
      }, { duration, ease: [0.45, 0, 0.55, 1] })
      anim = el.current.animate(frames, { duration, easing: 'linear', fill: 'both' })
      anim.finished.then(() => { timer = setTimeout(run, 650) }, () => {})
    }
    timer = setTimeout(run, 300)
    return () => { dead = true; clearTimeout(timer); anim?.cancel() }
  }, [step, live])
  return <span ref={el} className="lf-spark" />
}

/* Progress is the dots turning bright (Figma: 90% white so far, 18% to go, 50% for a finished step).
   Each batch of answers adds a stretch that fades in; a finished step settles to the done white. */
function StepRing({ steps, head, waiting, first }) {
  const [pieces, setPieces] = useState([])
  const last = useRef(null)
  const id = useRef(0)

  useLayoutEffect(() => {
    const step = stepById[head.step]
    const a = stepAngle(step, head.p)
    const prev = last.current
    last.current = { step: head.step, p: head.p, a }
    const piece = (a0, a1, instant) => ({ id: id.current++, step: head.step, a0, a1, phase: arcLen(step.from, a0), instant })
    if (!prev || first.current) { setPieces(head.p > 0 ? [piece(step.from, a, true)] : []); return }
    if (prev.a === a) return
    if (prev.step === head.step && head.p > prev.p) setPieces((ps) => [...ps, piece(prev.a, a)])
    else if (prev.step !== head.step && head.p > 0) setPieces((ps) => [...ps, piece(step.from, a)])
  }, [head.step, head.p]) // eslint-disable-line react-hooks/exhaustive-deps

  // pieces of a finished step fade with it, then go
  useEffect(() => {
    const doneSteps = STEPS.filter((s) => steps[s.id] === 'done').map((s) => s.id)
    if (!pieces.some((p) => doneSteps.includes(p.step))) return
    const t = setTimeout(() => setPieces((ps) => ps.filter((p) => !doneSteps.includes(p.step))), 420)
    return () => clearTimeout(t)
  }, [steps, pieces])

  const active = stepById[head.step]
  return (
    <div className="lf-abs lf-full" style={{ zIndex: 10 }}>
      {STEPS.map((s) => <RingPiece key={s.id} a0={s.from} a1={s.to} opacity={0.18} />)}
      {STEPS.map((s) => <RingPiece key={'d' + s.id} a0={s.from} a1={s.to} opacity={0.5} className={`lf-fade ${steps[s.id] === 'done' ? 'is-on' : ''}`} />)}
      {pieces.map((p) => (
        <RingPiece key={p.id} a0={p.a0} a1={p.a1} phase={p.phase} opacity={0.9} className={`${p.instant ? '' : 'lf-piece'} ${steps[p.step] === 'done' ? 'lf-piece-done' : ''}`} />
      ))}
      <Spark step={active} tip={head.p} live={steps[head.step] === 'now' && !waiting} />
    </div>
  )
}

// Figma 3779:13162: done is a green tick, now a turning spinner, up next a dashed circle
function StepLabel({ step, state }) {
  const [x, y] = step.anchor
  return (
    <div className="lf-abs" style={{ left: x, top: y, zIndex: 800 }}>
      <Swap k={state} className="lf-step-label" inClass="lf-fade-in" outClass="lf-fade-out" outMs={180}>
        <div className="lf-pill lf-pill-step">
          {state === 'done' && <img alt="" src={`${F}/step-done.svg`} className="lf-step-icon" />}
          {state === 'now' && <img alt="" src={`${F}/step-progress.svg`} className="lf-step-icon lf-spinner" />}
          {state === 'next' && <span className="lf-step-icon lf-step-next" />}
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

  // positions relative to the planet's centre: the sway turns round it
  const cx = PLANET.cx, cy = PLANET.cy
  const lp = m.side === 'above'
    ? { left: m.x - cx, top: m.y - m.size / 2 - 8 - cy, transform: 'translate(-50%, -100%)' }
    : m.side === 'left'
      ? { left: m.x - m.size / 2 - 8 - cx, top: m.y - cy, transform: 'translate(-100%, -50%)' }
      : { left: m.x + m.size / 2 + 8 - cx, top: m.y - cy, transform: 'translate(0, -50%)' }
  // each moon drifts a little to and fro along its orbit, on its own beat (counter-turned so it stays upright)
  const beat = { animationDuration: `${7200 + m.rank * 900}ms`, animationDelay: `-${m.rank * 2300}ms` }
  return (
    <div className="lf-sway" style={{ left: cx, top: cy, ...beat }}>
      <div ref={ref} className="lf-moon lf-unsway" style={{ left: m.x - m.size / 2 - cx, top: m.y - m.size / 2 - cy, width: m.size, height: m.size, ...beat }}>
        <img alt="" src={m.logo} style={{ width: m.tile, height: m.tile }} />
      </div>
      <div className="lf-abs lf-unsway" style={{ ...lp, ...beat }}>
        <div ref={label} className="lf-moon-label">
          <span className="text-[rgba(255,255,255,0.88)]">{m.name}</span>
          <span className="text-[#9e9e9e]">{m.count}</span>
        </div>
      </div>
    </div>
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

// where a bubble sits for a seat at (x, y) of a given size
function bubbleAt(place, x, y, size) {
  const half = size / 2
  if (place === 'left') return [x - half - 14, y - 4]
  if (place === 'below') return [Math.min(Math.max(x + 14, 100), 940), y + half + 8]
  return [Math.min(Math.max(x + 14, 128), 914), y - half - 10]
}
const ALIGN = { left: 'translate(-100%, -50%)', below: 'translate(-50%, 0)', above: 'translate(-50%, -100%)' }

/* One quote at a time, right by the seat that said it. While that seat orbits, the bubble rides with it on the
   same clock; on a level it stays put. */
function Quote({ q, base, slot, orbit }) {
  const place = q.place || 'above'
  const anchor = useRef(null)
  useLayoutEffect(() => {
    const el = anchor.current
    if (slot) { const [x, y] = bubbleAt(place, slot.x, slot.y, seatPose(slot.angle).size); el.style.transform = tr(x, y); return }
    const s = orbit.spin(el, base, (a) => { const p = seatPose(a); const [x, y] = bubbleAt(place, p.x, p.y, p.size); return { transform: tr(x, y) } })
    return () => s.stop()
  }, [slot, base, orbit, place])
  const rot = q.callout ? 0 : place === 'left' ? 2 : -2
  return (
    <div ref={anchor} className="lf-abs" style={{ left: 0, top: 0, zIndex: 900 }}>
      <div style={{ transform: ALIGN[place] }}>
        <div className={`lf-quote lf-quote-${place}`} style={{ rotate: `${rot}deg` }}>
          <div className="lf-quote-who">
            <span>{q.group}</span>
            {q.pill && <span className="lf-quote-pill">{q.pill}</span>}
          </div>
          <p className="lf-quote-text">{q.text}</p>
        </div>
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

const rel180 = (a) => ((((a % 360) + 540) % 360) - 180)

export default function RunStage({ study, built, state, clock, box }) {
  // first paint after (re)mount shows the state as it is, no entrances
  const first = useRef(true)
  useEffect(() => { first.current = false }, [])

  // the orbit's clock starts where the run is, so coming back mid-run shows the system where time has taken it
  const orbit = useMemo(() => createOrbit(clock.now()), []) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => orbit.dispose(), [orbit])

  const seats = built.seats
  const long = !!state.slow
  // over 12 groups: 11 seats plus a +N seat
  const groups = useMemo(() => {
    const extra = study.groups.length - seats.length
    return seats.map((_, i) => (extra > 0 && i === seats.length - 1 ? { ...study.groups[i], name: `+${extra + 1}`, more: extra + 1 } : study.groups[i]))
  }, [study.groups, seats])

  /* Each group's slot on its answer's level, worked out when the levels rise from where the seats are at that
     moment: members keep their order round the ring, so their paths up don't cross. */
  const onLevels = useMemo(() => {
    const turned = state.levels ? orbit.turned() : 0
    const out = seats.map(() => null)
    const labels = {}
    for (const id of Object.keys(LEVELS)) {
      const centre = (LEVELS[id].arc[0] + LEVELS[id].arc[1]) / 2
      const members = seats.map((s, i) => i).filter((i) => groups[i]?.answer === id)
        .sort((a, b) => rel180(seats[a].angle - turned - centre) - rel180(seats[b].angle - turned - centre))
      if (!members.length) continue
      const slots = levelSlots(id, members.length)
      members.forEach((i, k) => { const [x, y] = levelSeat(id, slots[k]); out[i] = { x, y, id, angle: slots[k] } })
      // label above the level's back seat; below the front seat on the front level
      const front = LEVELS[id].order === 0
      const pick = members.reduce((b, i) => ((front ? out[i].y > out[b].y : out[i].y < out[b].y) ? i : b), members[0])
      const half = seatAt(out[pick].angle).size / 2
      labels[id] = front ? [out[pick].x, out[pick].y + half + 10, true] : [out[pick].x, out[pick].y - half - 10, false]
    }
    return { slots: out, labels }
  }, [seats, groups, state.levels, orbit])

  const slotOf = (i) => (state.levels ? onLevels.slots[i] : null)
  // seats glide up with their level (front level first), and back down to the orbit when it sinks
  const seatGlide = (i) => (state.levels
    ? { duration: 760, ease: EASE.lift, delay: onLevels.slots[i] ? LEVELS[onLevels.slots[i].id].order * 120 + 40 : 0 }
    : { duration: 620, ease: EASE.travel, delay: 0 })

  /* Hover a seat (or tap it): after a short rest (hover intent) the system eases to a stop under the pointer and a
     card says who they are and how far they've got. Leaving eases it back into motion. */
  const [hover, setHover] = useState(null)
  const intent = useRef(0)
  const onHover = (i, on, tap) => {
    clearTimeout(intent.current)
    if (!on) { setHover(null); orbit.setRate(1, 700); return }
    const open = () => {
      const slot = slotOf(i)
      // where it will come to rest: the ease to a stop still carries it about half a degree
      const p = slot ? { ...seatPose(slot.angle), x: slot.x, y: slot.y } : seatPose(seats[i].angle - orbit.turned() - (180 * 320 * orbit.rate()) / PERIOD)
      orbit.setRate(0, 320)
      setHover((cur) => (tap && cur?.i === i ? null : { i, x: p.x, y: p.y, size: p.size }))
    }
    if (tap) open()
    else intent.current = setTimeout(open, 90)
  }
  useEffect(() => () => clearTimeout(intent.current), [])

  // a ripple each time the groups get a new question
  const ripple = state.beat === 0 || state.beat === 2 ? `q${state.question}` : null

  const quote = state.quote
  const callouts = state.callouts || []
  const h = hover && { ...hover, group: groups[hover.i].name, more: groups[hover.i].more, dealt: state.dealt[hover.i], answered: state.answered[hover.i] }

  return (
    <div className="lf-stage-root">
      <Sky w={box.w} h={box.h} />

      <div className="lf-stage" style={{ left: box.x, top: box.y }}>
        <Floor orbit={orbit} seatRing={!state.levels} ripple={ripple} first={first} />
        <StepRing steps={state.steps} head={state.head} waiting={long && state.waiting} first={first} />
        {Object.keys(LEVELS).map((id) => <Level key={id} id={id} show={state.levels} first={first} />)}

        <div className={`lf-seats ${state.dim ? 'is-dim' : ''}`}>
          {seats.map((s, i) => {
            const slow = long && state.slow.includes(i)
            return (
              <Seat
                key={i} base={s.angle} slot={slotOf(i)} glide={seatGlide(i)} group={groups[i]}
                dealt={state.dealt[i]} answered={state.answered[i]} orbit={orbit} first={first}
                faceOpacity={long ? (slow ? 1 : 0.555) : 1}
                ring={{ color: long ? (slow ? YELLOW : 'rgba(255,255,255,0.4)') : 'rgba(255,255,255,0.88)' }}
                hovered={hover?.i === i} onHover={(on, tap) => onHover(i, on, tap)}
              />
            )
          })}
        </div>

        <Planet logo={study.logo} loader={state.loader} />
        <Moons brands={study.brands} show={state.moons} first={first} />

        {STEPS.map((s) => <StepLabel key={s.id} step={s} state={state.steps[s.id]} />)}
        {study.split.map((s) => onLevels.labels[s.id] && (
          <LevelLabel key={s.id} id={s.id} label={s.label} value={s.value} range={s.range} pos={onLevels.labels[s.id]} show={state.levelLabels} />
        ))}

        <Swap k={quote ? quote.key : null} className="lf-abs lf-full lf-noevents" inClass="lf-quote-in" outClass="lf-quote-out" outMs={180} style={{ zIndex: 900 }}>
          {quote && <Quote q={quote} base={seats[quote.seat].angle} slot={slotOf(quote.seat)} orbit={orbit} />}
        </Swap>
        {callouts.map((c) => (
          <div key={c.group} className="lf-abs lf-full lf-noevents lf-callout" style={{ zIndex: 900 }}>
            <Quote q={{ ...c, callout: true }} base={seats[c.seat].angle} slot={slotOf(c.seat)} orbit={orbit} />
          </div>
        ))}
        <Swap k={h ? `h${h.i}` : null} className="lf-abs lf-full lf-noevents" inClass="lf-quote-in" outClass="lf-quote-out" outMs={180} style={{ zIndex: 950 }}>
          {h && <HoverCard h={h} questions={study.questions.length} />}
        </Swap>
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
          {/* Figma 3871:17359: the time left is a blue status pill; running long, a yellow one */}
          <span className="lf-left-slot">
            <Swap k={state.warn || state.left || null} className="lf-left-swap" outMs={160}>
              {(state.warn || state.left) && (
                <span className={`lf-status-pill ${state.warn ? 'is-yellow' : ''}`}>{state.warn || `About ${state.left} left`}</span>
              )}
            </Swap>
          </span>
        </div>
      </div>

      {/* live card: the question most groups are on and what leads so far */}
      <Swap k={state.card ? state.card.key : null} className="lf-card-slot" inClass="lf-card-in" outClass="lf-card-out" outMs={180}>
        {state.card && <LiveCard card={state.card} study={study} total={state.total} />}
      </Swap>
    </div>
  )
}

