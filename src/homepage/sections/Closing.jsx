import { startTransition, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { AUDIENCES } from '../../components/audiencesData.js'
import { AXIS, GLOBE, startProofMotion, surface } from '../../components/proofMotion.js'
import { hitsOf, matchAudience } from '../../components/roomCrowd.js'
import Btn from '../Btn.jsx'
import PromptBox from '../PromptBox.jsx'
import { TALL, Y0, createRoom, groupSpots } from '../room/room.js'
import { SITE, clamp, cx, scrollerOf, still, useSeen, watch } from '../util.js'
import './closing.css'

/* The last ask, the audience room (Figma website EXTERNAL: home 6:3502 and 6:11603, twin 47:5063 and 47:8420,
   methodology 85:3078 and 85:1189, pricing 6:21667 and 6:22296; how it behaves, 6:1774). A theatre seen from its back row: the prompt box is on stage, a planet comes up behind it, and six
   audiences are in their seats between the aisles. They are seated from the start (nobody walks in), look at the
   pointer, sit up when it is on them, put their hands up when a question is about them, and do a stadium wave when it
   is sent. The people are on one canvas (../room); the box, the cards and the words are here.
   In light everybody has their own skin, hair and clothes and the planet runs violet to aqua; in dark the same people
   sit in the planet's blue light. The faces in the box and on the cards are tinted to go with them, in both.
   The dark planet is the homepage's own material (INTERNAL 2338:16616): its body and rim are a picture, its lines and
   specks turn slowly under that light (components/proofMotion.js, globe `c`).
   Laws: paradox of the active user (try it here), Doherty (a group answers in 70 ms), Hick with a way back (the three
   questions stay in reach after one is picked), peak-end (the wave, then the question is saved and Start free is next
   to it). CRO: the free first question sits right above the box.

   Any page can close on it: `title`, `sub` (and its `subWidth` on desktop), the title's width (`titleWidth`), where the
   heading starts (`head`), `up` to move everything together, and the frame's `height` (1000, less what `up` takes). */

const CHIPS = [
  ['Two homepage headlines', 'side'],
  ['Black Friday ad or full price', 'gym'],
  ['Which ad stops the scroll', 'home'],
]
const TYPES = ['Website', 'A price', 'Two ads', 'A new idea', 'Backlash risk']
// the six audiences, left to right as they sit: who to ask for, three of their faces, and the question a click asks them
const GROUPS = [
  ['skin', 'skincare people', [19, 2, 10], 'Does this serum ad sound honest to people with acne?', 'Backlash risk'],
  ['home', 'home cooks', [2, 9, 14], 'Which ad stops the scroll for people who cook dinner at home?', 'Two ads'],
  ['family', 'parents', [1, 6, 11], 'Would parents trust this back to school offer?', 'Backlash risk'],
  ['gym', 'gym people', [16, 4, 8], 'Should we run the Black Friday ad or keep full price for gym members?', 'Two ads'],
  ['side', 'side hustlers', [5, 13, 3], 'Which of our two homepage headlines gets freelancers to sign up?', 'Website'],
  ['global', 'investors', [12, 7, 17], 'Would investors open a daily markets email with this subject line?', 'A new idea'],
].map(([id, call, faces, q, type]) => ({ ...AUDIENCES.find((a) => a.id === id), call, faces, q, type }))
const BY = Object.fromEntries(GROUPS.map((g) => [g.id, g]))
const SPOTS = groupSpots(GROUPS.map((g) => g.id))
const CLEAR = { family: -1, gym: 1 } // the two cards beside Book a demo keep off it, and off the wider row that takes its place
const tint = (n, i) => `/homepage/cta/faces/p${n}-${i + 1}.webp` // the shared faces in this section's four colours: pink, violet, mint, peach
const BAR = [3, 7, 18, 12].map(tint)
const ZOOM = 0.6 // the room on tablets and phones
const even = (v) => Math.round(v / 2) * 2

function Planet({ dark, soft }) {
  const mode = dark ? 'd' : 'l', { size, A } = GLOBE.c
  if (soft) return <div className="cl-planet"><img src={`/homepage/cta/planet-${mode}-soft.webp`} alt="" loading="lazy" decoding="async" /></div>
  const pose = dark && surface('c')
  return (
    <div className="cl-planet" aria-hidden="true">
      <img src={`/homepage/cta/planet-${mode}.webp`} alt="" loading="lazy" decoding="async" />
      {pose && (
        <svg className="cl-surface" data-globe="c" viewBox={`0 0 ${size} ${size}`}>
          <defs>
            <linearGradient id="cl-mer" gradientUnits="userSpaceOnUse" x1="0" y1={-A} x2="0" y2={A}>{[[0, 0.24], [0.24, 0.16], [0.46, 0.07], [0.66, 0]].map(([o, a]) => <stop key={o} offset={o} stopColor="#7fe0ff" stopOpacity={a} />)}</linearGradient>
            <clipPath id="cl-round"><circle cx={size / 2} cy={size / 2} r={size / 2} /></clipPath>
          </defs>
          <g clipPath="url(#cl-round)"><g transform={`translate(${size / 2} ${size / 2}) rotate(${AXIS})`}>
            {pose.meridians.map((m, i) => <path key={i} className="cl-meridian" d={m.d} opacity={m.o} fill="none" stroke="url(#cl-mer)" />)}
            {pose.specks.map((p, i) => <circle key={i} className="cl-speck" cx={p.x} cy={p.y} r="1" opacity={p.o} fill="#7fe0ff" />)}
          </g></g>
        </svg>
      )}
    </div>
  )
}

export default function Closing({
  title = <>Get insights in minutes, not&nbsp;weeks.</>, sub = <>Your first question is free. The answer takes less than a&nbsp;minute.</>,
  theme, geo, onStart, head = 56, up = 0, height = 1000 + up, subWidth, titleWidth,
}) {
  const root = useRef(null), cv = useRef(null), say = useRef(null), room = useRef(null), box = useRef(null), cards = useRef([])
  const risen = useSeen(box) // the box is in view: the planet comes up behind it
  const [close, setClose] = useState(false), [ready, setReady] = useState(false)
  const [text, setText] = useState(''), [type, setType] = useState('Website'), [hint, setHint] = useState(null)
  const [near, setNear] = useState(null), [ring, setRing] = useState(false), [sent, setSent] = useState(null), [left, setLeft] = useState([])
  const [picked, setPicked] = useState(null) // the question under the box that was clicked; it stays lit while it is the one in the box
  const match = matchAudience(text), hits = hitsOf(text, match), saved = !!sent && sent === text.trim()
  const aim = near === match?.id ? null : near, shown = aim || (saved ? null : match?.id)
  const dark = theme === 'dark', { desk, z, w } = geo, scale = desk ? z : ZOOM
  // the part of the 1440 frame on screen; wider windows seat more people at the ends of the rows
  const v0 = desk ? Math.floor((1440 - w / z) / 2) : Math.min(0, Math.floor((1440 - w / ZOOM) / 2)), v1 = 1440 - v0

  // ---- the room
  const pointRef = useRef(null)
  useEffect(() => {
    const r = createRoom(cv.current, { reduced: still(), onReady: () => setReady(true), onFound: (id) => { cv.current.style.cursor = id ? 'pointer' : ''; pointRef.current(id) } })
    room.current = r
    const off = watch(cv.current, (v) => r.show(v), '0px')
    // it is painted while it is still well below the screen
    const un = watch(root.current, (v) => { if (v) setClose(true) }, '0px 0px 150% 0px')
    return () => { off(); un(); r.stop(); room.current = null }
  }, [])
  const painted = useRef('')
  useEffect(() => {
    if (!close) return
    const go = () => { painted.current = theme; room.current?.load({ mode: theme, k: Math.min(2, window.devicePixelRatio || 1) * scale, v0, v1, x0: Math.min(0, v0), x1: Math.max(1440, v1) }) }
    if (painted.current === theme) { const t = setTimeout(go, 200); return () => clearTimeout(t) } // the window is being resized
    setReady(false) // a new theme: the crowd leaves with the old light and is there again in the new one
    go()
  }, [close, theme, scale, v0, v1])
  useEffect(() => { room.current?.set({ lit: match, hits, near: aim, saved }) }, [match, hits, aim, saved])

  // the dark planet turns; reduced motion and light keep it still
  useEffect(() => (dark ? startProofMotion(root.current, { p: 'cl', scroller: scrollerOf(root.current) }) : undefined), [dark])

  // ---- pointing at people: 70 ms on someone before their group answers, 140 ms off before it lets go
  const wait = useRef(0), aimed = useRef(null)
  const point = (id) => {
    if (id === aimed.current) return
    aimed.current = id
    clearTimeout(wait.current)
    wait.current = setTimeout(() => setNear(id), id ? 70 : 140)
  }
  useEffect(() => { pointRef.current = point }) // for the room: the pointer was resting there before the room was painted
  useEffect(() => () => clearTimeout(wait.current), [])
  const at = (e) => { const r = cv.current.getBoundingClientRect(); return [v0 + ((e.clientX - r.left) / r.width) * (v1 - v0), Y0 + ((e.clientY - r.top) / r.height) * TALL] }
  const over = (e) => {
    if (e.pointerType === 'touch') return
    const [x, y] = at(e), id = room.current.who(x, y)
    room.current.point(x, y, true)
    cv.current.style.cursor = id ? 'pointer' : ''
    point(id)
  }
  const out = () => { room.current?.point(0, 0, false); point(null) }
  const pick = (id) => { const g = BY[id]; clearTimeout(wait.current); aimed.current = null; setNear(null); setHint(null); setPicked(id); setType(g.type); say.current?.(g.q) }

  const hear = (t) => startTransition(() => setText(t)) // the room listens a beat behind the keys, so typing never waits for it
  const ask = ({ text: q }) => {
    if (!q || saved) { onStart?.(); return }
    try { sessionStorage.setItem('pl-room-question', q) } catch { /* private mode */ } // kept for the product's first screen
    setSent(q)
    room.current?.wave()
  }

  // a card sits over the middle of its group and stays on screen
  useLayoutEffect(() => {
    if (!desk) return
    let alive = true
    const place = () => {
      const frame = root.current?.querySelector('.cl-cards')?.getBoundingClientRect().width
      if (!alive || !frame) return
      setLeft(GROUPS.map((g, i) => {
        const wide = (cards.current[i].getBoundingClientRect().width / frame) * 1440, side = CLEAR[g.id], off = saved ? 164 : 88
        const lo = side > 0 ? 720 + off : -Infinity, hi = side < 0 ? 720 - off : Infinity
        return even(clamp(SPOTS[i].x - wide / 2, Math.max(lo, v0 + 24), Math.min(hi, v1 - 24) - wide))
      }))
    }
    place()
    document.fonts?.ready.then(place)
    return () => { alive = false }
  }, [desk, v0, v1, saved])

  // on a small screen the outer groups are past the edges, so the room turns to bring the one in question in
  const who = aim || match?.id, spare = Math.max(0, (1440 - w / ZOOM) / 2)
  const turn = desk || !who ? 0 : Math.round(clamp(720 - SPOTS[GROUPS.indexOf(BY[who])].x, -spare, spare))

  return (
    <section ref={root} className={cx('hp-sec hp-closing', risen && 'is-up', ready && 'is-ready', saved && 'is-saved')} aria-labelledby="hp-closing-h" style={{ '--up': `${up}px`, '--head': `${head}px`, '--tall': `${height}px`, '--turn': `${turn}px`, '--pz': desk ? 1 : Math.min(0.92, Math.max(0.6, (geo.w - 72) / 744)) }}>
      <div className="hp-frame cl-frame">
        <div className="cl-room">
          <canvas ref={cv} className="cl-crowd" aria-hidden="true" onPointerMove={over} onPointerLeave={out} onClick={(e) => { const id = room.current.who(...at(e)); if (id) pick(id) }} />
        </div>
        <div className="cl-head">
          <h2 id="hp-closing-h" className="hp-h2" style={desk && titleWidth ? { width: titleWidth } : undefined}>{title}</h2>
          <p className="hp-sub" style={desk && subWidth ? { width: subWidth } : undefined}>{sub}</p>
        </div>
        <div className="cl-ask">
          <Planet dark={dark} />
          <div ref={box} className="cl-box">
            <div className="cl-veil" aria-hidden="true"><Planet dark={dark} soft /></div>
            <PromptBox types={TYPES} type={type} onType={setType} cta="Start free" label="Ask your first question" textRef={say} onText={hear} onAsk={ask}
              placeholder={hint ? BY[hint].q : 'What are you about to launch?'} faces={BAR} rec={!!match} name={match ? match.name : '12 audience groups'} status={match ? `${match.count} people` : 'ready to answer'}
              edge={dark ? <i className="cl-edge" aria-hidden="true" /> : null} />
          </div>
          <div className="cl-try" role="group" aria-label="Questions to try">
            <span>Or try</span>
            {CHIPS.map(([label, id]) => <button key={id} type="button" aria-pressed={picked === id && !!text && BY[id].q.startsWith(text.trim())} onClick={() => pick(id)} onPointerEnter={(e) => { if (e.pointerType === 'mouse') { setHint(id); point(id) } }} onPointerLeave={() => { setHint(null); point(null) }}>{label}</button>)}
          </div>
          <div className="cl-next">
            <div className="cl-demo" inert={saved}><Btn href={`${SITE}/demo`}>Book a demo</Btn></div>
            <div className="cl-saved" inert={!saved}><p>Your question is saved.</p><Btn onClick={() => onStart?.()}>Start free</Btn></div>
          </div>
          <p className="hp-sr" role="status">{saved ? 'Your question is saved.' : match ? `Recommended audience: ${match.name}, ${match.count} people` : ''}</p>
        </div>
        <div className="cl-cards">
          {/* the same six groups for a keyboard: focus lights one up, Enter asks it */}
          {GROUPS.map((g, i) => <button key={g.id} type="button" className="cl-who" style={{ left: SPOTS[i].x, top: SPOTS[i].top + 80 }} onFocus={(e) => { setRing(e.currentTarget.matches(':focus-visible')); point(g.id) }} onBlur={() => { setRing(false); point(null) }} onClick={() => pick(g.id)}>Ask {g.call}</button>)}
          {desk && GROUPS.map((g, i) => (
            <div key={g.id} ref={(el) => { cards.current[i] = el }} className={cx('cl-at', shown === g.id && 'is-on', ring && 'is-ring')} style={{ left: left[i] ?? 0, top: SPOTS[i].top }} aria-hidden="true">
              <div className="cl-card">
                <span className="hp-faces">{g.faces.map((n, i) => <img key={n} src={tint(n, i)} width="24" height="24" alt="" loading="lazy" decoding="async" />)}</span>
                <span className="cl-card-t"><b>{g.name}</b><span className="cl-card-l"><span className="cl-card-n">{g.count} people</span><span>who {g.about}</span></span></span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
