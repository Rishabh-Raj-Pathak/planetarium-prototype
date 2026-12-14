import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import './whytest.css'
import { AskCta } from './AudiencesRoom.jsx'
import { bezier } from './tripEase.js'
import { startWhyMotion, PIN, GO } from './whyMotion.js'
import FrameSky from './FrameSky.jsx'

/* "Why teams test", the landing page's fourth section (Figma website file: state 1 is 909:689 in Desktop - 1, states
   2-4 are 910:689, 911:689 and 913:694 in "Why teams test: states (Dec 10)", motion notes 914:702 / 709 / 715).
   Right after "what you get back" the visitor still asks: why this and not a survey or a panel? Three reasons, one
   planet edge (radius 2880, top at y 680):
   1. Behavior   what people tell a survey is struck through while public comments gather by topic (state 1), then
                 pour onto the planet as one audience (state 2).
   2. Instant    the audience slides along the edge with its light; the first try comes back in 34 s, you run it with
                 a change, and the answer runs the loop into the second try (state 3).
   3. Everyone   the audience lifts into the hero's prompt box, the team's questions arrive with their cursors, the
                 edge lights end to end and the section's only call to action comes last (state 4).
   The section pins for 4.6 screens of scroll. The journeys between the states (the comments pouring into one
   audience, its slide along the edge, its lift into the prompt box) follow the scroll on whyMotion.js's frame loop;
   whytest.css plays each state's beats once it's reached (transform and opacity only); this file adds the figures
   that count and the prompt that types itself. Under 760 wide the states stack as still frames; reduced motion keeps
   the pin and crossfades between end frames. */

const A = (f) => `/home/why/${f}`
const cx = (...c) => c.filter(Boolean).join(' ')
// reduced motion only: where states 1-4 start (vh of the section's top above the screen's top), halfway through each
// journey; everyone else gets the journeys themselves (whyMotion.js)
const AT = [-35, 82, 195, 355]
const DWELL = 140
// the held screen: the 900 composition with its content 56 lower under the header (whytest.css), and the room after it
const FH = 956, AFTER = 56
const EASE = { out: bezier(0.22, 1, 0.36, 1), arrive: bezier(0.25, 0.55, 0.3, 1) }
const still = () => !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

const HEADS = [
  { h: 'People don’t always do what they say', w: 406, sub: 'Surveys and digital twins copy the polite answer. Behavioral twins learn from 735M public comments instead.' },
  { h: 'Change it and ask again in a minute', w: 368, sub: 'Half of all studies come back within 34 seconds. Try $12, hear why it stings, then try $9 before the meeting ends.' },
  { h: 'Anyone on the team can ask', w: 294, sub: 'Type it the way you’d say it in a meeting. With no panel to book, even the logo and the subject line get tested.' },
]
const REASONS = ['Behavior', 'Instant', 'Everyone']
const SAID_LABEL = 'What they tell a survey'
const SAID = ['“I’d definitely buy that.”', '“Price doesn’t matter to me.”', '“I cook from scratch every night.”']
const SAID_AT = [300, 410, 540] // ms: each answer lands a little later than the gap before (no metronome)
const TOPICS = [
  { label: 'Recipe requests', x: 664, y: 332, c: '#77dbff', rgb: '46,200,255', at: 1300 },
  { label: 'Cooking techniques', x: 934, y: 264, c: '#96c8ff', rgb: '94,171,255', at: 1410 },
  { label: 'Dish reactions', x: 1154, y: 378, c: '#aaaeff', rgb: '124,131,255', at: 1500 },
  { label: 'Ingredient substitutions', x: 842, y: 622, c: '#cd77ff', rgb: '178,45,255', at: 1570 },
]
const POSTS = [
  { x: 1084, y: 266, text: 'Made the 20 minute ragu. Keeper.', n: '2.1k', of: 'reactions', at: 1800 },
  { x: 1034, y: 592, text: 'Any good dupe for a $400 dutch oven?', n: '312', of: 'replies', at: 2000 },
]
const AUDIENCE = { name: 'Home cooking and recipes', people: 40857, who: 'who post and react to recipes' }
const RUNS = [
  { k: 1, x: 400, label: 'First try', secs: 34, asked: 'Would you pay $12 a month for meal plans?', share: 38, means: 'would pay $12', fill: 106, voice: { v: 62, quote: '“$12 is a takeaway night.”', faces: ['v1-1', 'v1-2', 'v1-3'] } },
  { k: 2, x: 880, label: 'Second try', secs: 31, asked: 'Would you pay $9 a month for meal plans?', share: 61, means: 'would pay $9', fill: 170, voice: { v: 34, quote: '“$9? Easy yes.”', faces: ['v2-1', 'v2-2', 'v2-3'] } },
]
const TEAM = [
  { k: 'sam', name: 'Sam', role: 'Founder', x: 216, y: 234, asked: 'Would you pay $9 a month for meal plans?' },
  { k: 'leo', name: 'Leo', role: 'Design', x: 936, y: 248, asked: 'Does the new logo feel premium?' },
]
const PROMPT = 'Which subject line gets the email opened?'
// the frame's stars (909:690): x, y, alpha. The sky travels 40px left per reason (states 3 and 4).
const STARS = [[45,316,.2],[785,450,.12],[155,658,.32],[621,776,.5],[196,760,.12],[293,554,.12],[1150,612,.32],[1118,618,.2],[668,370,.12],[99,630,.12],[1310,608,.12],[169,840,.32],[1116,534,.32],[853,662,.2],[1375,690,.32],[515,460,.12],[896,872,.2],[482,454,.5],[302,676,.5],[576,768,.32],[1226,496,.32],[533,372,.12],[1123,704,.32],[1172,518,.12],[295,696,.32],[250,600,.32],[99,814,.2],[1172,862,.2],[1305,698,.5],[106,344,.5],[308,622,.2],[1073,652,.12],[767,388,.2],[1071,470,.2],[1359,424,.5],[540,692,.5],[637,880,.12],[470,342,.32],[880,492,.32],[745,394,.2],[585,878,.2],[952,806,.5],[817,866,.5],[594,658,.2],[398,876,.5],[365,690,.12],[1258,646,.2],[497,830,.5],[448,574,.32],[1339,854,.32],[927,730,.5],[405,760,.2],[68,516,.12],[1031,668,.2],[1152,364,.12],[682,324,.2],[862,548,.5],[1328,666,.5],[1062,764,.5],[905,770,.5],[565,666,.5],[792,364,.5],[1188,390,.32],[1330,636,.32],[531,784,.2],[752,454,.12],[209,756,.5],[383,338,.2],[556,346,.32],[376,508,.32]]
// phones: each state as a still, cropped to what it shows (frame px: x, y, w, h)
const CROPS = { 1: [580, 230, 780, 470], 2: [360, 240, 720, 580], 3: [130, 300, 1110, 520], 4: [200, 220, 1040, 360] }

const fmt = (n) => n.toLocaleString('en-US')

// a figure that counts: the end value holds the width and stays readable, the running copy sits over it
function Num({ v, suffix = '', f = String, r }) {
  const s = f(v) + suffix
  return (
    <span className="wt-count">
      <span className="wt-count-end">{s}</span>
      <span className="wt-count-run" aria-hidden ref={r}>{s}</span>
    </span>
  )
}

function Face({ src, j }) {
  return <span className="wt-face" style={{ '--j': j }}><img src={A(`${src}.png`)} width="16" height="16" alt="" draggable="false" /></span>
}

function Voice({ v, quote, faces }) {
  return (
    <span className="wt-voice">
      <span className="wt-faces">{faces.map((f, j) => <Face key={f} src={f} j={j} />)}</span>
      <span className="wt-voice-v">{v}%</span>
      <span className="wt-voice-q">{quote}</span>
    </span>
  )
}

/* One stretch of the reasons' line (909:827): k 0 is the lead-in, 1 and 2 the links before Instant and Everyone, 3 the
   lead-out. Ahead of you it's a faint thread; the stretch you've just travelled is lit, its own gradient turning
   white-hot at its end under the head (Figma's thin blurred copy of the line and a flat bloom, baked); behind you it
   settles to a dim aqua trail. No dot and nothing laid on the line, so the row keeps one size in every state. */
function Track({ k, cur }) {
  const at = k < cur ? 'is-past' : k === cur ? 'is-lit' : 'is-ahead'
  return (
    <span className={cx('wt-track', `is-k${k}`, at)} aria-hidden>
      <i className="wt-t-ahead" />
      <i className="wt-t-trail" />
      <i className="wt-t-lit" />
      {k < 3 && <img className="wt-t-head" src={A('head-glow.webp')} width="48" height="14" alt="" draggable="false" />}
    </span>
  )
}

/* One composition (1440 x 900) showing state `st` (0 = before the first reason plays). `go` is the journey begun
   towards the next state (the old state's things leave as it begins; a still has go = st). `live` hands the figures
   and the typed prompt to the motion; a still shows their end values. `scrub` hands the journeys to whyMotion.js. */
function Frame({ st, go = st, live, scrub, back, refs, onStep }) {
  const n = (k) => (live ? (el) => { refs.current[k] = el } : undefined)
  const head = go >= 4 ? 2 : go >= 3 ? 1 : 0
  const cur = head

  return (
    <div className={cx('wt-frame', `at-${st}`, st >= 1 && 's1', st >= 2 && 's2', st >= 3 && 's3', st >= 4 && 's4',
      go >= 2 && 'g2', go >= 3 && 'g3', go >= 4 && 'g4', scrub && 'is-scrub', back && 'is-back')}>
      {/* the sky (909:690), live like the hero's (FrameSky.jsx): it runs on past the frame on wide screens and travels
          80px left over the story */}
      <FrameSky className="wt-sky" stars={STARS} frameW={1440} frameH={900} view={live ? '.wt-pin' : '.wt-sview'} area=".wt-root" travel={80} />

      {/* the header (909:823 and the two that follow it): the old fades out, the new rises in */}
      {HEADS.map((h, i) => (
        <div key={h.h} className={cx('wt-head', i === head && 'is-on')}>
          <h3 className="wt-heading" style={{ width: h.w }}>{h.h}</h3>
          <p className="wt-sub">{h.sub}</p>
        </div>
      ))}

      {/* the planet (938:2): its surface hides the stars below the edge, the limb fades out at both ends */}
      <div className="wt-planet" aria-hidden>
        <span className="wt-surface" />
        <img className="wt-limb" src={A('limb.svg')} width="1441" height="93" alt="" draggable="false" />
      </div>

      {/* state 1: public comments gathering by topic (1052:78), then pouring into one audience near the middle
          (1052:196). The dots (whyMotion.js) skim the horizon on their way in, so they sit over the planet and under
          the labels */}
      <div className="wt-particles" aria-hidden><img src={A('particles.svg')} width="757" height="419" alt="" draggable="false" /></div>
      <div className="wt-pour" aria-hidden><div className="wt-pour-in"><img src={A('pour.svg')} width="727" height="417" alt="" draggable="false" /></div></div>
      {scrub && <canvas className="wt-dots" width="1240" height="680" aria-hidden />}
      <div className="wt-topics" aria-hidden>
        {/* the outer span dims as its comments leave (whyMotion.js), the pill itself pops in (whytest.css) */}
        {TOPICS.map((t) => (
          <span key={t.label} className="wt-topic-at" style={{ left: t.x, top: t.y }}>
            <span className="wt-topic" style={{ color: t.c, '--c': t.rgb, '--d': `${t.at}ms` }}>{t.label}</span>
          </span>
        ))}
      </div>
      {POSTS.map((p) => (
        <div key={p.text} className="wt-post" style={{ left: p.x, top: p.y, '--d': `${p.at}ms` }} aria-hidden>
          <Face src="v2-1" j={0} />
          <span className="wt-post-body">
            <span className="wt-post-text">{p.text}</span>
            <span className="wt-meta"><span className="wt-meta-n">{p.n}</span><span>{p.of}</span></span>
          </span>
        </div>
      ))}
      {/* what they tell a survey (909:788) */}
      <div className="wt-said">
        <span className="wt-said-label">{SAID_LABEL}</span>
        <ul className="wt-said-list">
          {SAID.map((s, i) => (
            <li key={s} className="wt-said-item" style={{ '--d': `${SAID_AT[i]}ms` }}>
              <s className="wt-said-text">{s}<span className="wt-strike" aria-hidden /></s>
            </li>
          ))}
        </ul>
      </div>

      {/* the edge lit end to end (935:8), in two halves that travel out from the middle */}
      <div className="wt-rim4 is-l" aria-hidden><img src={A('rim-l.svg')} width="696" height="122" alt="" draggable="false" /></div>
      <div className="wt-rim4 is-r" aria-hidden><img src={A('rim-r.svg')} width="696" height="122" alt="" draggable="false" /></div>
      {/* the light that rides with the audience (937:8 / 930:697): it turns about the planet's centre */}
      <div className="wt-ride is-light" aria-hidden><img className="wt-rim" src={A('rim-ride.svg')} width="592" height="126" alt="" draggable="false" /></div>

      {/* state 3's lines (933:6): audience to the first try, the loop through Run with changes, the answer running it */}
      <img className="wt-route" src={A('route.svg')} width="190" height="159" alt="" draggable="false" aria-hidden />
      <img className="wt-loop is-1" src={A('loop-1.svg')} width="163" height="86" alt="" draggable="false" aria-hidden />
      <img className="wt-loop is-2" src={A('loop-2.svg')} width="163" height="88" alt="" draggable="false" aria-hidden />
      <div className="wt-answer" aria-hidden>
        <div className="wt-answer-in">
          <img className="wt-answer-glow" src={A('answer-glow.webp')} width="171" height="96" alt="" draggable="false" />
          <img className="wt-answer-line" src={A('answer.svg')} width="164" height="89" alt="" draggable="false" />
        </div>
      </div>

      {/* two tries, a minute apart (911:802, 911:824) */}
      {RUNS.map((r) => (
        <div key={r.k} className={`wt-run is-${r.k}`} style={{ left: r.x }}>
          <div className="wt-run-in">
            <div className="wt-run-q">
              <span className="wt-run-meta">
                <span>{r.label}</span>
                <span className="wt-run-time"><span>Back in</span><span className="wt-run-secs"><Num v={r.secs} suffix=" s" r={n(`secs${r.k}`)} /></span></span>
              </span>
              <span className="wt-run-asked">{r.asked}</span>
            </div>
            <div className="wt-run-out">
              <span className="wt-run-result"><span className="wt-run-share"><Num v={r.share} suffix="%" r={n(`share${r.k}`)} /></span><span>{r.means}</span></span>
              <span className="wt-split" aria-hidden><i style={{ width: r.fill }} /></span>
            </div>
            <Voice {...r.voice} />
          </div>
        </div>
      ))}

      {/* the audience on the planet (937:13): it waits as a dot, opens into the group, slides along the edge with its
          card, then lifts into the prompt box. The rider turns back as the ride turns, so it stays upright. */}
      <div className="wt-ride is-node">
        <div className="wt-rider">
          {/* the outer spans are the journeys' (whyMotion.js: the dot swells as comments land, the group flies into
              the prompt box); the inner ones keep their own pop */}
          <span className="wt-waiting-at" aria-hidden><img className="wt-waiting" src={A('waiting.svg')} width="12" height="12" alt="" draggable="false" /></span>
          <span className="wt-fly" aria-hidden>
            <span className="wt-node">
              <img className="wt-node-ring" src={A('group-ring.svg')} width="56" height="56" alt="" draggable="false" />
              {[[20, 8, 200], [8, 30, 290], [32, 30, 370]].map(([x, y, d], j) => (
                <span key={j} className="wt-nf" style={{ left: x, top: y, '--d': `${d}ms` }}><img src={A(`node-${j + 1}.png`)} width="20" height="20" alt="" draggable="false" /></span>
              ))}
            </span>
          </span>
          <div className="wt-card">
            <span className="wt-card-name">{AUDIENCE.name}</span>
            <span className="wt-card-line"><span className="wt-card-n"><Num v={AUDIENCE.people} f={fmt} r={n('people')} /> people</span><span className="wt-dim">{AUDIENCE.who}</span></span>
          </div>
          <span className="wt-node-label" aria-hidden>{AUDIENCE.name}</span>
        </div>
      </div>

      {/* the ports, the pulse up the route, and the answer landing on the second try's top edge (933:23) */}
      <img className="wt-port is-1" src={A('port.svg')} width="6" height="6" alt="" draggable="false" aria-hidden />
      <img className="wt-port is-2" src={A('port.svg')} width="6" height="6" alt="" draggable="false" aria-hidden />
      <span className="wt-rp is-v" aria-hidden><img className="wt-rp-glow" src={A('pulse-sam-glow.svg')} alt="" draggable="false" /><img className="wt-rp-line" src={A('pulse-sam.svg')} alt="" draggable="false" /></span>
      <span className="wt-rp is-h" aria-hidden><img className="wt-rp-glow" src={A('pulse-sam-glow.svg')} alt="" draggable="false" /><img className="wt-rp-line" src={A('pulse-sam.svg')} alt="" draggable="false" /></span>
      {/* the route widens into the edge (a flared joint and a flat bloom), then its light runs along the edge both ways */}
      <span className="wt-land" aria-hidden>
        <img className="wt-land-edge" src={A('land-edge.webp')} width="200" height="18" alt="" draggable="false" />
        <img className="wt-land-joint" src={A('land-joint.svg')} width="40" height="18" alt="" draggable="false" />
      </span>
      <span className="wt-rerun" aria-hidden><span className="wt-rerun-in"><img src={A('restart.svg')} width="14" height="14" alt="" draggable="false" />Run with changes</span></span>

      {/* state 4: the team's questions run down their traces into the hero's prompt box (936:2, 935:13) */}
      <img className="wt-trace is-sam" src={A('trace-sam.svg')} width="63" height="133" alt="" draggable="false" aria-hidden />
      <img className="wt-trace is-leo" src={A('trace-leo.svg')} width="47" height="119" alt="" draggable="false" aria-hidden />
      <span className="wt-tp is-sam" aria-hidden><img className="wt-tp-glow" src={A('pulse-sam-glow.svg')} alt="" draggable="false" /><img className="wt-tp-line" src={A('pulse-sam.svg')} alt="" draggable="false" /></span>
      <span className="wt-tp is-leo" aria-hidden><img className="wt-tp-glow" src={A('pulse-leo-glow.svg')} alt="" draggable="false" /><img className="wt-tp-line" src={A('pulse-leo.svg')} alt="" draggable="false" /></span>
      <div className="wt-composer" aria-hidden>
        <div className="wt-box">
          <div className="wt-input">
            <span className="wt-typed">
              <span ref={n('typed')}>{PROMPT}</span>
              <span className="wt-caret"><span className="wt-flag"><span className="wt-flag-n">Priya</span><span>Growth</span></span></span>
            </span>
            <span className="wt-actions">
              <span className="wt-tools">
                <span className="wt-attach"><img src={A('paperclip.svg')} width="14" height="14" alt="" draggable="false" /></span>
                <span className="wt-type"><span className="wt-dim">Test</span><span>Study</span><img src={A('chevron.svg')} width="12" height="12" alt="" draggable="false" /></span>
              </span>
              <span className="wt-send"><img src={A('arrow-up.svg')} width="16" height="16" alt="" draggable="false" /></span>
            </span>
          </div>
          <div className="wt-aud">
            <span className="wt-aud-l">
              <span className="wt-aud-faces">{[40, 120, 190, 250].map((d, j) => <span key={j} style={{ '--d': `${d}ms` }}><img src={A(`c-${j + 1}.png`)} width="28" height="28" alt="" draggable="false" /></span>)}</span>
              <span className="wt-aud-label"><span className="wt-aud-name">{AUDIENCE.name}</span><span className="wt-dim">ready to answer</span></span>
            </span>
            <span className="wt-pick"><span>Pick audience</span><img src={A('chevron.svg')} width="12" height="12" alt="" draggable="false" /></span>
          </div>
        </div>
      </div>
      {TEAM.map((m) => (
        <div key={m.k} className={`wt-mate is-${m.k}`} style={{ left: m.x, top: m.y }} aria-hidden>
          <span className="wt-sent">{m.asked}</span>
          <img className="wt-ptr" src={A(`pointer-${m.k}.svg`)} width="21" height="27" alt="" draggable="false" />
          <span className="wt-name"><span className="wt-name-n">{m.name}</span><span>{m.role}</span></span>
        </div>
      ))}

      {/* the reasons (909:827): where you are on the trip. A lit trail runs up to the current one (goal gradient) */}
      <div className="wt-reasons">
        <ol>
          {REASONS.map((r, i) => (
            <li key={r} className="wt-reason">
              <Track k={i} cur={cur} />
              {live
                ? <button type="button" className={cx('wt-reason-btn', i < cur && 'is-past', i === cur && 'is-on', i > cur && 'is-next')} data-l={r} aria-current={i === cur ? 'step' : undefined} onClick={() => onStep?.(i)}><span className="wt-rl">{r}</span></button>
                : <span className={cx('wt-reason-btn', i < cur && 'is-past', i === cur && 'is-on', i > cur && 'is-next')} data-l={r}><span className="wt-rl">{r}</span></span>}
              {i === REASONS.length - 1 && <Track k={i + 1} cur={cur} />}
            </li>
          ))}
        </ol>
      </div>

    </div>
  )
}

// a figure counting from 0 on a curve; `f` formats it
function runCount(el, to, { delay = 0, dur = 700, ease = EASE.out, f = (v) => String(v) } = {}) {
  if (!el) return () => {}
  let raf = 0
  const t0 = performance.now() + delay
  el.textContent = f(0)
  const tick = (now) => {
    const p = Math.min(1, Math.max(0, (now - t0) / dur))
    el.textContent = f(Math.round(to * ease(p)))
    if (p < 1) raf = requestAnimationFrame(tick)
  }
  raf = requestAnimationFrame(tick)
  return () => { cancelAnimationFrame(raf); el.textContent = f(to) }
}

// typed in live: 30 ms a letter, give or take 22 (animation.md, typing)
function runType(el, text, delay) {
  if (!el) return () => {}
  let t = 0, i = 0
  el.textContent = ''
  const next = () => {
    i++
    el.textContent = text.slice(0, i)
    if (i < text.length) t = setTimeout(next, 30 + (Math.random() * 44 - 22))
  }
  t = setTimeout(next, delay)
  return () => { clearTimeout(t); el.textContent = text }
}

// when each figure starts, in ms after its state starts (whytest.css carries the same beats)
const BEAT = { people: 760, secs1: 420, share1: 520, secs2: 1480, share2: 1600, type: 860 }

// what each still shows, for screen readers (the stills themselves are pictures)
const STILL_LABEL = {
  1: 'Public comments gathering by topic: recipe requests, cooking techniques, dish reactions and ingredient substitutions.',
  2: `They pour into one audience: ${AUDIENCE.name}, ${fmt(AUDIENCE.people)} people ${AUDIENCE.who}.`,
  3: `First try: ${RUNS[0].asked} Back in ${RUNS[0].secs} s, ${RUNS[0].share}% ${RUNS[0].means}. Second try: ${RUNS[1].asked} Back in ${RUNS[1].secs} s, ${RUNS[1].share}% ${RUNS[1].means}.`,
  4: `Sam’s and Leo’s questions run into the prompt box while Priya types: ${PROMPT} The audience is ${AUDIENCE.name}.`,
}

function StackView({ s }) {
  const ref = useRef(null)
  const [x, y, w, h] = CROPS[s]
  // phones: each state plays its own beats once it's looked at (a third of the way up the screen), from the state
  // before it, so the stills move as the pinned story does; reduced motion shows the end frame
  const [play, setPlay] = useState(still)
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const ro = new ResizeObserver(() => el.style.setProperty('--k', String(el.clientWidth / w)))
    ro.observe(el)
    return () => ro.disconnect()
  }, [w])
  useEffect(() => {
    const el = ref.current
    if (!el || !('IntersectionObserver' in window)) { setPlay(true); return }
    const once = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { setPlay(true); once.disconnect() } }, { rootMargin: '0px 0px -30% 0px' })
    once.observe(el)
    // loops rest while the still is off screen
    const vis = new IntersectionObserver((es) => { if (es[es.length - 1].isIntersecting) delete el.dataset.off; else el.dataset.off = '' })
    vis.observe(el)
    return () => { once.disconnect(); vis.disconnect() }
  }, [])
  const at = play ? s : s - 1
  return (
    <div ref={ref} className={cx('wt-sview', play && 'is-play')} style={{ aspectRatio: `${w} / ${h}` }} role="img" aria-label={STILL_LABEL[s]}>
      <div className="wt-sview-in" aria-hidden><div className="wt-sview-at" style={{ left: -x, top: -y }}><Frame st={at} go={at} live={false} /></div></div>
    </div>
  )
}

export default function WhyTest({ onAsk }) {
  const rootRef = useRef(null), pinRef = useRef(null), stageRef = useRef(null), roomRef = useRef(null), afterRef = useRef(null)
  const refs = useRef({})
  // st: the state reached; go: the journey begun towards the next one; back: the last change went backwards
  const [{ st, go, back }, setFlags] = useState({ st: 0, go: 0, back: false })
  const [stack, setStack] = useState(false)
  const [reduced] = useState(still)
  const geo = useRef({ top: 0, V: 900 })
  const scroller = useRef(null)
  const motion = useRef(null)

  // phones (under 760) get the stills, and so does any screen that would draw the frame under 0.7 of its size: past
  // that the text gets too small, and browser zoom (which shrinks the screen in CSS px) would do nothing
  useLayoutEffect(() => {
    const el = rootRef.current
    if (!el) return
    // read the section that's mounted now: switching layouts swaps the <section>, so `el` can be detached by then
    const measure = () => {
      const p = rootRef.current?.parentElement
      if (!p) return
      const W = p.clientWidth, V = window.innerHeight
      setStack(W < 760 || Math.min(W / 1440, V / FH) < 0.7)
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el.parentElement)
    window.addEventListener('resize', measure)
    return () => { ro.disconnect(); window.removeEventListener('resize', measure) }
  }, [])

  // the pin: the section is PIN vh taller than the screen; the frame is scaled to fit the screen (never up) and
  // centred in it
  useLayoutEffect(() => {
    if (stack) return
    const root = rootRef.current, pin = pinRef.current, stage = stageRef.current
    if (!root || !pin || !stage) return
    scroller.current = root.closest('.hm-root') || document.scrollingElement
    const sc = scroller.current
    const measure = () => {
      const r = root.getBoundingClientRect(), sr = sc.getBoundingClientRect?.() || { top: 0 }
      geo.current.top = r.top - sr.top + sc.scrollTop
    }
    // the screen's height comes from the scroller (the pin's own height is set from it, so it can't be the source)
    const layout = () => {
      const W = pin.clientWidth, V = sc === document.scrollingElement ? window.innerHeight : sc.clientHeight
      const s = Math.min(1, W / 1440, V / FH)
      const ox = Math.round((W - 1440 * s) / 2), oy = Math.round((V - FH * s) / 2)
      stage.style.transform = `translate(${ox}px, ${oy}px) scale(${s})`
      // Dec 10 (Figma 909:689 is 980 tall, the 900 composition 80px lower): the room sits before the pinned screen, at
      // the frame's scale, so the pin and the scroll story start where they did
      if (roomRef.current) roomRef.current.style.height = `${Math.round(80 * s)}px`
      // Dec 11 (Figma 909:689 is 1092 tall: the content 56 lower under the header, 128 under the stepper): the held
      // screen is FH tall, and the rest of the 128 follows the section as room at the same scale
      if (afterRef.current) afterRef.current.style.height = `${Math.round(AFTER * s)}px`
      root.style.setProperty('--wt-v', `${V}px`)
      root.style.height = `${Math.round(V * (1 + PIN / 100))}px`
      geo.current.V = V
      measure()
      motion.current?.resize() // the dots' canvas follows the frame's scale
    }
    const ro = new ResizeObserver(layout)
    ro.observe(pin)
    ro.observe(sc === document.scrollingElement ? document.documentElement : sc)
    const ro2 = new ResizeObserver(measure)
    if (root.parentElement) ro2.observe(root.parentElement)
    layout()
    return () => { ro.disconnect(); ro2.disconnect(); root.style.height = '' }
  }, [stack])

  // the scroll story: the journeys follow the scroll, the states start as each journey lands (whyMotion.js)
  useEffect(() => {
    if (stack || reduced) return
    const sc = scroller.current, frame = stageRef.current?.querySelector('.wt-frame')
    if (!sc || !frame) return
    motion.current = startWhyMotion({ root: rootRef.current, frame, sc, geo: geo.current, onFlags: setFlags })
    return () => { motion.current?.stop(); motion.current = null }
  }, [stack, reduced])

  // reduced motion: the scroll picks the state, once it has rested on it for 140 ms, and the frames crossfade
  useEffect(() => {
    if (stack || !reduced) return
    const sc = scroller.current
    if (!sc) return
    let want = -1, have = 0, timer = 0, raf = 0
    const read = () => {
      raf = 0
      const y = sc.__smooth?.y ? sc.__smooth.y() : sc.scrollTop
      const P = ((y - geo.current.top) / geo.current.V) * 100
      let s = 0
      AT.forEach((a, i) => { if (P >= a) s = i + 1 })
      if (s === want) return
      want = s
      clearTimeout(timer)
      timer = setTimeout(() => { const b = want < have; have = want; setFlags({ st: want, go: want, back: b }) }, DWELL)
    }
    const on = () => { if (!raf) raf = requestAnimationFrame(read) }
    sc.addEventListener('scroll', on, { passive: true })
    read()
    return () => { sc.removeEventListener('scroll', on); clearTimeout(timer); cancelAnimationFrame(raf) }
  }, [stack, reduced])

  // loops rest while the section is off screen
  useEffect(() => {
    const el = rootRef.current
    if (!el || stack) return
    const io = new IntersectionObserver((es) => { if (es[es.length - 1].isIntersecting) delete el.dataset.off; else el.dataset.off = '' })
    io.observe(el)
    return () => io.disconnect()
  }, [stack])

  // the figures and the typed prompt, as their state starts (going back shows them done)
  useEffect(() => {
    if (stack || reduced || back) return
    const r = refs.current
    const stops = []
    // the prompt box rises in empty while the audience lifts into it; Priya starts typing once it has landed
    if (go >= 4 && st < 4 && r.typed) r.typed.textContent = ''
    if (st === 2) stops.push(runCount(r.people, AUDIENCE.people, { delay: BEAT.people, dur: 1200, ease: EASE.arrive, f: fmt }))
    if (st === 3) {
      stops.push(runCount(r.secs1, 34, { delay: BEAT.secs1, dur: 520, f: (v) => `${v} s` }))
      stops.push(runCount(r.share1, 38, { delay: BEAT.share1, dur: 640, f: (v) => `${v}%` }))
      stops.push(runCount(r.secs2, 31, { delay: BEAT.secs2, dur: 520, f: (v) => `${v} s` }))
      stops.push(runCount(r.share2, 61, { delay: BEAT.share2, dur: 640, f: (v) => `${v}%` }))
    }
    if (st === 4) stops.push(runType(r.typed, PROMPT, BEAT.type))
    return () => stops.forEach((f) => f())
  }, [st, go, stack, reduced, back])

  // a reason clicked: glide to where it plays (smoothScroll.js times the glide by the distance; the journeys on the way
  // play as the page passes them)
  const goTo = (i) => {
    const sc = scroller.current
    if (!sc) return
    const y = geo.current.top + (GO[i] / 100) * geo.current.V
    if (sc.__smooth?.to) sc.__smooth.to(y)
    else sc.scrollTo({ top: y, behavior: reduced ? 'auto' : 'smooth' })
  }

  if (stack) {
    return (
      <section ref={rootRef} className="wt-root is-stack" aria-labelledby="wt-title">
        <h2 id="wt-title" className="wt-sr">Why teams test with Planetarium</h2>
        {[1, 2, 3, 4].map((s) => {
          const h = HEADS[s >= 4 ? 2 : s === 3 ? 1 : 0]
          return (
            <div key={s} className="wt-sstate">
              {s !== 2 && <><h3 className="wt-sheading">{h.h}</h3><p className="wt-ssub">{h.sub}</p></>}
              {s === 1 && (
                <div className="wt-ssaid">
                  <span className="wt-said-label">{SAID_LABEL}</span>
                  <ul className="wt-said-list">{SAID.map((t) => <li key={t} className="wt-said-item"><s className="wt-said-text">{t}</s></li>)}</ul>
                </div>
              )}
              <StackView s={s} />
              {s === 4 && <AskCta className="wt-scta" onAsk={onAsk} links={false} />}
            </div>
          )
        })}
      </section>
    )
  }

  return (
    <>
    {/* room before the section (Dec 10): the page's sky runs on through it (Home.jsx PageStars ends at .wt-root) */}
    <div ref={roomRef} className="wt-room" aria-hidden />
    <section ref={rootRef} className={cx('wt-root', reduced && 'is-still')} aria-labelledby="wt-title">
      <h2 id="wt-title" className="wt-sr">Why teams test with Planetarium</h2>
      <div ref={pinRef} className="wt-pin">
        <div ref={stageRef} className="wt-stage">
          <Frame st={st} go={go} live scrub={!reduced} back={back} refs={refs} onStep={goTo} />
          {/* out of the tab order until it's on screen */}
          <div inert={st < 4}><AskCta className={cx('wt-cta', st >= 4 && 'is-on')} onAsk={onAsk} links={false} /></div>
        </div>
      </div>
    </section>
    <div ref={afterRef} className="wt-room is-after" aria-hidden />
    </>
  )
}
