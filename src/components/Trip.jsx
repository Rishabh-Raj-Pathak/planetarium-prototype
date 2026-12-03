import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import './trip.css'
import { AskCta } from './AudiencesRoom.jsx'
import {
  AGENCY, ANSWER, ASSET, AUDIENCE, CAPTION, CLUSTERS, COMPOSER, COPY, CTA, DUST, HEADING, LINKS, PROMPT, QUESTION,
  RUNNING, SAID, SAID_LABEL, STATIONS, STATION_BEAT, STATS, TEAM, TESTS, TINT, TOPICS,
} from './tripData.js'
import { startTrip, still } from './tripMotion.js'

/* "Four reasons teams test with Planetarium", the landing page's fifth section (Figma website file, section 437:2,
   reworked Dec 3). Right after the twins the visitor still asks: why this and not a panel or a survey? The answer is
   a trip along the rim of a planet: one light travels the horizon and the four reasons are its stations.
   Behavior: what people tell a survey is struck through while public comments gather by topic, then pour into one
   audience. Instant: a question dives behind the limb and the answer comes back as a comet in 34 seconds. Everyone:
   the team arrives one comet at a time, each with the question they'd bring. Always on: the week's tests rise along
   the horizon, the small calls next to the big launch, and the way in is the last thing on the trip.

   The section pins; the planet turns 360px per reason (tripMotion.js). Under 760 wide, and with reduced motion, the
   reasons stack at their end states. */

const pos = (x, y, w) => ({ left: x, top: y, ...(w ? { width: w } : null) })

/* ---- shared pieces (`k` is the motion key; the stacked view renders them without one) */
function Pill({ p, k }) {
  const t = TINT[p.tint]
  return <span className="tr-pill" data-k={k} style={{ ...pos(p.x, p.y, p.w), color: t.text, '--tc': t.c }}>{p.label}</span>
}

function Faces({ x, y, live }) {
  return (
    <span className="tr-node" style={pos(x, y)}>
      {['face-1.png', 'face-2.png', 'face-3.png'].map((f, i) => (
        <span key={f} className="tr-face" data-k={live ? `face${i}` : undefined}><img alt="" src={ASSET(f)} draggable="false" decoding="async" /></span>
      ))}
    </span>
  )
}

function Pointer({ c, stroke = '#fff' }) {
  return (
    <svg className="tr-ptr" width="14" height="20" viewBox="0 0 14 20" fill="none" aria-hidden>
      <path d="M1 1V16L5 12L8 19L11 18L8 11H13L1 1Z" fill="#000" fillOpacity="0.32" transform="translate(0 1.5)" />
      <path d="M1 1V16L5 12L8 19L11 18L8 11H13L1 1Z" fill={c} stroke={stroke} strokeLinejoin="round" />
    </svg>
  )
}

function Cursor({ m, k, stroke }) {
  return (
    <span className="tr-cursor" data-k={k} style={pos(m.x, m.y)}>
      <Pointer c={m.ptr} stroke={stroke} />
      <span className="tr-tag" style={{ background: m.tag, width: m.tw }}>{m.name}</span>
    </span>
  )
}

function ChatIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden>
      <path d="M12.833 7A5.833 5.833 0 017 12.833a5.81 5.81 0 01-2.597-.608.94.94 0 00-.67-.078l-1.298.347a.6.6 0 01-.929-.929l.347-1.298a.94.94 0 00-.078-.67A5.833 5.833 0 1112.833 7z" stroke="#9E9E9E" strokeWidth="0.875" />
      <path d="M4.667 6.125h4.666M4.667 8.167h3.208" stroke="#9E9E9E" strokeWidth="0.875" strokeLinecap="round" />
    </svg>
  )
}

/* the product's own mark (AudiencesOrbit's PlanetMark path) at 16 */
function PlanetariumMark() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path fillRule="evenodd" clipRule="evenodd" fill="#fff" d="M12.8275 22.6291C14.4809 21.533 14.3722 20.1096 15.3479 18.69L15.3894 18.6638C16.2182 18.1536 17.1998 17.9729 18.1061 17.6162C19.8259 16.9394 21.0506 15.2545 21.4789 13.5013C21.8762 11.8604 21.6053 10.1289 20.7258 8.68787C19.7654 7.12325 18.421 6.3697 16.7136 5.85257C13.4743 4.87128 15.2591 0.920329 11.1625 1.21573C5.29115 1.88558 1.9122 7.60234 2.3864 13.2092C2.78645 17.9395 7.56779 23.8876 12.8275 22.6291ZM15.8801 6.5672C15.6107 5.63328 14.8883 5.50822 14.0332 5.58959C12.9424 5.81916 11.6948 6.29407 10.9525 7.1372C7.67459 10.8599 8.42797 15.1092 12.3066 17.709C15.4692 19.184 16.0908 17.841 16.3544 14.728C16.5786 12.0793 16.5737 9.14198 15.8801 6.5672Z" />
    </svg>
  )
}

/* frame 1: what people tell a survey, struck through */
function Said({ live }) {
  return (
    <div className="tr-said" data-k={live ? 'said' : undefined}>
      <p className="tr-said-l">{SAID_LABEL}</p>
      <div className="tr-said-list">
        {SAID.map((q, i) => (
          <span key={q.quote} className="tr-card tr-said-q" data-k={live ? `said${i}` : undefined} style={{ width: q.w }}>
            <span>{q.quote}</span>
            <i className="tr-strike" data-k={live ? `strike${i}` : undefined} />
          </span>
        ))}
      </div>
    </div>
  )
}

function Stat({ s, k, count }) {
  return (
    <div className="tr-stat" data-k={k}>
      <b data-count={count}>{s.value}</b>
      <span>{s.meaning}</span>
    </div>
  )
}

/* frame 2: the audience the topics pour into */
function AudienceCard({ k }) {
  return (
    <div className="tr-card tr-aud" data-k={k} style={pos(864, 664, 192)}>
      <b>{AUDIENCE.name}</b>
      <span>{AUDIENCE.count}</span>
    </div>
  )
}

/* frame 3: asked, timed, answered */
function Instant({ live }) {
  const k = (key) => (live ? key : undefined)
  return (
    <>
      {!live && <Faces x={556} y={604} />}
      <span className="tr-nlabel" data-k={k('nodeLabel')} style={pos(390, 614, 146)}>{AUDIENCE.name}</span>
      <div className="tr-asked" data-k={k('asked')} style={pos(690, 222, 324)}>
        <span className="tr-asked-k"><ChatIcon />Asked</span>
        <span className="tr-asked-q" data-type={k('asked')}>{QUESTION}</span>
      </div>
      <div className="tr-card tr-timer" data-k={k('timer')} style={pos(1012, 326, 90)}>
        <b data-count={k('timer')}>0:34</b>
        <span data-k={k('timerDone')}>done</span>
      </div>
      <div className="tr-card tr-answer" data-k={k('answer')} style={pos(1012, 364, 324)}>
        <div className="tr-result">
          <b>{ANSWER.value}</b>
          <span>{ANSWER.meaning}</span>
          <span className="tr-split" data-k={k('split')} role="img" aria-label={ANSWER.split.map((p) => `${p.label}: ${p.pct}%`).join(', ')}>
            {ANSWER.split.map((p) => <i key={p.label} style={{ width: p.w, background: p.fill }} />)}
          </span>
        </div>
        <div className="tr-rec" data-k={k('rec')}>
          <span className="tr-rec-l"><PlanetariumMark /><span>Recommended</span><em>{ANSWER.confidence}</em></span>
          <b>{ANSWER.recommendation}</b>
        </div>
      </div>
    </>
  )
}

/* frame 4: the hero's prompt box, and the team */
function Composer({ live }) {
  return (
    <div className="tr-composer" data-k={live ? 'composer' : undefined} style={pos(COMPOSER.x, COMPOSER.y, COMPOSER.w)}>
      <div className="tr-cp-in">
        <span className="tr-cp-text"><span data-type={live ? 'composer' : undefined}>{PROMPT}</span><i className="tr-caret" /></span>
        <div className="tr-cp-row">
          <span className="tr-cp-tools">
            <span className="tr-cp-attach"><img alt="" src={ASSET('paperclip.svg')} width="12" height="12" /></span>
            <span className="tr-cp-type"><span>Test</span><b>{COMPOSER.test}</b><img alt="" src={ASSET('chev.svg')} width="12" height="12" /></span>
          </span>
          <span className="tr-cp-send"><img alt="" src={ASSET('arrow-up.svg')} width="12" height="12" /></span>
        </div>
      </div>
      <div className="tr-cp-bar">
        <span className="tr-cp-aud">
          <span className="tr-cp-faces">{[1, 2, 3, 4].map((n) => <img key={n} alt="" src={ASSET(`cf-${n}.png`)} width="18" height="18" />)}</span>
          <span className="tr-cp-lbl"><b>{COMPOSER.groups}</b><span>{COMPOSER.status}</span></span>
        </span>
        <span className="tr-cp-pick"><span>{COMPOSER.pick}</span><img alt="" src={ASSET('chev.svg')} width="12" height="12" /></span>
      </div>
    </div>
  )
}
function Everyone({ live }) {
  const k = (key) => (live ? key : undefined)
  return (
    <>
      <Composer live={live} />
      {TEAM.map((m) => (
        <div key={m.id} className="tr-q" data-k={k(`q_${m.id}`)} style={pos(m.qx, m.qy, m.qw)}><span data-type={k(`q_${m.id}`)}>{m.q}</span></div>
      ))}
      {TEAM.map((m) => <Cursor key={m.id} m={m} k={k(`cur_${m.id}`)} />)}
      <Cursor m={AGENCY} k={k('cur_agency')} stroke={AGENCY.stroke} />
    </>
  )
}

function Always({ live }) {
  return (
    <>
      {TESTS.map((p, i) => <Pill key={p.label} p={p} k={live ? `test${i}` : undefined} />)}
      {live && RUNNING.map((h, i) => <i key={i} className={`tr-run is-c${h.c}`} data-k={`run${i}`} style={pos(h.x, h.y)} />)}
    </>
  )
}

/* ---- phones and reduced motion: the four reasons stacked, each at how its frame ends */
const STACK = [
  { still: 'f2.webp', copy: 0, stat: STATS.comments, said: true, view: () => <><Faces x={916} y={604} /><AudienceCard /></> },
  { still: 'f3.webp', copy: 1, stat: STATS.speed, view: () => <Instant /> },
  { still: 'f4.webp', copy: 2, stat: STATS.audiences, view: () => <Everyone /> },
  { still: 'f5.webp', copy: 3, stat: STATS.cost, cta: true, view: () => <Always /> },
]
const CROP = { x: 380, y: 110, w: 1060, h: 640 }

function StackView({ i }) {
  const ref = useRef(null)
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const ro = new ResizeObserver(() => el.style.setProperty('--k', String(el.clientWidth / CROP.w)))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  const st = STACK[i]
  return (
    <div ref={ref} className="tr-sview" aria-hidden>
      <div className="tr-sview-in">
        <div className="tr-sframe" style={{ left: -CROP.x, top: -CROP.y, backgroundImage: `url(${ASSET(st.still)}), url(${ASSET('stars.png')})` }}>
          {st.view()}
        </div>
      </div>
    </div>
  )
}

export default function Trip({ onAsk }) {
  const uid = useId().replace(/:/g, '')
  const rootRef = useRef(null)
  const pinRef = useRef(null)
  const ctl = useRef(null)
  const [stack, setStack] = useState(() => still())

  // under 760 wide (or reduced motion): the stacked reasons
  useLayoutEffect(() => {
    const el = rootRef.current
    if (!el) return
    const measure = () => setStack(still() || el.parentElement.clientWidth < 760)
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el.parentElement)
    return () => ro.disconnect()
  }, [])

  useEffect(() => {
    if (stack) return
    const c = startTrip({ root: rootRef.current, pin: pinRef.current })
    ctl.current = c
    return () => { c.destroy(); ctl.current = null }
  }, [stack])

  if (stack) {
    return (
      <section ref={rootRef} className="tr-root is-stack" aria-labelledby={`${uid}h`}>
        <h2 id={`${uid}h`} className="tr-eyebrow">{HEADING}</h2>
        {STACK.map((st, i) => {
          const c = COPY[st.copy]
          return (
            <div key={c.heading} className="tr-sstop">
              <h3 className="tr-h-in">{c.heading}</h3>
              <p className="tr-sub">{c.sub}</p>
              {st.said && <Said />}
              <StackView i={i} />
              <Stat s={st.stat} />
              {st.cta && <AskCta className="tr-cta" onAsk={onAsk} links={false} label={CTA} />}
            </div>
          )
        })}
      </section>
    )
  }

  return (
    <section ref={rootRef} className="tr-root" aria-labelledby={`${uid}h`}>
      {/* what the frames show, for screen readers: the scene itself is a picture */}
      <div className="tr-sr">
        <h2 id={`${uid}h`}>{HEADING}</h2>
        <ol>
          {COPY.map((c, i) => <li key={c.heading}><h3>{c.heading}</h3><p>{c.sub}</p><p>{STACK[i].stat.value} {STACK[i].stat.meaning}</p></li>)}
        </ol>
      </div>
      <div ref={pinRef} className="tr-pin">
        <div className="tr-sky" aria-hidden />
        <div className="tr-back" aria-hidden>
          <img className="tr-planet" alt="" src={ASSET('planet.webp')} draggable="false" decoding="async" />
          <div className="tr-dust" style={{ left: DUST.x, top: DUST.y, width: DUST.w, height: DUST.h, transformOrigin: `${720 - DUST.x}px ${7840 - DUST.y}px` }}>
            <img alt="" src={ASSET('dust.webp')} draggable="false" decoding="async" />
          </div>
          {STATIONS.map((st, i) => <i key={st.name} className="tr-bead" data-bead={i} />)}
          <i className="tr-floor" />
          <img className="tr-links" data-k="links" alt="" src={ASSET('links.webp')} style={pos(LINKS[0], LINKS[1], LINKS[2])} height={LINKS[3]} draggable="false" decoding="async" />
          {CLUSTERS.map((c, i) => (
            <span key={c.id} className="tr-cl" data-k={`cl${i}`} style={{ ...pos(c.box[0], c.box[1], c.box[2]), height: c.box[3] }}>
              <img className="tr-cl-base" alt="" src={ASSET(`cl-${c.id}.webp`)} width={c.box[2]} height={c.box[3]} draggable="false" decoding="async" style={{ animationDelay: `${-i * 1.7}s` }} />
              <img className="tr-cl-sparks" alt="" src={ASSET(`cl-${c.id}-sparks.webp`)} width={c.sparks[2]} height={c.sparks[3]} draggable="false" decoding="async"
                style={{ left: c.sparks[0] - c.box[0], top: c.sparks[1] - c.box[1], animationDelay: `${-i * 0.9}s` }} />
            </span>
          ))}
        </div>
        <canvas className="tr-fx" aria-hidden />
        <div className="tr-front">
          <div className="tr-scene" aria-hidden>
            {/* the copy group (80, 96): eyebrow, the heading and sub of the current reason, its proof */}
            <div className="tr-copy">
              <p className="tr-eyebrow" data-k="eyebrow">{HEADING}</p>
              <div className="tr-stackcell tr-hs">
                {COPY.map((c, i) => (
                  <div key={c.heading} className="tr-hs-one" style={{ width: c.w }}>
                    <div className="tr-h"><p className="tr-h-in" data-k={`h${i}`}>{c.heading}</p></div>
                    <p className="tr-sub" data-k={`sub${i}`}>{c.sub}</p>
                  </div>
                ))}
              </div>
              <div className="tr-stackcell tr-proofs">
                <Said live />
                <Stat s={STATS.comments} k="comments" count="comments" />
                <Stat s={STATS.speed} k="speed" />
                <Stat s={STATS.audiences} k="audiences" />
                <Stat s={STATS.cost} k="cost" count="cost" />
              </div>
            </div>
            <p className="tr-caption" data-k="caption" style={pos(80, 848)}>{CAPTION}</p>

            {TOPICS.map((p, i) => <Pill key={p.label} p={p} k={`topic${i}`} />)}
            <Faces x={916} y={604} live />
            <AudienceCard k="card" />
            <Instant live />
            <Everyone live />
            <Always live />
          </div>
          {/* 437:994's way in, under the cost */}
          <div className="tr-cta-at" data-k="cta" style={pos(80, 388)}>
            <AskCta className="tr-cta" onAsk={onAsk} links={false} label={CTA} />
          </div>
          {/* the stations ride the rim; each takes you to its reason */}
          {STATIONS.map((st, i) => (
            <button key={st.name} type="button" className="tr-st" data-k={`st${i}`} style={{ width: st.w }} onClick={() => ctl.current?.goTo(STATION_BEAT[i])}>{st.name}</button>
          ))}
        </div>
      </div>
    </section>
  )
}

