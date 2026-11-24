import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import './audiences.css'
import AudiencesOrbit, { AudiencesSky } from './AudiencesOrbit.jsx'
import AudiencesRoom from './AudiencesRoom.jsx'
import { AUDIENCES, PILE, still, rng } from './audiencesData.js'
import { Mark } from './AudiencesRoom.jsx'
import LayoutSwitch, { useSectionLayout } from './LayoutSwitch.jsx'

/* "Ask the people you're building for", the section under the hero. Figma 185:2 (audiences 1280).
   The picker (left) is the describe input + the six live audiences; the stage (right) is a small sky where
   the picked audience gathers, answers land as rings, and people who answered alike join into a constellation.
   - Typing in the input ranks the audiences (best match floats up), Enter or a click asks that one.
   - Hover a face: who they are + what they said. Hover/click Yes, Not sure, No (legend or bar): only those people.
   - While nobody touches it, the input describes the next audience every ~7 s and the whole thing replays. */

// Nov 24 depth pass (layout 2/3 detailing): the crowd stands on flat rings around the Planetarium tile, Figma 185:95.
// [ring, angle, size, opacity] -> centre in the 680x476 stage. Near ring first (they answer first), far ones dimmer.
const C = { x: 340, y: 236 }
const RINGS = [72, 128, 184, 240, 296, 352]
const PEAK = [0.3, 0.26, 0.22, 0.17, 0.12, 0.08]
const SEATS = [
  [128, -120, 60, 1], [128, -60, 60, 1], [128, 145, 60, 1], [128, 35, 60, 1],
  [184, 190, 52, 1], [184, -8, 52, 1], [184, 18, 52, 1], [184, 160, 52, 1],
  [240, 178, 44, 0.72], [240, -2, 44, 0.72], [240, 12, 44, 0.72], [296, 186, 40, 0.56],
].map(([r, deg, s, op]) => {
  const a = (deg * Math.PI) / 180
  const even = (v) => { const n = Math.round(v); return n - (n % 2) }
  const x = even(C.x + r * Math.cos(a) - s / 2), y = even(C.y + r * Math.sin(a) - s / 2)
  return [x + s / 2, y + s / 2, s, op]
})
// the two reply bubbles belong to these seats (Figma 185:132 left of seat 4, 185:135 right of seat 1)
const BUBBLE_L = 4, BUBBLE_R = 1
// pixels riding the rings: [ring, start angle, seconds per turn]
const MARKERS = [[128, -40, 90], [184, 200, -120], [240, -12, 150], [184, 58, 110], [296, 190, -180], [128, 150, -100]]
const ANS = ['yes', 'unsure', 'no']
const LABEL = { yes: 'Yes', unsure: 'Not sure', no: 'No' }
const TOTAL = 30

const hash = (s) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) | 0, 7)

// who sits where, what they answered, and when their answer lands (ms after the ask)
function crowdFor(a) {
  const r = rng(hash(a.id))
  const faces = Array.from({ length: 20 }, (_, i) => i + 1).sort(() => r() - 0.5).slice(0, 12)
  const n = a.split.map((p) => Math.round((p / 100) * 12))
  n[0] += 12 - n[0] - n[1] - n[2]
  const answers = ANS.flatMap((k, i) => Array(n[i]).fill(k)).sort(() => r() - 0.5)
  const used = { yes: 0, unsure: 0, no: 0 }
  return SEATS.map(([x, y, s, op], i) => {
    const ans = answers[i]
    const pool = a[ans]
    const said = pool[used[ans]++ % pool.length]
    // near ring lands first, then the rings behind it, like a wave moving outwards
    return { i, x, y, s, op, face: faces[i], ans, group: said[0], quote: said[1], bob: 5.2 + r() * 2.4, bd: -r() * 6, land: 700 + Math.round(r() * 900) + Math.floor(i / 4) * 420 }
  })
}
// crisp 2px sky pixels behind the crowd, kept off the seats, bubbles and result
const SKY = (() => {
  const r = rng(11), out = []
  let tries = 0
  while (out.length < 46 && tries++ < 3000) {
    const x = Math.round((r() * 640) / 2) * 2 + 20, y = Math.round((r() * 288) / 2) * 2 + 64
    if (SEATS.some(([sx, sy, s]) => Math.abs(sx - x) < s / 2 + 12 && Math.abs(sy - y) < s / 2 + 12)) continue
    out.push({ x, y, o: [0.12, 0.2, 0.32, 0.5][Math.floor(r() * 4)], tw: r() < 0.28, d: 3 + r() * 5, dl: -r() * 8 })
  }
  return out
})()

const score = (a, q) => {
  const words = q.toLowerCase().match(/[a-z]+/g) || []
  return words.reduce((s, w) => s + (a.keys.some((k) => k === w || (w.length > 3 && (k.startsWith(w) || w.startsWith(k)))) ? 1 : 0), 0)
}

function SearchIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
      <circle cx="7.5" cy="7.5" r="6" stroke="#9E9E9E" strokeWidth="1.5" />
      <path d="M12 12l2.5 2.5" stroke="#9E9E9E" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  )
}
function CheckCircle() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden className="au-check">
      <circle cx="8" cy="8" r="6.667" stroke="#5EABFF" strokeWidth="1.25" />
      <path d="M5.667 8.333l1.333 1.334 3.333-3.334" stroke="#5EABFF" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function AudiencesPicker({ onAsk }) {
  const rootRef = useRef(null)
  const inputRef = useRef(null)
  const rowRefs = useRef({})
  const lastTops = useRef({})
  const [query, setQuery] = useState('')
  const [typing, setTyping] = useState(false) // the input is describing someone by itself
  const [sel, setSel] = useState('home')
  const [run, setRun] = useState(0) // bumps on every ask, restarts the stage
  const [t, setT] = useState(still() ? 1e9 : 0) // ms since the ask
  const [focusAns, setFocusAns] = useState(null) // pinned answer filter
  const [hoverAns, setHoverAns] = useState(null)
  const [hoverP, setHoverP] = useState(null)
  const [inView, setInView] = useState(false)
  const [seen, setSeen] = useState(false) // first time on screen: the rings and the crowd arrive once
  const [paused, setPaused] = useState(false) // the pointer is over the window: hold the current audience
  const auto = useRef(!still()) // stops for good the first time someone touches the section

  const a = AUDIENCES.find((x) => x.id === sel)
  const crowd = useMemo(() => crowdFor(a), [a])

  // rank the audiences by what's typed; the best match floats up
  const ranked = useMemo(() => {
    const q = query.trim()
    if (!q) return AUDIENCES.map((x) => ({ ...x, s: 1 }))
    return AUDIENCES.map((x, i) => ({ ...x, s: score(x, q), i })).sort((p, q2) => q2.s - p.s || p.i - q2.i)
  }, [query])
  const best = ranked[0]?.s > 0 ? ranked[0] : null

  // FLIP: rows glide to their new place instead of jumping
  useLayoutEffect(() => {
    const els = rowRefs.current
    for (const id in els) {
      const el = els[id]
      if (!el) continue
      const top = el.offsetTop, was = lastTops.current[id]
      lastTops.current[id] = top
      if (was === undefined || was === top || still()) continue
      el.animate([{ transform: `translateY(${was - top}px)` }, { transform: 'translateY(0)' }], { duration: 420, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' })
    }
  }, [ranked])

  // the stage clock: React only renders when something lands (each answer, then the two bubbles); CSS does the in-between
  useEffect(() => {
    if (still() || !inView) return
    setT(0)
    const marks = [...new Set([...crowd.map((p) => p.land), 2500, 2900])].sort((x, y) => x - y)
    const timers = marks.map((ms) => setTimeout(() => setT(ms), ms))
    return () => timers.forEach(clearTimeout)
  }, [run, inView]) // eslint-disable-line react-hooks/exhaustive-deps

  const ask = useCallback((id) => {
    setSel(id)
    if (!still()) setT(0)
    setRun((r) => r + 1)
    setFocusAns(null)
    setHoverP(null)
  }, [])

  // starts when the section is on screen
  useEffect(() => {
    const el = rootRef.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => { setInView(e.isIntersecting); if (e.isIntersecting) setSeen(true) }, { threshold: 0.35 })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  // the input describes someone by itself, the matching audience rises, gets picked and asked
  const typeRun = useRef(0)
  const describe = useCallback(async (aud) => {
    const my = ++typeRun.current
    const wait = (ms) => new Promise((r) => setTimeout(r, ms))
    setTyping(true)
    for (let s = inputRef.current?.value || ''; s.length; ) {
      s = s.slice(0, -1); await wait(14)
      if (my !== typeRun.current) return
      setQuery(s)
    }
    await wait(220)
    for (let i = 1; i <= aud.describe.length; i++) {
      await wait(34 + Math.random() * 30)
      if (my !== typeRun.current) return
      setQuery(aud.describe.slice(0, i))
    }
    await wait(520)
    if (my !== typeRun.current) return
    setTyping(false)
    ask(aud.id)
  }, [ask])

  useEffect(() => {
    if (!inView || !auto.current || (paused && query)) return
    let tm
    if (!query) tm = setTimeout(() => describe(AUDIENCES[0]), 500)
    else if (!typing) {
      tm = setTimeout(() => {
        const next = AUDIENCES[(AUDIENCES.findIndex((x) => x.id === sel) + 1) % AUDIENCES.length]
        describe(next)
      }, 8400)
    }
    return () => clearTimeout(tm)
  }, [inView, run, typing, paused]) // eslint-disable-line react-hooks/exhaustive-deps

  const takeOver = () => {
    if (!auto.current && !typing) return
    auto.current = false
    typeRun.current++
    setTyping(false)
  }

  // depth: the rings, the crowd and the bubbles drift apart a little with the pointer (layout 3's parallax, smaller)
  const stageRef = useRef(null)
  const layers = useRef([])
  const leanTo = useRef({ x: 0, y: 0 })
  const leanNow = useRef({ x: 0, y: 0 })
  const leanRaf = useRef(0)
  const leanLoop = useCallback(() => {
    const to = leanTo.current, now = leanNow.current
    now.x += (to.x - now.x) * 0.08; now.y += (to.y - now.y) * 0.08
    const depth = [3, 6, 10]
    layers.current.forEach((el, i) => { if (el) el.style.transform = `translate3d(${(now.x * depth[i]).toFixed(2)}px, ${(now.y * depth[i]).toFixed(2)}px, 0)` })
    leanRaf.current = Math.abs(to.x - now.x) + Math.abs(to.y - now.y) > 0.002 ? requestAnimationFrame(leanLoop) : 0
  }, [])
  const lean = useCallback((e) => {
    if (still() || e.pointerType === 'touch') return
    const r = stageRef.current.getBoundingClientRect()
    leanTo.current = { x: ((e.clientX - r.left) / r.width - 0.5) * -1, y: ((e.clientY - r.top) / r.height - 0.5) * -1 }
    if (!leanRaf.current) leanRaf.current = requestAnimationFrame(leanLoop)
  }, [leanLoop])
  const unlean = useCallback(() => { leanTo.current = { x: 0, y: 0 }; if (!leanRaf.current) leanRaf.current = requestAnimationFrame(leanLoop) }, [leanLoop])
  useEffect(() => () => cancelAnimationFrame(leanRaf.current), [])

  const landed = crowd.filter((p) => t >= p.land).length
  const done = landed === crowd.length
  const answers = Math.round((landed / crowd.length) * TOTAL)
  const shown = hoverAns || focusAns
  const pick = (k) => { takeOver(); setFocusAns((f) => (f === k ? null : k)) }
  // Figma 185:132 / 185:135: fixed spots, each tied to its seat (left of seat 4, right of seat 1)
  const bubbles = hoverP != null ? [] : [
    { p: crowd[BUBBLE_L], side: 'left', at: 2500 },
    { p: crowd[BUBBLE_R], side: 'right', at: 2900 },
  ]

  return (
    <>
        <div ref={rootRef} className="au-window" onPointerDownCapture={takeOver} onKeyDownCapture={takeOver} onPointerEnter={(e) => { if (e.pointerType !== 'touch') setPaused(true) }} onPointerLeave={() => setPaused(false)}>
          <div className="au-picker">
            <div className="au-picker-top">
              <label className={`au-input ${typing ? 'is-typing' : ''}`}>
                <SearchIcon />
                <input
                  ref={inputRef}
                  value={query}
                  placeholder={typing ? '' : 'Describe the people you need'}
                  spellCheck={false}
                  onFocus={takeOver}
                  onChange={(e) => { takeOver(); setQuery(e.target.value) }}
                  onKeyDown={(e) => { if (e.key === 'Enter' && best) ask(best.id) }}
                  aria-label="Describe the people you need"
                />
                {typing && <span className="au-caret" aria-hidden />}
              </label>
              <div className="au-matches">
                <div className="au-rows">
                  {ranked.map((x) => (
                    <button
                      key={x.id}
                      ref={(el) => { rowRefs.current[x.id] = el }}
                      type="button"
                      className={`au-row ${x.id === sel ? 'is-on' : ''} ${query.trim() && best && x.s === 0 ? 'is-far' : ''}`}
                      onClick={() => { takeOver(); ask(x.id) }}
                    >
                      <span className="au-pile">
                        {PILE[x.id].map((n) => <img key={n} alt="" src={`/home/people/p${n}.webp`} />)}
                      </span>
                      <span className="au-row-text">
                        <span className="au-row-name">{x.name}</span>
                        <span className="au-row-count"><span>{x.count}</span> <span className="au-muted">people</span></span>
                      </span>
                      {x.id === sel && <CheckCircle />}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div ref={stageRef} className={`au-stage ${seen || still() ? 'is-in' : ''} ${shown ? `is-only-${shown}` : ''}`} onPointerMove={lean} onPointerLeave={unlean}>
            <div className="au-sky" aria-hidden>
              {SKY.map((s, i) => (
                <i key={i} className={s.tw ? 'is-tw' : ''} style={{ left: s.x, top: s.y, opacity: s.tw ? undefined : s.o, '--o': s.o, animationDuration: `${s.d}s`, animationDelay: `${s.dl}s` }} />
              ))}
            </div>

            {/* depth rings 220:2: hairlines fading toward the question, a soft black shadow under each, pixels riding them */}
            <div className="au-scene au-depth" ref={(el) => { layers.current[0] = el }} aria-hidden>
              <svg className="au-rings" width="680" height="476" viewBox="0 0 680 476">
                <defs>
                  {RINGS.map((r, i) => (
                    <linearGradient key={r} id={`au-ring-${r}`} gradientUnits="userSpaceOnUse" x1="0" y1={C.y - r} x2="0" y2={C.y + r}>
                      <stop offset="0.02" stopColor="#fff" stopOpacity="0" />
                      <stop offset="0.3" stopColor="#fff" stopOpacity={PEAK[i] * 0.35} />
                      <stop offset="0.64" stopColor="#fff" stopOpacity={PEAK[i]} />
                      <stop offset="1" stopColor="#fff" stopOpacity={PEAK[i] * 0.75} />
                    </linearGradient>
                  ))}
                </defs>
                {RINGS.map((r, i) => <circle key={r} className="au-ring-line" cx={C.x} cy={C.y} r={r} stroke={`url(#au-ring-${r})`} style={{ '--d': `${i * 70}ms` }} />)}
              </svg>
              {MARKERS.map(([r, a0, sec], i) => (
                <span key={i} className="au-orbit" style={{ left: C.x - r, top: C.y - r, width: r * 2, height: r * 2, transform: `rotate(${a0 + 90}deg)` }}>
                  <span className="au-orbit-spin" style={{ animationDuration: `${Math.abs(sec)}s`, animationDirection: sec < 0 ? 'reverse' : 'normal' }}>
                    <i style={{ opacity: [0.56, 0.4, 0.32, 0.48, 0.2, 0.48][i] }} />
                  </span>
                </span>
              ))}
              <span className="au-ripple" key={`rp-${run}`} style={{ left: C.x - 72, top: C.y - 72 }} />
              <span className="au-floor" />
            </div>

            <div className="au-scene au-crowd" ref={(el) => { layers.current[1] = el }}>
              {crowd.map((p) => (
                <button
                  key={`${run}-${p.i}`}
                  type="button"
                  className={`au-person au-${p.ans} ${t >= p.land ? 'is-landed' : ''} ${hoverP === p.i ? 'is-hover' : ''}`}
                  style={{ left: p.x - p.s / 2, top: p.y - p.s / 2, width: p.s, height: p.s, '--op': p.op, '--s': `${p.s}px`, '--in': `${Math.floor(p.i / 4) * 140 + (p.i % 4) * 50}ms` }}
                  onPointerEnter={(e) => { if (e.pointerType !== 'touch') setHoverP(p.i) }}
                  onPointerLeave={() => setHoverP((h) => (h === p.i ? null : h))}
                  onClick={() => { takeOver(); setHoverP((h) => (h === p.i ? null : p.i)) }}
                  aria-label={`${p.group}: ${t >= p.land ? `${LABEL[p.ans]}, ${p.quote}` : 'answering'}`}
                >
                  <span className="au-bob" style={{ animationDuration: `${p.bob}s`, animationDelay: `${p.bd}s` }}>
                    <span className="au-body">
                      <svg className="au-ring" viewBox={`0 0 ${p.s - 4} ${p.s - 4}`} aria-hidden>
                        <circle className="au-ring-wait" cx={(p.s - 4) / 2} cy={(p.s - 4) / 2} r={(p.s - 4) / 2 - 1} />
                        <circle className="au-ring-ans" cx={(p.s - 4) / 2} cy={(p.s - 4) / 2} r={(p.s - 4) / 2 - 1} pathLength="100" />
                      </svg>
                      <img alt="" src={`/home/people/p${p.face}.webp`} />
                    </span>
                  </span>
                </button>
              ))}
              <span className="au-tile-wrap" style={{ left: C.x, top: C.y }} aria-hidden>
                <span className="au-tile" key={`tile-${run}`}><Mark size={28} /></span>
              </span>
            </div>

            <div className="au-scene au-float" ref={(el) => { layers.current[2] = el }}>
              {bubbles.map(({ p, side, at }) => (
                <div key={`${side}-${run}`} className={`au-bubble au-bubble-${side} ${t >= at && t >= p.land ? 'is-on' : ''}`}>
                  <span className="au-bubble-head">
                    <span className={`au-bubble-group au-g-${side}`}>{p.group}</span>
                    <span className={`au-said au-said-${p.ans}`}>{LABEL[p.ans]}</span>
                  </span>
                  <span className="au-bubble-quote">“{p.quote}”</span>
                </div>
              ))}
              {hoverP != null && (() => {
                const p = crowd[hoverP]
                const right = p.x < C.x
                const below = p.y - p.s / 2 < 150
                const style = below ? { left: p.x, top: p.y + p.s / 2 + 12 } : { left: p.x, bottom: 476 - (p.y - p.s / 2 - 12) }
                return (
                  <div className={`au-bubble is-on is-hover ${below ? 'is-below' : ''}`} style={style}>
                    <span className="au-bubble-head">
                      <span className={`au-bubble-group au-g-${right ? 'left' : 'right'}`}>{p.group}</span>
                      {t >= p.land && <span className={`au-said au-said-${p.ans}`}>{LABEL[p.ans]}</span>}
                    </span>
                    <span className="au-bubble-quote">{t >= p.land ? `“${p.quote}”` : 'Thinking about it…'}</span>
                  </div>
                )
              })()}
            </div>

            <div className="au-asked">
              <div className="au-question" key={`q-${sel}-${run}`}>
                <span className="au-sender">You</span>
                <span>{a.question}</span>
              </div>
            </div>

            <div className={`au-result ${done ? 'is-done' : ''}`}>
              <div className="au-result-head">
                <span className="au-takeaway" key={done ? 'done' : 'wait'}>{done ? a.takeaway : 'Answers coming in'}</span>
                <span className="au-answers-chip">
                  <span className="au-chip-pile">{PILE[a.id].map((n) => <img key={n} alt="" src={`/home/people/p${n}.webp`} />)}</span>
                  <span className="au-chip-text"><span className="au-answers">{answers} answers</span><span className="au-muted">in 4 min</span></span>
                </span>
              </div>
              <div className="au-bar">
                {ANS.map((k, i) => (
                  <button
                    key={k}
                    type="button"
                    className={`au-seg au-seg-${k} ${shown === k ? 'is-on' : ''}`}
                    style={{ flexGrow: a.split[i], transform: `scaleX(${done ? 1 : 0})`, transitionDelay: `${i * 90}ms` }}
                    onPointerEnter={(e) => { if (e.pointerType !== 'touch') setHoverAns(k) }}
                    onPointerLeave={() => setHoverAns(null)}
                    onClick={() => pick(k)}
                    aria-label={`Show who said ${LABEL[k]}`}
                  />
                ))}
              </div>
              <div className="au-legend">
                {ANS.map((k, i) => (
                  <button
                    key={k}
                    type="button"
                    className={`au-leg au-leg-${k} ${focusAns === k ? 'is-pinned' : ''}`}
                    onPointerEnter={(e) => { if (e.pointerType !== 'touch') setHoverAns(k) }}
                    onPointerLeave={() => setHoverAns(null)}
                    onClick={() => pick(k)}
                    aria-pressed={focusAns === k}
                  >
                    <span className="au-leg-val">{done ? a.split[i] : Math.round((a.split[i] * landed) / crowd.length)}%</span>
                    <span className="au-muted">{LABEL[k]}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* the way in, Figma 222:2 + 222:7 (layout 3's CTA and links) */}
        <div className="au-cta-wrap">
          <button type="button" className="ar-cta" onClick={() => onAsk?.()}>
            <span>Ask them</span>
            <span className="ar-cta-arrow" aria-hidden>
              <svg width="32" height="32" viewBox="0 0 32 32"><circle cx="16" cy="16" r="16" fill="#0E0E0E" /><path d="M14 11.5L18.5 16L14 20.5" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none" /></svg>
            </span>
          </button>
          <div className="ar-links">
            <button type="button" className="ar-link" onClick={() => onAsk?.()}>
              <svg width="16" height="16" viewBox="0 0 14 14" fill="none" aria-hidden><path d="M7 12.8333C4.25 12.8333 2.875 12.8333 2.021 11.979C1.167 11.125 1.167 9.75 1.167 7C1.167 4.25 1.167 2.875 2.021 2.021C2.875 1.167 4.25 1.167 7 1.167C9.75 1.167 11.125 1.167 11.979 2.021C12.833 2.875 12.833 4.25 12.833 7C12.833 9.75 12.833 11.125 11.979 11.979C11.125 12.833 9.75 12.833 7 12.833Z" strokeWidth="0.875" /><path d="M3.5 9.217L4.167 9.917L5.833 8.167M3.5 5.133L4.167 5.833L5.833 4.083M7.583 5.25H10.5M7.583 9.333H10.5" strokeWidth="0.875" strokeLinecap="round" strokeLinejoin="round" /></svg>
              <span>See a sample report</span>
            </button>
            <button type="button" className="ar-link" onClick={() => onAsk?.()}>
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden><circle cx="6" cy="4" r="2.667" /><path d="M10 6C11.105 6 12 5.105 12 4C12 2.895 11.105 2 10 2" strokeLinecap="round" /><ellipse cx="6" cy="11.333" rx="4.667" ry="2.667" /><path d="M12 9.333C13.17 9.59 14 10.24 14 11C14 11.686 13.324 12.282 12.333 12.58" strokeLinecap="round" /></svg>
              <span>Browse 19,032 audiences</span>
            </button>
          </div>
        </div>
    </>
  )
}

/* The section: header + a layout switch (top right, for reviewers) + the picked layout.
   Layout 1 = picker + asking stage (Figma 185:2). Layout 2 = audiences orbiting Planetarium (Figma 202:2).
   Layout 3 = the room (Figma 209:2). The switch lists 2, 3, then 1; 2 is the default. */
const LAYOUTS = [
  { id: '2', label: 'Layout 2', hint: 'Audiences in orbit' },
  { id: '3', label: 'Layout 3', hint: 'Your question, the room answers' },
  { id: '1', label: 'Layout 1', hint: 'Pick or describe, then ask' },
]
export default function Audiences({ onAsk }) {
  const [layout, setLayout] = useSectionLayout('audiences', LAYOUTS)
  return (
    <section className={`au-root ${layout === '2' ? 'is-orbit' : ''} ${layout === '3' ? 'is-room' : ''}`}>
      {(layout === '2' || layout === '3') && <AudiencesSky />}
      <LayoutSwitch options={LAYOUTS} value={layout} onChange={setLayout} />
      <div className="au-inner">
        <header className="au-header">
          <h2 className="au-heading">Ask the people you’re building for</h2>
          <p className="au-subhead">
            {layout === '3'
              ? 'Every audience is a group of behavioral twins, built from what real people post, watch and buy online. They answer in minutes, and nobody asks for a gift card.'
              : layout === '2'
              ? 'Every audience is a group of behavioral twins, built from what real people post, watch and buy online.'
              : 'Every audience is a group of behavioral twins, built from what real people post, watch and buy online. Pick one, or describe the people you need.'}
          </p>
        </header>
        {layout === '2' ? <AudiencesOrbit onAsk={onAsk} /> : layout === '3' ? <AudiencesRoom onAsk={onAsk} /> : <AudiencesPicker onAsk={onAsk} />}
      </div>
    </section>
  )
}
