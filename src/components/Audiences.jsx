import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import './audiences.css'

/* "Ask the people you're building for", the section under the hero. Figma 185:2 (audiences 1280).
   The picker (left) is the describe input + the six live audiences; the stage (right) is a small sky where
   the picked audience gathers, answers land as rings, and people who answered alike join into a constellation.
   - Typing in the input ranks the audiences (best match floats up), Enter or a click asks that one.
   - Hover a face: who they are + what they said. Hover/click Yes, Not sure, No (legend or bar): only those people.
   - While nobody touches it, the input describes the next audience every ~7 s and the whole thing replays. */

const AUDIENCES = [
  {
    id: 'home', name: 'Home cooking and recipes', count: '40,857', tint: 'cyan',
    describe: 'People who cook dinner at home',
    keys: ['cook', 'cooking', 'dinner', 'recipe', 'recipes', 'food', 'home', 'meal', 'meals', 'kitchen', 'eat'],
    question: 'Would you pay $4 a month for a recipe app?', split: [58, 24, 18], takeaway: 'Most would pay for it',
    yes: [['Men 18–24', 'I’d pay $4 if there are no ads.'], ['Women 35–44', 'Yes, if it does the shopping list.'], ['Parents', 'Anything that ends the 6pm panic.']],
    unsure: [['Women 25–34', 'Only if it plans my whole week.'], ['Students', 'Maybe after a free month.']],
    no: [['Men 45–54', 'I just search for recipes, free.'], ['Retired', 'My cookbooks still work fine.']],
  },
  {
    id: 'family', name: 'Family life and mom content', count: '40,996', tint: 'blue',
    describe: 'Parents juggling school runs',
    keys: ['parent', 'parents', 'mom', 'moms', 'mum', 'dad', 'family', 'kids', 'children', 'school', 'baby'],
    question: 'Would a shared family calendar help your week?', split: [64, 22, 14], takeaway: 'Most want it',
    yes: [['Moms 30–39', 'Yes, my fridge calendar is chaos.'], ['Dads 35–44', 'If both of us get the reminders.'], ['New parents', 'Please, I forget everything now.']],
    unsure: [['Moms 25–34', 'Only if it syncs with school.'], ['Grandparents', 'Depends who adds the events.']],
    no: [['Dads 45–54', 'We already use the group chat.'], ['Single parents', 'One more app to check, no.']],
  },
  {
    id: 'gym', name: 'Gym culture and fitness debates', count: '24,548', tint: 'indigo',
    describe: 'People who train four times a week',
    keys: ['gym', 'fitness', 'train', 'training', 'workout', 'lift', 'run', 'running', 'sport', 'health', 'week'],
    question: 'Would you swap your trainer for an AI coach?', split: [31, 27, 42], takeaway: 'Most would keep their trainer',
    yes: [['Men 18–24', 'If it fixes my form, sure.'], ['Women 25–34', 'Cheaper than $80 a session.']],
    unsure: [['Runners', 'For plans yes, not for form.'], ['Men 35–44', 'Maybe as a second opinion.']],
    no: [['Women 35–44', 'My trainer keeps me honest.'], ['Lifters', 'A screen can’t spot my squat.'], ['Coaches', 'People quit apps, not people.']],
  },
  {
    id: 'side', name: 'Side hustles and remote income', count: '11,041', tint: 'violet',
    describe: 'Freelancers with a side business',
    keys: ['side', 'hustle', 'freelance', 'freelancers', 'remote', 'income', 'business', 'money', 'work', 'creator', 'founders'],
    question: 'Would you pay 2% to get invoices paid on time?', split: [47, 33, 20], takeaway: 'Half would pay for it',
    yes: [['Designers', 'Chasing clients costs me more.'], ['Men 25–34', '2% beats a month of waiting.']],
    unsure: [['Writers', 'Only on the big invoices.'], ['Women 25–34', 'What happens if they never pay?']],
    no: [['Developers', 'My contracts already fix this.'], ['Women 35–44', '2% is my whole margin.']],
  },
  {
    id: 'global', name: 'Global news, finance and investing', count: '9,907', tint: 'blue',
    describe: 'People who read the markets daily',
    keys: ['news', 'finance', 'investing', 'invest', 'investors', 'stocks', 'markets', 'market', 'money', 'crypto', 'daily'],
    question: 'Would you trust an AI summary of earnings calls?', split: [39, 35, 26], takeaway: 'Split, leaning yes',
    yes: [['Men 35–44', 'If it links every quote.'], ['Students', 'I can’t sit through 60 minutes.']],
    unsure: [['Women 45–54', 'Depends who wrote the model.'], ['Traders', 'Fine for a first read only.']],
    no: [['Men 55–64', 'The tone matters, not the text.'], ['Analysts', 'I need the numbers, not a vibe.']],
  },
  {
    id: 'skin', name: 'Skincare and dermatology questions', count: '24,107', tint: 'violet',
    describe: 'People who ask about acne online',
    keys: ['skin', 'skincare', 'acne', 'derm', 'dermatology', 'beauty', 'face', 'routine', 'serum', 'glow'],
    question: 'Would you send a photo to get a routine picked?', split: [54, 18, 28], takeaway: 'Most would try it',
    yes: [['Women 18–24', 'Yes, I’m tired of guessing.'], ['Men 25–34', 'If it tells me what to skip.']],
    unsure: [['Women 35–44', 'Who sees the photo after?']],
    no: [['Women 25–34', 'My face is not training data.'], ['Teens', 'Only my derm gets that photo.']],
  },
]
// the live product's faces (public/home/people), three in each row's pile
const PILE = { home: [2, 9, 14], family: [1, 6, 11], gym: [16, 4, 8], side: [5, 13, 3], global: [12, 7, 17], skin: [19, 2, 10] }
// crowd seats, Figma 185:95 (centres in the 680x568 stage): 3 / 4 / 5 like a slope of seats
const SEATS = [[268, 176], [340, 176], [412, 176], [232, 256], [304, 256], [376, 256], [448, 256], [196, 336], [268, 336], [340, 336], [412, 336], [484, 336]]
const ANS = ['yes', 'unsure', 'no']
const LABEL = { yes: 'Yes', unsure: 'Not sure', no: 'No' }
const TOTAL = 30

const still = () => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 } }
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
  for (const k of ANS) {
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
    const x = Math.round((r() * 640) / 2) * 2 + 20, y = Math.round((r() * 360) / 2) * 2 + 70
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

export default function Audiences() {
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
    <section ref={rootRef} className="au-root" onPointerDown={takeOver} onKeyDown={takeOver}>
      <div className="au-inner">
        <header className="au-header">
          <h2 className="au-heading">Ask the people you’re building for</h2>
          <p className="au-subhead">Every audience is a group of behavioral twins, built from what real people post, watch and buy online. Pick one, or describe the people you need.</p>
        </header>

        <div className="au-window" onPointerEnter={(e) => { if (e.pointerType !== 'touch') setPaused(true) }} onPointerLeave={() => setPaused(false)}>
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
                <div className="au-label">{query.trim() && !best && !typing ? 'No close match yet, keep describing' : 'Ready to ask'}</div>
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
            <p className="au-note">Each one built from real people’s public activity</p>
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
              <span className={`au-tag au-tag-${a.tint}`} key={`tag-${sel}`}>{a.name}</span>
            </div>

            <div className="au-crowd">
              <svg className="au-lines" width="680" height="568" viewBox="0 0 680 568" aria-hidden>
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
                  <div className="au-bubble is-on is-hover" style={{ left: p.x, bottom: 568 - (p.y - 36) }}>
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
      </div>
    </section>
  )
}
