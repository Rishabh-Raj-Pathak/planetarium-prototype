import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { AUDIENCES, PILE, still } from './audiencesData.js'
import './audiences-room.css'

/* Scale for a w x h scene inside the audiences section: never wider than the section, and small enough that the whole
   section (padding + header + scene + CTA) fits the viewport height. Height alone never shrinks it below 0.72. */
// `skip`: room above the header that needn't fit on the screen with the rest
export function fitScale(section, box, w, h, skip = 0) {
  const byW = section.clientWidth / w
  const other = section.offsetHeight - box.offsetHeight - skip
  const byH = (window.innerHeight - other) / h
  return Math.min(1, byW, Math.max(0.72, byH))
}

/* Layout 2 (id room), Figma 209:2 "audiences 1280: layout 2": the room.
   Your question sits in the middle as a tilted bubble; the audience stands around it on flat rings.
   - Rings: white hairlines that fade out toward the header, each lifted by a soft black shadow. A few pixels ride them.
   - People bob a little; the layers drift apart with the pointer (rings least, chips most) for depth.
   - Two roaming cursors (other people in the room) glide from person to person. Each label is the group of the
     person it rests on, and that person answers in a reply bubble while it rests there. Only one reply shows at a time,
     and the cursor resting on the person who is talking drops its label (the reply already names the group).
   - Hover (or tap) a person: they answer you. The roaming cursors step back while you do.
   - Every few seconds the question changes to the next audience: the bubble swaps and the answer count runs up again.
   Stage = the Figma frame's 1280 x 700 area under the header (Figma y - 260). Positions written per frame with
   transform/opacity only; React renders only when the question or a reply changes. */

const SW = 1280, SH = 700, CX = 640, CY = 328
const RADII = [168, 264, 360, 456, 552]
const PEAK = [0.32, 0.26, 0.2, 0.15, 0.1]
const TINT = { cyan: '#2EC8FF', blue: '#5EABFF', indigo: '#7C83FF', violet: '#B22DFF' }
const TEXT = { cyan: '#77DBFF', blue: '#96C8FF', indigo: '#AAAEFF', violet: '#DC9FFF' }
const LABEL = { yes: 'Yes', unsure: 'Not sure', no: 'No' }
// [ring, angle, size, face, opacity] from the Figma frame
const PEOPLE = [
  // three sizes only (near 88, mid 64, far 48), mirrored left and right, kept clear of the chips and the CTA
  [456, 196, 88, 7, 1],
  [456, 150, 88, 1, 1],
  [456, 330, 64, 12, 1],
  [360, 352, 88, 16, 1],
  [552, 186, 48, 3, 0.64],
  [552, 164, 64, 18, 1],
  [552, 345, 48, 5, 0.64],
  [552, 20, 64, 10, 1],
].map(([r, deg, size, face, op], i) => {
  const a = (deg * Math.PI) / 180
  // replies open above, except where that would cover the header or the result chip
  return { i, x: CX + r * Math.cos(a), y: CY + r * Math.sin(a), size, face, op, near: op === 1, below: i === 2 || i === 6 }
})
// ring markers: [ring, start angle, degrees per second]
const MARKERS = [[264, 18, 2.2], [360, 118, -1.6], [456, 62, 1.2], [552, 150, -0.8], [360, 236, 1.6], [456, 304, -1.1]]
// the two roaming cursors and the people they like to visit (near people only)
const ROAMERS = [
  { tint: 'blue', start: 0, route: [0, 1, 5, 0, 3] },
  { tint: 'violet', start: 3, route: [3, 7, 2, 0, 3, 1] },
]
const CYCLE = 9000
const SLOT = [0, 1, 2, 3, 5, 6, 7, 4]

// what person i says to audience a
function replyOf(a, i) {
  const pool = [...a.yes.map((q) => [q, 'yes']), ...a.unsure.map((q) => [q, 'unsure']), ...a.no.map((q) => [q, 'no'])]
  // the near people (the ones the cursors visit) never share a line; the far ones come after them
  const [[group, quote], ans] = pool[SLOT[i] % pool.length]
  return { group, quote, ans }
}
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)

function useCountUp(ref, to, key, dur = 1400, fmt = (v) => v) {
  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (still()) { el.textContent = fmt(to); return }
    let raf = 0
    const t0 = performance.now() + 360
    const tick = (now) => {
      const t = Math.min(1, Math.max(0, (now - t0) / dur))
      el.textContent = fmt(Math.round(to * (1 - Math.pow(1 - t, 3))))
      if (t < 1) raf = requestAnimationFrame(tick)
    }
    el.textContent = fmt(0)
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [to, key])
}

export function Mark({ size = 32, op = 0.9 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden>
      <path fillRule="evenodd" clipRule="evenodd" fill="#fff" fillOpacity={op} d="M12.8275 22.6291C14.4809 21.533 14.3722 20.1096 15.3479 18.69L15.3894 18.6638C16.2182 18.1536 17.1998 17.9729 18.1061 17.6162C19.8259 16.9394 21.0506 15.2545 21.4789 13.5013C21.8762 11.8604 21.6053 10.1289 20.7258 8.68787C19.7654 7.12325 18.421 6.3697 16.7136 5.85257C13.4743 4.87128 15.2591 0.920329 11.1625 1.21573C5.29115 1.88558 1.9122 7.60234 2.3864 13.2092C2.78645 17.9395 7.56779 23.8876 12.8275 22.6291ZM15.8801 6.5672C15.6107 5.63328 14.8883 5.50822 14.0332 5.58959C12.9424 5.81916 11.6948 6.29407 10.9525 7.1372C7.67459 10.8599 8.42797 15.1092 12.3066 17.709C15.4692 19.184 16.0908 17.841 16.3544 14.728C16.5786 12.0793 16.5737 9.14198 15.8801 6.5672Z" />
    </svg>
  )
}
function Pointer() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden>
      <path d="M3.6 3.1L16.4 8.2C17 8.4 17 9.3 16.3 9.5L11 11L9.5 16.3C9.3 17 8.4 17 8.2 16.4L3.1 3.6C2.9 3.3 3.3 2.9 3.6 3.1Z" fill="#fff" stroke="#0e0e0e" strokeWidth="1.2" strokeLinejoin="round" />
    </svg>
  )
}

/* a person's reply: tilted bubble above them (below when they stand near the top), tail toward them */
function Reply({ p, a, out }) {
  const r = replyOf(a, p.i)
  const below = p.below
  const right = p.x > CX
  const style = { left: p.x, top: below ? p.y + p.size / 2 + 14 : p.y - p.size / 2 - 14 }
  return (
    <div className={`ar-reply ${below ? 'is-below' : ''} ${right ? 'is-right' : ''} ${out ? 'is-out' : ''}`} style={style} role="status">
      <div className="ar-reply-in">
        <span className="ar-reply-head">
          <span className="ar-reply-group" style={{ color: TEXT[a.tint] }}>{r.group}</span>
          <span className={`ar-ans ar-ans-${r.ans}`}>{LABEL[r.ans]}</span>
        </span>
        <span className="ar-reply-quote">“{r.quote}”</span>
        <svg className="ar-tail" width="24" height="20" viewBox="0 0 24 20" aria-hidden>
          <path d="M2 0H22C18 6 13 14 2 19C5 13 5 6 2 0Z" />
        </svg>
      </div>
    </div>
  )
}

export default function AudiencesRoom({ onAsk }) {
  const rootRef = useRef(null)
  const stageRef = useRef(null)
  const layerRefs = useRef({})
  const personRefs = useRef([])
  const markerRefs = useRef([])
  const roamRefs = useRef([])
  const [scale, setScale] = useState(1)
  const [ai, setAi] = useState(0)
  const [sent, setSent] = useState(0) // restarts the send animation
  const [hover, setHover] = useState(null) // person index the user is on
  const [auto, setAuto] = useState(ROAMERS.map((r) => r.start)) // person each roaming cursor rests on
  const [shownReplies, setShownReplies] = useState([]) // [{ i, out }]
  const [roamLabels, setRoamLabels] = useState(ROAMERS.map((r) => r.start))
  const pointer = useRef({ x: 0, y: 0, on: false }).current
  const userRef = useRef(null)
  userRef.current = hover
  const a = AUDIENCES[ai]

  // fit the 1280 stage to the section width AND the viewport height (the whole section, CTA included, fits a
  // ~900 tall screen: 0.89 at 900, 1 from ~980), never scaled up
  useLayoutEffect(() => {
    const el = rootRef.current
    if (!el) return
    const section = el.closest('.au-root') || el
    const fit = () => setScale(fitScale(section, el, SW, SH))
    const ro = new ResizeObserver(fit)
    ro.observe(section)
    window.addEventListener('resize', fit)
    return () => { ro.disconnect(); window.removeEventListener('resize', fit) }
  }, [])

  // exits linger 160 ms
  // one reply at a time (two at once read as clutter): yours, else the person the latest cursor came to rest on
  const [latest, setLatest] = useState(ROAMERS[0].start)
  const resting = auto.filter((v) => v != null)
  const speaker = resting.includes(latest) ? latest : resting.length ? resting[resting.length - 1] : null
  const wanted = hover != null ? [hover] : speaker != null ? [speaker] : []
  const wantedKey = wanted.join(',')
  useEffect(() => {
    setShownReplies((cur) => {
      const next = wanted.map((i) => ({ i, out: false }))
      cur.forEach((c) => { if (!wanted.includes(c.i) && !c.out) next.push({ i: c.i, out: true }) })
      return next
    })
    const t = setTimeout(() => setShownReplies((cur) => cur.filter((c) => !c.out)), still() ? 0 : 180)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [wantedKey])

  // the question cycle (paused while the pointer is in the room, off screen, or motion is reduced)
  const inView = useRef(false)
  useEffect(() => {
    if (still()) return
    const id = setInterval(() => {
      if (!inView.current || pointer.on || document.hidden) return
      setAi((v) => (v + 1) % AUDIENCES.length)
      setSent((v) => v + 1)
    }, CYCLE)
    return () => clearInterval(id)
  }, [pointer])

  // one clock: parallax, ring markers, roaming cursors
  useEffect(() => {
    const el = rootRef.current
    if (!el) return
    const reduced = still()
    let raf = 0, last = performance.now(), px = 0, py = 0, back = 1
    const t0 = performance.now()
    const roam = ROAMERS.map((r, k) => {
      const p = PEOPLE[r.start]
      const at = tipAt(p)
      return { k, step: 0, x: at.x, y: at.y, from: at, to: at, c: at, t: 1, dur: 1, dwell: 1600 + k * 1300, rest: r.start }
    })
    function tipAt(p) { return { x: p.x + p.size * 0.34, y: p.y + p.size * 0.34 } }
    const DEPTH = { rings: 3, people: 9, bubble: 5, chips: 14, front: 9 }
    const io = new IntersectionObserver(([e]) => {
      inView.current = e.isIntersecting
      if (e.isIntersecting && !raf) { last = performance.now(); raf = requestAnimationFrame(frame) }
    }, { threshold: 0.1 })
    io.observe(el)

    function draw(now) {
      const L = layerRefs.current
      for (const k in DEPTH) if (L[k]) L[k].style.transform = `translate3d(${(px * DEPTH[k]).toFixed(2)}px, ${(py * DEPTH[k]).toFixed(2)}px, 0)`
      const s = (now - t0) / 1000
      MARKERS.forEach(([r, d0, v], k) => {
        const n = markerRefs.current[k]
        if (!n) return
        const ang = ((d0 + (reduced ? 0 : v * s)) * Math.PI) / 180
        const y = CY + r * Math.sin(ang)
        n.style.transform = `translate3d(${(CX + r * Math.cos(ang) - 1).toFixed(1)}px, ${(y - 1).toFixed(1)}px, 0)`
        // markers fade with their ring toward the top
        n.style.opacity = Math.max(0, Math.min(0.64, ((y - (CY - r)) / (2 * r)) * 1.1)).toFixed(2)
      })
      roam.forEach((c) => {
        const n = roamRefs.current[c.k]
        if (!n) return
        n.style.transform = `translate3d(${(c.x - 3).toFixed(1)}px, ${(c.y - 3).toFixed(1)}px, 0)`
        n.style.opacity = back.toFixed(3)
      })
    }

    function frame(now) {
      raf = 0
      const dt = Math.min(64, now - last)
      last = now
      const k = Math.min(1, dt / 1000 * 3)
      px += ((pointer.on ? pointer.x : 0) - px) * k
      py += ((pointer.on ? pointer.y : 0) - py) * k
      // roaming cursors step back while you talk to someone
      const tb = userRef.current != null ? 0 : 1
      back += (tb - back) * Math.min(1, dt / 1000 * 6)
      if (!reduced) roam.forEach((c) => {
        if (c.t < 1) {
          c.t = Math.min(1, c.t + dt / c.dur)
          const e = ease(c.t), u = 1 - e
          c.x = u * u * c.from.x + 2 * u * e * c.c.x + e * e * c.to.x
          c.y = u * u * c.from.y + 2 * u * e * c.c.y + e * e * c.to.y
          if (c.t === 1) {
            c.dwell = 2200 + Math.random() * 900
            setAuto((v) => { const n = [...v]; n[c.k] = c.rest; return n })
            setLatest(c.rest)
          }
        } else if (userRef.current == null) {
          c.dwell -= dt
          if (c.dwell <= 0) {
            // leave: pick the next person on the route that the other cursor isn't on
            const other = roam[1 - c.k]
            const route = ROAMERS[c.k].route
            let next
            do { c.step = (c.step + 1) % route.length; next = route[c.step] } while (next === c.rest || next === other.rest)
            const p = PEOPLE[next]
            c.from = { x: c.x, y: c.y }
            c.to = tipAt(p)
            const dx = c.to.x - c.from.x, dy = c.to.y - c.from.y, len = Math.hypot(dx, dy) || 1
            // a lazy arc: the control point sits off the straight line
            const bend = Math.min(140, len * 0.28) * (c.k ? -1 : 1)
            c.c = { x: (c.from.x + c.to.x) / 2 - (dy / len) * bend, y: (c.from.y + c.to.y) / 2 + (dx / len) * bend }
            c.dur = 1100 + len * 1.4
            c.t = 0
            c.rest = next
            setAuto((v) => { const n = [...v]; n[c.k] = null; return n })
            setRoamLabels((v) => { const n = [...v]; n[c.k] = next; return n })
          }
        }
      })
      draw(now)
      if (inView.current) raf = requestAnimationFrame(frame)
    }
    draw(performance.now())
    if (reduced) setAuto([ROAMERS[0].start, null])
    return () => { io.disconnect(); cancelAnimationFrame(raf) }
  }, [pointer])

  const onMove = (e) => {
    if (e.pointerType === 'touch') return
    const r = stageRef.current.getBoundingClientRect()
    pointer.x = ((e.clientX - r.left) / r.width) * 2 - 1
    pointer.y = ((e.clientY - r.top) / r.height) * 2 - 1
    pointer.on = true
  }
  const leaveTimer = useRef(0)
  const enterPerson = (i) => (e) => { if (e.pointerType === 'touch') return; clearTimeout(leaveTimer.current); setHover(i) }
  const leavePerson = () => { clearTimeout(leaveTimer.current); leaveTimer.current = setTimeout(() => setHover(null), 120) }
  useEffect(() => () => clearTimeout(leaveTimer.current), [])

  const ansRef = useRef(null)
  useCountUp(ansRef, 30, sent, 1600)

  return (
    <div
      ref={rootRef}
      className="ar-root"
      style={{ height: SH * scale }}
      onPointerMove={onMove}
      onPointerLeave={() => { pointer.on = false }}
      onClick={() => setHover(null)}
    >
      <div ref={stageRef} className="ar-stage" style={{ transform: `scale(${scale})`, '--s': scale }}>
        {/* rings + their pixels */}
        <div ref={(n) => { layerRefs.current.rings = n }} className="ar-layer">
          <svg className="ar-rings" width={SW} height={SH} viewBox={`0 0 ${SW} ${SH}`} aria-hidden>
            <defs>
              {RADII.map((r, k) => (
                <linearGradient key={r} id={`ar-ring-${r}`} gradientUnits="userSpaceOnUse" x1="0" y1={CY - r} x2="0" y2={CY + r}>
                  <stop offset="0.02" stopColor="#fff" stopOpacity="0" />
                  <stop offset="0.3" stopColor="#fff" stopOpacity={PEAK[k] * 0.35} />
                  <stop offset="0.64" stopColor="#fff" stopOpacity={PEAK[k]} />
                  <stop offset="1" stopColor="#fff" stopOpacity={PEAK[k] * 0.75} />
                </linearGradient>
              ))}
            </defs>
            {RADII.map((r) => <circle key={r} cx={CX} cy={CY} r={r} stroke={`url(#ar-ring-${r})`} />)}
          </svg>
          {MARKERS.map((m, k) => <i key={k} ref={(n) => { markerRefs.current[k] = n }} className="ar-marker" />)}
        </div>

        {/* people */}
        <div ref={(n) => { layerRefs.current.people = n }} className="ar-layer">
          {PEOPLE.map((p) => {
            const on = hover === p.i || (hover == null && auto.includes(p.i))
            return (
              <button
                key={p.i}
                ref={(n) => { personRefs.current[p.i] = n }}
                type="button"
                className={`ar-person ${p.near ? '' : 'is-far'} ${on ? 'is-on' : ''}`}
                style={{ left: p.x - p.size / 2, top: p.y - p.size / 2, width: p.size, height: p.size, '--op': p.op, '--s': `${p.size}px`, '--b': p.size >= 100 ? '6px' : '4px', '--bob': `${5 + (p.i % 4) * 0.8}s`, '--delay': `${-p.i * 0.9}s` }}
                onPointerEnter={enterPerson(p.i)}
                onPointerLeave={leavePerson}
                onClick={(e) => { e.stopPropagation(); setHover((h) => (h === p.i ? null : p.i)) }}
                aria-label={`${replyOf(a, p.i).group}: ${replyOf(a, p.i).quote}`}
              >
                <span className="ar-bob">
                  <span className="ar-outline">
                    <img alt="" src={`/home/people/p${p.face}.webp`} draggable="false" />
                  </span>
                </span>
              </button>
            )
          })}
        </div>

        {/* your question */}
        <div ref={(n) => { layerRefs.current.bubble = n }} className="ar-layer ar-layer-pass">
          <div className="ar-question">
            <svg className="ar-qshape" width="528" height="232" viewBox="0 0 528 232" aria-hidden>
              <defs>
                <linearGradient id="ar-qfill" x1="0" y1="0" x2="0" y2="232" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#222226" /><stop offset="1" stopColor="#141416" /></linearGradient>
                <linearGradient id="ar-qline" x1="0" y1="0" x2="0" y2="232" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#fff" stopOpacity="0.16" /><stop offset="1" stopColor="#fff" stopOpacity="0.04" /></linearGradient>
              </defs>
              <path d="M32 0.5H496C513.4 0.5 527.5 14.6 527.5 32V168C527.5 185.4 513.4 199.5 496 199.5H104C92 214 70 226 40 230C52 220 60 210 62 199.5H32C14.6 199.5 0.5 185.4 0.5 168V32C0.5 14.6 14.6 0.5 32 0.5Z" fill="url(#ar-qfill)" stroke="url(#ar-qline)" />
            </svg>
            <div key={`q-${sent}`} className="ar-qbody">
              <span className="ar-sender">You</span>
              <span className="ar-qtext">{a.question}</span>
              <span className="ar-to">
                <span className="au-muted">To</span>
                <span style={{ color: TEXT[a.tint] }}>{a.name}</span>
                <span className="au-muted">{a.count} people</span>
              </span>
            </div>
          </div>
        </div>

        {/* the two tilted objects: the Planetarium tile and the answers count */}
        <div ref={(n) => { layerRefs.current.chips = n }} className="ar-layer ar-layer-pass">
          <div className="ar-chip ar-tile" aria-hidden><span className="ar-chip-bob"><span className="ar-chip-face"><Mark /></span></span></div>
          <div className="ar-chip ar-answers">
            <span className="ar-chip-bob">
              <span className="ar-chip-face">
                <span className="ar-pile" aria-hidden>{PILE[a.id].map((n) => <img key={n} alt="" src={`/home/people/p${n}.webp`} />)}</span>
                <span className="ar-chip-text"><span className="ar-strong"><span ref={ansRef}>30</span> of 30 answered</span><span className="au-muted">in 4 min</span></span>
              </span>
            </span>
          </div>
        </div>

        {/* replies + roaming cursors ride the people layer's drift */}
        <div className="ar-layer ar-layer-pass ar-front" ref={(n) => { layerRefs.current.front = n }}>
          {shownReplies.map(({ i, out }) => <Reply key={`${i}-${ai}`} p={PEOPLE[i]} a={a} out={out} />)}
          {ROAMERS.map((r, k) => (
            <div key={k} ref={(n) => { roamRefs.current[k] = n }} className="ar-roam" aria-hidden>
              <Pointer />
              <span className={`ar-roam-label ${hover == null && auto[k] != null && auto[k] === speaker ? 'is-quiet' : ''}`} style={{ '--tint': TINT[r.tint], color: TEXT[r.tint] }}>{replyOf(a, roamLabels[k]).group}</span>
            </div>
          ))}
        </div>

        {/* the way in */}
        <AskCta className="ar-cta-wrap" onAsk={onAsk} />
      </div>
    </div>
  )
}

/* The way in, Figma 210:51 + 210:56 (secondary CTA + two links). Shared by all three audiences layouts:
   room (inside its stage), picker (under the window) and orbit (under the system, added Nov 24 for the 900 fit). */
export function AskCta({ className, onAsk, links = true, label = 'Ask them', children }) {
  return (
    <div className={className}>
      <button type="button" className="ar-cta" onClick={(e) => { e.stopPropagation(); onAsk?.() }}>
        <span className="ar-cta-flow" aria-hidden><span /></span>
        <span>{label}</span>
        <span className="ar-cta-arrow" aria-hidden>
          {/* the bare chevron, no circle (Rishabh, Dec 11: the pricing CTAs' spec, padding 10/14/10/20, gap 2) */}
          <svg width="16" height="16" viewBox="0 0 16 16"><path d="M6 3L11 8L6 13" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none" /></svg>
        </span>
      </button>
      {children}
      {links && <div className="ar-links">
        <button type="button" className="ar-link" onClick={(e) => { e.stopPropagation(); onAsk?.() }}>
          <svg width="16" height="16" viewBox="0 0 14 14" fill="none" aria-hidden><path d="M7 12.8333C4.25 12.8333 2.875 12.8333 2.021 11.979C1.167 11.125 1.167 9.75 1.167 7C1.167 4.25 1.167 2.875 2.021 2.021C2.875 1.167 4.25 1.167 7 1.167C9.75 1.167 11.125 1.167 11.979 2.021C12.833 2.875 12.833 4.25 12.833 7C12.833 9.75 12.833 11.125 11.979 11.979C11.125 12.833 9.75 12.833 7 12.833Z" strokeWidth="0.875" /><path d="M3.5 9.217L4.167 9.917L5.833 8.167M3.5 5.133L4.167 5.833L5.833 4.083M7.583 5.25H10.5M7.583 9.333H10.5" strokeWidth="0.875" strokeLinecap="round" strokeLinejoin="round" /></svg>
          <span>See a sample report</span>
        </button>
        <button type="button" className="ar-link" onClick={(e) => { e.stopPropagation(); onAsk?.() }}>
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden><circle cx="6" cy="4" r="2.667" /><path d="M10 6C11.105 6 12 5.105 12 4C12 2.895 11.105 2 10 2" strokeLinecap="round" /><ellipse cx="6" cy="11.333" rx="4.667" ry="2.667" /><path d="M12 9.333C13.17 9.59 14 10.24 14 11C14 11.686 13.324 12.282 12.333 12.58" strokeLinecap="round" /></svg>
          <span>Browse 19,032 audiences</span>
        </button>
      </div>}
    </div>
  )
}
