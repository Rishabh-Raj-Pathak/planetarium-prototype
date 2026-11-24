import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import './audiences.css'
import AudiencesOrbit, { AudiencesSky } from './AudiencesOrbit.jsx'
import AudiencesRoom from './AudiencesRoom.jsx'
import { AUDIENCES, PILE, still, rng } from './audiencesData.js'
import LayoutSwitch, { useSectionLayout } from './LayoutSwitch.jsx'

/* "Ask the people you're building for", the section under the hero. Figma 185:2 (audiences 1280).
   The picker (left) is the describe input + the six live audiences; the stage (right) is a small sky where
   the picked audience gathers, answers land as rings, and people who answered alike join into a constellation.
   - Typing in the input ranks the audiences (best match floats up), Enter or a click asks that one.
   - Hover a face: who they are + what they said. Hover/click Yes, Not sure, No (legend or bar): only those people.
   - While nobody touches it, the input describes the next audience every ~7 s and the whole thing replays. */

// crowd seats, Figma 185:95 (centres in the 680x476 stage, after the Nov 24 cut pass): 3 / 4 / 5 like a slope of seats
const SEATS = [[268, 124], [340, 124], [412, 124], [232, 204], [304, 204], [376, 204], [448, 204], [196, 284], [268, 284], [340, 284], [412, 284], [484, 284]]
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
  return SEATS.map(([x, y], i) => {
    const ans = answers[i]
    const pool = a[ans]
    const said = pool[used[ans]++ % pool.length]
    return { i, x, y, face: faces[i], ans, group: said[0], quote: said[1], land: 700 + Math.round(r() * 1500) + Math.floor(i / 4) * 140 }
  })
}
// people who answered alike, joined by the shortest lines (a spanning tree per answer)
function linesFor(crowd) {
  const out = []
  for (const k of ['yes', 'no']) {
    const pts = crowd.filter((p) => p.ans === k)
    if (pts.length < 2) continue
    const inT = [pts[0]], rest = pts.slice(1)
    while (rest.length) {
      let best = null
      for (const a of inT) for (const b of rest) { const d = Math.hypot(a.x - b.x, a.y - b.y); if (!best || d < best.d) best = { a, b, d } }
      out.push({ k, ...best, at: Math.max(best.a.land, best.b.land) })
      inT.push(best.b); rest.splice(rest.indexOf(best.b), 1)
    }
  }
  return out
}
// crisp 2px sky pixels behind the crowd, kept off the seats, bubbles and result
const SKY = (() => {
  const r = rng(11), out = []
  let tries = 0
  while (out.length < 46 && tries++ < 3000) {
    const x = Math.round((r() * 640) / 2) * 2 + 20, y = Math.round((r() * 288) / 2) * 2 + 64
    if (SEATS.some(([sx, sy]) => Math.abs(sx - x) < 40 && Math.abs(sy - y) < 40)) continue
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

function AudiencesPicker() {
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
  const [paused, setPaused] = useState(false) // the pointer is over the window: hold the current audience
  const auto = useRef(!still()) // stops for good the first time someone touches the section

  const a = AUDIENCES.find((x) => x.id === sel)
  const crowd = useMemo(() => crowdFor(a), [a])
  const lines = useMemo(() => linesFor(crowd), [crowd])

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

  // the stage clock: one rAF while answers are still landing
  useEffect(() => {
    if (still() || !inView) return
    const start = performance.now()
    let raf = 0
    const tick = (now) => {
      const ms = now - start
      setT(ms)
      if (ms < 3200) raf = requestAnimationFrame(tick)
    }
    setT(0)
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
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
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.35 })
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

  const landed = crowd.filter((p) => t >= p.land).length
  const done = landed === crowd.length
  const answers = Math.round((landed / crowd.length) * TOTAL)
  const shown = hoverAns || focusAns
  const pick = (k) => { takeOver(); setFocusAns((f) => (f === k ? null : k)) }
  // Figma 185:132 / 185:135: one bubble left of the middle row, one right of the top row, never over a face
  const bubbleL = crowd[3]
  const bubbleR = crowd[2]
  const bubbles = hoverP != null ? [] : [
    { p: bubbleL, side: 'left', at: 1900 },
    { p: bubbleR, side: 'right', at: 2300 },
  ]

  return (
        <div ref={rootRef} className="au-window" onPointerDownCapture={takeOver} onKeyDownCapture={takeOver} onPointerEnter={(e) => { if (e.pointerType !== 'touch') setPaused(true) }} onPointerLeave={() => setPaused(false)}>
          <div className="au-picker">
            <div className="au-picker-top">
              <label className={`au-input ${typing ? 'is-typing' : ''}`}>
                <SearchIcon />
                <input
                  ref={inputRef}
                  value={query}
                  placeholder={typing ? "" : "Describe the people you need"}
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

          <div className={`au-stage ${shown ? `is-only-${shown}` : ''}`} key={`stage-${run}`}>
            <div className="au-sky" aria-hidden>
              {SKY.map((s, i) => (
                <i key={i} className={s.tw ? 'is-tw' : ''} style={{ left: s.x, top: s.y, opacity: s.tw ? undefined : s.o, '--o': s.o, animationDuration: `${s.d}s`, animationDelay: `${s.dl}s` }} />
              ))}
            </div>

            <div className="au-asked">
              <div className="au-question" key={`q-${sel}`}>
                <span className="au-muted au-sender">You</span>
                <span>{a.question}</span>
              </div>
            </div>

            <div className="au-crowd">
              <svg className="au-lines" width="680" height="476" viewBox="0 0 680 476" aria-hidden>
                {lines.map((l, i) => {
                  const len = Math.hypot(l.b.x - l.a.x, l.b.y - l.a.y)
                  return (
                    <line
                      key={i}
                      className={`au-line au-line-${l.k} ${t >= l.at + 120 ? 'is-on' : ''}`}
                      x1={l.a.x} y1={l.a.y} x2={l.b.x} y2={l.b.y}
                      style={{ strokeDasharray: l.k === 'unsure' ? '2 4' : `${len} ${len}`, strokeDashoffset: l.k === 'unsure' || t >= l.at + 120 ? 0 : len }}
                    />
                  )
                })}
              </svg>
              {crowd.map((p) => (
                <button
                  key={p.i}
                  type="button"
                  className={`au-person au-${p.ans} ${t >= p.land ? 'is-landed' : ''} ${hoverP === p.i ? 'is-hover' : ''}`}
                  style={{ left: p.x - 28, top: p.y - 28, '--in': `${Math.floor(p.i / 4) * 90 + (p.i % 4) * 40}ms` }}
                  onPointerEnter={(e) => { if (e.pointerType !== 'touch') setHoverP(p.i) }}
                  onPointerLeave={() => setHoverP((h) => (h === p.i ? null : h))}
                  onClick={() => { takeOver(); setHoverP((h) => (h === p.i ? null : p.i)) }}
                  aria-label={`${p.group}: ${t >= p.land ? `${LABEL[p.ans]}, ${p.quote}` : 'answering'}`}
                >
                  <svg className="au-ring" width="56" height="56" viewBox="0 0 56 56" aria-hidden>
                    <circle className="au-ring-wait" cx="28" cy="28" r="27" />
                    <circle className="au-ring-ans" cx="28" cy="28" r="27" pathLength="100" />
                  </svg>
                  <img alt="" src={`/home/people/p${p.face}.webp`} />
                </button>
              ))}
              {bubbles.map(({ p, side, at }) => (
                <div
                  key={side}
                  className={`au-bubble au-bubble-${side} ${t >= at ? 'is-on' : ''}`}
                  style={side === 'left' ? { right: 680 - (p.x - 36), top: p.y - 28 } : { left: p.x + 36, top: p.y - 28 }}
                >
                  <span className={`au-bubble-group au-g-${side}`}>{p.group}</span>
                  <span className="au-bubble-quote">{p.quote}</span>
                </div>
              ))}
              {hoverP != null && (() => {
                const p = crowd[hoverP]
                const right = p.x < 340
                return (
                  <div className="au-bubble is-on is-hover" style={{ left: p.x, bottom: 476 - (p.y - 36) }}>
                    <span className="au-bubble-head">
                      <span className={`au-bubble-group au-g-${right ? 'left' : 'right'}`}>{p.group}</span>
                      {t >= p.land && <span className={`au-said au-said-${p.ans}`}>{LABEL[p.ans]}</span>}
                    </span>
                    <span className="au-bubble-quote">{t >= p.land ? p.quote : 'Thinking about it…'}</span>
                  </div>
                )
              })()}
            </div>

            <div className={`au-result ${done ? 'is-done' : ''}`}>
              <div className="au-result-head">
                <span className="au-takeaway">{done ? a.takeaway : 'Answers coming in'}</span>
                <span className="au-meta"><span className="au-answers">{answers} answers</span> <span className="au-muted">in 4 minutes</span></span>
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
        {layout === '2' ? <AudiencesOrbit onAsk={onAsk} /> : layout === '3' ? <AudiencesRoom onAsk={onAsk} /> : <AudiencesPicker />}
      </div>
    </section>
  )
}
